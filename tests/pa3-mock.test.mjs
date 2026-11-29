import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { once } from 'node:events';
import test from 'node:test';

const demo = {
  exec: 'exec',
  studentA: 'studenta',
  'int-content': 'int-content',
  'int-comms': 'int-comms',
};

async function withMock(mode, run) {
  const child = spawn(process.execPath, ['mock/server.mjs'], {
    env: { ...process.env, PORT: '0', MOCK_MODE: mode },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const closed = once(child, 'close');
  let stderr = '';
  child.stderr.on('data', (data) => {
    stderr += data.toString();
  });
  try {
    const output = await Promise.race([
      once(child.stdout, 'data').then(([data]) => data.toString()),
      closed.then(() => ''),
    ]);
    const port = output.match(/ClubFlow mock listening on (\d+)/)?.[1];
    assert.ok(
      port,
      `Mock must accept HTTP requests in ${mode} mode. ${stderr}`,
    );
    return await run((path, init) =>
      fetch(`http://127.0.0.1:${port}${path}`, init),
    );
  } finally {
    child.kill();
    await closed;
  }
}

async function login(send, alias) {
  const handle = demo[alias] || alias;
  const result = await send('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `${handle}@clubflow.test`,
      password: `${handle}-demo`,
    }),
  });
  assert.equal(result.status, 200);
  return (await result.json()).token;
}

function shape(actual, expected) {
  if (expected === '…') return;
  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual));
    expected.forEach((value, index) => shape(actual[index], value));
  } else if (expected && typeof expected === 'object') {
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort());
    for (const key of Object.keys(expected)) shape(actual[key], expected[key]);
  } else {
    assert.deepEqual(actual, expected);
  }
}

test(
  'PA3 mock replays contract examples in resource file order',
  { timeout: 16000 },
  () =>
    withMock('normal', async (send) => {
      const tokens = {};
      for (const alias of Object.keys(demo))
        tokens[alias] = await login(send, alias);
      for (const file of readdirSync('docs/api')
        .filter((name) => /^\d/.test(name))
        .sort()) {
        const doc = readFileSync(`docs/api/${file}`, 'utf8');
        const blocks = [...doc.matchAll(/```http\n([\s\S]*?)\n```/g)].map(
          (entry) => entry[1],
        );
        for (let index = 0; index < blocks.length; index += 2) {
          const [request, requestBody] = blocks[index].split('\n\n');
          const [line, ...headerLines] = request.split('\n');
          const [method, path] = line.split(' ');
          const headers = Object.fromEntries(
            headerLines.map((entry) => {
              const [name, value] = entry.split(': ');
              return [
                name,
                value.replace(
                  /\{\{token:(.*?)\}\}/g,
                  (_match, alias) => tokens[alias],
                ),
              ];
            }),
          );
          const [response, responseBody] = blocks[index + 1].split('\n\n');
          const actual = await send(path, {
            method,
            headers,
            body: requestBody,
          });
          const expectedStatus = Number(response.split(' ')[1]);
          if (actual.status !== expectedStatus) {
            assert.equal(
              actual.status,
              expectedStatus,
              `${file}: ${line}\n${await actual.text()}`,
            );
          }
          if (response.includes('application/json')) {
            shape(
              await actual.json(),
              JSON.parse(responseBody.replace(/\{…\}|\[…]|"…"|…/g, '"…"')),
            );
          } else if (response.includes('application/pdf')) {
            assert.match(await actual.text(), /^%PDF-/);
          } else if (response.includes('text/csv')) {
            assert.match(
              await actual.text(),
              /^applicationId,applicant,position,date,start,end,interviewer,room,status/,
            );
          }
        }
      }
    }),
);

test(
  'PA3 mock mode restarts preserve login tokens and empty nested data',
  { timeout: 12000 },
  async () => {
    const token = await withMock('normal', (send) => login(send, 'exec'));
    const headers = { Authorization: `Bearer ${token}` };
    await withMock('slow', async (send) => {
      const start = Date.now();
      const response = await send(
        '/api/campaigns/recruitment-2026/interview-setup',
        { headers },
      );
      assert.equal(response.status, 200);
      assert.ok(Date.now() - start >= 1900);
    });
    await withMock('error', async (send) => {
      assert.equal(await login(send, 'exec'), token);
      const response = await send('/api/campaigns/published');
      assert.equal(response.status, 500);
      assert.equal((await response.json()).error.code, 'MOCK_ERROR');
    });
    await withMock('empty', async (send) => {
      const response = await send(
        '/api/campaigns/recruitment-2026/interview-setup',
        { headers },
      );
      assert.equal(response.status, 200);
      const { setup, roomCatalogue } = await response.json();
      assert.deepEqual(roomCatalogue, []);
      assert.deepEqual(setup.slots, []);
      assert.deepEqual(setup.interviewers, []);
      assert.equal(setup.date, '2026-11-07');
    });
  },
);

