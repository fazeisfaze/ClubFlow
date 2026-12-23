import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';
import { parseMinute } from '../client/src/domain.js';
import { editAssignment, generate, inspect, scheduleDto } from './schedule.mjs';

const mode = process.env.MOCK_MODE || 'normal';
const state = JSON.parse(
  readFileSync(new URL('./data/pa3.json', import.meta.url), 'utf8'),
);
Object.assign(state, {
  today: '2026-11-08',
  confirmed: false,
  stale: false,
  revision: 1,
  settings: {
    date: state.setup.date,
    duration: state.setup.durationMinutes,
    windowStart: '09:00',
    windowEnd: '11:00',
  },
  assessments: new Map(),
  results: new Map(),
});

const routes = [];
function route(method, path, roles, handler) {
  const re = new RegExp(
    `^/api${path.replaceAll('.', '\\.').replace(/:\w+/g, '([^/]+)')}$`,
  );
  routes.push({ method, re, roles, handler });
}

function fail(status, code, message, fields = {}, details = {}) {
  throw { status, error: { code, message, fields, details } };
}

function invalid(fields) {
  fail(
    400,
    'VALIDATION_ERROR',
    'Please correct the highlighted fields.',
    fields,
  );
}

function missing() {
  fail(404, 'NOT_FOUND', 'Resource not found.');
}

function conflict(message, details) {
  fail(409, 'STATE_CONFLICT', message, {}, details);
}

function unlocked(scope) {
  if (scope?.confirmed) conflict('The schedule is already confirmed.');
}

function campaign(id) {
  if (id !== state.campaign.id) missing();
  return state.campaign;
}

function app(id) {
  const application = state.applications.find((item) => item.id === id);
  if (!application) missing();
  return application;
}

function tokenFor(account) {
  return `demo-${account.id}`;
}

function userFor(req) {
  return state.accounts.find(
    (person) => req.headers.authorization === `Bearer ${tokenFor(person)}`,
  );
}

async function body(req) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 64 * 1024) invalid({ body: 'Request is too large.' });
    chunks.push(chunk);
  }
  let value;
  try {
    value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    invalid({ body: 'Send a JSON object.' });
  }
  if (!value || typeof value !== 'object' || Array.isArray(value))
    invalid({ body: 'Send a JSON object.' });
  return value;
}

const success = (value, status = 200, type = 'application/json') => ({
  status,
  type,
  value,
});

route('GET', '/auth/capabilities', null, () =>
  success({ emailSignUp: false, googleSignIn: false, googleSignUp: false, executiveSignUp: false }),
);

route('POST', '/auth/login', null, async ({ req }) => {
  const { email, password } = await body(req);
  const fields = {};
  if (
    typeof email !== 'string' ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
    email.length > 254
  ) {
    fields.email = 'Enter a valid email address.';
  }
  if (typeof password !== 'string' || !password.length || password.length > 128)
    fields.password = 'Enter a password.';
  if (Object.keys(fields).length) invalid(fields);
  const account = state.accounts.find(
    ({ handle }) =>
      email.toLowerCase() === `${handle}@clubflow.test` &&
      password === `${handle}-demo`,
  );
  if (!account)
    fail(401, 'UNAUTHENTICATED', 'The demo credentials are incorrect.');
  const { id, name, role } = account;
  return success({ token: tokenFor(account), user: { id, name, role } });
});

let discoverable = state.campaign;

route('GET', '/campaigns/published', null, () => {
  const {
    id,
    name,
    club,
    description,
    opensAt,
    closesAt,
    instructions,
    departments,
  } = discoverable;
  return success({
    campaign:
      discoverable.state === 'Published'
        ? {
            id,
            name,
            club,
            description,
            opensAt,
            closesAt,
            instructions,
            departments,
            acceptingApplications:
              opensAt <= state.today && state.today <= closesAt,
          }
        : null,
  });
});

const executive = ['executive'];
const interviewer = ['interviewer'];
const applicant = ['applicant'];
function setupDto(setup = state.setup, locked = state.confirmed) {
  return {
    setup,
    locked,
    roomCatalogue: state.rooms.map(({ id, name }) => ({ id, name })),
    interviewerCatalogue: state.interviewers.map(({ id, name }) => ({
      id,
      name,
    })),
  };
}

const isDuration = (value) => [15, 20, 30].includes(value);
const isDate = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(`${value}T`);
const drafts = new Map();
const campaignSetups = new Map();

