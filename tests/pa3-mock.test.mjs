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

// Preserved request/response fences from staging 5e9ae28, in resource order.
const baselineExamples = JSON.parse(
  readFileSync(
    new URL('./fixtures/pa3-member-b-replay.json', import.meta.url),
    'utf8',
  ),
);

function readContractExamples() {
  const examples = {};
  for (const file of readdirSync('docs/api').sort()) {
    if (!/^\d.*\.md$/.test(file)) continue;
    const doc = readFileSync(`docs/api/${file}`, 'utf8').replace(/\r\n/g, '\n');
    examples[file] = [...doc.matchAll(/```(http|sh)\n([\s\S]*?)\n```/g)];
  }
  return examples;
}

test('PA3 contract keeps the baseline assertions and pairs every draft example', () => {
  const docs = readContractExamples();
  let count = 0;
  for (const [file, blocks] of Object.entries(docs)) {
    assert.equal(blocks.length % 2, 0, file);
    let baselineIndex = 0;
    const baseline = baselineExamples[file] ?? [];
    for (let i = 0; i < blocks.length; i += 2) {
      const [, language, request] = blocks[i];
      const [, responseLanguage, response] = blocks[i + 1];
      assert.match(
        request,
        language === 'sh' ? /^curl / : /^(GET|POST|PUT|PATCH) \/api\//,
        file,
      );
      assert.equal(responseLanguage, 'http', file);
      assert.match(response, /^HTTP\/1\.1 [1-5]\d{2} /, file);
      if (
        request === baseline[baselineIndex] &&
        response === baseline[baselineIndex + 1]
      ) {
        baselineIndex += 2;
      }
      count += 1;
    }
    assert.equal(baselineIndex, baseline.length, file);
  }
  for (const file of Object.keys(baselineExamples))
    assert.ok(Object.hasOwn(docs, file), file);
  assert.equal(count, Object.hasOwn(docs, '05-applications.md') ? 44 : 22);
});

function fullReplayRequest(example, substitute) {
  const [, language, source] = example;
  const request = substitute(source);
  if (language === 'sh') {
    // Replay the documented curl form without interpreting shell code.
    const [command, ...options] = request.split(/\s+\\\n\s*/);
    const path = command.match(/^curl -sS -i "\$BASE_URL(\/api\/[^"]+)"$/)?.[1];
    assert.ok(path, command);
    const body = new FormData();
    const headers = new Headers();
    for (const option of options) {
      const match = option.match(/^(-H|--form-string|-F) '([^']+)'$/);
      assert.ok(match, option);
      const [, flag, argument] = match;
      if (flag === '-H') {
        const separator = argument.indexOf(': ');
        assert.ok(separator > 0, option);
        headers.append(
          argument.slice(0, separator),
          argument.slice(separator + 2),
        );
      } else if (flag === '--form-string') {
        const separator = argument.indexOf('=');
        assert.ok(separator > 0, option);
        body.append(
          argument.slice(0, separator),
          argument.slice(separator + 1),
        );
      } else {
        assert.equal(
          argument,
          'cv=@mock/data/sample-cv.pdf;type=application/pdf',
        );
        const pdf = new Blob([readFileSync('mock/data/sample-cv.pdf')], {
          type: 'application/pdf',
        });
        body.append('cv', pdf, 'sample-cv.pdf');
      }
    }
    return { path, method: 'POST', headers, body };
  }
  const [head, body] = request.split('\n\n');
  const [line, ...headerLines] = head.split('\n');
  const [method, path] = line.split(' ');
  const headers = new Headers();
  for (const entry of headerLines) {
    const separator = entry.indexOf(': ');
    assert.ok(separator > 0, entry);
    headers.append(entry.slice(0, separator), entry.slice(separator + 2));
  }
  return { path, method, headers, body };
}

