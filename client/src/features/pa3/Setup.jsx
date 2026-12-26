import React, { useState } from 'react';
import { Button, Card, Notice } from '../../components/Shared.jsx';
import { request } from '../../lib/api/request.mjs';
import {
  ActionMessage,
  Input,
  Resource,
  Select,
  useAction,
  useResource,
} from './shared.jsx';

function toggle(ids, id) {
  return ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];
}

function initialsFor(name) {
  const parts = String(name || 'U')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts.at(-1)[0]}`.toUpperCase();
}

function Check({ checked, onChange, children }) {
  return (
    <label className="choice-tile text-sm font-medium text-slate-800">
      <input
        className="size-5 shrink-0"
        type="checkbox"
        checked={checked}
        onChange={onChange}
      />
      <span className="min-w-0 break-words">{children}</span>
    </label>
  );
}

function SetupForm({ initial, campaign, path, token }) {
  const [setup, setSetup] = useState(
    () =>
      initial.setup ?? {
        date: '',
        durationMinutes: 20,
        slots: [],
        selectedRoomIds: [],
        interviewers: [],
      },
  );
  const action = useAction();
  const fields = action.error?.fields ?? {};
  const positions = campaign.departments.flatMap((item) => item.positions);
  const set = (field, value) =>
    setSetup((current) => ({ ...current, [field]: value }));

  function updateSlot(index, field, value) {
    set(
      'slots',
      setup.slots.map((slot, at) =>
        at === index ? { ...slot, [field]: value } : slot,
      ),
    );
  }
  function removeSlot(id) {
    setSetup((current) => ({
      ...current,
      slots: current.slots.filter((slot) => slot.id !== id),
      interviewers: current.interviewers.map((person) => ({
        ...person,
        slotIds: person.slotIds.filter((slotId) => slotId !== id),
      })),
    }));
  }
  function togglePerson(id, field, value) {
    const person = setup.interviewers.find((item) => item.id === id);
    const next = {
      id,
      positionIds: [],
      slotIds: [],
      ...person,
      [field]: toggle(person?.[field] ?? [], value),
    };
    set(
      'interviewers',
      person
        ? setup.interviewers.map((item) => (item.id === id ? next : item))
        : [...setup.interviewers, next],
    );
  }
  function submit(event) {
    event.preventDefault();
    action.run(async () => {
      const saved = await request(path, { method: 'PUT', token, body: setup });
      setSetup(saved.setup);
    }, 'Đã lưu thiết lập.');
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {initial.locked && <Notice>Lịch đã xác nhận. Thiết lập chỉ đọc.</Notice>}
      <fieldset
        disabled={initial.locked || action.busy}
        className="grid min-w-0 items-start gap-5 md:grid-cols-2"
      >
        <legend className="sr-only">Thông tin thiết lập</legend>
        <Card
          title="Khung giờ và thời lượng"
          subtitle="Thiết lập ngày, thời lượng mỗi lượt và các khung giờ mở phỏng vấn."
        >
          <div className="space-y-4 p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="setup-date"
                label="Ngày phỏng vấn"
                type="date"
                value={setup.date}
                min={campaign.closesAt}
                onChange={(event) => set('date', event.target.value)}
                error={fields.date}
                required
              />
              <Select
                id="setup-duration"
                label="Thời lượng mỗi lượt"
                value={setup.durationMinutes}
                onChange={(event) =>
                  set('durationMinutes', Number(event.target.value))
                }
                error={fields.durationMinutes}
              >
                {[15, 20, 30].map((value) => (
                  <option key={value} value={value}>
                    {value} phút
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-3 border-t border-slate-200/80 pt-4">
              {setup.slots.length === 0 && (
                <p className="surface-well rounded-xl px-4 py-3 text-sm text-slate-600">
                  Chưa có khung giờ.
                </p>
              )}
              {setup.slots.map((slot, index) => (
                <div
                  key={slot.id}
                  className="surface-well grid gap-3 rounded-xl p-3.5 sm:grid-cols-2"
                >
                  <Input
                    id={`slot-start-${slot.id}`}
                    label={`Bắt đầu ${index + 1}`}
                    type="time"
                    value={slot.start}
                    required
                    onChange={(event) =>
                      updateSlot(index, 'start', event.target.value)
                    }
                    error={fields[`slots[${index}].start`]}
                  />
                  <Input
                    id={`slot-end-${slot.id}`}
                    label={`Kết thúc ${index + 1}`}
                    type="time"
                    value={slot.end}
                    required
                    onChange={(event) =>
                      updateSlot(index, 'end', event.target.value)
                    }
                    error={fields[`slots[${index}].end`]}
                  />
                  <div className="sm:col-span-2">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => removeSlot(slot.id)}
                    >
                      Xóa khung {index + 1}
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  set('slots', [
                    ...setup.slots,
                    { id: `slot-${crypto.randomUUID()}`, start: '', end: '' },
                  ])
                }
              >
                Thêm khung giờ
              </Button>
            </div>
          </div>
        </Card>
        <Card
          title="Phòng phỏng vấn"
          subtitle="Chọn các phòng được sử dụng để xếp lịch phỏng vấn."
        >
          <div className="space-y-2.5 p-5 sm:p-6">
            {fields.selectedRoomIds && (
              <p role="alert" className="text-sm font-semibold text-red-700">
                {fields.selectedRoomIds}
              </p>
            )}
            {initial.roomCatalogue.length === 0 && (
              <p className="surface-well rounded-xl px-4 py-3 text-sm text-slate-600">
                Chưa có phòng trong danh mục.
              </p>
            )}
            {initial.roomCatalogue.map((room) => (
              <Check
                key={room.id}
                checked={setup.selectedRoomIds.includes(room.id)}
                onChange={() =>
                  set('selectedRoomIds', toggle(setup.selectedRoomIds, room.id))
                }
              >
                {room.name}
              </Check>
            ))}
          </div>
        </Card>
        <Card
          title="Phân công người phỏng vấn"
          subtitle="Chọn vị trí chuyên môn và khung giờ tham gia của từng người phỏng vấn."
          className="md:col-span-2"
        >
          <div className="grid gap-4 p-5 sm:p-6 lg:grid-cols-3">
            {initial.interviewerCatalogue.length === 0 && (
              <p className="surface-well rounded-xl px-4 py-3 text-sm text-slate-600">
                Chưa có người phỏng vấn.
              </p>
            )}
            {initial.interviewerCatalogue.map((person) => {
              const index = setup.interviewers.findIndex(
                (item) => item.id === person.id,
              );
              const assignment = setup.interviewers[index];
              return (
                <fieldset
                  key={person.id}
                  className="surface-well min-w-0 space-y-3 rounded-2xl p-4"
                >
                  <legend className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 font-display text-sm font-extrabold text-slate-900 shadow-xs">
                    <span
                      aria-hidden="true"
                      className="grid h-6 w-6 place-items-center rounded-full bg-teal-50 text-xs font-extrabold text-teal-800"
                    >
                      {initialsFor(person.name)}
                    </span>
                    <span>{person.name}</span>
                  </legend>
                  <div className="space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Vị trí phụ trách
                    </p>
                    {fields[`interviewers[${index}].positionIds`] && (
                      <p
                        role="alert"
                        className="text-sm font-semibold text-red-700"
                      >
                        {fields[`interviewers[${index}].positionIds`]}
                      </p>
                    )}
                    <div className="space-y-2">
                      {positions.map((position) => (
                        <Check
                          key={position.id}
                          checked={
                            assignment?.positionIds.includes(position.id) ??
                            false
                          }
                          onChange={() =>
                            togglePerson(person.id, 'positionIds', position.id)
                          }
                        >
                          {position.title}
                        </Check>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2 border-t border-slate-200/80 pt-3">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Giờ có thể tham gia
                    </p>
                    {fields[`interviewers[${index}].slotIds`] && (
                      <p
                        role="alert"
                        className="text-sm font-semibold text-red-700"
                      >
                        {fields[`interviewers[${index}].slotIds`]}
                      </p>
                    )}
                    <div className="space-y-2">
                      {setup.slots.map((slot, at) => (
                        <Check
                          key={slot.id}
                          checked={
                            assignment?.slotIds.includes(slot.id) ?? false
                          }
                          onChange={() =>
                            togglePerson(person.id, 'slotIds', slot.id)
                          }
                        >
                          {slot.start || `Khung ${at + 1}`} – {slot.end || '…'}
                        </Check>
                      ))}
                    </div>
                  </div>
                </fieldset>
              );
            })}
          </div>
        </Card>
      </fieldset>
      {!initial.locked && (
        <div className="university-card flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 sm:px-5">
          <p className="text-sm text-slate-500">
            Lưu thiết lập trước khi chuyển sang bước xếp lịch phỏng vấn.
          </p>
          <Button type="submit" disabled={action.busy}>
            Lưu thiết lập
          </Button>
        </div>
      )}
      <ActionMessage action={action} />
    </form>
  );
}

export default function Setup({ campaign, base, token }) {
  const path = `${base}/interview-setup`;
  const resource = useResource(path, token);
  return (
    <Resource resource={resource}>
      {(initial) => (
        <SetupForm
          key={campaign.id}
          initial={initial}
          campaign={campaign}
          path={path}
          token={token}
        />
      )}
    </Resource>
  );
}
