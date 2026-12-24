import React, { useEffect, useState } from 'react';
import { request } from '../../lib/api/request.mjs';
import ThemeToggle from '../../components/ThemeToggle.jsx';
import { roleHomes, useAuth } from '../pa3/AuthContext.jsx';

const heading = 'Chiến dịch tuyển thành viên';
const actionClass =
  'university-button inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 font-bold text-white hover:bg-teal-800';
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

function Position({ campaign, department, position, applicant, index }) {
  const accent = `bento-card-accent-${index % 4}`;
  return (
    <article
      className={`university-card ${accent} flex min-w-0 flex-col rounded-xl bg-white p-5 sm:p-6`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
          {department}
        </p>
        <span className="tabular-mono rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-sm font-bold text-teal-900">
          {position.quota} chỉ tiêu
        </span>
      </div>
      <h3 className="mt-3 font-display text-xl font-extrabold text-slate-900">
        {position.title}
      </h3>
      <p className="mt-2.5 text-slate-700">{position.description}</p>
      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
        <strong className="font-bold text-slate-900">Yêu cầu:</strong>{' '}
        {position.requirements}
      </div>
      {campaign.acceptingApplications && (
        <div className="mt-auto pt-5">
          <a
            className={`${actionClass} w-full no-underline sm:w-auto`}
            href={applyPath(campaign.id, position.id, applicant)}
          >
            <span>{applicant ? 'Ứng tuyển' : 'Đăng nhập để ứng tuyển'}</span>
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </a>
        </div>
      )}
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
  const totalQuota = positions.reduce(
    (sum, item) => sum + Number(item.position.quota || 0),
    0,
  );
  const departmentCount = campaign?.departments?.length ?? 0;

  return (
    <div className="university-page min-h-screen text-slate-800">
      <header className="university-header sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="university-brand-mark grid h-9 w-9 place-items-center rounded-lg font-display text-lg font-extrabold text-white"
            >
              C
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-slate-900">
              ClubFlow
            </span>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2.5">
            <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
            <a
              href={session ? `#${roleHomes[session.user.role]}` : '#/signin'}
              className={`${actionClass} no-underline`}
            >
              {session ? session.user.name : 'Đăng nhập'}
            </a>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-7 sm:py-9">
        {!campaign && (
          <>
            <h1 className="university-heading font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {heading}
            </h1>
            {load.status === 'loading' && (
              <p className="mt-4" role="status">
                Đang tải chiến dịch…
              </p>
            )}
            {load.status === 'error' && (
              <div className="university-card mt-5 max-w-xl space-y-3 p-5">
                <p role="alert" className="font-semibold text-red-700">
                  Chưa tải được chiến dịch. Vui lòng thử lại.
                </p>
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
            {load.status === 'ready' && (
              <p className="mt-4 text-slate-600">
                Hiện chưa có chiến dịch được công bố.
              </p>
            )}
          </>
        )}

        {campaign && (
          <>
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="bento-hero flex flex-col justify-between rounded-xl p-6 sm:p-8 lg:col-span-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-sm font-extrabold uppercase tracking-wider text-sky-100">
                      {campaign.club}
                    </p>
                    {campaign.acceptingApplications ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-extrabold text-emerald-800">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-emerald-600"
                        />
                        Đang mở nhận hồ sơ
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-0.5 text-xs font-extrabold text-amber-900">
                        Chiến dịch không mở nhận hồ sơ.
                      </span>
                    )}
                  </div>
                  <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    {campaign.name}
                  </h1>
                  <p className="mt-3 max-w-2xl text-base leading-6 text-sky-50">
                    {campaign.description}
                  </p>
                </div>
                <div className="mt-6 grid gap-3 border-t border-sky-400/35 pt-5 sm:grid-cols-3">
                  <div className="rounded-lg bg-sky-950/35 px-3.5 py-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-200">
                      Nhận hồ sơ
                    </p>
                    <p className="tabular-mono mt-1 text-xs font-bold whitespace-nowrap text-white sm:text-sm">
                      <time dateTime={campaign.opensAt}>
                        {displayDate(campaign.opensAt)}
                      </time>{' '}
                      –{' '}
                      <time dateTime={campaign.closesAt}>
                        {displayDate(campaign.closesAt)}
                      </time>
                    </p>
                  </div>
                  <div className="rounded-lg bg-sky-950/35 px-3.5 py-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-200">
                      Ban tuyển dụng
                    </p>
                    <p className="tabular-mono mt-1 text-lg font-extrabold text-white">
                      {departmentCount} ban
                    </p>
                  </div>
                  <div className="rounded-lg bg-sky-950/35 px-3.5 py-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-200">
                      Tổng chỉ tiêu
                    </p>
                    <p className="tabular-mono mt-1 text-lg font-extrabold text-white">
                      {totalQuota} vị trí
                    </p>
                  </div>
                </div>
              </div>

              <section
                className="university-card bento-card-accent-1 flex flex-col gap-5 rounded-xl p-6"
                aria-labelledby="apply-instructions"
              >
                <div>
                  <div className="flex items-center gap-2 text-teal-700">
                    <svg
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 16v-4m0-4h.01" />
                    </svg>
                    <h2
                      className="font-display text-lg font-extrabold text-slate-900"
                      id="apply-instructions"
                    >
                      Hướng dẫn ứng tuyển
                    </h2>
                  </div>
                  <p className="mt-2.5 text-sm leading-6 text-slate-600">
                    {campaign.instructions}
                  </p>
                </div>
                <ol className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                  <li className="flex items-center gap-2.5">
                    <span className="tabular-mono grid h-6 w-6 shrink-0 place-items-center rounded-md bg-teal-50 text-xs font-extrabold text-teal-800">
                      01
                    </span>
                    <span className="font-medium text-slate-800">
                      Chọn vị trí phù hợp bên dưới
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="tabular-mono grid h-6 w-6 shrink-0 place-items-center rounded-md bg-teal-50 text-xs font-extrabold text-teal-800">
                      02
                    </span>
                    <span className="font-medium text-slate-800">
                      Điền hồ sơ &amp; chọn khung giờ phỏng vấn
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="tabular-mono grid h-6 w-6 shrink-0 place-items-center rounded-md bg-emerald-50 text-xs font-extrabold text-emerald-800">
                      03
                    </span>
                    <span className="font-medium text-slate-800">
                      Theo dõi lịch &amp; kết quả công bố
                    </span>
                  </li>
                </ol>
              </section>
            </div>

            <section className="mt-8" aria-labelledby="available-positions">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <h2
                  className="font-display text-2xl font-extrabold text-slate-900"
                  id="available-positions"
                >
                  Vị trí tuyển dụng
                </h2>
                <p className="tabular-mono text-sm font-semibold text-slate-600">
                  {campaign.acceptingApplications
                    ? `${positions.length} vị trí đang mở`
                    : `${positions.length} vị trí`}
                </p>
              </div>
              {positions.length === 0 ? (
                <div className="university-card p-6 text-slate-600">
                  <p>Chưa có vị trí tuyển dụng.</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {positions.map(({ department, position }, index) => (
                    <Position
                      key={position.id}
                      index={index}
                      campaign={campaign}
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
