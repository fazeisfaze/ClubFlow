import React, { useEffect, useState } from 'react';
import { request } from '../../lib/api/request.mjs';
import ThemeToggle from '../../components/ThemeToggle.jsx';
import { roleHomes, useAuth } from '../pa3/AuthContext.jsx';

const heading = 'Chiến dịch tuyển thành viên';
const actionClass =
  'inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-4 py-2 font-bold text-white hover:bg-teal-800';
const pendingCampaigns = new Map();

function readPublishedCampaign(token) {
  if (!pendingCampaigns.has(token)) {
    pendingCampaigns.set(
      token,
      request('/api/campaigns/published', { token }).finally(() =>
        pendingCampaigns.delete(token),
      ),
    );
  }
  return pendingCampaigns.get(token);
}

function displayDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

function applyPath(campaignId, positionId, applicant) {
  const apply = `/apply?${new URLSearchParams({ campaignId, positionId })}`;
  return applicant
    ? `#${apply}`
    : `#/signin?${new URLSearchParams({ returnTo: apply })}`;
}

function Position({ campaignId, department, position, applicant }) {
  return (
    <article className="university-card min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold uppercase tracking-wide text-slate-600">
          {department}
        </p>
        <span className="rounded-lg bg-teal-50 px-3 py-1 font-bold text-teal-900">
          {position.quota} chỉ tiêu
        </span>
      </div>
      <h3 className="mt-3 font-display text-xl font-extrabold text-slate-900">
        {position.title}
      </h3>
      <p className="mt-3">{position.description}</p>
      <p className="mt-2">
        <strong>Yêu cầu:</strong> {position.requirements}
      </p>
      <a
        className={`${actionClass} mt-5 no-underline`}
        href={applyPath(campaignId, position.id, applicant)}
      >
        {applicant ? 'Ứng tuyển' : 'Đăng nhập để ứng tuyển'}
      </a>
    </article>
  );
}

export default function PublicCampaign({ theme, onToggleTheme }) {
  const { session } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [load, setLoad] = useState({ status: 'loading' });

  useEffect(() => {
    let current = true;
    readPublishedCampaign(session?.token).then(
      ({ campaign }) => {
        if (current) setLoad({ status: 'ready', campaign });
      },
      () => {
        if (current) setLoad({ status: 'error' });
      },
    );
    return () => {
      current = false;
    };
  }, [attempt, session?.token]);

  const campaign = load.campaign;
  const positions =
    campaign?.departments.flatMap((department) =>
      department.positions.map((position) => ({
        department: department.name,
        position,
      })),
    ) ?? [];

  return (
    <div className="university-page min-h-screen text-slate-800">
      <header className="university-header border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-5 py-4">
          <span
            aria-hidden="true"
            className="university-brand-mark grid h-9 w-9 place-items-center rounded-xl bg-teal-800 font-display text-lg font-extrabold text-white"
          >
            C
          </span>
          <span className="font-display text-xl font-extrabold text-slate-900">
            ClubFlow
          </span>
          <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
          <a
            href={session ? `#${roleHomes[session.user.role]}` : '#/signin'}
            className={`${actionClass} ml-auto no-underline`}
          >
            {session ? session.user.name : 'Đăng nhập'}
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-10">
        {campaign && (
          <p className="mb-2 font-bold text-teal-800">{campaign.club}</p>
        )}
        <h1 className="university-heading font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {campaign?.name || heading}
        </h1>
        {load.status === 'loading' && (
          <p className="mt-4" role="status">
            Đang tải chiến dịch…
          </p>
        )}
        {load.status === 'error' && (
          <div className="mt-4 space-y-3">
            <p role="alert">Chưa tải được chiến dịch. Vui lòng thử lại.</p>
            <button
              className={actionClass}
              onClick={() => {
                setLoad({ status: 'loading' });
                setAttempt((previous) => previous + 1);
              }}
              type="button"
            >
              Thử lại
            </button>
          </div>
        )}
        {load.status === 'ready' && !campaign && (
          <p className="mt-4">Hiện chưa có chiến dịch được công bố.</p>
        )}
        {campaign && (
          <>
            <p className="mt-4 max-w-2xl">{campaign.description}</p>
            <p className="mt-4">
              <strong>Nhận hồ sơ:</strong>{' '}
              <time dateTime={campaign.opensAt}>
                {displayDate(campaign.opensAt)}
              </time>{' '}
              –{' '}
              <time dateTime={campaign.closesAt}>
                {displayDate(campaign.closesAt)}
              </time>
            </p>
            {!campaign.acceptingApplications && (
              <p className="mt-2 font-semibold">
                Chiến dịch không mở nhận hồ sơ.
              </p>
            )}
            <section
              className="mt-6 rounded-xl bg-teal-50 px-5 py-4 text-teal-900"
              aria-labelledby="apply-instructions"
            >
              <h2 className="font-extrabold" id="apply-instructions">
                Hướng dẫn ứng tuyển
              </h2>
              <p className="mt-1">{campaign.instructions}</p>
            </section>
            <section className="mt-8" aria-labelledby="available-positions">
              <h2
                className="mb-4 font-display text-2xl font-extrabold text-slate-900"
                id="available-positions"
              >
                Vị trí tuyển dụng
              </h2>
              {positions.length === 0 ? (
                <p>Chưa có vị trí tuyển dụng.</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {positions.map(({ department, position }) => (
                    <Position
                      key={position.id}
                      campaignId={campaign.id}
                      department={department}
                      position={position}
                      applicant={session?.user.role === 'applicant'}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