function draftFrom(input, previous) {
  const usedIds = new Set();
  function rowId(row, siblings, path) {
    if (!Object.hasOwn(row, 'id')) return randomUUID();
    const { id } = row;
    if (!siblings?.some((item) => item.id === id) || usedIds.has(id)) {
      fields[path] = 'Use a unique saved ID from this parent.';
    }
    usedIds.add(id);
    return id;
  }
  const fields = {};
  function text(record, key, limit, path = key) {
    const value = Object.hasOwn(record, key) ? record[key] : '';
    if (typeof value !== 'string' || value.length > limit)
      fields[path] = `Enter up to ${limit} characters.`;
    return value;
  }
  function rows(record, key, path = key) {
    const value = Object.hasOwn(record, key) ? record[key] : [];
    if (
      !Array.isArray(value) ||
      value.length > 30 ||
      value.some((row) => !row || typeof row !== 'object' || Array.isArray(row))
    ) {
      fields[path] = 'Enter up to 30 valid rows.';
      return [];
    }
    return value;
  }
  function known(record, keys, path = '') {
    for (const key of Object.keys(record))
      if (!keys.includes(key)) fields[`${path}${key}`] = 'Unknown field.';
  }
  known(input, [
    'name',
    'club',
    'description',
    'instructions',
    'opensAt',
    'closesAt',
    'departments',
  ]);
  const draft = Object.fromEntries(
    Object.entries({
      name: 120,
      club: 120,
      description: 5000,
      instructions: 2000,
    }).map(([key, limit]) => [key, text(input, key, limit)]),
  );
  for (const key of ['opensAt', 'closesAt']) {
    draft[key] = input[key] ?? null;
    if (draft[key] !== null && !isDate(draft[key]))
      fields[key] = 'Enter a valid date.';
  }
  draft.departments = rows(input, 'departments').map((department, index) => {
    const path = `departments[${index}].`;
    known(department, ['id', 'name', 'positions'], path);
    const oldDepartment = previous?.departments.find(
      ({ id }) => id === department.id,
    );
    return {
      id: rowId(department, previous?.departments, `${path}id`),
      name: text(department, 'name', 120, `${path}name`),
      positions: rows(department, 'positions', `${path}positions`).map(
        (position, nested) => {
          const prefix = `${path}positions[${nested}].`;
          known(
            position,
            ['id', 'title', 'description', 'requirements', 'quota'],
            prefix,
          );
          const quota = position.quota ?? null;
          if (
            quota !== null &&
            (!Number.isInteger(quota) || quota < 0 || quota > 1000)
          )
            fields[`${prefix}quota`] = 'Enter an integer from 0 to 1000.';
          return {
            id: rowId(position, oldDepartment?.positions, `${prefix}id`),
            title: text(position, 'title', 120, `${prefix}title`),
            description: text(
              position,
              'description',
              2000,
              `${prefix}description`,
            ),
            requirements: text(
              position,
              'requirements',
              2000,
              `${prefix}requirements`,
            ),
            quota,
          };
        },
      ),
    };
  });
  if (Object.keys(fields).length) invalid(fields);
  return {
    ...draft,
    id: previous?.id ?? randomUUID(),
    state: 'Draft',
    locked: false,
  };
}

route('POST', '/campaigns', executive, async ({ req }) => {
  const draft = draftFrom(await body(req));
  drafts.set(draft.id, draft);
  return success({ campaign: draft }, 201);
});

route('GET', '/campaigns/:id', executive, ({ params: [id] }) => {
  const draft = drafts.get(id);
  return success({
    campaign: {
      ...(draft ?? campaign(id)),
      locked: Boolean(scheduleScope(id)?.confirmed),
    },
  });
});

route('PUT', '/campaigns/:id', executive, async ({ params: [id], req }) => {
  const input = await body(req);
  const current = drafts.get(id) ?? campaign(id);
  if (current.state !== 'Draft' || current.locked)
    conflict('Only an unlocked draft can be changed.');
  const draft = draftFrom(input, current);
  const setup = campaignSetups.get(id);
  if (setup && (!draft.closesAt || setup.date <= draft.closesAt))
    invalid({
      closesAt: 'Choose a closing date before the saved interview date.',
    });
  const positionIds = new Set(
    draft.departments.flatMap((department) =>
      department.positions.map(({ id }) => id),
    ),
  );
  if (
    setup?.interviewers.some((person) =>
      person.positionIds.some((positionId) => !positionIds.has(positionId)),
    )
  ) {
    conflict(
      'The draft would remove a position referenced by interview setup.',
    );
  }
  drafts.set(id, draft);
  return success({ campaign: draft });
});

route('POST', '/campaigns/:id/publish', executive, ({ params: [id] }) => {
  const current = drafts.get(id) ?? campaign(id);
  if (current.state !== 'Draft' || current.locked)
    conflict('Only an unlocked draft can be published.');
  const fields = {};
  function required(record, keys, prefix = '') {
    for (const key of keys) {
      if (!record[key]?.trim()) fields[`${prefix}${key}`] = 'Enter a value.';
    }
  }
  required(current, ['name', 'club', 'description', 'instructions']);
  if (!current.opensAt) fields.opensAt = 'Enter an opening date.';
  if (!current.closesAt || current.opensAt > current.closesAt)
    fields.closesAt = 'Enter a closing date on or after opening.';
  else if (campaignSetups.get(id)?.date <= current.closesAt)
    fields.closesAt = 'Choose a closing date before the saved interview date.';
  if (!current.departments.length) fields.departments = 'Add a department.';
  current.departments.forEach((department, index) => {
    const path = `departments[${index}].`;
    required(department, ['name'], path);
    if (!department.positions.length)
      fields[`${path}positions`] = 'Add a position.';
    department.positions.forEach((position, nested) => {
      const prefix = `${path}positions[${nested}].`;
      required(position, ['title', 'description', 'requirements'], prefix);
      if (!position.quota || position.quota < 1)
        fields[`${prefix}quota`] = 'Enter a positive integer.';
    });
  });
  if (Object.keys(fields).length) invalid(fields);
  if (
    discoverable.state === 'Published' &&
    state.today <= discoverable.closesAt
  ) {
    conflict('The current campaign application window has not ended.');
  }
  const published = { ...current, state: 'Published' };
  drafts.set(id, published);
  discoverable = published;
  return success({ campaign: published });
});

function dayAfter(date) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().split('T')[0];
}

