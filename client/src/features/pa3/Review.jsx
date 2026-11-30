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
    <div className="space-y-4 p-5">
      <dl className="space-y-3 break-words">
        <div>
          <dt className="font-bold">Ứng viên</dt>
          <dd>{application.studentName}</dd>
        </div>
        <div>
          <dt className="font-bold">Mã sinh viên</dt>
          <dd>{application.studentId || 'Chưa cung cấp'}</dd>
        </div>
        <div>
          <dt className="font-bold">Email liên hệ</dt>
          <dd>{application.studentEmail || 'Chưa cung cấp'}</dd>
        </div>
        <div>
          <dt className="font-bold">Vị trí</dt>
          <dd>{application.position}</dd>
        </div>
        <div>
          <dt className="font-bold">Lý do ứng tuyển</dt>
          <dd className="whitespace-pre-wrap">{application.statement}</dd>
        </div>
      </dl>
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
        Tải CV mẫu
      </Button>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          update('screening-note', 'PUT', { note }, 'Đã lưu ghi chú.');
        }}
      >
        <Field
          id="screening-note"
          label="Ghi chú nội bộ"
          error={action.error?.fields?.note}
        >
          <textarea
            id="screening-note"
            className={`${inputClass} py-2`}
            rows={4}
            maxLength={2000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            readOnly={locked}
          />
        </Field>
        {!locked && (
          <Button type="submit" variant="secondary" disabled={action.busy}>
            Lưu ghi chú
          </Button>
        )}
      </form>
      {locked ? (
        <p role="status">Lịch đã xác nhận. Hồ sơ chỉ đọc.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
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
            Shortlist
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
            Reject
          </Button>
        </div>
      )}
      <ActionMessage action={action} />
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
      className="m-auto max-h-[90dvh] w-[min(36rem,calc(100%-2rem))] overflow-auto rounded-xl border border-slate-200 bg-white p-0 text-slate-800 backdrop:bg-slate-900/40"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-4">
        <h2 id="review-detail-title" className="text-lg font-bold">
          Chi tiết hồ sơ
        </h2>
        <Button type="button" onClick={close} variant="quiet">
          Đóng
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
    <div className="space-y-4">
      <Card title={campaign.name}>
        <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id="review-query"
            label="Tìm hồ sơ"
            type="search"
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
        Xuất CSV hồ sơ
      </Button>
      <ActionMessage action={csv} />
      <Resource resource={resource}>
        {({ applications, summary, pagination }) => (
          <>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                ['Hồ sơ', summary.total],
                ['Ứng viên', summary.uniqueApplicants],
                ['Chờ duyệt', summary.submitted],
                ['Qua vòng hồ sơ', summary.shortlisted],
                ['Không qua vòng hồ sơ', summary.rejected],
              ].map(([label, count]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 p-3"
                >
                  <dt>{label}</dt>
                  <dd className="text-xl font-bold">{count}</dd>
                </div>
              ))}
            </dl>
            <p role="status">{pagination.filteredTotal} hồ sơ phù hợp</p>
            {applications.length ? (
              <ul className="grid gap-3 md:grid-cols-2">
                {applications.map((application) => (
                  <li key={application.id}>
                    <Card
                      title={application.applicant}
                      subtitle={application.position}
                    >
                      <div className="space-y-2 p-4">
                        <p>
                          {statusLabels[application.screeningStatus]} ·{' '}
                          {formatDate(application.submittedAt.slice(0, 10))}
                        </p>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => setSelected(application.id)}
                          aria-label={`Xem hồ sơ ${application.applicant}`}
                        >
                          Xem hồ sơ
                        </Button>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                {summary.total
                  ? 'Không có hồ sơ phù hợp.'
                  : 'Chiến dịch chưa có hồ sơ.'}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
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
              <span>Trang {pagination.page}</span>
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
          </>
        )}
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
