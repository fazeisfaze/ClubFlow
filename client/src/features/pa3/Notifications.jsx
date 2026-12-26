import React from 'react';
import { ButtonLink, Card } from '../../components/Shared.jsx';
import { Resource, resourceId, useResource } from './shared.jsx';

const decisionText = { PASS: 'Đạt', FAIL: 'Không đạt' };
const dateTime = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Asia/Ho_Chi_Minh',
});

function Published({ result }) {
  const isPass = result.decision === 'PASS';
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
      <span
        className={`status-pill ${isPass ? 'status-confirmed' : 'status-rejected'}`}
      >
        {decisionText[result.decision]}
      </span>
      <p className="tabular-mono flex items-center gap-1.5 text-sm text-slate-500">
        <svg
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <span>
          Công bố:{' '}
          <time dateTime={result.publishedAt}>
            {dateTime.format(new Date(result.publishedAt))}
          </time>
        </span>
      </p>
    </div>
  );
}

function Notices({ token }) {
  const list = useResource('/api/notifications', token);
  const applications = useResource('/api/applications/mine', token);
  return (
    <Card
      title="Kết quả đã công bố"
      subtitle="Thông báo kết quả tuyển dụng cho các hồ sơ của bạn."
    >
      <div className="space-y-3.5 p-5 sm:p-6">
        <Resource resource={list}>
          {({ notifications }) =>
            notifications.length === 0 ? (
              <div className="surface-well flex items-center gap-3 rounded-xl px-4 py-5 text-slate-600">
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
                  <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0" />
                </svg>
                <p>Bạn chưa có thông báo.</p>
              </div>
            ) : (
              notifications.map((item) => (
                <article
                  key={item.id}
                  className="university-card university-card-interactive flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-4 sm:p-5"
                >
                  <div className="min-w-0">
                    <h3 className="break-all font-display text-base font-extrabold text-slate-900">
                      {item.applicationId} ·{' '}
                      {applications.data?.applications.find(
                        ({ id }) => id === item.applicationId,
                      )?.position ?? item.positionId}
                    </h3>
                    <Published result={item} />
                  </div>
                  <ButtonLink
                    variant="secondary"
                    className="max-w-full break-all"
                    href={`#/pa3/result/${resourceId(item.applicationId)}`}
                  >
                    <span>Mở hồ sơ {item.applicationId}</span>
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14m-6-6 6 6-6 6" />
                    </svg>
                  </ButtonLink>
                </article>
              ))
            )
          }
        </Resource>
      </div>
    </Card>
  );
}

function ApplicationResult({ token, detail }) {
  const resource = useResource(
    `/api/applications/${resourceId(detail)}/result`,
    token,
  );
  return (
    <Card title={`Kết quả ${detail}`} className="max-w-2xl">
      <div className="space-y-5 p-5 sm:p-6">
        <Resource resource={resource} missing="Không tìm thấy hồ sơ.">
          {({ result }) =>
            result ? (
              <div className="surface-well rounded-2xl p-4 sm:p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Kết quả chính thức
                </p>
                <Published result={result} />
              </div>
            ) : (
              <p className="surface-well rounded-xl px-4 py-4 text-slate-600">
                Chưa công bố kết quả.
              </p>
            )
          }
        </Resource>
        <div className="border-t border-slate-200/80 pt-4">
          <ButtonLink variant="secondary" href="#/pa3/notifications">
            Về thông báo
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}

export default function Notifications({ token, detail }) {
  return detail ? (
    <ApplicationResult token={token} detail={detail} />
  ) : (
    <Notices token={token} />
  );
}