function advancePast(date) {
  const next = dayAfter(date);
  if (next > state.today) state.today = next;
}

route(
  'POST',
  '/campaigns/:id/demo/close-applications',
  executive,
  ({ params: [id] }) => {
    const current = drafts.get(id) ?? campaign(id);
    if (
      current !== discoverable ||
      current.state !== 'Published' ||
      state.today < current.opensAt ||
      scheduleScope(id)?.confirmed
    )
      conflict(
        'Only the current unlocked campaign can close applications after opening.',
      );
    advancePast(current.closesAt);
    return success({ campaignId: id, today: state.today });
  },
);

const newApplications = new Map();
const campaignSchedules = new Map();

function scheduleScope(id) {
  if (id === state.campaign.id) return state;
  if (!drafts.has(id)) missing();
  return campaignSchedules.get(id);
}

function existingSchedule(id) {
  const scope = scheduleScope(id);
  if (!scope) missing();
  return scope;
}

function allSchedules() {
  return [state, ...campaignSchedules.values()];
}

function occupiedByOtherCampaigns(scope) {
  if (scope.confirmed) return [];
  return allSchedules()
    .filter((other) => other !== scope && other.confirmed)
    .flatMap((other) => other.assignments);
}

function workingSchedule(scope) {
  return scheduleDto(scope, inspect(scope, occupiedByOtherCampaigns(scope)));
}

function startSchedule(campaign, setup) {
  return {
    scheduleId: `schedule-${campaign.id}`,
    campaign,
    setup,
    get today() {
      return state.today;
    },
    get applications() {
      return newApplications.get(campaign.id) ?? [];
    },
    interviewers: state.interviewers,
    rooms: state.rooms,
    confirmed: false,
    stale: false,
    revision: 0,
    assignments: [],
  };
}

function invalidateSchedule(scope) {
  if (!scope) return;
  scope.stale = true;
  scope.revision += 1;
}

function reviewRow(record) {
  return {
    id: record.id,
    positionId: record.positionId,
    position: record.position,
    applicant: record.studentName ?? record.applicant,
    screeningStatus: record.screeningStatus ?? record.status.toUpperCase(),
    submittedAt: record.campaignId
      ? record.submittedAt
      : `${record.submittedAt.replace(' ', 'T')}:00+07:00`,
  };
}

function reviewDetail(record) {
  return {
    ...reviewRow(record),
    campaignId: record.campaignId ?? state.campaign.id,
    studentName: record.studentName ?? record.applicant,
    studentId: record.studentId ?? '',
    studentEmail: record.studentEmail ?? '',
    statement: record.statement ?? '',
    note: record.note ?? '',
    cvPath: `/api/applications/${record.id}/cv`,
  };
}

function reviewRecord(id) {
  return (
    [...newApplications.values()].flat().find((record) => record.id === id) ??
    app(id)
  );
}

function isSeededApplication(record) {
  return (record.campaignId ?? state.campaign.id) === state.campaign.id;
}

function reviewRecords(req, id, paginated) {
  const selected = drafts.get(id) ?? campaign(id);
  const campaignRecords =
    selected === state.campaign
      ? state.applications
      : (newApplications.get(id) ?? []);
  const records = mode === 'empty' ? [] : campaignRecords;
  const params = new URL(req.url, 'http://localhost').searchParams;
  const fields = Object.create(null);
  const valid = {
    q: (value) => value.trim().length <= 120,
    status: (value) => ['SUBMITTED', 'SHORTLISTED', 'REJECTED'].includes(value),
    positionId: (value) =>
      selected.departments.some((department) =>
        department.positions.some((position) => position.id === value),
      ),
    sort: (value) =>
      [
        'submittedDesc',
        'submittedAsc',
        'applicantAsc',
        'applicantDesc',
      ].includes(value),
  };
  if (paginated) {
    valid.page = (value) =>
      /^\d+$/.test(value) &&
      Number.isSafeInteger(Number(value)) &&
      Number(value) >= 1;
    valid.pageSize = (value) =>
      /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 100;
  }
  for (const [key, value] of params) {
    if (
      !Object.hasOwn(valid, key) ||
      params.getAll(key).length !== 1 ||
      !valid[key](value)
    ) {
      fields[key] = 'Choose a valid value.';
    }
  }
  if (Object.keys(fields).length) invalid(fields);
  const query = (params.get('q') ?? '').trim().toLocaleLowerCase('vi');
  const status = params.get('status');
  const positionId = params.get('positionId');
  const sort = params.get('sort') ?? 'submittedDesc';
  const rows = records.map(reviewRow);
  const matches = rows.filter(
    (row, index) =>
      (!query ||
        [
          row.applicant,
          records[index].studentId ?? '',
          row.id,
          row.position,
        ].some((value) => value.toLocaleLowerCase('vi').includes(query))) &&
      (!status || row.screeningStatus === status) &&
      (!positionId || row.positionId === positionId),
  );
  const sortKey = sort.startsWith('submitted') ? 'submittedAt' : 'applicant';
  const direction = sort.endsWith('Desc') ? -1 : 1;
  matches.sort(
    (a, b) =>
      direction * a[sortKey].localeCompare(b[sortKey], 'vi') ||
      a.id.localeCompare(b.id),
  );
  return { records, rows, matches, params };
}

