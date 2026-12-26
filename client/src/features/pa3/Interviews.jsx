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
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap gap-2">
          <span className="tabular-mono inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-sm font-bold text-teal-900">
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
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span>
              {formatDate(data.date)} · {data.start}–{data.end}
            </span>
          </span>
          <span className="surface-well inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-700">
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-teal-700"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 9h2m-2 4h2m4-4h2m-2 4h2" />
            </svg>
            <span>{data.room}</span>
          </span>
        </div>

        <div className="surface-well flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700"
            >
              <svg
                className="h-4 w-4"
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
            <span className="text-sm font-bold text-slate-800">
              Hồ sơ đính kèm (PDF)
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
        </div>
        <ActionMessage action={download} />

        {assessment ? (
          <div className="surface-well rounded-2xl p-4 sm:p-5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
              Đánh giá đã gửi
            </h3>
            <p className="mt-2 break-words text-sm leading-6 text-slate-800 sm:text-base">
              {assessment.feedback}
            </p>
          </div>
        ) : data.completed ? (
          <form
            onSubmit={submit}
            className="space-y-3 border-t border-slate-200/80 pt-4"
          >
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
                className={`${inputClass} py-2.5`}
              />
            </Field>
            <Button type="submit" disabled={action.busy}>
              Gửi đánh giá
            </Button>
          </form>
        ) : (
          <p className="surface-well rounded-xl px-4 py-3 text-sm text-slate-600">
            Có thể gửi đánh giá sau khi buổi phỏng vấn kết thúc.
          </p>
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
      className={`grid items-start gap-5 break-words ${detail ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]' : 'max-w-3xl'}`}
    >
      <Card
        title="Buổi phỏng vấn được giao"
        subtitle="Chọn một buổi phỏng vấn để xem CV và gửi đánh giá."
      >
        <div className="space-y-3 p-5 sm:p-6">
          <Resource resource={list}>
            {({ interviews }) =>
              interviews.length === 0 ? (
                <p className="surface-well rounded-xl px-4 py-4 text-slate-600">
                  Chưa có lịch đã xác nhận cho bạn.
                </p>
              ) : (
                interviews.map((item) => {
                  const active = detail === item.id;
                  return (
                    <article
                      key={item.id}
                      className={`university-card-interactive rounded-2xl border p-4 ${
                        active
                          ? 'border-teal-500 bg-teal-50/70'
                          : 'border-slate-200 bg-slate-50/60'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3>
                          <a
                            href={`#/pa3/interviews/${resourceId(item.id)}`}
                            className="inline-flex min-h-11 items-center break-words font-display font-extrabold text-teal-800 no-underline hover:underline"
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
                  );
                })
              )
            }
          </Resource>
        </div>
      </Card>
      {detail && <Detail id={detail} token={token} onAssessed={list.retry} />}
    </div>
  );
}
