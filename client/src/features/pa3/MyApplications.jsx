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
          <div className="grid gap-4 md:grid-cols-2">
            {applications.map((application, index) => (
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
                className={`bento-card-accent-${index % 4}`}
              >
                <div className="space-y-3 p-5">
                  {selected === application.id && (
                    <p role="status" className="font-semibold text-teal-800">
                      {params.get('submitted') === '1'
                        ? 'Đã gửi hồ sơ.'
                        : 'Hồ sơ đã nộp cho vị trí này.'}
                    </p>
                  )}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <p className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-semibold text-slate-800">
                      Mã hồ sơ{' '}
                      <span className="tabular-mono">{application.id}</span>
                    </p>
                    <p className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700">
                      Ngày nộp {formatDate(application.submittedAt.slice(0, 10))}
                    </p>
                  </div>
                  <div className="rounded-lg border border-teal-200 bg-teal-50/60 px-3.5 py-2.5 text-sm text-slate-800">
                    {application.interview ? (
                      <p className="font-semibold text-teal-900">
                        Phỏng vấn ngày {formatDate(application.interview.date)},{' '}
                        {application.interview.start}–{application.interview.end}
                        , {application.interview.room}
                      </p>
                    ) : (
                      <p className="text-slate-600">
                        Chưa có lịch phỏng vấn.
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm font-semibold">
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
                      <p className="text-slate-600">Chưa công bố kết quả.</p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <p>Bạn chưa nộp hồ sơ nào.</p>
            <ButtonLink href="#/public">Xem chiến dịch</ButtonLink>
          </div>
        )
      }
    </Resource>
  );
}