route(
  'GET',
  '/campaigns/:id/applications',
  executive,
  ({ req, params: [id] }) => {
    const { records, rows, matches, params } = reviewRecords(req, id, true);
    const page = Number(params.get('page') ?? 1);
    const pageSize = Number(params.get('pageSize') ?? 20);
    const offset = (page - 1) * pageSize;
    const counts = { submitted: 0, shortlisted: 0, rejected: 0 };
    for (const row of rows) counts[row.screeningStatus.toLowerCase()] += 1;
    return success({
      applications: matches.slice(offset, offset + pageSize),
      summary: {
        total: records.length,
        uniqueApplicants: new Set(records.map((record) => record.applicantId))
          .size,
        ...counts,
      },
      pagination: { page, pageSize, filteredTotal: matches.length },
    });
  },
);

route(
  'PUT',
  '/applications/:id/screening-note',
  executive,
  async ({ req, params: [id] }) => {
    const { note } = await body(req);
    const record = reviewRecord(id);
    unlocked(scheduleScope(record.campaignId ?? state.campaign.id));
    if (typeof note !== 'string' || note.length > 2000)
      invalid({ note: 'Enter up to 2,000 characters.' });
    record.note = note;
    return success({ application: reviewDetail(record) });
  },
);

route(
  'PATCH',
  '/applications/:id/screening',
  executive,
  async ({ req, params: [id] }) => {
    const { decision } = await body(req);
    const record = reviewRecord(id);
    const scope = scheduleScope(record.campaignId ?? state.campaign.id);
    unlocked(scope);
    if (!['SHORTLISTED', 'REJECTED'].includes(decision))
      invalid({ decision: 'Choose Shortlisted or Rejected.' });
    if (
      (reviewRow(record).screeningStatus === 'SHORTLISTED') !==
      (decision === 'SHORTLISTED')
    ) {
      invalidateSchedule(scope);
    }
    if (record.campaignId) record.screeningStatus = decision;
    if (isSeededApplication(record)) {
      record.status = decision === 'SHORTLISTED' ? 'Shortlisted' : 'Rejected';
    }
    return success({ application: reviewRow(record) });
  },
);

route(
  'GET',
  '/campaigns/:id/applications.csv',
  executive,
  ({ req, params: [id] }) => {
    const { matches } = reviewRecords(req, id, false);
    function cell(value) {
      const plain = /^[\s]*[=+\-@]|^[\t\r\n]/.test(value) ? `'${value}` : value;
      return /[",\r\n]/.test(plain)
        ? `"${plain.replaceAll('"', '""')}"`
        : plain;
    }
    const lines = matches.map((row) =>
      [
        row.id,
        row.applicant,
        row.position,
        row.screeningStatus,
        row.submittedAt,
      ]
        .map(cell)
        .join(','),
    );
    return {
      ...success(
        [
          'applicationId,applicant,position,screeningStatus,submittedAt',
          ...lines,
        ].join('\r\n'),
        200,
        'text/csv; charset=utf-8',
      ),
      headers: {
        'Content-Disposition': 'attachment; filename="application-review.csv"',
      },
    };
  },
);

function ownedDto(record) {
  return Object.fromEntries(
    [
      'id',
      'campaignId',
      'positionId',
      'position',
      'submittedAt',
      'screeningStatus',
      'interview',
      'result',
    ].map((key) => [key, record[key]]),
  );
}

route(
  'POST',
  '/campaigns/:id/applications',
  applicant,
  async ({ params: [id], req, user }) => {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 6000000)
        fail(413, 'PAYLOAD_TOO_LARGE', 'The submission is too large.');
      chunks.push(chunk);
    }
    let form;
    try {
      form = await new Response(Buffer.concat(chunks), {
        headers: { 'Content-Type': req.headers['content-type'] ?? '' },
      }).formData();
    } catch {
      invalid({ body: 'Send a multipart application.' });
    }
    const selected = drafts.get(id) ?? campaign(id);
    if (selected.state !== 'Published') missing();
    const fields = Object.create(null);
    const data = Object.create(null);
    const limits = {
      positionId: Infinity,
      studentName: 120,
      studentId: 40,
      studentEmail: 254,
      statement: 12000,
      slotIds: Infinity,
    };
    for (const key of new Set(form.keys())) {
      if (!Object.hasOwn(limits, key) && key !== 'cv')
        fields[key] = 'Unknown field.';
      else if (form.getAll(key).length !== 1)
        fields[key] = 'Provide this field once.';
    }
    for (const [key, limit] of Object.entries(limits)) {
      const value = form.get(key);
      data[key] = typeof value === 'string' ? value.trim() : '';
      if (!data[key] || data[key].length > limit)
        fields[key] = 'Enter a valid value.';
    }
    const position = selected.departments
      .flatMap((department) => department.positions)
      .find((item) => item.id === data.positionId);
    if (!position) fields.positionId = 'Choose a position in this campaign.';
    const setup =
      selected === state.campaign ? state.setup : campaignSetups.get(id);
    let slotIds;
    try {
      slotIds = JSON.parse(data.slotIds);
    } catch {
      slotIds = null;
    }
    if (
      !validIds(slotIds, new Set(setup?.slots.map((slot) => slot.id))) ||
      !slotIds.length ||
      slotIds.length > 96
    )
      fields.slotIds = 'Choose valid club slots.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.studentEmail))
      fields.studentEmail = 'Enter a valid email.';
    if (data.statement.split(/\s+/u).length > 300)
      fields.statement = 'Enter at most 300 words.';
    const cv = form.get('cv');
    if (
      !(cv instanceof File) ||
      cv.size < 1 ||
      cv.size > 5000000 ||
      cv.type !== 'application/pdf' ||
      !/\.pdf$/i.test(cv.name)
    )
      fields.cv = 'Choose a PDF up to 5 MB.';
    if (Object.keys(fields).length) invalid(fields);
    const records =
      selected === state.campaign
        ? state.applications
        : (newApplications.get(id) ?? []);
    const duplicate = records.find(
      (record) =>
        record.applicantId === user.resourceId &&
        record.positionId === position.id,
    );
    if (duplicate)
      fail(
        409,
        'DUPLICATE_APPLICATION',
        'An application already exists for this position.',
        {},
        { existingApplicationId: duplicate.id },
      );
    if (
      selected !== discoverable ||
      state.today < selected.opensAt ||
      state.today > selected.closesAt ||
      scheduleScope(id)?.confirmed
    )
      conflict('This campaign is no longer accepting applications.');
    const record = {
      ...data,
      slotIds,
      id: randomUUID(),
      campaignId: id,
      position: position.title,
      applicantId: user.resourceId,
      submittedAt: timestamp(),
      screeningStatus: 'SUBMITTED',
      interview: null,
      result: null,
    };
    records.push(record);
    if (selected !== state.campaign) newApplications.set(id, records);
    return success({ application: ownedDto(record) }, 201);
  },
);

