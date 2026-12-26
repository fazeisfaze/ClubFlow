import React, { useEffect, useRef, useState } from 'react';
import {
  Button,
  ButtonLink,
  Card,
  Notice,
  formatDate,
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

const statuses = {
  PROPOSED: 'Đề xuất',
  CONFLICT: 'Xung đột',
  UNASSIGNED: 'Chưa xếp',
  CONFIRMED: 'Đã xác nhận',
};
const resources = {
  applicant: 'ứng viên',
  room: 'phòng',
  interviewer: 'người phỏng vấn',
};

function conflictText({ kind, otherApplicationId }) {
  return `Trùng ${resources[kind]}: ${otherApplicationId}`;
}

function Editor({ row, setup, onSave, onClose, action }) {
  const fields = action.error?.fields;
  const dialog = useRef(null);
  const start = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    start.current?.focus();
    return () => element.close();
  }, []);

  const statusKey = String(row.status || '').toLowerCase();

  return (
    <dialog
      ref={dialog}
      aria-labelledby="schedule-editor-title"
      className="dialog-surface m-auto max-h-[90dvh] w-[min(38rem,calc(100%-2rem))] overflow-auto p-0 text-slate-800"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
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
            <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <h2
            id="schedule-editor-title"
            className="font-display text-lg font-extrabold text-white"
          >
            Chỉnh lượt {row.applicationId}
          </h2>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="!border-sky-300/35 !bg-sky-950/50 !text-white !shadow-none hover:!bg-sky-900/80"
          onClick={onClose}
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

      <form
        className="space-y-5 p-5 sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <div className="surface-well flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
          <div className="min-w-0">
            <p className="font-display text-base font-extrabold text-slate-900">
              {row.applicationId} · {row.applicant}
            </p>
            <p className="text-sm font-semibold text-teal-700">
              {row.position}
            </p>
          </div>
          <span className={`status-pill status-${statusKey}`}>
            {statuses[row.status]}
          </span>
        </div>

        {row.conflicts.length > 0 && (
          <ul className="space-y-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">
            {row.conflicts.map(({ kind, otherApplicationId }) => (
              <li key={`${kind}:${otherApplicationId}`}>
                {conflictText({ kind, otherApplicationId })}
              </li>
            ))}
          </ul>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            ref={start}
            id="edit-start"
            name="start"
            label="Giờ bắt đầu"
            type="time"
            defaultValue={row.start ?? ''}
            error={fields?.start}
            required
          />
          <Select
            id="edit-interviewer"
            name="interviewerId"
            label="Người phỏng vấn"
            defaultValue={row.interviewerId ?? ''}
            error={fields?.interviewerId}
            required
          >
            <option value="">Chọn người</option>
            {setup.interviewerCatalogue
              .filter(({ id }) =>
                setup.setup.interviewers.some((item) => item.id === id),
              )
              .map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
          </Select>
          <Select
            id="edit-room"
            name="roomId"
            label="Phòng"
            defaultValue={row.roomId ?? ''}
            error={fields?.roomId}
            required
          >
            <option value="">Chọn phòng</option>
            {setup.roomCatalogue
              .filter(({ id }) => setup.setup.selectedRoomIds.includes(id))
              .map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
          </Select>
        </div>

        <ActionMessage action={action} />

        <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-200/80 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" disabled={action.busy}>
            Cập nhật lượt
          </Button>
        </div>
      </form>
    </dialog>
  );
}

function Timetable({
  rows,
  locked,
  editable,
  onEdit,
  conflictTarget,
  firstConflictId,
}) {
  if (rows.length === 0)
    return <p className="p-6 text-slate-600">Chưa có lượt phỏng vấn.</p>;
  return (
    <div
      className="overflow-x-auto"
      role="region"
      aria-label="Bảng lịch phỏng vấn"
      tabIndex={0}
    >
      <table className="w-full border-collapse text-left max-sm:block">
        <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-extrabold uppercase tracking-wider text-slate-600 max-sm:sr-only">
          <tr>
            <th scope="col" className="w-3/5 px-4 py-3 sm:px-6">
              {locked ? 'Hồ sơ' : 'Hồ sơ và trạng thái'}
            </th>
            <th scope="col" className="px-4 py-3 sm:px-6">
              Giờ và phòng
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/80 max-sm:block">
          {rows.map((row) => {
            const isConflict = row.status === 'CONFLICT';
            const statusKey = String(row.status || '').toLowerCase();
            return (
              <tr
                key={row.id}
                className={`align-top transition-colors max-sm:block ${
                  isConflict
                    ? 'bg-red-50/50 hover:bg-red-50/80'
                    : 'hover:bg-teal-50/35'
                }`}
                ref={row.id === firstConflictId ? conflictTarget : undefined}
                tabIndex={row.id === firstConflictId ? -1 : undefined}
              >
                <th
                  scope="row"
                  className="px-4 py-4 font-normal max-sm:block max-sm:pb-2 sm:px-6"
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={`tabular-mono mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-xs font-extrabold ${
                        isConflict
                          ? 'border-red-200 bg-red-100 text-red-800'
                          : 'border-teal-200 bg-teal-50 text-teal-800'
                      }`}
                    >
                      {String(row.applicationId || 'HS').slice(0, 4)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="break-words font-display text-base font-extrabold text-slate-900">
                          {row.applicationId} · {row.applicant}
                        </span>
                        <span className={`status-pill status-${statusKey}`}>
                          {statuses[row.status]}
                        </span>
                      </div>
                      <p className="mt-1 break-words text-sm font-semibold text-teal-700">
                        {row.position}
                      </p>
                      {!locked && (
                        <div className="mt-2">
                          {row.conflicts.length > 0 ? (
                            <ul className="space-y-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-sm leading-5 font-semibold text-red-700">
                              {row.conflicts.map(
                                ({ kind, otherApplicationId }) => (
                                  <li key={`${kind}:${otherApplicationId}`}>
                                    {conflictText({ kind, otherApplicationId })}
                                  </li>
                                ),
                              )}
                            </ul>
                          ) : (
                            row.reason && (
                              <p className="text-sm text-slate-600">
                                {row.reason}
                              </p>
                            )
                          )}
                        </div>
                      )}
                      {editable && (
                        <Button
                          className="mt-3 whitespace-nowrap px-3.5"
                          variant="secondary"
                          type="button"
                          onClick={() => onEdit(row.id)}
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
                            <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                          <span>Sửa {row.applicationId}</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </th>
                <td className="px-4 py-4 max-sm:block max-sm:pt-2 sm:px-6">
                  <div className="flex flex-col items-start gap-2">
                    <span
                      className={`tabular-mono inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1 text-sm font-extrabold ${
                        row.start
                          ? 'border-teal-200 bg-teal-50 text-teal-900'
                          : 'border-slate-200 bg-slate-50 text-slate-500'
                      }`}
                    >
                      <svg
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                      <span>{row.start ? `${row.start}–${row.end}` : '—'}</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5 text-sm">
                      {row.room && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-700">
                          <svg
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-teal-700"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 9h2m-2 4h2m4-4h2m-2 4h2" />
                          </svg>
                          <span>{row.room}</span>
                        </span>
                      )}
                      {row.interviewer && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700">
                          <svg
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-slate-500"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                            <circle cx="12" cy="7" r="4" />
                          </svg>
                          <span>{row.interviewer}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ScheduleBoard({ initial, setup, base, token }) {
  const [schedule, setSchedule] = useState(initial);
  const [selected, setSelected] = useState(null);
  const action = useAction();
  const fields = action.error?.fields;
  const rows = schedule?.assignments ?? [];
  const conflictTarget = useRef(null);
  const conflicting = rows.filter((item) => item.status === 'CONFLICT');
  const blockers = action.error?.details?.blockers ?? [];
  const locked = schedule?.status === 'CONFIRMED' || setup.locked;
  const editable = !locked && !schedule?.stale && !action.busy;
  const row = rows.find((item) => item.id === selected);
  const path = `${base}/schedule`;

  function describeBlocker(applicationId, reason) {
    const blocked = rows.find((item) => item.applicationId === applicationId);
    if (blocked?.conflicts.length)
      return blocked.conflicts.map(conflictText).join(' · ');
    if (blocked && !blocked.start) return 'Chưa xếp lịch phỏng vấn.';
    return reason;
  }

  function change(url, message, body, method = 'POST') {
    action.run(async () => {
      try {
        setSchedule(await request(url, { method, token, body }));
      } catch (error) {
        if (!error.details?.currentSchedule) throw error;
        setSchedule(error.details.currentSchedule);
        setSelected(null);
        throw new Error(
          'Lịch đã thay đổi. Kiểm tra bản mới trước khi xác nhận lại.',
        );
      }
      setSelected(null);
    }, message);
  }
  function generate(event) {
    event.preventDefault();
    const { windowStart, windowEnd } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    change(`${path}/generate`, 'Đã tạo bản nháp.', {
      windowStart,
      windowEnd,
      date: setup.setup.date,
      durationMinutes: setup.setup.durationMinutes,
    });
  }

  return (
    <div className="space-y-4">
      {locked && (
        <Notice>
          <p className="font-semibold">Lịch đã xác nhận.</p>
          <p>Xem lịch đã chốt hoặc tải bản CSV.</p>
        </Notice>
      )}
      {locked && (
        <Button
          type="button"
          variant="secondary"
          disabled={action.busy}
          onClick={() =>
            action.run(
              () =>
                request(`${base}/demo/complete-interviews`, {
                  method: 'POST',
                  token,
                }),
              'Đã kết thúc buổi phỏng vấn mẫu.',
            )
          }
        >
          Kết thúc phỏng vấn mẫu
        </Button>
      )}
      {schedule?.stale && (
        <Notice tone="amber">
          Thiết lập đã đổi. Tạo lại bản nháp trước khi chỉnh sửa hoặc xác nhận.
        </Notice>
      )}
      {!locked && !schedule?.stale && conflicting.length > 0 && (
        <section
          aria-label="Xung đột cần sửa"
          className="university-notice rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950"
        >
          <p className="text-sm font-bold sm:text-base">
            Sửa các lượt trùng trước khi xác nhận lịch.
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-2 text-left"
            onClick={() => conflictTarget.current?.focus()}
          >
            Xem xung đột{' '}
            {conflicting.map(({ applicationId }) => applicationId).join(' / ')}
          </Button>
        </section>
      )}
      {!locked &&
        !schedule?.stale &&
        rows.length > 0 &&
        rows.every((item) => item.status === 'PROPOSED') && (
          <Notice>Đã xếp đủ lượt. Xác nhận sẽ kiểm tra lịch lần cuối.</Notice>
        )}
      {!locked && (
        <Card
          title="Tạo lịch từ hồ sơ qua vòng lọc"
          subtitle={`${formatDate(setup.setup.date)} · ${setup.setup.durationMinutes} phút mỗi lượt`}
        >
          <form
            className="grid items-end gap-3.5 p-5 sm:grid-cols-3"
            onSubmit={generate}
          >
            <Input
              id="window-start"
              name="windowStart"
              label="Bắt đầu khung"
              type="time"
              defaultValue={
                schedule?.windowStart ?? setup.setup.slots[0]?.start ?? ''
              }
              error={fields?.windowStart}
              required
            />
            <Input
              id="window-end"
              name="windowEnd"
              label="Kết thúc khung"
              type="time"
              defaultValue={
                schedule?.windowEnd ?? setup.setup.slots.at(-1)?.end ?? ''
              }
              error={fields?.windowEnd}
              required
            />
            <Button type="submit" disabled={action.busy}>
              Tạo bản nháp
            </Button>
          </form>
        </Card>
      )}
      <ul
        className="grid grid-cols-2 gap-3.5 sm:grid-cols-4"
        aria-label="Tổng hợp trạng thái"
      >
        {Object.entries(statuses).map(([status, label]) => {
          const dotColors = {
            PROPOSED: 'bg-sky-500',
            CONFIRMED: 'bg-emerald-600',
            UNASSIGNED: 'bg-amber-500',
            CONFLICT: 'bg-red-600',
          };
          const barColor = dotColors[status] ?? 'bg-teal-700';
          const count = rows.filter((item) => item.status === status).length;
          const pct = rows.length ? Math.round((count / rows.length) * 100) : 0;
          return (
            <li
              key={status}
              className="university-card flex flex-col justify-between rounded-2xl bg-white p-4"
            >
              <div>
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full ${barColor}`}
                  />
                  <span>{label}</span>
                </span>
                <span className="tabular-mono mt-2 block text-2xl font-extrabold tracking-tight text-slate-900">
                  {count}
                </span>
              </div>
              <span
                aria-hidden="true"
                className="mt-3 block h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
              >
                <span
                  className={`block h-full rounded-full ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </span>
            </li>
          );
        })}
      </ul>
      <Card title="Lịch theo hồ sơ">
        <Timetable
          rows={rows}
          locked={locked}
          editable={!locked && !schedule?.stale}
          onEdit={setSelected}
          conflictTarget={conflictTarget}
          firstConflictId={conflicting[0]?.id}
        />
      </Card>
      {row && !locked && (
        <Editor
          key={row.id}
          row={row}
          setup={setup}
          action={action}
          onClose={() => setSelected(null)}
          onSave={(body) =>
            change(
              `/api/schedules/${resourceId(schedule.id)}/assignments/${resourceId(row.id)}`,
              'Đã cập nhật lượt.',
              body,
              'PATCH',
            )
          }
        />
      )}
      {schedule && (
        <div className="university-card flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-white p-4 sm:px-5">
          <div className="flex flex-wrap gap-2.5">
            {!locked && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!editable}
                  onClick={() => change(`${path}/save`, 'Đã lưu bản nháp.')}
                >
                  Lưu bản nháp
                </Button>
                <Button
                  type="button"
                  disabled={!editable}
                  onClick={() =>
                    change(`${path}/confirm`, undefined, {
                      revision: schedule.revision,
                    })
                  }
                >
                  Xác nhận lịch
                </Button>
              </>
            )}
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={action.busy}
            onClick={() =>
              action.run(async () => {
                saveDownload(
                  await request(`${path}.csv`, { token, responseType: 'blob' }),
                  'clubflow-schedule.csv',
                );
              })
            }
          >
            Tải CSV
          </Button>
        </div>
      )}
      {blockers.length === 0 ? (
        <ActionMessage action={action} />
      ) : (
        <div
          role="alert"
          className="university-card rounded-2xl border-red-200 bg-red-50/80 p-4 text-red-700"
        >
          <p className="font-bold">Chưa thể xác nhận lịch.</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm font-medium">
            {blockers.map(({ applicationId, reason }, index) => (
              <li key={index}>
                {applicationId && `${applicationId} · `}
                {describeBlocker(applicationId, reason)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function Schedule({ base, token, campaign }) {
  const setup = useResource(`${base}/interview-setup`, token);
  const schedule = useResource(`${base}/schedule`, token);
  return (
    <Resource resource={setup}>
      {(data) =>
        !data.setup ? (
          <div className="university-card max-w-xl space-y-4 p-6">
            <p className="font-semibold text-slate-800">
              Lưu thiết lập phỏng vấn trước khi tạo lịch.
            </p>
            <ButtonLink
              href={`#/pa3/setup?campaignId=${resourceId(campaign.id)}`}
            >
              Mở thiết lập
            </ButtonLink>
          </div>
        ) : schedule.error?.status === 404 ? (
          <ScheduleBoard setup={data} base={base} token={token} />
        ) : (
          <Resource resource={schedule}>
            {(initial) => (
              <ScheduleBoard
                initial={initial}
                setup={data}
                base={base}
                token={token}
              />
            )}
          </Resource>
        )
      }
    </Resource>
  );
}