test(
  'PA3 mock replays all 44 current contract examples',
  { skip: process.env.PA3_FULL_REPLAY !== '1', timeout: 30000 },
  () =>
    withMock('normal', async (send) => {
      const bindings = new Map();
      for (const alias of [...Object.keys(demo), 'studentB']) {
        bindings.set(
          `token:${alias}`,
          await login(
            send,
            alias.toLowerCase() === 'studentb' ? 'studentb' : alias,
          ),
        );
      }
      const substitute = (example) =>
        example.replace(/\{\{([^}]+)\}\}/g, (_placeholder, key) => {
          assert.ok(bindings.has(key), `Unbound example value: ${key}`);
          return bindings.get(key);
        });
      let executed = 0;
      for (const [file, blocks] of Object.entries(readContractExamples())) {
        for (let index = 0; index < blocks.length; index += 2) {
          const { path, ...init } = fullReplayRequest(
            blocks[index],
            substitute,
          );
          const [head, expectedBody] = blocks[index + 1][2].split('\n\n');
          const expectedType = head.match(/^Content-Type: ([^;\n]+).*$/m)?.[1];
          const response = await send(path, init);
          executed += 1;
          const label = `Example ${executed} in ${file}: ${init.method} ${path}`;
          const body = await response.text();
          assert.equal(
            response.status,
            Number(head.split(' ')[1]),
            `${label}\n${body}`,
          );
          assert.equal(
            response.headers.get('content-type')?.split(';')[0],
            expectedType,
            label,
          );
          if (expectedType === 'application/json') {
            const actual = JSON.parse(body);
            if (init.method === 'POST' && path === '/api/campaigns') {
              const department = actual.campaign?.departments?.[0];
              bindings.set('campaignId', actual.campaign?.id);
              bindings.set('departmentId', department?.id);
              bindings.set('positionId', department?.positions?.[0]?.id);
            }
            if (response.status === 201 && path.endsWith('/applications')) {
              bindings.set('applicationId', actual.application?.id);
            }
            for (const [key, id] of bindings) {
              assert.ok(
                typeof id === 'string' && id.length > 0,
                `${label} missing ${key}`,
              );
            }
            shape(
              actual,
              JSON.parse(
                substitute(expectedBody).replace(/\{…\}|\[…]|"…"|…/g, '"…"'),
              ),
            );
          } else if (expectedType === 'application/pdf') {
            assert.match(body, /^%PDF-/, label);
          } else if (expectedType === 'text/csv') {
            const expectedRows = substitute(expectedBody).split('\n');
            const actualRows = body.trimEnd().split(/\r?\n/);
            assert.equal(actualRows[0], expectedRows[0], label);
            if (path.includes('/applications.csv')) {
              assert.equal(actualRows.length, 2, label);
              assert.ok(
                actualRows[1].startsWith(expectedRows[1].replace(/…$/, '')),
                label,
              );
            }
          }
        }
      }
      assert.equal(executed, 44);
    }),
);

