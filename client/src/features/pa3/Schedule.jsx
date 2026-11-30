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

function Editor({ row, setup, onSave, action }) {
  const fields = action.error?.fields;
  const start = useRef(null);
  useEffect(() => {
    start.current?.focus();
  }, []);
  return (
    <Card title={`Chỉnh lượt ${row.applicationId}`}>
      <form
        className="space-y-4 p-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <div className="grid gap-3 sm:grid-cols-3">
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
        <Button type="submit" disabled={action.busy}>
          Cập nhật lượt
        </Button>
      </form>
    </Card>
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
  if (rows.length === 0) return <p className="p-5">Chưa có lượt phỏng vấn.</p>;
  return (
    <div
      className="overflow-x-auto"
      role="region"
      aria-label="Bảng lịch phỏng vấn"
      tabIndex={0}
    >
      <table className="w-full text-left">
        <thead className="bg-teal-50 text-teal-900">
          <tr>
            <th scope="col" className="w-3/5 p-2 sm:p-3">
              {locked ? 'Hồ sơ' : 'Hồ sơ và trạng thái'}
            </th>
            <th scope="col" className="p-2 sm:p-3">
              Giờ và phòng
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className="border-b border-slate-200 align-top"
              ref={row.id === firstConflictId ? conflictTarget : undefined}
              tabIndex={row.id === firstConflictId ? -1 : undefined}
            >
              <th scope="row" className="p-2 sm:p-3">
                <span className="block break-all">
                  {row.applicationId} · {row.applicant}
                </span>
                <span className="block break-normal font-normal">
                  {row.position}
                </span>
                {!locked && (
                  <div className="mt-2 font-normal">
                    <p
                      className={`font-bold ${row.status === 'CONFLICT' ? 'text-red-700' : 'text-teal-800'}`}
                    >
                      {statuses[row.status]}
                    </p>
                    {row.conflicts.length > 0 ? (
                      <ul className="text-red-700">
                        {row.conflicts.map(({ kind, otherApplicationId }) => (
                          <li key={`${kind}:${otherApplicationId}`}>
                            {conflictText({ kind, otherApplicationId })}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      row.reason && <p>{row.reason}</p>
                    )}
                  </div>
                )}
                {editable && (
                  <Button
                    className="mt-2 px-2"
                    variant="secondary"
                    type="button"
                    onClick={() => onEdit(row.id)}
                  >
                    Sửa {row.applicationId}
                  </Button>
                )}
              </th>
              <td className="p-2 sm:p-3">
                <span className="whitespace-nowrap font-semibold">
                  {row.start ? `${row.start}–${row.end}` : '—'}
                </span>
                {row.room && <span className="block">{row.room}</span>}
                {row.interviewer && (
                  <span className="block">{row.interviewer}</span>
                )}
              </td>
            </tr>
          ))}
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
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
        >
          <p className="font-semibold">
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
          title="Tạo lịch từ hồ sơ Shortlisted"
          subtitle={`${formatDate(setup.setup.date)} · ${setup.setup.durationMinutes} phút mỗi lượt`}
        >
          <form
            className="grid items-end gap-3 p-5 sm:grid-cols-3"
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
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        aria-label="Tổng hợp trạng thái"
      >
        {Object.entries(statuses).map(([status, label]) => (
          <li
            key={status}
            className="rounded-xl border border-slate-200 bg-white p-3"
          >
            <span className="block text-2xl font-extrabold">
              {rows.filter((item) => item.status === status).length}
            </span>
            {label}
          </li>
        ))}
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
        <div className="flex flex-wrap gap-2">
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
          className="rounded-xl border border-red-200 bg-white p-4 text-red-700"
        >
          <p className="font-bold">Chưa thể xác nhận lịch.</p>
          <ul className="list-disc space-y-1 pl-5">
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
          <div className="space-y-3">
            <p>Lưu thiết lập phỏng vấn trước khi tạo lịch.</p>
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
