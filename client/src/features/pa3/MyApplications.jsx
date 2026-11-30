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
            {applications.map((application) => (
              <Card
                key={application.id}
                title={application.position}
                subtitle={statuses[application.screeningStatus]}
              >
                <div className="space-y-2 p-5">
                  {selected === application.id && (
                    <p role="status" className="font-semibold text-teal-800">
                      {params.get('submitted') === '1'
                        ? 'Đã gửi hồ sơ.'
                        : 'Hồ sơ đã nộp cho vị trí này.'}
                    </p>
                  )}
                  <p className="break-all">Mã hồ sơ {application.id}</p>
                  <p>
                    Ngày nộp {formatDate(application.submittedAt.slice(0, 10))}
                  </p>
                  {application.interview ? (
                    <p>
                      Phỏng vấn ngày {formatDate(application.interview.date)},{' '}
                      {application.interview.start}–{application.interview.end},{' '}
                      {application.interview.room}
                    </p>
                  ) : (
                    <p>Chưa có lịch phỏng vấn.</p>
                  )}
                  {application.result ? (
                    <p>
                      Kết quả{' '}
                      {application.result.decision === 'PASS'
                        ? 'Đạt'
                        : 'Không đạt'}
                    </p>
                  ) : (
                    <p>Chưa công bố kết quả.</p>
                  )}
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
