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

function Check({ checked, onChange, children }) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input
        className="size-5 shrink-0"
        type="checkbox"
        checked={checked}
        onChange={onChange}
      />{' '}
      {children}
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
    <form onSubmit={submit} className="space-y-4">
      {initial.locked && <Notice>Lịch đã xác nhận. Thiết lập chỉ đọc.</Notice>}
      <fieldset
        disabled={initial.locked || action.busy}
        className="grid min-w-0 items-start gap-4 md:grid-cols-2"
      >
        <legend className="sr-only">Thông tin thiết lập</legend>
        <Card title="Khung giờ và thời lượng">
          <div className="space-y-4 p-5">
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
            {setup.slots.length === 0 && <p>Chưa có khung giờ.</p>}
            {setup.slots.map((slot, index) => (
              <div
                key={slot.id}
                className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2"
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
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => removeSlot(slot.id)}
                >
                  Xóa khung {index + 1}
                </Button>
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
        </Card>
        <Card title="Phòng phỏng vấn">
          <div className="p-5">
            {fields.selectedRoomIds && (
              <p role="alert" className="text-red-700">
                {fields.selectedRoomIds}
              </p>
            )}
            {initial.roomCatalogue.length === 0 && (
              <p>Chưa có phòng trong danh mục.</p>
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
        <Card title="Phân công người phỏng vấn" className="md:col-span-2">
          <div className="grid gap-4 p-5 lg:grid-cols-3">
            {initial.interviewerCatalogue.length === 0 && (
              <p>Chưa có người phỏng vấn.</p>
            )}
            {initial.interviewerCatalogue.map((person) => {
              const index = setup.interviewers.findIndex(
                (item) => item.id === person.id,
              );
              const assignment = setup.interviewers[index];
              return (
                <fieldset
                  key={person.id}
                  className="min-w-0 rounded-xl border border-slate-200 p-3"
                >
                  <legend className="font-bold">{person.name}</legend>
                  <p className="font-semibold">Vị trí phụ trách</p>
                  {fields[`interviewers[${index}].positionIds`] && (
                    <p role="alert">
                      {fields[`interviewers[${index}].positionIds`]}
                    </p>
                  )}
                  {positions.map((position) => (
                    <Check
                      key={position.id}
                      checked={
                        assignment?.positionIds.includes(position.id) ?? false
                      }
                      onChange={() =>
                        togglePerson(person.id, 'positionIds', position.id)
                      }
                    >
                      {position.title}
                    </Check>
                  ))}
                  <p className="mt-2 font-semibold">Giờ có thể tham gia</p>
                  {fields[`interviewers[${index}].slotIds`] && (
                    <p role="alert">
                      {fields[`interviewers[${index}].slotIds`]}
                    </p>
                  )}
                  {setup.slots.map((slot, at) => (
                    <Check
                      key={slot.id}
                      checked={assignment?.slotIds.includes(slot.id) ?? false}
                      onChange={() =>
                        togglePerson(person.id, 'slotIds', slot.id)
                      }
                    >
                      {slot.start || `Khung ${at + 1}`} – {slot.end || '…'}
                    </Check>
                  ))}
                </fieldset>
              );
            })}
          </div>
        </Card>
      </fieldset>
      {!initial.locked && (
        <Button type="submit" disabled={action.busy}>
          Lưu thiết lập
        </Button>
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
