import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const require = createRequire(import.meta.url);
const output = resolve('.cache/browser-check');
const htmlFiles = [];
const screens = [
  ['campaign', 'campaign', 'Chiến dịch tuyển thành viên'],
  ['applications', 'review', 'Duyệt hồ sơ'],
  ['schedule', 'schedule', 'Lịch phỏng vấn PA3'],
];

await mkdir(output, { recursive: true });
const mock = spawn(process.execPath, ['mock/server.mjs'], {
  env: { ...process.env, PORT: '0', MOCK_MODE: 'normal' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
const stopped = once(mock, 'close');
let server;

try {
  const ready = await Promise.race([
    once(mock.stdout, 'data').then(([chunk]) => String(chunk)),
    stopped.then(() => ''),
  ]);
  const port = ready.match(/listening on (\d+)/)?.[1];
  assert.ok(port, 'Local mock must be ready before opening the browser');
  server = await preview({
    preview: {
      host: '127.0.0.1',
      port: 0,
      proxy: { '/api': `http://127.0.0.1:${port}` },
    },
  });
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE,
  });
  try {
    for (const width of [360, 768, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const failures = [];
      page.on('pageerror', (error) => failures.push(error.message));
      await page.route('**/*', (route) => {
        if (new URL(route.request().url()).origin === origin)
          return route.continue();
        failures.push(`Unexpected external request: ${route.request().url()}`);
        return route.abort();
      });

      await page.addInitScript(() =>
        localStorage.setItem(
          'clubflow-react-prototype-v1',
          JSON.stringify({
            campaign: { name: 'Obsolete PA2 data' },
            applications: [],
            assignments: [],
          }),
        ),
      );
      await page.goto(`${origin}/#/applications`);
      await page.getByRole('heading', { name: 'Đăng nhập' }).waitFor();
      await page.getByLabel('Email').fill('exec@clubflow.test');
      await page.locator('#password').fill('exec-demo');
      await page.locator('form button[type=submit]').click();
      await page.getByText('6 hồ sơ phù hợp').waitFor();

      for (const [screen, canonical, heading] of screens) {
        await page.goto(`${origin}/#/${screen}`, {
          waitUntil: 'load',
        });
        const title = page.getByRole('heading', {
          level: 1,
          name: heading,
          exact: true,
        });
        await title.waitFor();
        assert.equal(new URL(page.url()).hash, `#/pa3/${canonical}`);
        await page.reload();
        await title.waitFor();
        assert.equal(await page.getByText('Obsolete PA2 data').count(), 0);
        assert.equal(await page.locator('h1').count(), 1, screen);
        const { clientWidth, scrollWidth } = await page.evaluate(() => ({
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
        }));
        assert.equal(clientWidth, width);
        assert.ok(
          scrollWidth <= width,
          `${screen} overflows at ${width}px (${scrollWidth}px)`,
        );
        const html = resolve(output, `${screen}-${width}.html`);
        await writeFile(html, await page.content(), 'utf8');
        htmlFiles.push(html);
        await page.screenshot({
          path: resolve(output, `${screen}-${width}.png`),
          fullPage: true,
        });
      }
      await page.getByRole('link', { name: 'Duyệt hồ sơ' }).click();
      await page.getByText('6 hồ sơ phù hợp').waitFor();
      await page.goBack();
      await page.getByRole('heading', { name: 'Lịch phỏng vấn PA3' }).waitFor();
      const theme = page.getByRole('button', {
        name: 'Chuyển sang giao diện tối',
      });
      await theme.click();
      await page.reload();
      await page
        .getByRole('button', {
          name: 'Chuyển sang giao diện sáng',
          pressed: true,
        })
        .waitFor();
      await page.getByRole('button', { name: 'Đăng xuất' }).click();
      await page.goto(`${origin}/#/schedule`);
      await page.getByLabel('Email').fill('studenta@clubflow.test');
      await page.locator('#password').fill('studenta-demo');
      await page.locator('form button[type=submit]').click();
      await page.getByRole('heading', { name: 'Thông báo của tôi' }).waitFor();
      await page.goto(`${origin}/#/schedule`);
      await page
        .getByRole('alert')
        .getByText('Vai trò của bạn không có quyền mở trang này.')
        .waitFor();
      assert.deepEqual(failures, [], `browser errors at ${width}px`);
      await page.close();
    }
  } finally {
    await browser.close();
  }

  const checker = require.resolve('vnu-jar/build/dist/vnu.jar');
  execFileSync(
    'java',
    ['-jar', checker, '--errors-only', '--skip-non-html', ...htmlFiles],
    {
      stdio: 'inherit',
    },
  );
  console.log(
    `Verified ${htmlFiles.length} route/viewport combinations and rendered HTML files.`,
  );
} finally {
  if (server)
    await new Promise((done, reject) => {
      server.httpServer.close((error) => (error ? reject(error) : done()));
    });
  mock.kill();
  await stopped;
}
