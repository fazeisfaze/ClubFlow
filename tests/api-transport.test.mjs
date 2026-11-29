import assert from 'node:assert/strict';
import test from 'node:test';

const transport = await import('../client/src/lib/api/request.mjs').catch((error) => {
  if (error.code === 'ERR_MODULE_NOT_FOUND' && error.url?.endsWith('/client/src/lib/api/request.mjs')) {
    return {};
  }
  throw error;
});

function makeRequest(fetchImpl) {
  assert.equal(typeof transport.createApiClient, 'function', 'M01 must expose a request transport');
  return transport.createApiClient({ fetchImpl });
}

test('M01 sends JSON with the caller token and returns nested empty lists intact', async () => {
  const request = makeRequest(async (path, init) => {
    assert.equal(path, '/api/example?limit=2');
    assert.equal(init.headers.get('Authorization'), 'Bearer demo');
    assert.equal(init.headers.get('Content-Type'), 'application/json');
    assert.equal(init.redirect, 'error');
    assert.deepEqual(JSON.parse(init.body), { answer: 42 });
    return Response.json({ example: { items: [] } });
  });
  assert.deepEqual(await request('/api/example?limit=2', {
    token: 'demo', method: 'POST', body: { answer: 42 },
  }), { example: { items: [] } });
});

test('M01 rejects off-origin and normalized paths outside the API before fetching', async () => {
  let calls = 0;
  const request = makeRequest(async () => { calls++; return Response.json({}); });
  for (const path of ['https://example.test/api/item', '//example.test/api/item', '/api/../other',
    '/api/%2e%2e/other', '/api/items#fragment', '/api\\\\outside', '/api/%2Foutside']) {
    await assert.rejects(request(path, { token: 'demo' }), TypeError);
  }
  assert.equal(calls, 0);
});

test('M01 passes multipart bodies through and leaves the boundary to the browser', async () => {
  const form = new FormData();
  form.set('name', 'Example');
  const request = makeRequest(async (_path, init) => {
    assert.equal(init.body, form);
    assert.equal(init.headers.has('Content-Type'), false);
    assert.equal(init.headers.has('Authorization'), false);
    return new Response(null, { status: 204 });
  });
  assert.equal(await request('/api/example', { method: 'POST', body: form }), null);
});

test('M01 retains a JSON field error and does not repeat a failed request', async () => {
  let calls = 0;
  const request = makeRequest(async () => {
    calls++;
    return Response.json({ error: {
      code: 'VALIDATION_ERROR', message: 'Check the fields.', fields: { name: 'Required' },
      details: { hint: 'Example' },
    } }, { status: 400 });
  });
  await assert.rejects(request('/api/example', { method: 'POST' }), {
    status: 400, code: 'VALIDATION_ERROR', fields: { name: 'Required' }, details: { hint: 'Example' },
  });
  assert.equal(calls, 1);
});

test('M01 keeps a protected PDF binary and forwards cancellation', async () => {
  const controller = new AbortController();
  const request = makeRequest(async (_path, init) => {
    assert.equal(init.signal, controller.signal);
    assert.equal(init.headers.get('Authorization'), 'Bearer demo');
    return new Response('%PDF-1.4', { headers: { 'Content-Type': 'application/pdf' } });
  });
  const pdf = await request('/api/example.pdf', {
    responseType: 'blob', token: 'demo', signal: controller.signal,
  });
  assert.equal(pdf.type, 'application/pdf');
  assert.equal(await pdf.text(), '%PDF-1.4');
});

test('M01 preserves HTTP status if an upstream error response is not JSON', async () => {
  const request = makeRequest(async () => new Response('proxy unavailable', { status: 500 }));
  await assert.rejects(request('/api/example'), { status: 500, code: 'HTTP_ERROR', fields: {} });
});

test('M01 allows explicit recovery when an unchanged session retries a failed read', async () => {
  let available = false;
  let calls = 0;
  const request = makeRequest(async (_path, init) => {
    assert.equal(init.headers.get('Authorization'), 'Bearer demo');
    calls++;
    if (available) return Response.json({ items: [1] });
    return Response.json({ error: { code: 'MOCK_ERROR', message: 'Unavailable' } }, { status: 500 });
  });
  await assert.rejects(request('/api/example', { token: 'demo' }), { status: 500 });
  assert.equal(calls, 1);
  available = true;
  assert.deepEqual(await request('/api/example', { token: 'demo' }), { items: [1] });
  assert.equal(calls, 2);
});
