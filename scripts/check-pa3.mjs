import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

const mock = spawn(process.execPath, ['mock/server.mjs'], {
  env: { ...process.env, PORT: '0', MOCK_MODE: 'normal' }, stdio: ['ignore', 'pipe', 'inherit'],
});
const stopped = once(mock, 'close');
let server;
let browser;
try {
  const output = await Promise.race([once(mock.stdout, 'data').then(([data]) => String(data)), stopped.then(() => '')]);
  const port = output.match(/listening on (\d+)/)?.[1];
  assert.ok(port, 'Mock startup failed');
  server = await preview({ preview: { host: '127.0.0.1', port: 0, proxy: { '/api': `http://127.0.0.1:${port}` } } });
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE, args: ['--mute-audio'] });
  const page = await browser.newPage({ acceptDownloads: true });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const button = (name) => page.getByRole('button', { name, exact: true });
  const heading = (name) => page.getByRole('heading', { name, exact: true });
  const open = (route) => page.goto(`${origin}/#/${route}`);
  async function signIn(handle, destination) {
    await open(`signin?returnTo=${encodeURIComponent(`/${destination}`)}`);
    await page.getByLabel('Email').fill(`${handle}@clubflow.test`);
    await page.getByLabel('Mật khẩu').fill(`${handle}-demo`);
    await button('Đăng nhập').click();
    await page.waitForURL(`${origin}/#/${destination}`);
  }

  await open('pa3/schedule');
  await heading('Đăng nhập').waitFor();
  await signIn('exec', 'pa3/setup');
  await heading('Thiết lập phỏng vấn').waitFor();
  await page.getByLabel('Phòng C101', { exact: true }).waitFor();
  await button('Lưu thiết lập').click();
  await page.getByText('Đã lưu thiết lập.').waitFor();
  await open('pa3/schedule');
  await heading('Lịch phỏng vấn PA3').waitFor();
  await page.getByText('Trùng ứng viên: A02', { exact: true }).waitFor();
  await button('Xác nhận lịch').click();
  await page.getByText('Overlaps A02 for the same applicant.', { exact: false }).waitFor();
  for (const [id, start, room] of [['A02', '09:20', 'room-c101'], ['A04', '10:00', 'room-c102']]) {
    await button(`Sửa ${id}`).click();
    await page.getByLabel('Giờ bắt đầu').fill(start);
    await page.getByLabel('Người phỏng vấn').selectOption('interviewer-bao');
    await page.getByLabel('Phòng', { exact: true }).selectOption(room);
    await button('Cập nhật lượt').click();
    await button('Cập nhật lượt').waitFor({ state: 'hidden' });
  }
  await button('Lưu bản nháp').click();
  await page.getByText('Đã lưu bản nháp.').waitFor();
  await button('Xác nhận lịch').click();
  await page.getByText('Lịch đã xác nhận.', { exact: true }).waitFor();
  assert.equal(await button('Sửa A02').count(), 0);
  const downloaded = page.waitForEvent('download');
  await button('Tải CSV').click();
  assert.equal((await downloaded).suggestedFilename(), 'clubflow-schedule.csv');

  await mkdir('.cache/browser-check', { recursive: true });
  async function capture(route, title, key) {
    await open(route);
    await heading(title).waitFor();
    await page.locator('main article, main table, main form').first().waitFor();
    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${key}: overflow at ${width}`);
      await page.screenshot({ path: `.cache/browser-check/pa3-${key}-${width}.png`, fullPage: true });
      await writeFile(`.cache/browser-check/pa3-${key}-${width}.html`, await page.content());
    }
  }
  await capture('pa3/setup', 'Thiết lập phỏng vấn', 'setup');
  await capture('pa3/schedule', 'Lịch phỏng vấn PA3', 'schedule');
  await button('Đăng xuất').click();
  await signIn('int-content', 'pa3/interviews');
  await capture('pa3/interviews', 'Lịch phỏng vấn được giao', 'interviews');
  assert.equal(await page.getByText(/A02 ·/).count(), 0);
  await page.getByRole('link', { name: /A01 ·/ }).click();
  await page.getByLabel('Nhận xét').fill('Có ví dụ phù hợp và phản hồi rõ ràng.');
  await button('Gửi đánh giá').click();
  await page.getByText('Có ví dụ phù hợp và phản hồi rõ ràng.').waitFor();

  await button('Đăng xuất').click();
  await signIn('int-comms', 'pa3/interviews');
  await page.getByRole('link', { name: /A02 ·/ }).click();
  await page.getByLabel('Nhận xét').fill('Đánh giá riêng cho Communications.');
  await button('Gửi đánh giá').click();
  await page.getByText('Đánh giá riêng cho Communications.').waitFor();
  await button('Đăng xuất').click();
  await signIn('exec', 'pa3/results');
  for (const [id, value] of [['A01', 'PASS'], ['A02', 'FAIL']]) {
    await page.getByLabel(`Quyết định ${id}`).selectOption(value);
    await button(`Lưu ${id}`).click();
    await button(`Công bố ${id}`).waitFor();
  }
  await button('Công bố A01').click();
  await page.getByText('Đã công bố A01.', { exact: true }).waitFor();
  await capture('pa3/results', 'Kết quả tuyển thành viên', 'results');
  await button('Đăng xuất').click();
  await signIn('studenta', 'pa3/notifications');
  await capture('pa3/notifications', 'Thông báo của tôi', 'notifications');
  assert.equal(await page.getByText(/A02 ·/).count(), 0);
  await page.getByRole('link', { name: 'Mở hồ sơ A01' }).click();
  await page.getByText('Đạt', { exact: true }).waitFor();
  await open('pa3/result/A02');
  await page.getByText('Chưa công bố kết quả.').waitFor();
  assert.deepEqual(errors, []);
  console.log('PA3: setup, schedule repair/lock/CSV, scoped assessments and A01-only publication passed.');
} finally {
  await browser?.close();
  if (server) await new Promise((done) => server.httpServer.close(done));
  mock.kill();
  await stopped;
}
