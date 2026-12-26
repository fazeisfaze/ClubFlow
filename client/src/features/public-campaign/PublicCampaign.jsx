import React, { useEffect, useState } from 'react';
import { request } from '../../lib/api/request.mjs';
import ThemeToggle from '../../components/ThemeToggle.jsx';
import { roleHomes, useAuth } from '../pa3/AuthContext.jsx';

const heading = 'Chiến dịch tuyển thành viên';
const actionClass =
  'university-button btn-primary-depth inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-transparent bg-teal-700 px-4 py-2 text-sm font-bold text-white sm:text-base';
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

function Position({ campaign, department, position, applicant }) {
  return (
    <article className="university-card university-card-interactive flex min-w-0 flex-col rounded-2xl bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
          {department}
        </span>
        <span className="tabular-mono rounded-full border border-slate-200 bg-slate-50 px-3 py-0.5 text-xs font-bold text-slate-700">
          {position.quota} chỉ tiêu
        </span>
      </div>
      <h3 className="mt-3.5 font-display text-xl font-extrabold tracking-tight text-slate-900">
        {position.title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
        {position.description}
      </p>
      <div className="surface-well mt-4 rounded-xl px-4 py-3 text-sm leading-6 text-slate-700">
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
      <header className="glass-header sm:sticky sm:top-0 z-20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="brand-emblem grid h-9 w-9 place-items-center rounded-xl font-display text-lg font-extrabold text-white"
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
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-5 sm:py-9">
        {!campaign && (
          <>
            <h1 className="university-heading font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {heading}
            </h1>
            {load.status === 'loading' && (
              <div className="mt-5 space-y-4" role="status">
                <p className="text-sm font-semibold text-slate-600">
                  Đang tải chiến dịch…
                </p>
                <div aria-hidden="true" className="grid gap-4 lg:grid-cols-3">
                  <div className="university-card space-y-3 p-6 lg:col-span-2">
                    <div className="skeleton-bar h-5 w-1/4" />
                    <div className="skeleton-bar h-8 w-3/4" />
                    <div className="skeleton-bar h-4 w-5/6" />
                    <div className="grid gap-3 pt-4 sm:grid-cols-3">
                      <div className="skeleton-bar h-14 w-full" />
                      <div className="skeleton-bar h-14 w-full" />
                      <div className="skeleton-bar h-14 w-full" />
                    </div>
                  </div>
                  <div className="university-card space-y-3 p-6">
                    <div className="skeleton-bar h-5 w-1/2" />
                    <div className="skeleton-bar h-4 w-full" />
                    <div className="skeleton-bar h-4 w-4/5" />
                    <div className="skeleton-bar h-4 w-3/4" />
                  </div>
                </div>
              </div>
            )}
            {load.status === 'error' && (
              <div className="university-card mt-5 max-w-xl space-y-4 p-6">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-700"
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4m0 4h.01" />
                    </svg>
                  </span>
                  <div>
                    <p role="alert" className="font-bold text-red-700">
                      Chưa tải được chiến dịch. Vui lòng thử lại.
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Kiểm tra kết nối hoặc bấm thử lại để tải thông tin mới
                      nhất.
                    </p>
                  </div>
                </div>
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
              <div className="university-card mt-5 flex items-center gap-3 p-6 text-slate-600">
                <svg
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-slate-400"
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
                <p>Hiện chưa có chiến dịch được công bố.</p>
              </div>
            )}
          </>
        )}

        {campaign && (
          <>
            <div className="grid gap-5 lg:grid-cols-3">
              <div className="bento-hero flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-[.14em] text-sky-200 sm:text-sm">
                      {campaign.club}
                    </p>
                    {campaign.acceptingApplications ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/35 bg-emerald-950/55 px-3 py-0.5 text-xs font-bold text-emerald-100">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-emerald-400"
                        />
                        Đang mở nhận hồ sơ
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full border border-amber-300/40 bg-amber-950/60 px-3 py-0.5 text-xs font-bold text-amber-100">
                        Chiến dịch không mở nhận hồ sơ.
                      </span>
                    )}
                  </div>
                  <h1 className="mt-3.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    {campaign.name}
                  </h1>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-sky-100/95">
                    {campaign.description}
                  </p>
                </div>
                <div className="mt-7 grid gap-3 border-t border-sky-200/20 pt-5 sm:grid-cols-3">
                  <div className="hero-glass-tile rounded-xl px-3.5 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                      Nhận hồ sơ
                    </p>
                    <p className="tabular-mono mt-1 text-xs font-bold whitespace-nowrap text-white sm:text-[13px]">
                      <time dateTime={campaign.opensAt}>
                        {displayDate(campaign.opensAt)}
                      </time>{' '}
                      –{' '}
                      <time dateTime={campaign.closesAt}>
                        {displayDate(campaign.closesAt)}
                      </time>
                    </p>
                  </div>
                  <div className="hero-glass-tile rounded-xl px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                      Ban tuyển dụng
                    </p>
                    <p className="tabular-mono mt-1 text-lg font-extrabold text-white">
                      {departmentCount} ban
                    </p>
                  </div>
                  <div className="hero-glass-tile rounded-xl px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                      Tổng chỉ tiêu
                    </p>
                    <p className="tabular-mono mt-1 text-lg font-extrabold text-white">
                      {totalQuota} vị trí
                    </p>
                  </div>
                </div>
              </div>

              <section
                className="university-card flex flex-col justify-between gap-5 rounded-2xl p-6"
                aria-labelledby="apply-instructions"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"
                    >
                      <svg
                        className="h-5 w-5"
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
                    </span>
                    <h2
                      className="font-display text-lg font-extrabold tracking-tight text-slate-900"
                      id="apply-instructions"
                    >
                      Hướng dẫn ứng tuyển
                    </h2>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {campaign.instructions}
                  </p>
                </div>
                <ol className="space-y-3 border-t border-slate-200/80 pt-4 text-sm">
                  <li className="flex items-center gap-3">
                    <span className="tabular-mono grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-teal-200 bg-teal-50 text-xs font-extrabold text-teal-800">
                      01
                    </span>
                    <span className="font-medium text-slate-800">
                      Chọn vị trí phù hợp bên dưới
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="tabular-mono grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-teal-200 bg-teal-50 text-xs font-extrabold text-teal-800">
                      02
                    </span>
                    <span className="font-medium text-slate-800">
                      Điền hồ sơ &amp; chọn khung giờ phỏng vấn
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="tabular-mono grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-extrabold text-emerald-800">
                      03
                    </span>
                    <span className="font-medium text-slate-800">
                      Theo dõi lịch &amp; kết quả công bố
                    </span>
                  </li>
                </ol>
              </section>
            </div>

            <section className="mt-9" aria-labelledby="available-positions">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[.14em] text-teal-700">
                    Cơ hội tham gia
                  </p>
                  <h2
                    className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900"
                    id="available-positions"
                  >
                    Vị trí tuyển dụng
                  </h2>
                </div>
                <p className="tabular-mono rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-600">
                  {campaign.acceptingApplications
                    ? `${positions.length} vị trí đang mở`
                    : `${positions.length} vị trí`}
                </p>
              </div>
              {positions.length === 0 ? (
                <div className="university-card flex items-center gap-3 p-6 text-slate-600">
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-slate-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <path d="M7 8h10M7 12h6" />
                  </svg>
                  <p>Chưa có vị trí tuyển dụng.</p>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {positions.map(({ department, position }) => (
                    <Position
                      key={position.id}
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
