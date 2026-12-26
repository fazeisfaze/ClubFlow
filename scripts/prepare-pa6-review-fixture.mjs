import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createApiClient } from '../client/src/lib/api/request.mjs';

const apiOrigin = 'http://127.0.0.1:3001';
const reviewName = 'PA6 Pagination Demo';
const applicantName = 'Pagination Demo';
const fixtureDate = '2026-11-08';
const slotId = 'pa6-review-slot';
const request = createApiClient({
  fetchImpl: (path, options) =>
    fetch(new URL(path, apiOrigin), {
      ...options,
      signal: AbortSignal.timeout(10000),
    }),
});

function login(handle) {
  return request('/api/auth/login', {
    method: 'POST',
    body: { email: `${handle}@clubflow.test`, password: `${handle}-demo` },
  });
}

async function prepare() {
  const ready = await request('/api/ready');
  assert.equal(
    ready.status,
    'ready',
    'Start the Go API and its local PostgreSQL database first.',
  );
  const { campaign: published } = await request('/api/campaigns/published');
  assert.equal(
    published?.id,
    'recruitment-2026',
    'Start from the untouched demo seed.',
  );
  assert.equal(
    published.acceptingApplications,
    false,
    'The original seed must be closed.',
  );
  const sample = await readFile(
    new URL('../mock/data/sample-cv.pdf', import.meta.url),
  );
  const executive = await login('exec');
  const applicant = await login('studentc');
  const { token } = executive;
  const positions = Array.from({ length: 21 }, (_, index) => ({
    title: `Review sample ${String(index + 1).padStart(2, '0')}`,
    description: 'Synthetic PA6 review position.',
    requirements: 'Participate in the demo.',
    quota: 1,
  }));
  const { campaign } = await request('/api/campaigns', {
    method: 'POST',
    token,
    body: {
      name: reviewName,
      club: 'ClubFlow Demo',
      description:
        'Synthetic applications for the application review pagination demo.',
      instructions: 'Use the sample PDF and select the demo slot.',
      opensAt: fixtureDate,
      closesAt: fixtureDate,
      departments: [{ name: 'Review Samples', positions }],
    },
  });
  const campaignPath = `/api/campaigns/${encodeURIComponent(campaign.id)}`;
  console.log(`Created ${reviewName} (${campaign.id}).`);
  await request(`${campaignPath}/publish`, { method: 'POST', token });
  const { campaign: selected } = await request('/api/campaigns/published');
  assert.equal(selected?.id, campaign.id);
  assert.equal(
    selected.acceptingApplications,
    true,
    `Seed APP_TODAY must be ${fixtureDate}.`,
  );
  const savedPositions = campaign.departments[0].positions;
  await request(`${campaignPath}/interview-setup`, {
    method: 'PUT',
    token,
    body: {
      date: '2026-11-12',
      durationMinutes: 20,
      slots: [{ id: slotId, start: '09:00', end: '09:20' }],
      selectedRoomIds: ['room-c101'],
      interviewers: [
        {
          id: 'interviewer-mai',
          positionIds: savedPositions.map(({ id }) => id),
          slotIds: [slotId],
        },
      ],
    },
  });
  for (const position of savedPositions) {
    const body = new FormData();
    body.set('positionId', position.id);
    body.set('studentName', applicantName);
    body.set('studentId', 'DEMO-PAGE');
    body.set('studentEmail', 'studentc@clubflow.test');
    body.set(
      'statement',
      'Synthetic application for the PA6 review walkthrough.',
    );
    body.set('slotIds', JSON.stringify([slotId]));
    body.set(
      'cv',
      new Blob([sample], { type: 'application/pdf' }),
      'sample-cv.pdf',
    );
    await request(`${campaignPath}/applications`, {
      method: 'POST',
      token: applicant.token,
      body,
    });
  }
  const search = new URLSearchParams({
    q: applicantName,
    status: 'SUBMITTED',
    sort: 'submittedAsc',
  });
  const first = await request(`${campaignPath}/applications?${search}&page=1`, {
    token,
  });
  const second = await request(
    `${campaignPath}/applications?${search}&page=2`,
    { token },
  );
  assert.equal(first.summary.uniqueApplicants, 1);
  assert.equal(first.pagination.filteredTotal, 21);
  assert.equal(first.applications.length, 20);
  assert.equal(second.applications.length, 1);
  assert.equal(
    new Set([...first.applications, ...second.applications].map(({ id }) => id))
      .size,
    21,
  );
  await request(
    `/api/applications/${encodeURIComponent(first.applications[0].id)}/screening-note`,
    {
      method: 'PUT',
      token,
      body: { note: 'Private synthetic note for the PA6 demo.' },
    },
  );
  const csv = await request(`${campaignPath}/applications.csv?${search}`, {
    token,
    responseType: 'text',
  });
  assert.equal(csv.trim().split(/\r?\n/).length, 22);
  assert.ok(!csv.includes('Private synthetic note'));
  const closed = await request(`${campaignPath}/demo/close-applications`, {
    method: 'POST',
    token,
  });
  assert.equal(closed.today, '2026-11-09');
  console.log('Fixture verified: 20 + 1 filtered rows and 21 CSV records.');
  console.log(
    `Open #/pa3/review?campaignId=${encodeURIComponent(campaign.id)} as Executive.`,
  );
  console.log(
    'The fixture is closed. Publish the live campaign on 2026-11-09.',
  );
}

try {
  await prepare();
} catch (error) {
  console.error(
    `PA6 review fixture stopped: ${error.message}${error.status ? ` (HTTP ${error.status})` : ''}`,
  );
  process.exitCode = 1;
}