test(
  'PA3 mock replays contract examples in resource file order',
  { timeout: 16000 },
  () =>
    withMock('normal', async (send) => {
      const tokens = {};
      for (const alias of Object.keys(demo))
        tokens[alias] = await login(send, alias);
      let executed = 0;
      for (const [file, blocks] of Object.entries(baselineExamples)) {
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
          executed += 1;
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
      assert.equal(executed, 22);
    }),
);

test(
  'Executive review keeps filter totals, private notes and schedule revisions scoped',
  { timeout: 12000 },
  () =>
    withMock('normal', async (send) => {
      const exec = await login(send, 'exec');
      const student = await login(send, 'studentA');
      const list = '/api/campaigns/recruitment-2026/applications';
      const schedule = '/api/campaigns/recruitment-2026/schedule';
      const call = (path, method = 'GET', data, token = exec) =>
        send(path, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });
      const read = async (path) => {
        const response = await call(path);
        assert.equal(response.status, 200, path);
        return response.json();
      };
      const first = await read(`${list}?pageSize=1&sort=submittedAsc`);
      const second = await read(`${list}?page=2&pageSize=1&sort=submittedAsc`);
      assert.equal(first.summary.total, 6);
      assert.equal(first.pagination.filteredTotal, 6);
      assert.equal(first.applications.length, 1);
      assert.notEqual(first.applications[0].id, second.applications[0].id);
      const filtered = await read(`${list}?q=does-not-exist`);
      assert.deepEqual(filtered.summary, first.summary);
      assert.equal(filtered.pagination.filteredTotal, 0);
      assert.deepEqual(filtered.applications, []);
      assert.equal((await call(`${list}?page=1&page=2`)).status, 400);
      assert.equal((await call(`${list}.csv?page=1`)).status, 400);
      assert.equal((await call(list, 'GET', undefined, student)).status, 403);
      const before = await read(schedule);
      const sibling = await read('/api/applications/A02');
      const note = { note: 'Executive only' };
      assert.equal(
        (await call('/api/applications/A01/screening-note', 'PUT', note))
          .status,
        200,
      );
      assert.equal(
        (await call('/api/applications/A01', 'GET', undefined, student)).status,
        403,
      );
      const decision = { decision: 'REJECTED' };
      assert.equal(
        (await call('/api/applications/A01/screening', 'PATCH', decision))
          .status,
        200,
      );
      const after = await read(schedule);
      assert.equal(after.revision, before.revision + 1);
      assert.equal(after.stale, true);
      assert.equal(
        (await call('/api/applications/A01/screening', 'PATCH', decision))
          .status,
        200,
      );
      assert.equal((await read(schedule)).revision, after.revision);
      assert.deepEqual(await read('/api/applications/A02'), sibling);
      assert.equal(
        (await read('/api/applications/A01')).application.note,
        note.note,
      );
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
      const blocked = await call(exec, 'POST', `${schedule}/confirm`, {
        revision: 1,
      });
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
      const { revision } = await (await call(exec, 'GET', schedule)).json();
      const changed = await call(
        exec,
        'PATCH',
        '/schedules/S01/assignments/I01',
        {
          start: '09:00',
          roomId: 'room-c102',
          interviewerId: 'interviewer-mai',
        },
      );
      assert.equal(changed.status, 200);
      const stale = await call(exec, 'POST', `${schedule}/confirm`, {
        revision,
      });
      assert.equal(
        stale.status,
        409,
        'an unseen room edit must not be confirmed',
      );
      const { currentSchedule } = (await stale.json()).error.details;
      assert.equal(currentSchedule.status, 'DRAFT');
      assert.equal(
        currentSchedule.assignments.find((row) => row.applicationId === 'A01')
          .roomId,
        'room-c102',
      );
      assert.equal(
        (
          await call(exec, 'POST', `${schedule}/confirm`, {
            revision: currentSchedule.revision,
          })
        ).status,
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
      await call(exec, 'PATCH', '/applications/A01/result', {
        decision: 'FAIL',
      });
      const publish = { applicationId: 'A01', expectedDecision: 'PASS' };
      const outdated = await call(exec, 'POST', results, publish);
      assert.equal(
        outdated.status,
        409,
        'a decision other than the reviewed one must not be published',
      );
      assert.deepEqual((await outdated.json()).error.details.currentResult, {
        applicationId: 'A01',
        decision: 'FAIL',
        publishedAt: null,
      });
      assert.deepEqual(
        await (await call(studentA, 'GET', '/notifications')).json(),
        { notifications: [] },
      );
      assert.equal(
        (
          await call(exec, 'PATCH', '/applications/A01/result', {
            decision: 'PASS',
          })
        ).status,
        200,
      );
      assert.equal((await call(exec, 'POST', results, publish)).status, 200);
      assert.equal((await call(exec, 'POST', results, publish)).status, 200);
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

test(
  'PA3 generates from offset club slots and explains missing selected rooms',
  { timeout: 10000 },
  () =>
    withMock('normal', async (send) => {
      const token = await login(send, 'exec');
      const base = '/api/campaigns/recruitment-2026';
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      };
      const { setup } = await (
        await send(`${base}/interview-setup`, { headers })
      ).json();
      setup.slots = [{ id: 'offset', start: '09:10', end: '09:30' }];
      setup.interviewers = setup.interviewers.map((item) => ({
        ...item,
        slotIds: ['offset'],
      }));
      const save = () =>
        send(`${base}/interview-setup`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(setup),
        });
      async function a01() {
        const response = await send(`${base}/schedule/generate`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            date: setup.date,
            durationMinutes: 20,
            windowStart: '09:00',
            windowEnd: '11:00',
          }),
        });
        assert.equal(response.status, 200);
        return (await response.json()).assignments.find(
          (row) => row.applicationId === 'A01',
        );
      }
      assert.equal((await save()).status, 200);
      assert.equal((await a01()).start, '09:10');
      setup.selectedRoomIds = [];
      assert.equal((await save()).status, 200);
      const unassigned = await a01();
      assert.equal(unassigned.status, 'UNASSIGNED');
      assert.equal(unassigned.reason, 'Chưa chọn phòng phỏng vấn.');
    }),
);

