import {
  generateSchedule,
  parseMinute,
  reviewSchedule,
} from '../client/src/domain.js';

function availability(date, slots) {
  const windows = [];
  for (const slot of [...slots].sort((a, b) =>
    a.start.localeCompare(b.start),
  )) {
    const last = windows.at(-1);
    if (last && slot.start <= last.end) {
      if (slot.end > last.end) last.end = slot.end;
    } else {
      windows.push({ date, start: slot.start, end: slot.end });
    }
  }
  return windows;
}

function idOrder(a, b) {
  return a.id.localeCompare(b.id);
}

export function resources(state) {
  const { setup } = state;
  const interviewerMap = new Map(
    state.interviewers.map((person) => [person.id, person]),
  );
  return {
    interviewers: setup.interviewers
      .map(({ id, positionIds, slotIds }) => ({
        id,
        name: interviewerMap.get(id).name,
        positionIds,
        availability: availability(
          setup.date,
          setup.slots.filter((slot) => slotIds.includes(slot.id)),
        ),
      }))
      .sort(idOrder),
    rooms: state.rooms
      .filter((room) => setup.selectedRoomIds.includes(room.id))
      .map((room) =>
        state.scheduleId
          ? { ...room, availability: availability(setup.date, setup.slots) }
          : room,
      )
      .sort(idOrder),
    applications: state.applications
      .map((application) =>
        state.scheduleId
          ? {
              ...application,
              applicant: application.studentName,
              status: {
                SUBMITTED: 'Submitted',
                SHORTLISTED: 'Shortlisted',
                REJECTED: 'Rejected',
              }[application.screeningStatus],
              availability: availability(
                setup.date,
                setup.slots.filter((slot) =>
                  application.slotIds.includes(slot.id),
                ),
              ),
            }
          : application,
      )
      .sort(idOrder),
  };
}

const resourceKinds = ['applicant', 'interviewer', 'room'];

function appOverlap(a, b, kind) {
  return (
    a.date === b.date &&
    a[`${kind}Id`] &&
    a[`${kind}Id`] === b[`${kind}Id`] &&
    a.start < b.end &&
    b.start < a.end
  );
}

export function inspect(state, occupied = []) {
  const review = reviewSchedule({
    ...resources(state),
    campaign: state.campaign,
    closesAt: state.campaign.closesAt,
    settings: state.settings,
    draftSettings: state.settings,
    applicationsClosed: state.today > state.campaign.closesAt,
    assignments: state.assignments,
    confirmed: state.confirmed,
  });
  let hasExternalConflict = false;
  for (const row of review.assignments) {
    if (row.status === 'Unassigned') continue;
    const kinds = resourceKinds.filter((kind) =>
      occupied.some((other) => appOverlap(row, other, kind)),
    );
    if (!kinds.length) continue;
    row.status = 'Conflict';
    row.conflicts = [...new Set([...row.conflicts, ...kinds])];
    hasExternalConflict = true;
  }
  return {
    ...review,
    occupied,
    allowed: review.allowed && !hasExternalConflict,
  };
}

export function scheduleDto(state, review = inspect(state)) {
  return {
    id: state.scheduleId ?? 'S01',
    campaignId: state.campaign.id,
    status: state.confirmed ? 'CONFIRMED' : 'DRAFT',
    revision: state.revision,
    stale: state.stale,
    date: state.settings.date,
    windowStart: state.settings.windowStart,
    windowEnd: state.settings.windowEnd,
    durationMinutes: state.settings.duration,
    assignments: review.assignments.map((row) => ({
      id: row.id,
      applicationId: row.applicationId,
      applicantId: row.applicantId,
      applicant: row.applicant,
      positionId: state.applications.find((app) => app.id === row.applicationId)
        .positionId,
      position: row.position,
      interviewerId: row.interviewerId || null,
      interviewer: row.interviewer || null,
      roomId: row.roomId || null,
      room: row.room || null,
      start: row.start || null,
      end: row.end || null,
      status: row.status.toUpperCase(),
      reason: row.reason || null,
      conflicts: row.conflicts.flatMap((kind) =>
        [
          ...review.assignments.filter((other) => other.status === 'Conflict'),
          ...review.occupied,
        ]
          .filter(
            (other) => row.id !== other.id && appOverlap(row, other, kind),
          )
          .map((other) => ({ kind, otherApplicationId: other.applicationId })),
      ),
    })),
  };
}

export function generate(state, settings, occupied = []) {
  const { applications, interviewers, rooms } = resources(state);
  state.assignments = generateSchedule({
    ...settings,
    applications,
    interviewers,
    rooms,
    slots: state.setup.slots,
    closesAt: state.campaign.closesAt,
    canAssign: (candidate) =>
      !occupied.some((row) =>
        resourceKinds.some((kind) => appOverlap(candidate, row, kind)),
      ),
  });
  if (state.scheduleId) {
    state.assignments = state.assignments.map((row) => ({
      ...row,
      id: `${state.scheduleId}-${row.id}`,
    }));
  }
  state.settings = settings;
  state.stale = false;
  state.revision += 1;
}

export function editAssignment(state, id, { start, interviewerId, roomId }) {
  const room = state.rooms.find((value) => value.id === roomId);
  const interviewer = state.interviewers.find(
    (value) => value.id === interviewerId,
  );
  const endMinute = parseMinute(start) + state.settings.duration;
  const end = `${String(Math.floor(endMinute / 60)).padStart(2, '0')}:${String(endMinute % 60).padStart(2, '0')}`;
  const row = inspect(state).assignments.find(
    (assignment) => assignment.id === id,
  );
  const updated = {
    ...row,
    generationReason: undefined,
    start,
    end,
    date: state.settings.date,
    roomId,
    room: room.name,
    interviewerId,
    interviewer: interviewer.name,
  };
  state.assignments = [
    ...state.assignments.filter((assignment) => assignment.id !== id),
    updated,
  ];
  state.revision += 1;
}
