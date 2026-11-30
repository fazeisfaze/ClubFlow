import React, { useState } from 'react';
import {
  Button,
  Card,
  Field,
  formatDate,
  inputClass,
} from '../../components/Shared.jsx';
import { request } from '../../lib/api/request.mjs';
import {
  ActionMessage,
  Resource,
  resourceId,
  saveDownload,
  useAction,
  useResource,
} from './shared.jsx';

function InterviewDetail({ data, token, path, onAssessed }) {
  const [assessment, setAssessment] = useState(data.assessment);
  const action = useAction();
  const download = useAction();
  function submit(event) {
    event.preventDefault();
    const feedback = new FormData(event.currentTarget).get('feedback').trim();
    action.run(async () => {
      if (!feedback)
        throw Object.assign(new Error('Nhập nhận xét trước khi gửi.'), {
          fields: { feedback: 'Không được để trống.' },
        });
      setAssessment(
        await request(`${path}/assessment`, {
          token,
          method: 'POST',
          body: { feedback },
        }),
      );
      onAssessed();
    }, 'Đã gửi đánh giá.');
  }
  return (
    <Card
      title={`Hồ sơ ${data.applicationId} · ${data.applicant}`}
      subtitle={data.position}
    >
      <div className="space-y-4 p-5">
        <p>
          {formatDate(data.date)} · {data.start}–{data.end} · {data.room}
        </p>
        <Button
          variant="secondary"
          type="button"
          disabled={download.busy}
          onClick={() =>
            download.run(async () => {
              saveDownload(
                await request(data.cvPath, { token, responseType: 'blob' }),
                `CV-${data.applicationId}.pdf`,
              );
            })
          }
        >
          Tải CV mẫu
        </Button>
        <ActionMessage action={download} />
        {assessment ? (
          <div>
            <h3 className="font-bold">Đánh giá đã gửi</h3>
            <p className="break-words">{assessment.feedback}</p>
          </div>
        ) : data.completed ? (
          <form onSubmit={submit} className="space-y-3">
            <Field
              label="Nhận xét"
              id="feedback"
              error={action.error?.fields?.feedback}
            >
              <textarea
                id="feedback"
                name="feedback"
                maxLength={2000}
                required
                rows={5}
                className={`${inputClass} py-2`}
              />
            </Field>
            <Button type="submit" disabled={action.busy}>
              Gửi đánh giá
            </Button>
          </form>
        ) : (
          <p>Có thể gửi đánh giá sau khi buổi phỏng vấn kết thúc.</p>
        )}
        <ActionMessage action={action} />
      </div>
    </Card>
  );
}

function Detail({ id, token, onAssessed }) {
  const path = `/api/interviews/${resourceId(id)}`;
  const resource = useResource(path, token);
  return (
    <Resource
      resource={resource}
      missing="Không tìm thấy buổi phỏng vấn được giao."
    >
      {(data) => (
        <InterviewDetail
          key={data.id}
          data={data}
          path={path}
          token={token}
          onAssessed={onAssessed}
        />
      )}
    </Resource>
  );
}

export default function Interviews({ token, detail }) {
  const list = useResource('/api/interviews/mine', token);
  return (
    <div className="grid gap-4 break-words md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
      <Card title="Buổi phỏng vấn được giao">
        <div className="space-y-3 p-5">
          <Resource resource={list}>
            {({ interviews }) =>
              interviews.length === 0 ? (
                <p>Chưa có lịch đã xác nhận cho bạn.</p>
              ) : (
                interviews.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-3"
                  >
                    <h3>
                      <a
                        href={`#/pa3/interviews/${resourceId(item.id)}`}
                        className="inline-block min-h-11 break-all font-bold text-teal-800"
                      >
                        {item.applicationId} · {item.applicant}
                      </a>
                    </h3>
                    <p>{item.position}</p>
                    <p>
                      {formatDate(item.date)} · {item.start}–{item.end} ·{' '}
                      {item.room}
                    </p>
                    <p className="mt-1 font-semibold">
                      {item.assessed
                        ? 'Đã đánh giá'
                        : item.completed
                          ? 'Đã hoàn thành'
                          : 'Sắp diễn ra'}
                    </p>
                  </article>
                ))
              )
            }
          </Resource>
        </div>
      </Card>
      {detail && <Detail id={detail} token={token} onAssessed={list.retry} />}
    </div>
  );
}