test('Executive drafts have independent identities and empty setup', () =>
  withMock('normal', async (send) => {
    const token = await login(send, 'exec');
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
    const ids = [];
    for (const name of ['First', 'Second']) {
      const created = await send('/api/campaigns', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name }),
      });
      assert.equal(created.status, 201);
      const { campaign } = await created.json();
      ids.push(campaign.id);
      const read = await send(`/api/campaigns/${campaign.id}`, { headers });
      assert.equal(read.status, 200);
      assert.equal((await read.json()).campaign.name, name);
      const setup = await send(
        `/api/campaigns/${campaign.id}/interview-setup`,
        { headers },
      );
      assert.equal(setup.status, 200);
      assert.equal((await setup.json()).setup, null);
    }
    assert.notEqual(...ids);
    const seeded = await send(
      '/api/campaigns/recruitment-2026/interview-setup',
      { headers },
    );
    assert.equal((await seeded.json()).setup.date, '2026-11-07');
  }));

test('Executive draft replacement preserves nested IDs and rejects duplicates atomically', () =>
  withMock('normal', async (send) => {
    const headers = {
      Authorization: `Bearer ${await login(send, 'exec')}`,
      'Content-Type': 'application/json',
    };
    const created = await send('/api/campaigns', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: 'Before',
        departments: [
          { name: 'Content', positions: [{ title: 'Editor', quota: 2 }] },
        ],
      }),
    });
    assert.equal(created.status, 201);
    const { campaign } = await created.json();
    const route = `/api/campaigns/${campaign.id}`;
    const save = (input) =>
      send(route, { method: 'PUT', headers, body: JSON.stringify(input) });
    const renamed = { name: 'After', departments: campaign.departments };
    const accepted = await save(renamed);
    assert.equal(accepted.status, 200);
    assert.deepEqual(
      (await accepted.json()).campaign.departments,
      campaign.departments,
    );
    const department = campaign.departments[0];
    const refused = await save({
      name: 'Must not save',
      departments: [
        {
          ...department,
          positions: [department.positions[0], department.positions[0]],
        },
      ],
    });
    assert.equal(refused.status, 400);
    assert.ok(
      (await refused.json()).error.fields['departments[0].positions[1].id'],
    );
    const current = await send(route, { headers });
    assert.equal((await current.json()).campaign.name, 'After');
  }));

