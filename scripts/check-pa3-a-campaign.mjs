import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { preview } from 'vite';

const evidenceDir = '.cache/pa3-integrated';
const htmlFiles = [];
const require = createRequire(import.meta.url);

async function capture(page, screen) {
  await mkdir(evidenceDir, { recursive: true });
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const { clientWidth, scrollWidth } = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    assert.equal(clientWidth, width);
    assert.ok(scrollWidth <= clientWidth, `${screen} overflows at ${width}px`);
    assert.equal(await page.locator('h1').count(), 1, screen);
    if (width === 360) {
      const shortTargets = await page
        .locator('button, a[href]')
        .evaluateAll((nodes) =>
          nodes
            .filter((node) => {
              const height = node.offsetHeight;
              return height > 0 && height < 44;
            })
            .map((node) => node.textContent.trim()),
        );
      assert.deepEqual(
        shortTargets,
        [],
        `${screen} has tap targets below 44 px`,
      );
    }
    const path = `${evidenceDir}/${screen}-${width}`;
    await page.screenshot({ path: `${path}.png`, fullPage: true });
    await writeFile(`${path}.html`, await page.content());
    htmlFiles.push(`${path}.html`);
  }
  await page.setViewportSize({ width: 360, height: 900 });
}

async function fillApplication(page) {
  await page.getByLabel('Họ và tên').fill('An Nguyễn');
  await page.getByLabel('Mã sinh viên').fill('DEMO-001');
  await page.getByLabel('Email liên hệ').fill('studenta@clubflow.test');
  await page.getByLabel('Lý do ứng tuyển').fill('I want to help the club.');
  await page.getByRole('checkbox', { name: '09:00–09:20' }).check();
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
      await page.getByLabel('Tên chiến dịch').fill('Winter Campaign');
      await page.getByRole('button', { name: 'Lưu bản nháp' }).click();
      await page.getByText('Đã lưu bản nháp.').waitFor();
      await page.reload();
      await page.getByRole('button', { name: 'Xem trước chiến dịch' }).click();
      await page.getByRole('heading', { name: 'Winter Campaign' }).waitFor();
      await page.getByRole('button', { name: 'Công bố chiến dịch' }).click();
      await page.getByText('Enter an opening date.').waitFor();
      assert.equal(
        await page.getByLabel('Tên chiến dịch').inputValue(),
        'Winter Campaign',
      );
      await page.getByLabel('Câu lạc bộ', { exact: true }).fill('ClubFlow');
      await page
        .getByLabel('Mô tả', { exact: true })
        .fill('Winter recruitment');
      await page.getByLabel('Hướng dẫn ứng tuyển').fill('Apply online');
      await page.getByLabel('Ngày mở nhận hồ sơ').fill('2026-11-08');
      await page.getByLabel('Ngày đóng nhận hồ sơ').fill('2026-11-09');
      await page.getByRole('button', { name: 'Thêm ban' }).click();
      await page.getByLabel('Tên ban').fill('Editorial');
      await page.getByRole('button', { name: 'Thêm vị trí' }).click();
      await page.getByLabel('Tên vị trí').fill('Editor');
      await page
        .getByRole('group', { name: 'Vị trí 1' })
        .getByLabel('Mô tả')
        .fill('Edit articles');
      await page.getByLabel('Yêu cầu').fill('Writing skills');
      await page.getByLabel('Chỉ tiêu').fill('2');
      await page.getByRole('button', { name: 'Thêm vị trí' }).click();
      const designer = page.getByRole('group', { name: 'Vị trí 2' });
      await designer.getByLabel('Tên vị trí').fill('Designer');
      await designer.getByLabel('Mô tả').fill('Design club posters');
      await designer.getByLabel('Yêu cầu').fill('Design skills');
      await designer.getByLabel('Chỉ tiêu').fill('1');
      await page.getByRole('button', { name: 'Công bố chiến dịch' }).click();
      await page.getByText('Đã công bố chiến dịch.').waitFor();
      const editorUrl = page.url();
      const setupUrl = await page
        .getByRole('link', { name: 'Thiết lập phỏng vấn' })
        .getAttribute('href');
      assert.match(setupUrl, /campaignId=/);
      await page.getByRole('link', { name: 'Thiết lập phỏng vấn' }).click();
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
      await capture(page, 'setup');
      await page.goto(editorUrl);
      await page.getByRole('link', { name: 'Trang công khai' }).click();
      await page
        .getByRole('heading', { level: 1, name: 'Winter Campaign' })
        .waitFor();
      const applicant = await browser.newPage({
        viewport: { width: 360, height: 900 },
      });
      await applicant.goto(`${origin}/#/public`);
      await applicant
        .locator('article')
        .filter({
          has: applicant.getByRole('heading', { name: 'Editor', exact: true }),
        })
        .getByRole('link', { name: 'Đăng nhập để ứng tuyển' })
        .click();
      await applicant.getByLabel('Email').waitFor();
      await capture(applicant, 'signin');
      await applicant.getByLabel('Email').fill('studenta@clubflow.test');
      await applicant.locator('#password').fill('studenta-demo');
      await applicant.locator('form button[type=submit]').click();
      await fillApplication(applicant);
      const applyUrl = applicant.url();
      await applicant.getByLabel('CV mẫu').setInputFiles({
        name: 'notes.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('demo'),
      });
      await applicant.getByRole('button', { name: 'Gửi hồ sơ' }).click();
      await applicant
        .getByText('Chọn tệp PDF với dung lượng tối đa 5 MB.')
        .waitFor();
      await capture(applicant, 'apply');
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
      await applicant.goto(applyUrl);
      await fillApplication(applicant);
      await applicant
        .getByLabel('CV mẫu')
        .setInputFiles('mock/data/sample-cv.pdf');
      await applicant.getByRole('button', { name: 'Gửi hồ sơ' }).click();
      await applicant.getByText('Hồ sơ đã nộp cho vị trí này.').waitFor();
      assert.equal(
        new URLSearchParams(applicant.url().split('?')[1]).get('applicationId'),
        submittedId,
      );
      await applicant.goto(`${origin}/#/public`);
      await applicant
        .locator('article')
        .filter({ hasText: 'Designer' })
        .getByRole('link', { name: 'Ứng tuyển' })
        .click();
      await fillApplication(applicant);
      await applicant
        .getByLabel('CV mẫu')
        .setInputFiles('mock/data/sample-cv.pdf');
      await applicant.getByRole('button', { name: 'Gửi hồ sơ' }).click();
      await applicant.getByText('Đã gửi hồ sơ.').waitFor();
      const siblingId = new URLSearchParams(applicant.url().split('?')[1]).get(
        'applicationId',
      );
      assert.notEqual(siblingId, submittedId);
      const lateApplicant = await browser.newPage({
        viewport: { width: 360, height: 900 },
      });
      await lateApplicant.goto(applyUrl);
      await lateApplicant.getByLabel('Email').fill('studentb@clubflow.test');
      await lateApplicant.locator('#password').fill('studentb-demo');
      await lateApplicant.locator('form button[type=submit]').click();
      await fillApplication(lateApplicant);
      await lateApplicant.getByLabel('Họ và tên').fill('Bảo Trần');
      await lateApplicant.getByLabel('Mã sinh viên').fill('DEMO-002');
      await lateApplicant
        .getByLabel('Email liên hệ')
        .fill('studentb@clubflow.test');
      await lateApplicant
        .getByLabel('CV mẫu')
        .setInputFiles('mock/data/sample-cv.pdf');
      await page.goto(editorUrl);
      await page.getByRole('button', { name: 'Đóng nhận hồ sơ' }).click();
      await page.getByText('Đã đóng nhận hồ sơ.').waitFor();
      await lateApplicant.getByRole('button', { name: 'Gửi hồ sơ' }).click();
      await lateApplicant
        .getByText('This campaign is no longer accepting applications.')
        .waitFor();
      assert.equal(
        await lateApplicant.getByLabel('Họ và tên').inputValue(),
        'Bảo Trần',
      );
      assert.ok(
        await lateApplicant
          .getByRole('checkbox', { name: '09:00–09:20' })
          .isChecked(),
      );
      assert.equal(
        await lateApplicant
          .locator('#cv')
          .evaluate((input) => input.files[0].name),
        'sample-cv.pdf',
      );
      await lateApplicant.close();
      await page.getByRole('link', { name: 'Duyệt hồ sơ' }).click();
      await page.getByLabel('Tìm hồ sơ').fill('DEMO-001');
      await page.getByText('2 hồ sơ phù hợp').waitFor();
      await capture(page, 'review');
      await page.getByLabel('Vị trí').selectOption({ label: 'Designer' });
      await page.getByText('1 hồ sơ phù hợp').waitFor();
      await page.getByRole('button', { name: 'Xem hồ sơ An Nguyễn' }).click();
      await page.getByRole('button', { name: 'Từ chối', exact: true }).click();
      await page.getByText('Đã loại hồ sơ.').waitFor();
      await page.getByRole('button', { name: 'Đóng', exact: true }).click();
      await page.getByLabel('Vị trí').selectOption({ label: 'Editor' });
      await page.getByText('1 hồ sơ phù hợp').waitFor();
      await page.getByRole('button', { name: 'Xem hồ sơ An Nguyễn' }).click();
      await page
        .getByLabel('Ghi chú nội bộ')
        .fill('Relevant editorial experience.');
      await page.getByRole('button', { name: 'Lưu ghi chú' }).click();
      await page.getByText('Đã lưu ghi chú.').waitFor();
      await capture(page, 'review-detail');
      await page.getByRole('button', { name: 'Chọn phỏng vấn' }).click();
      await page.getByText('Đã đưa vào danh sách phỏng vấn.').waitFor();
      await page.getByRole('button', { name: 'Đóng', exact: true }).click();
      await page.getByLabel('Trạng thái').selectOption('SHORTLISTED');
      await page.getByText('1 hồ sơ phù hợp').waitFor();
      const csv = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Xuất CSV hồ sơ' }).click();
      assert.equal((await csv).suggestedFilename(), 'application-review.csv');
      const token = await page.evaluate(
        () => JSON.parse(sessionStorage.getItem('clubflow-pa3-session')).token,
      );
      const seedUrl = `${origin}/api/campaigns/recruitment-2026/schedule`;
      const headers = { Authorization: `Bearer ${token}` };
      const beforeSeed = await (
        await page.request.get(seedUrl, { headers })
      ).json();
      await page.getByRole('link', { name: 'Xếp lịch' }).click();
      await page.getByRole('button', { name: 'Tạo bản nháp' }).click();
      await page.getByText('Đã tạo bản nháp.').waitFor({ timeout: 5000 });
      assert.equal(
        await page.getByText(siblingId, { exact: false }).count(),
        0,
      );
      await page.getByRole('button', { name: 'Lưu bản nháp' }).click();
      await page.getByText('Đã lưu bản nháp.').waitFor();
      await page.getByRole('button', { name: 'Xác nhận lịch' }).click();
      await page.getByText('Lịch đã xác nhận.', { exact: true }).waitFor();
      assert.deepEqual(
        await (await page.request.get(seedUrl, { headers })).json(),
        beforeSeed,
      );
      await capture(page, 'confirmed-schedule');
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
      await capture(interviewer, 'interview');
      await interviewer.close();
      await page.getByRole('link', { name: 'Kết quả' }).click();
      await page.getByLabel(`Quyết định ${submittedId}`).selectOption('PASS');
      await page.getByRole('button', { name: `Lưu ${submittedId}` }).click();
      await page
        .getByRole('button', { name: `Công bố ${submittedId}` })
        .click();
      await page.getByText(`Đã công bố ${submittedId}.`).waitFor();
      await capture(page, 'results');
      await applicant.getByRole('link', { name: 'Thông báo' }).click();
      await applicant
        .getByRole('link', { name: `Mở hồ sơ ${submittedId}` })
        .waitFor();
      assert.equal(
        await applicant
          .getByRole('link', { name: `Mở hồ sơ ${siblingId}` })
          .count(),
        0,
      );
      await capture(applicant, 'notifications');
      await applicant
        .getByRole('link', { name: `Mở hồ sơ ${submittedId}` })
        .click();
      await applicant.getByText('Đạt', { exact: true }).waitFor();
      await applicant.getByRole('link', { name: 'Hồ sơ của tôi' }).click();
      await applicant.getByText('Kết quả Đạt', { exact: true }).waitFor();
      await capture(applicant, 'my-applications');
      const unrelated = await page.request.post(`${origin}/api/auth/login`, {
        data: { email: 'studentb@clubflow.test', password: 'studentb-demo' },
      });
      const wrongOwner = {
        Authorization: `Bearer ${(await unrelated.json()).token}`,
      };
      for (const resource of ['cv', 'result']) {
        const response = await page.request.get(
          `${origin}/api/applications/${submittedId}/${resource}`,
          {
            headers: wrongOwner,
          },
        );
        assert.equal(response.status(), 404, `${resource} is owner-scoped`);
      }
      await applicant.close();
      await page.goto(editorUrl);
      await page.getByLabel('Tên chiến dịch').waitFor();
      await capture(page, 'campaign-editor');
      execFileSync(
        'java',
        [
          '-jar',
          require.resolve('vnu-jar/build/dist/vnu.jar'),
          '--errors-only',
          ...htmlFiles,
        ],
        { stdio: 'inherit' },
      );
      console.log(`Validated ${htmlFiles.length} integrated rendered pages.`);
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