route('GET', '/applications/mine', applicant, ({ user }) => {
  const interviews = new Map(
    allSchedules().flatMap((scope) =>
      confirmedRows(scope).map((row) => [
        row.applicationId,
        {
          date: scope.settings.date,
          start: row.start,
          end: row.end,
          room: row.room,
        },
      ]),
    ),
  );
  const applications = [
    ...state.applications,
    ...[...newApplications.values()].flat(),
  ]
    .filter((record) => record.applicantId === user.resourceId)
    .map((record) => {
      const result = state.results.get(record.id);
      return ownedDto({
        ...reviewRow(record),
        campaignId: record.campaignId ?? state.campaign.id,
        interview: interviews.get(record.id) ?? null,
        result: result?.publishedAt ? result : null,
      });
    })
    .sort(
      (a, b) =>
        b.submittedAt.localeCompare(a.submittedAt) || a.id.localeCompare(b.id),
    );
  return success({ applications });
});

route('GET', '/applications/:id', executive, ({ params: [id] }) =>
  success({ application: reviewDetail(reviewRecord(id)) }),
);

const isTime = (value) =>
  typeof value === 'string' && Number.isFinite(parseMinute(value));

function validIds(values, allowed) {
  return (
    Array.isArray(values) &&
    new Set(values).size === values.length &&
    values.every((id) => allowed.has(id))
  );
}

function validateSetup(setup, selected = state.campaign) {
  const { date, durationMinutes, slots, selectedRoomIds, interviewers } = setup;
  const fields = {};
  if (!isDate(date) || !selected.closesAt || date <= selected.closesAt)
    fields.date = 'Choose a date after applications close.';
  if (!isDuration(durationMinutes))
    fields.durationMinutes = 'Choose 15, 20, or 30 minutes.';
  if (!validIds(selectedRoomIds, new Set(state.rooms.map((room) => room.id))))
    fields.selectedRoomIds = 'Choose rooms from the catalogue.';
  const slotIds = new Set();
  if (!Array.isArray(slots)) fields.slots = 'Provide the list of slots.';
  else
    slots.forEach((slot, index) => {
      if (
        !slot ||
        typeof slot.id !== 'string' ||
        !slot.id ||
        slotIds.has(slot.id)
      )
        fields[`slots[${index}].id`] = 'Use a unique slot ID.';
      else slotIds.add(slot.id);
      if (!isTime(slot?.start))
        fields[`slots[${index}].start`] = 'Choose a valid start time.';
      if (
        !isTime(slot?.end) ||
        parseMinute(slot.end) - parseMinute(slot.start) !== durationMinutes
      ) {
        fields[`slots[${index}].end`] =
          'End time must match the selected duration.';
      }
    });
  const positionIds = new Set(
    selected.departments.flatMap((department) =>
      department.positions.map((position) => position.id),
    ),
  );
  const knownInterviewers = new Set(
    state.interviewers.map((person) => person.id),
  );
  if (!Array.isArray(interviewers))
    fields.interviewers = 'Provide interviewer assignments.';
  else
    interviewers.forEach((person, index) => {
      if (!knownInterviewers.delete(person?.id))
        fields[`interviewers[${index}].id`] =
          'Choose a unique known interviewer.';
      if (!validIds(person?.positionIds, positionIds))
        fields[`interviewers[${index}].positionIds`] =
          'Choose existing positions.';
      if (!validIds(person?.slotIds, slotIds))
        fields[`interviewers[${index}].slotIds`] =
          'Choose slots from this setup.';
    });
  if (Object.keys(fields).length) invalid(fields);
}

route(
  'GET',
  '/campaigns/:id/interview-setup',
  executive,
  ({ params: [id] }) => {
    if (drafts.has(id))
      return success(
        setupDto(
          campaignSetups.get(id) ?? null,
          Boolean(scheduleScope(id)?.confirmed),
        ),
      );
    campaign(id);
    return success(setupDto());
  },
);