test('Campaign publication validates saved rows and preserves historical discovery by ID', () =>
  withMock('normal', async (send) => {
    const headers = {
      Authorization: `Bearer ${await login(send, 'exec')}`,
      'Content-Type': 'application/json',
    };
    const input = {
      name: 'Winter',
      club: 'ClubFlow',
      description: 'Recruit volunteers',
      instructions: 'Apply online',
      opensAt: '2026-11-08',
      closesAt: '2026-11-09',
      departments: [
        {
          name: 'Content',
          positions: [
            {
              title: 'Editor',
              description: 'Edit copy',
              requirements: 'Write clearly',
              quota: 0,
            },
          ],
        },
      ],
    };
    const create = (body) =>
      send('/api/campaigns', {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });
    const publish = (id) =>
      send(`/api/campaigns/${id}/publish`, { method: 'POST', headers });
    const discover = async () =>
      (await (await send('/api/campaigns/published')).json()).campaign;
    const { campaign } = await (await create(input)).json();
    const refused = await publish(campaign.id);
    assert.equal(refused.status, 400);
    assert.ok(
      (await refused.json()).error.fields['departments[0].positions[0].quota'],
    );
    assert.equal((await discover()).id, 'recruitment-2026');
    const position = campaign.departments[0].positions[0];
    position.quota = 1;
    const saved = await send(`/api/campaigns/${campaign.id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ ...input, departments: campaign.departments }),
    });
    assert.equal(saved.status, 200);
    const scheduleSetup = {
      date: '2026-11-10',
      durationMinutes: 20,
      slots: [],
      selectedRoomIds: [],
      interviewers: [],
    };
    const setupUrl = `/api/campaigns/${campaign.id}/interview-setup`;
    assert.equal(
      (
        await send(setupUrl, {
          method: 'PUT',
          headers,
          body: JSON.stringify(scheduleSetup),
        })
      ).status,
      200,
    );
    for (const closesAt of [null, '2026-11-10', '2026-11-11']) {
      const response = await send(`/api/campaigns/${campaign.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          ...input,
          closesAt,
          departments: campaign.departments,
        }),
      });
      assert.equal(response.status, 400);
      assert.ok((await response.json()).error.fields.closesAt);
    }
    assert.equal(
      (await (await send(setupUrl, { headers })).json()).setup.date,
      scheduleSetup.date,
    );
    assert.equal((await publish(campaign.id)).status, 200);
    const current = await discover();
    assert.equal(current.id, campaign.id);
    assert.equal(current.acceptingApplications, true);
    assert.equal(current.departments[0].positions[0].id, position.id);
    assert.equal((await publish(campaign.id)).status, 409);
    input.departments[0].positions[0].quota = 1;
    const other = (await (await create(input)).json()).campaign;
    assert.equal((await publish(other.id)).status, 409);
    assert.equal((await discover()).id, campaign.id);
    assert.equal(
      (await send('/api/campaigns/recruitment-2026', { headers })).status,
      200,
    );
    const setupPath = `/api/campaigns/${campaign.id}/interview-setup`;
    const slots = [{ id: 'winter-slot', start: '09:00', end: '09:20' }];
    const setup = {
      date: '2026-11-10',
      durationMinutes: 20,
      slots,
      selectedRoomIds: ['room-c101'],
      interviewers: [
        {
          id: 'interviewer-mai',
          positionIds: [position.id],
          slotIds: [slots[0].id],
        },
      ],
    };
    const saveSetup = (value) =>
      send(setupPath, { method: 'PUT', headers, body: JSON.stringify(value) });
    const invalidSetup = {
      ...setup,
      interviewers: [
        { ...setup.interviewers[0], positionIds: ['content-creator'] },
      ],
    };
    const rejectedSetup = await saveSetup(invalidSetup);
    assert.equal(rejectedSetup.status, 400);
    assert.ok(
      (await rejectedSetup.json()).error.fields['interviewers[0].positionIds'],
    );
    const savedSetup = await saveSetup(setup);
    assert.equal(savedSetup.status, 200);
    assert.deepEqual((await savedSetup.json()).setup, setup);
    assert.deepEqual(
      (await (await send(setupPath, { headers })).json()).setup,
      setup,
    );
    const applicantToken = await login(send, 'studentA');
    const visibleSlots = await send(`/api/campaigns/${campaign.id}/slots`, {
      headers: { Authorization: `Bearer ${applicantToken}` },
    });
    assert.equal(visibleSlots.status, 200);
    assert.deepEqual(await visibleSlots.json(), {
      date: setup.date,
      durationMinutes: 20,
      slots,
    });
    const seedSetup = await send(
      '/api/campaigns/recruitment-2026/interview-setup',
      { headers },
    );
    assert.equal((await seedSetup.json()).setup.date, '2026-11-07');
    const submit = (token) => {
      const form = new FormData();
      for (const [key, value] of Object.entries({
        positionId: position.id,
        studentName: 'Demo Applicant',
        studentId: 'DEMO-001',
        studentEmail: 'demo@example.test',
        statement: 'I want to help.',
        slotIds: JSON.stringify([slots[0].id]),
      }))
        form.set(key, value);
      form.set(
        'cv',
        new Blob(['%PDF-1.4'], { type: 'application/pdf' }),
        'sample.pdf',
      );
      return send(`/api/campaigns/${campaign.id}/applications`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
    };
    const submitted = await submit(applicantToken);
    assert.equal(submitted.status, 201);
    const application = (await submitted.json()).application;
    assert.equal(application.screeningStatus, 'SUBMITTED');
    const moved = {
      ...setup,
      slots: [{ ...slots[0], start: '10:00', end: '10:20' }],
    };
    assert.equal((await saveSetup(moved)).status, 409);
    assert.equal(
      (await saveSetup({ ...setup, date: '2026-11-11' })).status,
      409,
    );
    assert.deepEqual(
      (await (await send(setupPath, { headers })).json()).setup,
      setup,
    );
    const auth = (token) => ({ Authorization: `Bearer ${token}` });
    const mine = await send('/api/applications/mine', {
      headers: auth(applicantToken),
    });
    assert.equal(mine.status, 200);
    assert.ok(
      (await mine.json()).applications.some((row) => row.id === application.id),
    );
    const cvPath = `/api/applications/${application.id}/cv`;
    const cv = await send(cvPath, { headers: auth(applicantToken) });
    assert.equal(cv.status, 200);
    assert.match(await cv.text(), /^%PDF-/);
    assert.equal(
      (await send(cvPath, { headers: auth(await login(send, 'studentb')) }))
        .status,
      404,
    );

    const duplicate = await submit(applicantToken);
    assert.equal(duplicate.status, 409);
    assert.equal(
      (await duplicate.json()).error.details.existingApplicationId,
      application.id,
    );
    const close = (id, auth = headers) =>
      send(`/api/campaigns/${id}/demo/close-applications`, {
        method: 'POST',
        headers: auth,
      });
    assert.equal((await close(other.id)).status, 409);
    const student = await login(send, 'studentA');
    assert.equal(
      (await close(campaign.id, { Authorization: `Bearer ${student}` })).status,
      403,
    );
    for (let repeat = 0; repeat < 2; repeat += 1) {
      const response = await close(campaign.id);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), {
        campaignId: campaign.id,
        today: '2026-11-10',
      });
    }
    const closed = await discover();
    assert.equal(closed.acceptingApplications, false);
    assert.equal(closed.closesAt, '2026-11-09');
    assert.equal((await submit(await login(send, 'studentb'))).status, 409);
  }));

