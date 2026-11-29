import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const require = createRequire(import.meta.url);
const output = resolve('.cache/browser-check');
const htmlFiles = [];
const screens = [
  ['campaign', 'Tạo chiến dịch tuyển thành viên'],
  ['applications', 'Duyệt hồ sơ ứng tuyển'],
  ['schedule', 'Xếp lịch phỏng vấn'],
];

await mkdir(output, { recursive: true });
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;

try {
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

      for (const [screen, heading] of screens) {
        await page.goto(`${origin}/#/${screen}`, {
          waitUntil: 'load',
        });
        const title = page.getByRole('heading', {
          level: 1,
          name: heading,
          exact: true,
        });
        await title.waitFor();
        assert.equal(await page.locator('h1').count(), 1, screen);
        const scrollWidth = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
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
  await new Promise((done, reject) => {
    server.httpServer.close((error) => (error ? reject(error) : done()));
  });
}