route(
  'PUT',
  '/campaigns/:id/interview-setup',
  executive,
  async ({ params: [id], req }) => {
    const raw = await body(req);
    const selected = drafts.get(id) ?? campaign(id);
    const scope = scheduleScope(id);
    unlocked(scope);
    validateSetup(raw, selected);
    const { date, durationMinutes, slots, selectedRoomIds, interviewers } = raw;
    const next = {
      date,
      durationMinutes,
      selectedRoomIds,
      slots: slots.map(({ id: slotId, start, end }) => ({
        id: slotId,
        start,
        end,
      })),
      interviewers: interviewers.map(
        ({ id: personId, positionIds, slotIds }) => ({
          id: personId,
          positionIds,
          slotIds,
        }),
      ),
    };
    const previous = scope?.setup ?? campaignSetups.get(id);
    const previousSlots = new Map(
      previous?.slots.map((slot) => [slot.id, slot]),
    );
    const nextSlots = new Map(next.slots.map((slot) => [slot.id, slot]));
    const records =
      selected === state.campaign
        ? state.applications
        : (newApplications.get(id) ?? []);
    if (
      records.some((record) =>
        record.slotIds?.some(
          (slotId) =>
            date !== previous?.date ||
            !nextSlots.has(slotId) ||
            !isDeepStrictEqual(
              previousSlots.get(slotId),
              nextSlots.get(slotId),
            ),
        ),
      )
    ) {
      conflict('This setup changes a slot already selected on an application.');
    }
    if (scope && !isDeepStrictEqual(next, scope.setup))
      invalidateSchedule(scope);
    if (scope) scope.setup = next;
    if (selected !== state.campaign) campaignSetups.set(id, next);
    return success(setupDto(next, false));
  },
);

route(
  'GET',
  '/campaigns/:id/slots',
  [...executive, ...applicant],
  ({ params: [id], user }) => {
    const selected = drafts.get(id) ?? campaign(id);
    if (user.role === 'applicant' && selected.state !== 'Published') missing();
    const setup =
      selected === state.campaign ? state.setup : campaignSetups.get(id);
    const { date, durationMinutes, slots } = setup ?? {
      date: null,
      durationMinutes: null,
      slots: [],
    };
    return success({ date, durationMinutes, slots });
  },
);

route(
  'POST',
  '/campaigns/:id/schedule/generate',
  executive,
  async ({ params: [id], req }) => {
    const { date, windowStart, windowEnd, durationMinutes } = await body(req);
    const selected = drafts.get(id) ?? campaign(id);
    const existing = scheduleScope(id);
    unlocked(existing);
    const setup = existing?.setup ?? campaignSetups.get(id);
    if (!setup) conflict('Save interview setup before generating a schedule.');
    const scope = existing ?? startSchedule(selected, setup);
    const fields = {};
    if (
      !isDate(date) ||
      date !== setup.date ||
      !isDate(selected.closesAt) ||
      date <= selected.closesAt
    )
      fields.date = 'Choose the configured date after closure.';
    if (!isDuration(durationMinutes))
      fields.durationMinutes = 'Choose 15, 20, or 30 minutes.';
    else if (durationMinutes !== setup.durationMinutes)
      fields.durationMinutes = 'Use the campaign duration.';
    if (!isTime(windowStart)) fields.windowStart = 'Choose a valid start time.';
    if (
      !isTime(windowEnd) ||
      windowEnd <= windowStart ||
      (isDuration(durationMinutes) &&
        parseMinute(windowEnd) - parseMinute(windowStart) < durationMinutes)
    ) {
      fields.windowEnd = 'Choose an end time that fits an interview.';
    }
    if (Object.keys(fields).length) invalid(fields);
    if (
      !scope.applications.some(
        (record) => reviewRow(record).screeningStatus === 'SHORTLISTED',
      )
    )
      conflict('No shortlisted applications.');
    generate(
      scope,
      {
        date,
        windowStart,
        windowEnd,
        duration: durationMinutes,
      },
      occupiedByOtherCampaigns(scope),
    );
    if (!existing) campaignSchedules.set(id, scope);
    return success(workingSchedule(scope));
  },
);

route('GET', '/campaigns/:id/schedule', executive, ({ params: [id] }) => {
  return success(workingSchedule(existingSchedule(id)));
});

route(
  'PATCH',
  '/schedules/:id/assignments/:assignmentId',
  executive,
  async ({ params: [id, assignmentId], req }) => {
    const values = await body(req);
    const scope =
      id === 'S01'
        ? state
        : allSchedules().find((item) => item.scheduleId === id);
    if (!scope) missing();
    unlocked(scope);
    if (scope.stale) conflict('Regenerate this draft before editing.');
    if (
      !inspect(scope).assignments.some(
        (assignment) => assignment.id === assignmentId,
      )
    )
      missing();
    const fields = {};
    if (!isTime(values.start)) fields.start = 'Choose a valid start time.';
    if (
      !scope.setup.interviewers.some(
        (person) => person.id === values.interviewerId,
      )
    )
      fields.interviewerId = 'Choose an interviewer.';
    if (!scope.setup.selectedRoomIds.includes(values.roomId))
      fields.roomId = 'Choose a room.';
    if (Object.keys(fields).length) invalid(fields);
    editAssignment(scope, assignmentId, values);
    return success(workingSchedule(scope));
  },
);

route('POST', '/campaigns/:id/schedule/save', executive, ({ params: [id] }) => {
  const scope = existingSchedule(id);
  unlocked(scope);
  if (scope.stale) conflict('Regenerate this draft before saving.');
  return success(workingSchedule(scope));
});

