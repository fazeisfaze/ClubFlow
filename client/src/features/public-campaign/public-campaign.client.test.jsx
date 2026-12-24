import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { request } from '../../lib/api/request.mjs';
import { AuthProvider } from '../pa3/AuthContext.jsx';
import PublicCampaign from './PublicCampaign.jsx';

vi.mock('../../lib/api/request.mjs', () => ({ request: vi.fn() }));

const campaign = {
  id: 'winter',
  name: 'Winter recruitment',
  club: 'Demo club',
  description: 'Recruit new members for the winter term.',
  instructions: 'Choose one position per application.',
  opensAt: '2026-11-08',
  closesAt: '2026-11-09',
  acceptingApplications: false,
  departments: [
    {
      id: 'editorial',
      name: 'Editorial',
      positions: [
        {
          id: 'editor',
          title: 'Editor',
          description: 'Edit club articles.',
          requirements: 'Writing experience.',
          quota: 2,
        },
      ],
    },
  ],
};

function openPublicCampaign() {
  return render(
    <AuthProvider>
      <PublicCampaign theme="light" onToggleTheme={() => {}} />
    </AuthProvider>,
  );
}

beforeEach(() => {
  sessionStorage.clear();
  request.mockReset();
});

afterEach(cleanup);

test('F1-06 keeps closed campaign details readable for a signed-in Applicant', async () => {
  const session = {
    token: 'applicant-token',
    user: { name: 'Demo Applicant', role: 'applicant' },
  };
  sessionStorage.setItem('clubflow-pa3-session', JSON.stringify(session));
  request.mockResolvedValue({ campaign });

  openPublicCampaign();

  await screen.findByText('Chiến dịch không mở nhận hồ sơ.');
  const position = within(screen.getByRole('article'));
  expect(position.getByRole('heading', { name: 'Editor' })).toBeTruthy();
  expect(position.getByText('2 chỉ tiêu')).toBeTruthy();
  expect(position.queryByRole('link')).toBeNull();
  expect(
    screen.getByRole('link', { name: session.user.name }).getAttribute('href'),
  ).toBe('#/pa3/notifications');
  expect(request).toHaveBeenCalledWith('/api/campaigns/published', {
    token: session.token,
  });
});

test('F1-07 offers Apply after the API switches a future campaign to open', async () => {
  request.mockResolvedValueOnce({ campaign }).mockResolvedValueOnce({
    campaign: { ...campaign, acceptingApplications: true },
  });

  const beforeOpening = openPublicCampaign();
  await screen.findByText('08/11/2026');
  expect(within(screen.getByRole('article')).queryByRole('link')).toBeNull();
  beforeOpening.unmount();

  openPublicCampaign();
  const apply = await screen.findByRole('link', {
    name: 'Đăng nhập để ứng tuyển',
  });
  const query = new URLSearchParams(apply.getAttribute('href').split('?')[1]);
  expect(query.get('returnTo')).toBe(
    '/apply?campaignId=winter&positionId=editor',
  );
  expect(screen.getByText('Đang mở nhận hồ sơ')).toBeTruthy();
});

test('F1-08 shows an empty public page when no campaign is published', async () => {
  request.mockResolvedValue({ campaign: null });

  openPublicCampaign();

  await screen.findByText('Hiện chưa có chiến dịch được công bố.');
  expect(screen.queryByRole('article')).toBeNull();
  expect(screen.queryByRole('link', { name: /ứng tuyển/i })).toBeNull();
  expect(screen.getByRole('link', { name: 'Đăng nhập' })).toBeTruthy();
});