test(
  'Superseded confirmed campaigns reserve shared applicant, interviewer and room time',
  { timeout: 15000 },
  () =>
    withMock('normal', async (send) => {
      const executive = await login(send, 'exec');
      const applicant = await login(send, 'studentA');
      async function call(
        method,
        path,
        body,
        expected = 200,
        token = executive,
      ) {
        const response = await send(path, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            ...(body instanceof FormData
              ? {}
              : { 'Content-Type': 'application/json' }),
          },
          body: body instanceof FormData ? body : JSON.stringify(body),
        });
        const data = await response.json();
        assert.equal(
          response.status,
          expected,
          `${method} ${path}: ${JSON.stringify(data)}`,
        );
        return data;
      }

      const date = '2026-11-12';
      const setupSlots = [
        { id: 'first', start: '10:00', end: '10:20' },
        { id: 'second', start: '10:20', end: '10:40' },
      ];
      async function prepare(name, closesAt) {
        const { campaign } = await call(
          'POST',
          '/api/campaigns',
          {
            name,
            club: 'ClubFlow',
            description: 'Recruit volunteers',
            instructions: 'Apply online',
            opensAt: closesAt,
            closesAt,
            departments: [
              {
                name: 'Content',
                positions: [
                  {
                    title: 'Editor',
                    description: 'Edit copy',
                    requirements: 'Write clearly',
                    quota: 1,
                  },
                ],
              },
            ],
          },
          201,
        );
        const base = `/api/campaigns/${campaign.id}`;
        const positionId = campaign.departments[0].positions[0].id;
        await call('POST', `${base}/publish`);
        await call('PUT', `${base}/interview-setup`, {
          date,
          durationMinutes: 20,
          slots: setupSlots,
          selectedRoomIds: ['room-c101'],
          interviewers: [
            {
              id: 'interviewer-mai',
              positionIds: [positionId],
              slotIds: ['first', 'second'],
            },
          ],
        });
        const form = new FormData();
        for (const [key, value] of Object.entries({
          positionId,
          studentName: 'Demo Applicant',
          studentId: 'DEMO-001',
          studentEmail: 'demo@example.test',
          statement: 'I want to help.',
          slotIds: '["first","second"]',
        }))
          form.set(key, value);
        form.set(
          'cv',
          new Blob(['%PDF-1.4'], { type: 'application/pdf' }),
          'sample.pdf',
        );
        const { application } = await call(
          'POST',
          `${base}/applications`,
          form,
          201,
          applicant,
        );
        await call('POST', `${base}/demo/close-applications`);
        await call('PATCH', `/api/applications/${application.id}/screening`, {
          decision: 'SHORTLISTED',
        });
        return { path: `${base}/schedule`, application };
      }

      const settings = {
        date,
        durationMinutes: 20,
        windowStart: '10:00',
        windowEnd: '10:40',
      };
      const first = await prepare('First campaign', '2026-11-08');
      const firstDraft = await call('POST', `${first.path}/generate`, settings);
      const second = await prepare('Second campaign', '2026-11-09');
      const secondDraft = await call(
        'POST',
        `${second.path}/generate`,
        settings,
      );
      assert.equal(secondDraft.assignments[0].start, '10:00');
      const confirmed = await call('POST', `${first.path}/confirm`, {
        revision: firstDraft.revision,
      });
      const refusal = await call(
        'POST',
        `${second.path}/confirm`,
        { revision: secondDraft.revision },
        409,
      );
      const blocker = refusal.error.details.blockers.find(
        ({ applicationId }) => applicationId === second.application.id,
      );
      for (const kind of ['applicant', 'interviewer', 'room'])
        assert.match(blocker.reason, new RegExp(`same ${kind}`));
      const safe = await call('POST', `${second.path}/generate`, settings);
      assert.equal(safe.assignments[0].start, '10:20');
      const edited = await call(
        'PATCH',
        `/api/schedules/${safe.id}/assignments/${safe.assignments[0].id}`,
        {
          start: '10:00',
          interviewerId: 'interviewer-mai',
          roomId: 'room-c101',
        },
      );
      assert.equal(edited.assignments[0].status, 'CONFLICT');
      assert.deepEqual(
        edited.assignments[0].conflicts.map(({ kind }) => kind).sort(),
        ['applicant', 'interviewer', 'room'],
      );
      assert.deepEqual(await call('GET', first.path), confirmed);
    }),
);