route(
  'POST',
  '/campaigns/:id/schedule/confirm',
  executive,
  async ({ params: [id], req }) => {
    const { revision } = await body(req);
    const scope = existingSchedule(id);
    unlocked(scope);
    if (!Number.isSafeInteger(revision) || revision < 1)
      invalid({ revision: 'Use the revision of the draft you reviewed.' });
    if (revision !== scope.revision)
      conflict('The schedule changed. Review the latest draft.', {
        currentSchedule: workingSchedule(scope),
      });
    const review = inspect(scope, occupiedByOtherCampaigns(scope));
    if (scope.stale || !review.allowed) {
      const rowBlockers = scheduleDto(scope, review)
        .assignments.filter(
          ({ status }) => status === 'UNASSIGNED' || status === 'CONFLICT',
        )
        .map((row) => ({
          applicationId: row.applicationId,
          reason:
            row.status === 'CONFLICT'
              ? row.conflicts
                  .map(
                    ({ kind, otherApplicationId }) =>
                      `Overlaps ${otherApplicationId} for the same ${kind}.`,
                  )
                  .join(' ')
              : !row.start
                ? 'No interview assigned.'
                : row.reason,
        }));
      const global = review.reasons.filter(
        (reason) => !reason.startsWith('Mỗi hồ sơ Shortlisted'),
      );
      if (scope.stale)
        global.push('Regenerate this draft after changing interview setup.');
      conflict('The schedule is not ready to confirm.', {
        blockers: [
          ...rowBlockers,
          ...global.map((reason) => ({ applicationId: null, reason })),
        ],
      });
    }
    scope.assignments = review.assignments;
    scope.confirmed = true;
    return success(scheduleDto(scope));
  },
);

route('GET', '/campaigns/:id/schedule.csv', executive, ({ params: [id] }) => {
  const scope = existingSchedule(id);
  const columns = [
    'applicationId',
    'applicant',
    'position',
    'date',
    'start',
    'end',
    'interviewer',
    'room',
    'status',
  ];
  const rows = mode === 'empty' ? [] : workingSchedule(scope).assignments;
  const csv = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  return success(
    [
      columns.join(','),
      ...rows.map((row) =>
        columns
          .map((column) =>
            csv(column === 'date' ? scope.settings.date : row[column]),
          )
          .join(','),
      ),
    ].join('\r\n'),
    200,
    'text/csv; charset=utf-8',
  );
});

function confirmedRows(scope) {
  return scope?.confirmed ? scheduleDto(scope).assignments : [];
}

route(
  'POST',
  '/campaigns/:id/demo/complete-interviews',
  executive,
  ({ params: [id] }) => {
    const selected = drafts.get(id) ?? campaign(id);
    const scope = scheduleScope(id);
    if (!scope?.confirmed) {
      conflict('Confirm the schedule before completing interviews.');
    }
    if (
      discoverable !== selected &&
      discoverable.state === 'Published' &&
      state.today <= discoverable.closesAt &&
      dayAfter(scope.settings.date) > discoverable.closesAt
    ) {
      conflict('Close applications for the current campaign first.');
    }
    advancePast(scope.settings.date);
    return success({ campaignId: id, today: state.today });
  },
);

function assigned(user, id) {
  for (const scope of allSchedules()) {
    const row = confirmedRows(scope).find(
      (item) => item.id === id && item.interviewerId === user.resourceId,
    );
    if (row) return { row, scope };
  }
  missing();
}

function interviewDto(row, scope) {
  const {
    id,
    applicationId,
    applicant,
    positionId,
    position,
    start,
    end,
    room,
  } = row;
  return {
    id,
    applicationId,
    applicant,
    positionId,
    position,
    start,
    end,
    room,
    date: scope.settings.date,
    completed: scope.settings.date < state.today,
    assessed: state.assessments.has(id),
  };
}

route('GET', '/interviews/mine', interviewer, ({ user }) =>
  success({
    interviews: allSchedules().flatMap((scope) =>
      confirmedRows(scope)
        .filter((row) => row.interviewerId === user.resourceId)
        .map((row) => interviewDto(row, scope)),
    ),
  }),
);

route('GET', '/interviews/:id', interviewer, ({ user, params: [id] }) => {
  const { row, scope } = assigned(user, id);
  return success({
    ...interviewDto(row, scope),
    cvPath: `/api/applications/${row.applicationId}/cv`,
    assessment: state.assessments.get(id) ?? null,
  });
});

route(
  'GET',
  '/applications/:id/cv',
  [...executive, ...applicant, ...interviewer],
  ({ user, params: [id] }) => {
    const record = reviewRecord(id);
    if (
      (user.role === 'applicant' && record.applicantId !== user.resourceId) ||
      (user.role === 'interviewer' &&
        !confirmedRows(
          scheduleScope(record.campaignId ?? state.campaign.id),
        ).some(
          (row) =>
            row.applicationId === id && row.interviewerId === user.resourceId,
        ))
    )
      missing();
    return success(
      readFileSync(new URL('./data/sample-cv.pdf', import.meta.url)),
      200,
      'application/pdf',
    );
  },
);