test(
  'PA3 keeps assessments, results and notifications scoped to the application and role',
  { timeout: 16000 },
  () =>
    withMock('normal', async (send) => {
      const [exec, content, comms, studentA, studentB] = await Promise.all(
        ['exec', 'int-content', 'int-comms', 'studentA', 'studentb'].map(
          (role) => login(send, role),
        ),
      );
      async function call(token, method, path, data) {
        return send(`/api${path}`, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });
      }
      const schedule = '/campaigns/recruitment-2026/schedule';
      const results = '/campaigns/recruitment-2026/results/publish';
      const assessment = { feedback: 'Nội dung đánh giá mẫu.' };
      const blocked = await call(exec, 'POST', `${schedule}/confirm`);
      assert.equal(blocked.status, 409);
      assert.deepEqual(
        (await blocked.json()).error.details.blockers.map(
          (row) => row.applicationId,
        ),
        ['A01', 'A02', 'A04'],
      );
      assert.equal(
        (await call(content, 'GET', '/applications/A01/cv')).status,
        404,
      );
      for (const [id, start, roomId] of [
        ['I02', '09:20', 'room-c101'],
        ['I04', '10:00', 'room-c102'],
      ]) {
        assert.equal(
          (
            await call(exec, 'PATCH', `/schedules/S01/assignments/${id}`, {
              start,
              roomId,
              interviewerId: 'interviewer-bao',
            })
          ).status,
          200,
        );
      }
      assert.equal(
        (await call(exec, 'POST', `${schedule}/confirm`)).status,
        200,
      );
      assert.equal((await call(exec, 'POST', `${schedule}/save`)).status, 409);
      assert.equal(
        (await call(comms, 'GET', '/applications/A01/cv')).status,
        404,
      );
      assert.equal(
        (await call(content, 'GET', '/applications/A01/cv')).status,
        200,
      );
      assert.equal(
        (await call(comms, 'POST', '/interviews/I01/assessment', assessment))
          .status,
        404,
      );
      const created = await call(
        content,
        'POST',
        '/interviews/I01/assessment',
        assessment,
      );
      assert.equal(created.status, 201);
      assert.equal((await created.json()).feedback, assessment.feedback);
      assert.equal(
        (await call(content, 'POST', '/interviews/I01/assessment', assessment))
          .status,
        409,
      );
      assert.equal(
        (await call(comms, 'POST', '/interviews/I02/assessment', assessment))
          .status,
        201,
      );
      assert.equal(
        (
          await call(exec, 'PATCH', '/applications/A01/result', {
            decision: 'PASS',
          })
        ).status,
        200,
      );
      assert.equal(
        (
          await call(exec, 'PATCH', '/applications/A02/result', {
            decision: 'FAIL',
          })
        ).status,
        200,
      );
      assert.deepEqual(
        await (await call(studentA, 'GET', '/applications/A01/result')).json(),
        { result: null },
      );
      assert.equal(
        (await call(exec, 'POST', results, { applicationId: 'A01' })).status,
        200,
      );
      assert.equal(
        (await call(exec, 'POST', results, { applicationId: 'A01' })).status,
        200,
      );
      assert.equal(
        (await call(studentB, 'GET', '/applications/A01/result')).status,
        404,
      );
      assert.deepEqual(
        await (await call(studentB, 'GET', '/notifications')).json(),
        { notifications: [] },
      );
      assert.deepEqual(
        await (await call(studentA, 'GET', '/applications/A02/result')).json(),
        { result: null },
      );
      const { notifications } = await (
        await call(studentA, 'GET', '/notifications')
      ).json();
      assert.deepEqual(
        notifications.map(({ applicationId, decision }) => [
          applicationId,
          decision,
        ]),
        [['A01', 'PASS']],
      );
    }),
);
