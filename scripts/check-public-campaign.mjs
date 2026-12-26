import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

async function publishOpenCampaign(origin, seed) {
  const login = await fetch(`${origin}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'exec@clubflow.test', password: 'exec-demo' }),
  });
  assert.equal(login.status, 200);
  const { token } = await login.json();
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const draft = await fetch(`${origin}/api/campaigns`, {
    method: 'POST', headers,
    body: JSON.stringify({
      name: seed.name,
      club: seed.club,
      description: seed.description,
      instructions: seed.instructions,
      opensAt: '2026-11-08',
      closesAt: '2026-11-09',
      departments: seed.departments.map(({ name, positions }) => ({
        name,
        positions: positions.map(({ title, description, requirements, quota }) => ({
          title, description, requirements, quota,
        })),
      })),
    }),
  });
  assert.equal(draft.status, 201);
  const { campaign } = await draft.json();
  const published = await fetch(`${origin}/api/campaigns/${campaign.id}/publish`, {
    method: 'POST', headers,
  });
  assert.equal(published.status, 200);
  return campaign;
}

const mock = spawn(process.execPath, ['mock/server.mjs'], {
  env: { ...process.env, PORT: '0', MOCK_MODE: 'normal' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
const closed = once(mock, 'close');

try {
  const output = await Promise.race([
    once(mock.stdout, 'data').then(([data]) => String(data)),
    closed.then(() => ''),
  ]);
  const port = output.match(/listening on (\d+)/)?.[1];
  assert.ok(port, 'PA3 mock must start for the browser check');
  const server = await preview({
    build: { outDir: process.env.PA3_BUILD_DIR ?? 'dist' },
    preview: { host: '127.0.0.1', port: 0, proxy: { '/api': `http://127.0.0.1:${port}` } },
  });

  try {
    const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
    const browser = await chromium.launch({
      executablePath: process.env.BROWSER_EXECUTABLE, args: ['--mute-audio'],
    });
    try {
      await mkdir('.cache/browser-check', { recursive: true });
      const page = await browser.newPage();
      await page.route('**/*', (route) => new URL(route.request().url()).origin === origin
        ? route.continue() : route.abort());
      const published = await fetch(`${origin}/api/campaigns/published`);
      assert.equal(published.status, 200);
      const { campaign: seed } = await published.json();
      assert.equal(seed.acceptingApplications, false);
      await page.goto(`${origin}/#/public`);
      await page.getByText('Chiến dịch không mở nhận hồ sơ.').waitFor();
      assert.equal(await page.locator('article').count(),
        seed.departments.flatMap(({ positions }) => positions).length);
      assert.equal(await page.getByRole('link', { name: 'Đăng nhập để ứng tuyển' }).count(),
        0, 'F1-04: a closed campaign must not offer Apply links');

      const open = await publishOpenCampaign(origin, seed);
      const communications = open.departments.flatMap(({ positions }) => positions)
        .find(({ title }) => title === 'Communications');
      assert.ok(communications);
      await page.reload();
      await page.getByText('Đang mở nhận hồ sơ').waitFor();
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${origin}/#/public`);
        await page.getByRole('heading', { level: 1, name: 'Tuyển thành viên Câu lạc bộ 2026', exact: true })
          .waitFor({ timeout: 4000 });
        assert.equal(await page.locator('h1').count(), 1);
        const comms = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Communications' }) });
        assert.match(await comms.innerText(), /2 chỉ tiêu/);
        const link = comms.getByRole('link', { name: 'Đăng nhập để ứng tuyển' });
        const signIn = new URL(await link.getAttribute('href'), origin).hash;
        const destination = new URLSearchParams(signIn.split('?')[1]).get('returnTo');
        assert.equal(destination, `/apply?${new URLSearchParams({
          campaignId: open.id, positionId: communications.id,
        })}`);
        assert.ok((await link.boundingBox()).height >= 44);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert.equal(new URL(page.url()).hash, '#/public');
        assert.equal(await page.getByText('Ban điều hành · Executive').count(), 0);
        await page.screenshot({ path: `.cache/browser-check/public-campaign-${width}.png`, fullPage: true });
        await writeFile(`.cache/browser-check/public-campaign-${width}.html`, await page.content());
      }

      let calls = 0;
      const held = Promise.withResolvers();
      await page.route('**/api/campaigns/published', (route) => {
        calls++;
        if (calls === 1) {
          held.resolve(route);
          return;
        }
        return route.fulfill({
          json: { campaign: { id: 'demo', name: 'Chiến dịch không có vị trí', departments: [],
            opensAt: '2026-10-01', closesAt: '2026-10-30' } },
        });
      });
      const initialRequest = page.waitForRequest('**/api/campaigns/published', { timeout: 4000 });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await initialRequest;
      const heldRoute = await held.promise;
      try {
        await page.getByRole('status').waitFor({ timeout: 4000 });
      } finally {
        await heldRoute.fulfill({
          status: 500, json: { error: { code: 'MOCK_ERROR', message: 'Unavailable', fields: {}, details: {} } },
        });
      }
      await page.getByRole('alert').waitFor({ timeout: 4000 });
      await page.getByRole('button', { name: 'Thử lại' }).click({ timeout: 4000 });
      await page.getByText('Chưa có vị trí tuyển dụng.').waitFor({ timeout: 4000 });
      assert.equal(calls, 2);
      console.log('C1: closed Apply, three viewports, public-only view, Apply destination, loading, Retry and empty checks passed.');
    } finally {
      await browser.close();
    }
  } finally {
    await new Promise((done) => server.httpServer.close(done));
  }
} finally {
  mock.kill();
  await closed;
}