route(
  'POST',
  '/interviews/:id/assessment',
  interviewer,
  async ({ user, params: [id], req }) => {
    const { feedback } = await body(req);
    const { row, scope } = assigned(user, id);
    if (
      typeof feedback !== 'string' ||
      !feedback.trim() ||
      feedback.trim().length > 2000
    )
      invalid({ feedback: 'Enter between 1 and 2000 characters.' });
    if (!interviewDto(row, scope).completed || state.assessments.has(id))
      conflict('This interview cannot accept another assessment.');
    const assessment = {
      id: `assessment-${id}`,
      assignmentId: id,
      applicationId: row.applicationId,
      feedback: feedback.trim(),
      submittedAt: timestamp(),
    };
    state.assessments.set(id, assessment);
    return success(assessment, 201);
  },
);

function timestamp() {
  return `${state.today}T09:00:00+07:00`;
}

route('GET', '/campaigns/:id/results', executive, ({ params: [id] }) => {
  const scope = scheduleScope(id);
  return success({
    applications: confirmedRows(scope).map((row) => {
      const assessment = state.assessments.get(row.id);
      return {
        applicationId: row.applicationId,
        applicant: row.applicant,
        position: row.position,
        assessment: assessment
          ? {
              feedback: assessment.feedback,
              submittedAt: assessment.submittedAt,
            }
          : null,
        result: state.results.get(row.applicationId) ?? null,
      };
    }),
  });
});

route(
  'PATCH',
  '/applications/:id/result',
  executive,
  async ({ params: [id], req }) => {
    reviewRecord(id);
    const { decision } = await body(req);
    if (!['PASS', 'FAIL'].includes(decision))
      invalid({ decision: 'Choose PASS or FAIL.' });
    if (
      ![...state.assessments.values()].some(
        (assessment) => assessment.applicationId === id,
      ) ||
      state.results.get(id)?.publishedAt
    )
      conflict('This application cannot accept a result change.');
    const result = { applicationId: id, decision, publishedAt: null };
    state.results.set(id, result);
    return success(result);
  },
);

route(
  'POST',
  '/campaigns/:id/results/publish',
  executive,
  async ({ params: [id], req }) => {
    scheduleScope(id);
    const { applicationId, expectedDecision } = await body(req);
    if (typeof applicationId !== 'string' || !applicationId)
      invalid({ applicationId: 'Choose an application.' });
    if (!['PASS', 'FAIL'].includes(expectedDecision))
      invalid({ expectedDecision: 'Use the decision you reviewed.' });
    const record = reviewRecord(applicationId);
    if ((record.campaignId ?? state.campaign.id) !== id) missing();
    const result = state.results.get(applicationId);
    if (!result) conflict('Record a decision before publishing.');
    if (result.decision !== expectedDecision)
      conflict('The decision changed. Review it before publishing.', {
        currentResult: result,
      });
    result.publishedAt ??= timestamp();
    return success(result);
  },
);

route(
  'GET',
  '/applications/:id/result',
  [...executive, ...applicant],
  ({ user, params: [id] }) => {
    const record = reviewRecord(id);
    if (user.role === 'applicant' && record.applicantId !== user.resourceId)
      missing();
    const result = state.results.get(id);
    return success({
      result:
        user.role === 'executive' || result?.publishedAt
          ? (result ?? null)
          : null,
    });
  },
);

route('GET', '/notifications', applicant, ({ user }) =>
  success({
    notifications: [...state.results.values()]
      .filter(
        (result) =>
          result.publishedAt &&
          reviewRecord(result.applicationId).applicantId === user.resourceId,
      )
      .sort(
        (a, b) =>
          b.publishedAt.localeCompare(a.publishedAt) ||
          b.applicationId.localeCompare(a.applicationId),
      )
      .map((result) => ({
        id: `notice-${result.applicationId}`,
        positionId: reviewRecord(result.applicationId).positionId,
        ...result,
      })),
  }),
);

function emptyLists(value) {
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, emptyLists(item)]),
    );
  }
  return value;
}

createServer(async (req, res) => {
  const path = (req.url || '/').split('?')[0];
  let response;
  try {
    await delay(mode === 'slow' ? 2000 : 150);
    if (
      mode === 'error' &&
      !(req.method === 'POST' && path === '/api/auth/login') &&
      !(req.method === 'GET' && path === '/api/auth/capabilities')
    ) {
      fail(500, 'MOCK_ERROR', 'The mock API is temporarily unavailable.');
    }
    const entry = routes.find(
      ({ method, re }) => req.method === method && re.test(path),
    );
    if (!entry) missing();
    const user = userFor(req);
    if (entry.roles && !user)
      fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
    if (entry.roles && !entry.roles.includes(user.role))
      fail(403, 'FORBIDDEN', 'This role cannot use that resource.');
    response = await entry.handler({
      req,
      user,
      params: path.match(entry.re).slice(1),
    });
  } catch (failure) {
    response = success(
      {
        error: failure?.error ?? {
          code: 'MOCK_ERROR',
          message: 'The mock could not handle this request.',
          fields: {},
          details: {},
        },
      },
      failure?.status ?? 500,
    );
  }
  const json = response.type === 'application/json';
  const outgoing =
    mode === 'empty' && json ? emptyLists(response.value) : response.value;
  res.writeHead(response.status, {
    'Content-Type': response.type,
    'Cache-Control': 'no-store',
    ...response.headers,
  });
  res.end(json ? JSON.stringify(outgoing) : outgoing);
  console.log(`${req.method} ${path} ${response.status}`);
}).listen(Number(process.env.PORT ?? 3001), function ready() {
  console.log(`ClubFlow mock listening on ${this.address().port}`);
});
