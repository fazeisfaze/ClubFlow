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
      await page.getByRole('link', { name: 'Interview setup' }).click();
      await page.getByLabel('Ngày phỏng vấn').fill('2026-11-10');
      await page.getByRole('button', { name: 'Thêm khung giờ' }).click();
      await page.getByLabel('Bắt đầu 1').fill('09:00');
      await page.getByLabel('Kết thúc 1').fill('09:20');
      await page.getByRole('checkbox', { name: 'Phòng C101' }).check();
      const mai = page.getByRole('group', { name: 'Ngọc Mai' });
      await mai.getByRole('checkbox', { name: 'Editor' }).check();
      await mai.getByRole('checkbox', { name: '09:00 – 09:20' }).check();
      await page.getByRole('button', { name: 'Lưu thiết lập' }).click();
      await page.getByText('Đã lưu thiết lập.').waitFor();
      await page.goto(editorUrl);
      await page.getByRole('link', { name: 'Public campaign' }).click();
      await page
        .getByRole('heading', { level: 1, name: 'Winter Campaign' })
        .waitFor();
      const applicant = await browser.newPage({
        viewport: { width: 360, height: 900 },
      });
      await applicant.goto(`${origin}/#/public`);
      await applicant
        .getByRole('link', { name: 'Đăng nhập để ứng tuyển' })
        .click();
      await applicant.getByLabel('Email').fill('studenta@clubflow.test');
      await applicant.locator('#password').fill('studenta-demo');
      await applicant.locator('form button[type=submit]').click();
      await applicant.getByLabel('Họ và tên').fill('An Nguyễn');
      await applicant.getByLabel('Mã sinh viên').fill('DEMO-001');
      await applicant
        .getByLabel('Email liên hệ')
        .fill('studenta@clubflow.test');
      await applicant
        .getByLabel('Lý do ứng tuyển')
        .fill('I want to help the club.');
      await applicant.getByRole('checkbox', { name: '09:00–09:20' }).check();
      await applicant.getByLabel('CV mẫu').setInputFiles({
        name: 'notes.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('demo'),
      });
      await applicant.getByRole('button', { name: 'Gửi hồ sơ' }).click();
      await applicant
        .getByText('Chọn tệp PDF với dung lượng tối đa 5 MB.')
        .waitFor();
      assert.equal(
        await applicant.getByLabel('Họ và tên').inputValue(),
        'An Nguyễn',
      );
      assert.ok(
        await applicant
          .getByRole('checkbox', { name: '09:00–09:20' })
          .isChecked(),
      );
      await applicant
        .getByLabel('CV mẫu')
        .setInputFiles('mock/data/sample-cv.pdf');
      await applicant.getByRole('button', { name: 'Gửi hồ sơ' }).click();
      await applicant.getByText('Đã gửi hồ sơ.').waitFor();
      assert.match(applicant.url(), /#\/pa3\/mine\?applicationId=/);
      const submittedId = new URLSearchParams(
        applicant.url().split('?')[1],
      ).get('applicationId');
      await applicant.reload();
      await applicant.getByRole('heading', { name: 'Editor' }).waitFor();
      await page.goto(editorUrl);
      await page.getByRole('button', { name: 'Close applications' }).click();
      await page.getByText('Applications closed.').waitFor();
      await page.getByRole('link', { name: 'Duyệt hồ sơ' }).click();
      await page.getByLabel('Tìm hồ sơ').fill('DEMO-001');
      await page.getByText('1 hồ sơ phù hợp').waitFor();
      await page.getByRole('button', { name: 'Xem hồ sơ An Nguyễn' }).click();
      await page
        .getByLabel('Ghi chú nội bộ')
        .fill('Relevant editorial experience.');
      await page.getByRole('button', { name: 'Lưu ghi chú' }).click();
      await page.getByText('Đã lưu ghi chú.').waitFor();
      await page.getByRole('button', { name: 'Shortlist' }).click();
      await page.getByText('Đã đưa vào danh sách phỏng vấn.').waitFor();
      await page.getByRole('button', { name: 'Đóng', exact: true }).click();
      await page.getByLabel('Trạng thái').selectOption('SHORTLISTED');
      await page.getByText('1 hồ sơ phù hợp').waitFor();
      const csv = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Xuất CSV hồ sơ' }).click();
      assert.equal((await csv).suggestedFilename(), 'application-review.csv');
      await page.getByRole('link', { name: 'Xếp lịch' }).click();
      await page.getByRole('button', { name: 'Tạo bản nháp' }).click();
      await page.getByText('Đã tạo bản nháp.').waitFor({ timeout: 5000 });
      await page.getByRole('button', { name: 'Xác nhận lịch' }).click();
      await page.getByText('Lịch đã xác nhận.', { exact: true }).waitFor();
      await applicant.reload();
      await applicant.getByText(/Phỏng vấn ngày .*09:00–09:20/).waitFor();
      await applicant.getByText('Chưa công bố kết quả.').first().waitFor();
      await page
        .getByRole('button', { name: 'Kết thúc phỏng vấn mẫu' })
        .click();
      await page.getByText('Đã kết thúc buổi phỏng vấn mẫu.').waitFor();
      const interviewer = await browser.newPage({
        viewport: { width: 360, height: 900 },
      });
      await interviewer.goto(`${origin}/#/pa3/interviews`);
      await interviewer.getByLabel('Email').fill('int-content@clubflow.test');
      await interviewer.locator('#password').fill('int-content-demo');
      await interviewer.locator('form button[type=submit]').click();
      await interviewer
        .getByRole('link', { name: `${submittedId} · An Nguyễn` })
        .click();
      const cv = interviewer.waitForEvent('download');
      await interviewer.getByRole('button', { name: 'Tải CV mẫu' }).click();
      assert.equal((await cv).suggestedFilename(), `CV-${submittedId}.pdf`);
      await interviewer
        .getByLabel('Nhận xét')
        .fill('Clear editorial experience.');
      await interviewer.getByRole('button', { name: 'Gửi đánh giá' }).click();
      await interviewer.getByText('Đánh giá đã gửi').waitFor();
      await interviewer.close();
      await page.getByRole('link', { name: 'Kết quả' }).click();
      await page.getByLabel(`Quyết định ${submittedId}`).selectOption('PASS');
      await page.getByRole('button', { name: `Lưu ${submittedId}` }).click();
      await page
        .getByRole('button', { name: `Công bố ${submittedId}` })
        .click();
      await page.getByText(`Đã công bố ${submittedId}.`).waitFor();
      await applicant.getByRole('link', { name: 'Thông báo' }).click();
      await applicant
        .getByRole('link', { name: `Mở hồ sơ ${submittedId}` })
        .click();
      await applicant.getByText('Đạt', { exact: true }).waitFor();
      await applicant.getByRole('link', { name: 'Hồ sơ của tôi' }).click();
      await applicant.getByText('Kết quả Đạt', { exact: true }).waitFor();
      await applicant.close();
      await page.goto(editorUrl);
      await page.getByLabel('Campaign name').waitFor();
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
        'PA3 browser: new campaign through application, screening, confirmation, interview, published result and owned notice passed.',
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
