import React, { useEffect, useState } from 'react';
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
  Input,
  Resource,
  Select,
  resourceId,
  saveDownload,
  useAction,
  useResource,
} from './shared.jsx';

const statusLabels = {
  SUBMITTED: 'Chờ duyệt',
  SHORTLISTED: 'Qua vòng hồ sơ',
  REJECTED: 'Không qua vòng hồ sơ',
};

function initialsFor(name) {
  const parts = String(name || 'U')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts.at(-1)[0]}`.toUpperCase();
}

function ApplicationDetail({ application, token, refresh, locked }) {
  const [note, setNote] = useState(application.note);
  const [status, setStatus] = useState(application.screeningStatus);
  const action = useAction();
  const path = `/api/applications/${resourceId(application.id)}`;

  function update(suffix, method, body, message) {
    action.run(async () => {
      const result = await request(`${path}/${suffix}`, {
        token,
        method,
        body,
      });
      setStatus(result.application.screeningStatus);
      refresh();
    }, message);
  }

  return (
    <div className="space-y-4 p-5 sm:p-6">
      <div className="surface-well rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <span
              aria-hidden="true"
              className="brand-emblem grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-base font-extrabold text-white"
            >
              {initialsFor(application.studentName)}
            </span>
            <div className="min-w-0">
              <p className="font-display text-xl font-extrabold tracking-tight text-slate-900">
                {application.studentName}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-teal-700">
                {application.position}
              </p>
            </div>
          </div>
          <span
            className={`status-pill status-${String(status).toLowerCase()}`}
          >
            {statusLabels[status] ?? status}
          </span>
        </div>

        <dl className="mt-4 grid gap-2.5 border-t border-slate-200/80 pt-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Ứng viên
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {application.studentName}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Mã sinh viên
            </dt>
            <dd
              className={`${application.studentId ? 'tabular-mono' : ''} mt-0.5 font-semibold text-slate-900`}
            >
              {application.studentId || 'Chưa cung cấp'}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Email liên hệ
            </dt>
            <dd className="mt-0.5 break-all font-medium text-slate-800">
              {application.studentEmail || 'Chưa cung cấp'}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Vị trí
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {application.position}
            </dd>
          </div>
        </dl>
      </div>

      <section className="surface-well rounded-2xl p-4 sm:p-5">
        <div className="flex items-center gap-2 text-teal-700">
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
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
            <path d="M14 2v6h6M8 13h8M8 17h6" />
          </svg>
          <h3 className="text-xs font-extrabold uppercase tracking-wider">
            Lý do ứng tuyển
          </h3>
        </div>
        <p className="mt-2.5 whitespace-pre-wrap text-sm leading-6 text-slate-800 sm:text-base">
          {application.statement}
        </p>
      </section>

      <div className="university-card flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5">
        <div className="flex items-center gap-3">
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
          <div>
            <p className="text-sm font-bold text-slate-900">
              Hồ sơ năng lực (PDF)
            </p>
            <p className="text-xs text-slate-500">
              Tệp đính kèm được bảo vệ theo phân quyền
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="secondary"
          disabled={action.busy}
          onClick={() =>
            action.run(async () =>
              saveDownload(
                await request(application.cvPath, {
                  token,
                  responseType: 'blob',
                }),
                'sample-cv.pdf',
              ),
            )
          }
        >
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
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
          <span>Tải CV mẫu</span>
        </Button>
      </div>

      <form
        className="university-card space-y-3 rounded-2xl bg-white p-4 sm:p-5"
        onSubmit={(event) => {
          event.preventDefault();
          update('screening-note', 'PUT', { note }, 'Đã lưu ghi chú.');
        }}
      >
        <Field
          id="screening-note"
          label="Ghi chú nội bộ"
          hint={`Chỉ hiển thị với Ban điều hành · ${note.length}/2000 ký tự`}
          error={action.error?.fields?.note}
        >
          <textarea
            id="screening-note"
            className={`${inputClass} py-2.5`}
            rows={3}
            maxLength={2000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            readOnly={locked}
          />
        </Field>
        {!locked && (
          <div className="flex justify-end">
            <Button type="submit" variant="secondary" disabled={action.busy}>
              Lưu ghi chú
            </Button>
          </div>
        )}
      </form>

      <div className="surface-well rounded-2xl p-4 sm:p-5">
        {locked ? (
          <p role="status" className="font-semibold text-slate-700">
            Lịch đã xác nhận. Hồ sơ chỉ đọc.
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold text-slate-700">
              Quyết định vòng hồ sơ
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                className="!border-transparent !bg-emerald-700 !bg-none !text-white hover:!bg-emerald-800"
                disabled={action.busy || status === 'SHORTLISTED'}
                onClick={() =>
                  update(
                    'screening',
                    'PATCH',
                    { decision: 'SHORTLISTED' },
                    'Đã đưa vào danh sách phỏng vấn.',
                  )
                }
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
                <span>Chọn phỏng vấn</span>
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={action.busy || status === 'REJECTED'}
                onClick={() =>
                  update(
                    'screening',
                    'PATCH',
                    { decision: 'REJECTED' },
                    'Đã loại hồ sơ.',
                  )
                }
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
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
                <span>Từ chối</span>
              </Button>
            </div>
          </div>
        )}
        <ActionMessage action={action} />
      </div>
    </div>
  );
}

function ReviewDetail({ id, token, close, refresh, locked }) {
  const resource = useResource(`/api/applications/${resourceId(id)}`, token);
  const dialog = React.useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="review-detail-title"
      className="dialog-surface m-auto max-h-[90dvh] w-[min(44rem,calc(100%-2rem))] overflow-auto p-0 text-slate-800"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="flat-brand-header sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <svg
            aria-hidden="true"
            className="h-5 w-5 shrink-0 text-sky-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 11h-6m3-3v6" />
          </svg>
          <h2
            id="review-detail-title"
            className="font-display text-lg font-extrabold text-white"
          >
            Chi tiết hồ sơ
          </h2>
        </div>
        <Button
          type="button"
          onClick={close}
          variant="secondary"
          className="!border-sky-300/35 !bg-sky-950/50 !text-white !shadow-none hover:!bg-sky-900/80"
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
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
          <span>Đóng</span>
        </Button>
      </div>
      <Resource resource={resource} missing="Không tìm thấy hồ sơ.">
        {({ application }) => (
          <ApplicationDetail
            application={application}
            token={token}
            locked={locked}
            refresh={refresh}
          />
        )}
      </Resource>
    </dialog>
  );
}

export default function Review({ campaign, base, token }) {
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState({
    q: '',
    status: '',
    positionId: '',
    sort: 'submittedDesc',
    page: 1,
  });
  const [selected, setSelected] = useState(null);
  const csv = useAction();
  useEffect(() => {
    const timer = setTimeout(
      () =>
        setQuery((current) =>
          current.q === draft.trim()
            ? current
            : { ...current, q: draft.trim(), page: 1 },
        ),
      250,
    );
    return () => clearTimeout(timer);
  }, [draft]);
  function filter(name, value) {
    setQuery((current) => ({ ...current, [name]: value, page: 1 }));
  }
  const params = new URLSearchParams(
    Object.entries(query).filter(([name, value]) => name !== 'page' && value),
  );
  const path = `${base}/applications`;
  const resource = useResource(
    `${path}?${params}&page=${query.page}&pageSize=20`,
    token,
  );
  const positions = campaign.departments.flatMap(
    (department) => department.positions,
  );
  return (
    <div className="space-y-5">
      <Card
        title={campaign.name}
        subtitle="Lọc, tìm kiếm và xem chi tiết từng hồ sơ ứng viên để đưa ra quyết định vòng hồ sơ."
        action={
          <Button
            type="button"
            variant="secondary"
            disabled={csv.busy || draft.trim() !== query.q}
            onClick={() =>
              csv.run(async () =>
                saveDownload(
                  await request(`${path}.csv?${params}`, {
                    token,
                    responseType: 'blob',
                  }),
                  'application-review.csv',
                ),
              )
            }
          >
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
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
            <span>Xuất CSV hồ sơ</span>
          </Button>
        }
      >
        <div className="grid gap-3.5 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id="review-query"
            label="Tìm hồ sơ"
            type="search"
            placeholder="Tên ứng viên, MSSV..."
            maxLength={120}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Select
            id="review-status"
            label="Trạng thái"
            value={query.status}
            onChange={(event) => filter('status', event.target.value)}
          >
            <option value="">Tất cả</option>
            {Object.entries(statusLabels).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            id="review-position"
            label="Vị trí"
            value={query.positionId}
            onChange={(event) => filter('positionId', event.target.value)}
          >
            <option value="">Tất cả</option>
            {positions.map((position) => (
              <option key={position.id} value={position.id}>
                {position.title}
              </option>
            ))}
          </Select>
          <Select
            id="review-sort"
            label="Sắp xếp"
            value={query.sort}
            onChange={(event) => filter('sort', event.target.value)}
          >
            <option value="submittedDesc">Mới nhất</option>
            <option value="submittedAsc">Cũ nhất</option>
            <option value="applicantAsc">Tên A–Z</option>
            <option value="applicantDesc">Tên Z–A</option>
          </Select>
        </div>
      </Card>
      <ActionMessage action={csv} />
      <Resource resource={resource}>
        {({ applications, summary, pagination }) => {
          const total = Math.max(summary.total || 0, 1);
          const kpis = [
            ['Hồ sơ', summary.total, 'bg-teal-700', 100],
            [
              'Ứng viên',
              summary.uniqueApplicants,
              'bg-sky-500',
              Math.round(((summary.uniqueApplicants || 0) / total) * 100),
            ],
            [
              'Chờ duyệt',
              summary.submitted,
              'bg-amber-500',
              Math.round(((summary.submitted || 0) / total) * 100),
            ],
            [
              'Qua vòng hồ sơ',
              summary.shortlisted,
              'bg-emerald-600',
              Math.round(((summary.shortlisted || 0) / total) * 100),
            ],
            [
              'Không qua vòng hồ sơ',
              summary.rejected,
              'bg-red-600',
              Math.round(((summary.rejected || 0) / total) * 100),
            ],
          ];
          return (
            <>
              <dl className="grid grid-cols-2 gap-3.5 sm:grid-cols-5">
                {kpis.map(([label, count, dotColor, pct], index) => (
                  <div
                    key={label}
                    className={`university-card ${index === kpis.length - 1 ? 'col-span-2 sm:col-span-1' : ''} flex flex-col justify-between rounded-2xl bg-white p-4`}
                  >
                    <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`}
                      />
                      <span>{label}</span>
                    </dt>
                    <dd className="mt-2">
                      <span className="tabular-mono block text-2xl font-extrabold tracking-tight text-slate-900">
                        {count}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-3 block h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                      >
                        <span
                          className={`block h-full rounded-full ${dotColor}`}
                          style={{
                            width: `${summary.total ? Math.min(pct, 100) : 0}%`,
                          }}
                        />
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  role="status"
                  className="tabular-mono text-sm font-bold text-slate-600"
                >
                  {pagination.filteredTotal} hồ sơ phù hợp
                </p>
              </div>

              {applications.length ? (
                <ul className="grid gap-4 md:grid-cols-2">
                  {applications.map((application) => (
                    <li key={application.id} className="min-w-0">
                      <article className="university-card university-card-interactive flex h-full min-w-0 flex-col justify-between rounded-2xl bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-2.5">
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-teal-200 bg-teal-50 font-display text-sm font-extrabold text-teal-800"
                            >
                              {initialsFor(application.applicant)}
                            </span>
                            <div className="min-w-0">
                              <h3 className="break-words font-display text-base font-extrabold text-slate-900">
                                {application.applicant}
                              </h3>
                              <p className="break-words text-sm font-semibold text-teal-700">
                                {application.position}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`status-pill status-${String(application.screeningStatus).toLowerCase()}`}
                          >
                            {statusLabels[application.screeningStatus]}
                          </span>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3.5">
                          <p className="tabular-mono flex items-center gap-1.5 text-xs font-semibold text-slate-500">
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
                              <path d="M8 2v4m8-4v4M3 10h18M5 6h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
                            </svg>
                            <span>
                              {formatDate(application.submittedAt.slice(0, 10))}
                            </span>
                          </p>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setSelected(application.id)}
                            aria-label={`Xem hồ sơ ${application.applicant}`}
                          >
                            <span>Xem hồ sơ</span>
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
                          </Button>
                        </div>
                      </article>
                    </li>
                  ))}
                </ul>
              ) : (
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
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <p>
                    {summary.total
                      ? 'Không có hồ sơ phù hợp.'
                      : 'Chiến dịch chưa có hồ sơ.'}
                  </p>
                </div>
              )}

              <div className="university-card flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-3">
                <span className="tabular-mono text-sm font-bold text-slate-600">
                  Trang {pagination.page}
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pagination.page <= 1}
                    onClick={() =>
                      setQuery((current) => ({
                        ...current,
                        page: current.page - 1,
                      }))
                    }
                  >
                    Trang trước
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={
                      pagination.page * pagination.pageSize >=
                      pagination.filteredTotal
                    }
                    onClick={() =>
                      setQuery((current) => ({
                        ...current,
                        page: current.page + 1,
                      }))
                    }
                  >
                    Trang sau
                  </Button>
                </div>
              </div>
            </>
          );
        }}
      </Resource>
      {selected && (
        <ReviewDetail
          key={selected}
          id={selected}
          token={token}
          close={() => setSelected(null)}
          refresh={resource.retry}
          locked={campaign.locked}
        />
      )}
    </div>
  );
}
