import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ButtonLink, Card, formatDate } from '../../components/Shared.jsx';
import { Resource, useResource } from './shared.jsx';

const statuses = {
  SUBMITTED: 'Đã nộp',
  SHORTLISTED: 'Qua vòng hồ sơ',
  REJECTED: 'Không qua vòng hồ sơ',
};

export default function MyApplications({ token }) {
  const [params] = useSearchParams();
  const selected = params.get('applicationId');
  const resource = useResource('/api/applications/mine', token);
  return (
    <Resource resource={resource}>
      {({ applications }) =>
        applications.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {applications.map((application) => (
              <Card
                key={application.id}
                title={application.position}
                action={
                  <span
                    className={`status-pill status-${String(application.screeningStatus).toLowerCase()}`}
                  >
                    {statuses[application.screeningStatus]}
                  </span>
                }
                className="university-card-interactive"
              >
                <div className="space-y-3.5 p-5 sm:p-6">
                  {selected === application.id && (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-sm font-semibold text-teal-800"
                    >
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
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      <span>
                        {params.get('submitted') === '1'
                          ? 'Đã gửi hồ sơ.'
                          : 'Hồ sơ đã nộp cho vị trí này.'}
                      </span>
                    </div>
                  )}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <p className="surface-well rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-800">
                      Mã hồ sơ{' '}
                      <span className="tabular-mono">{application.id}</span>
                    </p>
                    <p className="surface-well rounded-xl px-3.5 py-2.5 text-sm text-slate-700">
                      Ngày nộp {formatDate(application.submittedAt.slice(0, 10))}
                    </p>
                  </div>
                  <div className="rounded-xl border border-teal-200/80 bg-teal-50/60 px-4 py-3 text-sm text-slate-800">
                    {application.interview ? (
                      <div className="flex items-start gap-2.5">
                        <svg
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M8 2v4m8-4v4M3 10h18M5 6h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
                        </svg>
                        <p className="font-semibold text-teal-900">
                          Phỏng vấn ngày {formatDate(application.interview.date)}
                          , {application.interview.start}–
                          {application.interview.end},{' '}
                          {application.interview.room}
                        </p>
                      </div>
                    ) : (
                      <p className="text-slate-600">
                        Chưa có lịch phỏng vấn.
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200/80 pt-3.5 text-sm font-semibold">
                    {application.result ? (
                      <span
                        className={`status-pill ${application.result.decision === 'PASS' ? 'status-confirmed' : 'status-rejected'}`}
                      >
                        Kết quả{' '}
                        {application.result.decision === 'PASS'
                          ? 'Đạt'
                          : 'Không đạt'}
                      </span>
                    ) : (
                      <p className="text-slate-500">Chưa công bố kết quả.</p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="university-card max-w-xl space-y-4 p-6">
            <div className="flex items-center gap-3 text-slate-600">
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"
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
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                  <path d="M14 2v6h6" />
                </svg>
              </span>
              <p className="font-semibold text-slate-800">
                Bạn chưa nộp hồ sơ nào.
              </p>
            </div>
            <ButtonLink href="#/public">Xem chiến dịch</ButtonLink>
          </div>
        )
      }
    </Resource>
  );
}
