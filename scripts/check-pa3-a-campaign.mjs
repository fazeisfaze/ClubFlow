import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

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
    preview: {
      host: '127.0.0.1',
      port: 0,
      proxy: { '/api': `http://127.0.0.1:${port}` },
    },
  });

  try {
    const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
    const browser = await chromium.launch({
      executablePath: process.env.BROWSER_EXECUTABLE,
      args: ['--mute-audio'],
    });
    try {
      const page = await browser.newPage({
        viewport: { width: 360, height: 900 },
      });
      await page.route('**/*', (route) =>
        new URL(route.request().url()).origin === origin
          ? route.continue()
          : route.abort(),
      );
      await page.goto(`${origin}/#/unknown-page`);
      await page
        .getByRole('heading', { name: 'Không tìm thấy trang' })
        .waitFor();
      await page.goto(`${origin}/#/pa3/campaign`);
      await page.getByLabel('Email').fill('exec@clubflow.test');
      await page.locator('#password').fill('exec-demo');
      await page.locator('form button[type=submit]').click();
      await page.getByLabel('Campaign name').fill('Winter Campaign');
      await page.getByRole('button', { name: 'Save as Draft' }).click();
      await page.getByText('Draft saved.').waitFor();
      await page.reload();
      await page.getByRole('button', { name: 'Preview Campaign' }).click();
      await page.getByRole('heading', { name: 'Winter Campaign' }).waitFor();
      await page.getByRole('button', { name: 'Publish Campaign' }).click();
      await page.getByText('Enter an opening date.').waitFor();
      assert.equal(
        await page.getByLabel('Campaign name').inputValue(),
        'Winter Campaign',
      );
      await page.getByLabel('Club', { exact: true }).fill('ClubFlow');
      await page
        .getByLabel('Description', { exact: true })
        .fill('Winter recruitment');
      await page.getByLabel('Instructions').fill('Apply online');
      await page.getByLabel('Opening date').fill('2026-11-08');
      await page.getByLabel('Closing date').fill('2026-11-09');
      await page.getByRole('button', { name: 'Add department' }).click();
      await page.getByLabel('Department name').fill('Editorial');
      await page.getByRole('button', { name: 'Add position' }).click();
      await page.getByLabel('Position title').fill('Editor');
      await page
        .getByRole('group', { name: 'Position 1' })
        .getByLabel('Description')
        .fill('Edit articles');
      await page.getByLabel('Requirements').fill('Writing skills');
      await page.getByLabel('Quota').fill('2');
      await page.getByRole('button', { name: 'Publish Campaign' }).click();
      await page.getByText('Campaign published.').waitFor();
      const editorUrl = page.url();
      const setupUrl = await page
        .getByRole('link', { name: 'Interview setup' })
        .getAttribute('href');
      assert.match(setupUrl, /campaignId=/);
      await page.getByRole('link', { name: 'Public campaign' }).click();
      await page
        .getByRole('heading', { level: 1, name: 'Winter Campaign' })
        .waitFor();
      await page.goto(editorUrl);
      await page.getByRole('button', { name: 'Close applications' }).click();
      await page.getByText('Applications closed.').waitFor();
      const output = '.cache/browser-check';
      await mkdir(output, { recursive: true });
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const { clientWidth, scrollWidth } = await page.evaluate(() => ({
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
        }));
        assert.equal(clientWidth, width);
        assert.ok(
          scrollWidth <= clientWidth,
          `Campaign editor overflows at ${width}px`,
        );
        await page.screenshot({
          path: `${output}/pa3-campaign-editor-${width}.png`,
          fullPage: true,
        });
        await writeFile(
          `${output}/pa3-campaign-editor-${width}.html`,
          await page.content(),
        );
      }
      console.log(
        'C3 browser: guarded direct route, draft save/reload, preview, publish validation, nested rows, public campaign and close passed.',
      );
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
