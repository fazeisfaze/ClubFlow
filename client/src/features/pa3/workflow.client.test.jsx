import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from '../../App.jsx';
import { request } from '../../lib/api/request.mjs';

vi.mock('../../lib/api/request.mjs', () => ({ request: vi.fn() }));

const applicant = {
  token: 'applicant-token',
  user: { name: 'An', role: 'applicant' },
};
const executive = {
  token: 'executive-token',
  user: { name: 'Executive', role: 'executive' },
};
const campaign = {
  id: 'winter',
  name: 'Winter recruitment',
  acceptingApplications: true,
  departments: [
    {
      id: 'editorial',
      name: 'Editorial',
      positions: [{ id: 'editor', title: 'Editor' }],
    },
  ],
};
const owned = {
  id: 'owned-1',
  campaignId: 'winter',
  positionId: 'editor',
  position: 'Editor',
  screeningStatus: 'SUBMITTED',
  submittedAt: '2026-11-08T09:00:00+07:00',
  interview: null,
  result: null,
};

function start(hash, session) {
  if (session)
    sessionStorage.setItem('clubflow-pa3-session', JSON.stringify(session));
  window.history.replaceState(null, '', hash);
  render(<App />);
}

function enter(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

beforeEach(() => {
  sessionStorage.clear();
  request.mockReset();
});

afterEach(cleanup);

test('returns a signed-in applicant to the selected Apply query and uses its token', async () => {
  request.mockImplementation(async (path) => {
    if (path === '/api/auth/login') return applicant;
    if (path === '/api/campaigns/published') return { campaign };
    return { date: null, slots: [] };
  });
  start('#/apply?campaignId=winter&positionId=editor');
  enter('Email', 'studenta@clubflow.test');
  enter('Mật khẩu', 'studenta-demo');
  fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
  await screen.findByText(
    'Chiến dịch chưa có khung giờ phỏng vấn. Vui lòng quay lại sau.',
  );
  expect(window.location.hash).toBe(
    '#/apply?campaignId=winter&positionId=editor',
  );
  expect(request).toHaveBeenCalledWith(
    '/api/campaigns/winter/slots',
    expect.objectContaining({ token: applicant.token }),
  );
});

test('role denial blocks reads and logout clears the shared session', async () => {
  request.mockResolvedValue({ campaign: null });
  start('#/applications', applicant);
  await screen.findByRole('alert');
  expect(request).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }));
  await screen.findByText('Hiện chưa có chiến dịch được công bố.');
  expect(sessionStorage.getItem('clubflow-pa3-session')).toBeNull();
});

test('preserves the application form after an API field error and opens the duplicate record', async () => {
  const submit = vi
    .fn()
    .mockRejectedValueOnce({
      message: 'Invalid note.',
      fields: { statement: 'Retry the statement.' },
    })
    .mockRejectedValueOnce({
      code: 'DUPLICATE_APPLICATION',
      details: { existingApplicationId: owned.id },
    });
  request.mockImplementation(async (path, init) => {
    if (path === '/api/campaigns/published') return { campaign };
    if (path.endsWith('/slots'))
      return {
        date: '2026-11-10',
        slots: [{ id: 'slot', start: '09:00', end: '09:20' }],
      };
    if (path === '/api/applications/mine') return { applications: [owned] };
    return submit(init.body);
  });
  start('#/apply?campaignId=winter&positionId=editor', applicant);
  await screen.findByLabelText('Họ và tên');
  enter('Họ và tên', 'An');
  enter('Mã sinh viên', 'DEMO-001');
  enter('Email liên hệ', 'studenta@clubflow.test');
  enter(/Lý do ứng tuyển/, 'I would like to edit club articles.');
  fireEvent.click(screen.getByRole('checkbox', { name: '09:00–09:20' }));
  const input = screen.getByLabelText(/CV mẫu/);
  const file = new File(['%PDF-1.4'], 'sample.pdf', {
    type: 'application/pdf',
  });
  const form = input.form;
  const largeFile = new File([new Uint8Array(5_000_001)], 'large.pdf', {
    type: 'application/pdf',
  });
  fireEvent.change(input, { target: { files: [largeFile] } });
  enter(/Lý do ứng tuyển/, 'word '.repeat(301));
  fireEvent.submit(form);
  expect(screen.getByText('Nhập từ 1 đến 300 từ.')).toBeTruthy();
  expect(
    screen.getByText('Chọn tệp PDF với dung lượng tối đa 5 MB.'),
  ).toBeTruthy();
  expect(submit).not.toHaveBeenCalled();
  enter(/Lý do ứng tuyển/, 'I would like to edit club articles.');
  fireEvent.change(input, { target: { files: [file] } });
  fireEvent.submit(form);
  await screen.findByText('Retry the statement.');
  expect(screen.getByLabelText(/Lý do ứng tuyển/).value).toBe(
    'I would like to edit club articles.',
  );
  expect(screen.getByRole('checkbox', { name: '09:00–09:20' }).checked).toBe(
    true,
  );
  expect(input.files[0]).toBe(file);
  expect(submit.mock.calls[0][0].get('slotIds')).toBe('["slot"]');
  fireEvent.submit(form);
  await screen.findByText('Hồ sơ đã nộp cho vị trí này.');
  expect(window.location.hash).toContain(`applicationId=${owned.id}`);
});

test('shows loading, retries the review request and reports zero matches', async () => {
  let reads = 0;
  request.mockImplementation(async (path) => {
    if (path === '/api/campaigns/published') return { campaign };
    if (reads++ === 0) throw { status: 500 };
    return {
      applications: [],
      summary: {
        total: 0,
        uniqueApplicants: 0,
        submitted: 0,
        shortlisted: 0,
        rejected: 0,
      },
      pagination: { page: 1, pageSize: 20, filteredTotal: 0 },
    };
  });
  start('#/applications', executive);
  await screen.findByRole('alert');
  fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
  await screen.findByText('Chiến dịch chưa có hồ sơ.');
  expect(screen.getByRole('status').textContent).toBe('0 hồ sơ phù hợp');
  expect(reads).toBe(2);
});

test('keeps the confirmed time and published result on the owning application', async () => {
  request.mockResolvedValue({
    applications: [
      {
        ...owned,
        interview: {
          date: '2026-11-10',
          start: '09:00',
          end: '09:20',
          room: 'C101',
        },
        result: { decision: 'PASS' },
      },
      {
        ...owned,
        id: 'owned-2',
        position: 'Designer',
        screeningStatus: 'REJECTED',
      },
    ],
  });
  start('#/my-applications', applicant);
  await screen.findByText('Kết quả Đạt');
  const sections = document.querySelectorAll('main section');
  expect(within(sections[0]).getByText(/Phỏng vấn ngày .*C101/)).toBeTruthy();
  expect(within(sections[1]).queryByText('Kết quả Đạt')).toBeNull();
  expect(within(sections[1]).getByText('Chưa có lịch phỏng vấn.')).toBeTruthy();
  await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
});
