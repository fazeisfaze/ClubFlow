import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

const mode = process.env.MOCK_MODE || 'normal';
let mock;
let stopped;
async function startMock(selectedMode, port = '0') {
  mock = spawn(process.execPath, ['mock/server.mjs'], {
    env: { ...process.env, PORT: port, MOCK_MODE: selectedMode },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  stopped = once(mock, 'close');
  const output = await Promise.race([
    once(mock.stdout, 'data').then(([data]) => String(data)),
    stopped.then(() => ''),
  ]);
  const found = output.match(/listening on (\d+)/)?.[1];
  assert.ok(found, 'Mock startup failed');
  return found;
}
async function stopMock() {
  mock?.kill();
  await stopped;
}
let server;
let browser;
try {
  const port = await startMock(mode);
  server = await preview({
    preview: {
      host: '127.0.0.1',
      port: 0,
      proxy: { '/api': `http://127.0.0.1:${port}` },
    },
  });
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE,
    args: ['--mute-audio'],
  });
  const page = await browser.newPage({ acceptDownloads: true });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort(),
  );
  const button = (name) => page.getByRole('button', { name, exact: true });
  const heading = (name) => page.getByRole('heading', { name, exact: true });
  const open = (route) => page.goto(`${origin}/#/${route}`);
  async function editFromOtherView(path, data) {
    const login = await page.request.post(`${origin}/api/auth/login`, {
      data: { email: 'exec@clubflow.test', password: 'exec-demo' },
    });
    assert.equal(login.status(), 200);
    const { token } = await login.json();
    const updated = await page.request.patch(`${origin}/api${path}`, {
      data,
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(updated.status(), 200);
  }
  async function signIn(handle, destination) {
    await open(`signin?returnTo=${encodeURIComponent(`/${destination}`)}`);
    await page.getByLabel('Email').fill(`${handle}@clubflow.test`);
    await page.getByLabel('Mật khẩu').fill(`${handle}-demo`);
    await button('Đăng nhập').click();
    await page.waitForURL(`${origin}/#/${destination}`);
  }

  if (mode === 'slow') {
    const visiting = open('public');
    await page.getByRole('status').getByText('Đang tải chiến dịch…').waitFor();
    await visiting;
    await heading('Tuyển thành viên Câu lạc bộ 2026').waitFor();
    await signIn('studenta', 'pa3/mine');
    await page.getByRole('status').getByText('Đang tải dữ liệu…').waitFor();
    await page.getByText('Mã hồ sơ A01', { exact: true }).waitFor();
  } else if (mode === 'empty') {
    await signIn('exec', 'pa3/setup');
    await page.getByText('Chưa có phòng trong danh mục.').waitFor();
    await open('pa3/schedule');
    await page.getByText('Chưa có lượt phỏng vấn.').waitFor();
    await open('pa3/review');
    await page.getByText('0 hồ sơ phù hợp').waitFor();
    await page.getByText('Chiến dịch chưa có hồ sơ.').waitFor();
    await button('Đăng xuất').click();
    await signIn('studenta', 'pa3/mine');
    await page.getByText('Bạn chưa nộp hồ sơ nào.').waitFor();
  } else if (mode === 'error') {
    await signIn('exec', 'pa3/setup');
    await page.getByRole('alert').getByText('Chưa tải được dữ liệu.').waitFor();
    await open('pa3/review');
    await page.getByRole('alert').getByText('Chưa tải được dữ liệu.').waitFor();
    await stopMock();
    await startMock('normal', port);
    await button('Thử lại').click();
    await page.getByText('6 hồ sơ phù hợp').waitFor();
    assert.match(page.url(), /#\/pa3\/review$/);
    await open('pa3/setup');
    await page.getByLabel('Phòng C101', { exact: true }).waitFor();
  } else if (process.env.PA3_CHECK === 'generate') {
    await signIn('exec', 'pa3/setup');
    await page.getByLabel('Phòng C102', { exact: true }).uncheck();
    const linh = page.getByRole('group', { name: 'Thu Linh' });
    await linh.getByLabel('Communications', { exact: true }).uncheck();
    await button('Lưu thiết lập').click();
    await page.getByText('Đã lưu thiết lập.').waitFor();
    await page.reload();
    const room = page.getByLabel('Phòng C102', { exact: true });
    await room.waitFor();
    assert.equal(await room.isChecked(), false);
    assert.equal(
      await linh.getByLabel('Communications', { exact: true }).isChecked(),
      false,
    );
    await open('pa3/schedule');
    await page.getByText(/Thiết lập đã đổi/).waitFor();
    await page.getByLabel('Kết thúc khung').fill('08:00');
    await button('Tạo bản nháp').click();
    await page
      .getByText('Choose an end time that fits an interview.')
      .waitFor();
    assert.equal(await page.getByLabel('Kết thúc khung').inputValue(), '08:00');
    await page.getByLabel('Kết thúc khung').fill('11:00');
    await button('Tạo bản nháp').click();
    await page.getByText('Đã tạo bản nháp.').waitFor();
    assert.equal(await page.locator('tbody tr').count(), 5);
    assert.equal(await page.getByText(/A06 ·/).count(), 0);
    assert.equal(
      await page.getByText('Phòng C102', { exact: true }).count(),
      0,
    );
  } else {
    await mkdir('.cache/browser-check', { recursive: true });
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
    await page.setViewportSize({ width: 360, height: 800 });
    const conflict = await page
      .getByText('Trùng ứng viên: A02', { exact: true })
      .boundingBox();
    assert.ok(
      conflict?.height <= 48,
      'A draft conflict should fit on two phone lines',
    );
    const review = button('Xem xung đột A01 / A02');
    assert.ok(
      (await review.boundingBox())?.y < 800,
      'Conflict shortcut must appear on the first phone screen',
    );
    await review.click();
    assert.match(
      await page.evaluate(() => document.activeElement.textContent),
      /A01/,
    );
    await page.setViewportSize({ width: 1280, height: 900 });
    await button('Xác nhận lịch').click();
    await page
      .getByText('A01 · Trùng ứng viên: A02', { exact: true })
      .waitFor();
    await capture(null, 'Lịch phỏng vấn PA3', 'schedule-blocked');
    for (const [id, start, room] of [
      ['A02', '09:20', 'room-c101'],
      ['A04', '10:00', 'room-c102'],
    ]) {
      await button(`Sửa ${id}`).click();
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        'edit-start',
      );
      await page.getByLabel('Giờ bắt đầu').fill(start);
      await page.getByLabel('Người phỏng vấn').selectOption('interviewer-bao');
      await page.getByLabel('Phòng', { exact: true }).selectOption(room);
      await button('Cập nhật lượt').click();
      await button('Cập nhật lượt').waitFor({ state: 'hidden' });
    }
    await button('Lưu bản nháp').click();
    await page.getByText('Đã lưu bản nháp.').waitFor();
    await page
      .getByText('Đã xếp đủ lượt. Xác nhận sẽ kiểm tra lịch lần cuối.')
      .waitFor();
    await editFromOtherView('/schedules/S01/assignments/I01', {
      start: '09:00',
      interviewerId: 'interviewer-mai',
      roomId: 'room-c102',
    });
    await button('Xác nhận lịch').click();
    await page
      .getByText('Lịch đã thay đổi. Kiểm tra bản mới trước khi xác nhận lại.')
      .waitFor();
    assert.match(
      await page.getByRole('row').filter({ hasText: 'A01 ·' }).innerText(),
      /C102/,
    );
    await button('Sửa A01').click();
    await page.getByLabel('Phòng', { exact: true }).selectOption('room-c101');
    await button('Cập nhật lượt').click();
    await button('Cập nhật lượt').waitFor({ state: 'hidden' });
    await button('Xác nhận lịch').click();
    await page.getByText('Lịch đã xác nhận.', { exact: true }).waitFor();
    await page.getByText('Xem lịch đã chốt hoặc tải bản CSV.').waitFor();
    assert.equal(await button('Sửa A02').count(), 0);
    assert.equal(
      await page.getByRole('columnheader', { name: 'Trạng thái' }).count(),
      0,
    );
    assert.match(
      await page.getByRole('row').filter({ hasText: 'A02 ·' }).innerText(),
      /09:20–09:40/,
    );
    const downloaded = page.waitForEvent('download');
    await button('Tải CSV').click();
    assert.equal(
      (await downloaded).suggestedFilename(),
      'clubflow-schedule.csv',
    );

    async function capture(route, title, key) {
      if (route) await open(route);
      await heading(title).waitFor();
      await page
        .locator('main article, main table, main form')
        .first()
        .waitFor();
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${key}: overflow at ${width}`,
        );
        await page.screenshot({
          path: `.cache/browser-check/pa3-${key}-${width}.png`,
          fullPage: true,
        });
        await writeFile(
          `.cache/browser-check/pa3-${key}-${width}.html`,
          await page.content(),
        );
      }
    }
    await capture('pa3/setup', 'Thiết lập phỏng vấn', 'setup');
    await capture('pa3/schedule', 'Lịch phỏng vấn PA3', 'schedule');
    await button('Đăng xuất').click();
    await signIn('int-content', 'pa3/interviews');
    await capture('pa3/interviews', 'Lịch phỏng vấn được giao', 'interviews');
    assert.equal(await page.getByText(/A02 ·/).count(), 0);
    await page.getByRole('link', { name: /A01 ·/ }).click();
    const cv = page.waitForEvent('download');
    await button('Tải CV mẫu').click();
    assert.equal((await cv).suggestedFilename(), 'CV-A01.pdf');
    await page
      .getByLabel('Nhận xét')
      .fill('Có ví dụ phù hợp và phản hồi rõ ràng.');
    await button('Gửi đánh giá').click();
    await page.getByText('Có ví dụ phù hợp và phản hồi rõ ràng.').waitFor();
    await page
      .locator('article')
      .filter({ hasText: 'A01 ·' })
      .getByText('Đã đánh giá', { exact: true })
      .waitFor();

    await button('Đăng xuất').click();
    await signIn('int-comms', 'pa3/interviews');
    await open('pa3/interviews/I01');
    await page.getByText('Không tìm thấy buổi phỏng vấn được giao.').waitFor();
    await open('pa3/schedule');
    await page
      .getByText('Vai trò của bạn không có quyền mở trang này.')
      .waitFor();
    await open('pa3/interviews');
    await page.getByRole('link', { name: /A02 ·/ }).click();
    await page
      .getByLabel('Nhận xét')
      .fill('Đánh giá riêng cho Communications.');
    await button('Gửi đánh giá').click();
    await page.getByText('Đánh giá riêng cho Communications.').waitFor();
    await button('Đăng xuất').click();
    await signIn('exec', 'pa3/results');
    for (const [id, value] of [
      ['A01', 'PASS'],
      ['A02', 'FAIL'],
    ]) {
      await page.getByLabel(`Quyết định ${id}`).selectOption(value);
      await button(`Lưu ${id}`).click();
      await button(`Công bố ${id}`).waitFor();
    }
    await editFromOtherView('/applications/A01/result', { decision: 'FAIL' });
    await button('Công bố A01').click();
    await page
      .getByText('Quyết định đã thay đổi. Kiểm tra lại trước khi công bố.')
      .waitFor();
    assert.equal(await page.getByLabel('Quyết định A01').inputValue(), 'FAIL');
    await page.getByLabel('Quyết định A01').selectOption('PASS');
    await button('Lưu A01').click();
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
    await button('Đăng xuất').click();
    await signIn('studentb', 'pa3/notifications');
    await page.getByText('Bạn chưa có thông báo.').waitFor();
    await open('pa3/result/A01');
    await page.getByText('Không tìm thấy hồ sơ.').waitFor();
  }
  assert.deepEqual(errors, []);
  console.log(`PA3 browser check passed: ${process.env.PA3_CHECK || mode}.`);
} finally {
  await browser?.close();
  if (server) await new Promise((done) => server.httpServer.close(done));
  await stopMock();
}
