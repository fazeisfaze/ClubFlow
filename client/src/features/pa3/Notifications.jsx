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
  return (
    <div>
      <p className="font-bold text-teal-800">{decisionText[result.decision]}</p>
      <p>
        Công bố:{' '}
        <time dateTime={result.publishedAt}>
          {dateTime.format(new Date(result.publishedAt))}
        </time>
      </p>
    </div>
  );
}

function Notices({ token }) {
  const list = useResource('/api/notifications', token);
  const applications = useResource('/api/applications/mine', token);
  return (
    <Card title="Kết quả đã công bố">
      <div className="space-y-3 p-5">
        <Resource resource={list}>
          {({ notifications }) =>
            notifications.length === 0 ? (
              <p>Bạn chưa có thông báo.</p>
            ) : (
              notifications.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <h3 className="break-all font-bold">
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
                    Mở hồ sơ {item.applicationId}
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
    <Card title={`Kết quả ${detail}`}>
      <div className="space-y-4 p-5">
        <Resource resource={resource} missing="Không tìm thấy hồ sơ.">
          {({ result }) =>
            result ? (
              <Published result={result} />
            ) : (
              <p>Chưa công bố kết quả.</p>
            )
          }
        </Resource>
        <ButtonLink variant="secondary" href="#/pa3/notifications">
          Về thông báo
        </ButtonLink>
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
