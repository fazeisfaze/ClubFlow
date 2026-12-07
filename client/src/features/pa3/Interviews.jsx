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
      className="bento-card-accent-1"
    >
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap gap-2">
          <span className="tabular-mono inline-flex items-center rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-sm font-bold text-teal-900">
            {formatDate(data.date)} · {data.start}–{data.end}
          </span>
          <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-semibold text-slate-700">
            {data.room}
          </span>
        </div>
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
    <div
      className={`grid items-start gap-4 break-words ${detail ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]' : 'max-w-3xl'}`}
    >
      <Card title="Buổi phỏng vấn được giao" className="bento-card-accent-0">
        <div className="space-y-3 p-5">
          <Resource resource={list}>
            {({ interviews }) =>
              interviews.length === 0 ? (
                <p className="text-slate-600">
                  Chưa có lịch đã xác nhận cho bạn.
                </p>
              ) : (
                interviews.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition-colors hover:border-teal-300"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3>
                        <a
                          href={`#/pa3/interviews/${resourceId(item.id)}`}
                          className="inline-flex min-h-11 items-center break-words font-display font-extrabold text-teal-800 hover:underline"
                        >
                          {item.applicationId} · {item.applicant}
                        </a>
                      </h3>
                      <span
                        className={`status-pill ${item.assessed ? 'status-confirmed' : item.completed ? 'status-submitted' : 'status-unassigned'}`}
                      >
                        {item.assessed
                          ? 'Đã đánh giá'
                          : item.completed
                            ? 'Đã hoàn thành'
                            : 'Sắp diễn ra'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-teal-700">
                      {item.position}
                    </p>
                    <p className="tabular-mono mt-2 text-sm text-slate-600">
                      {formatDate(item.date)} · {item.start}–{item.end} ·{' '}
                      {item.room}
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
