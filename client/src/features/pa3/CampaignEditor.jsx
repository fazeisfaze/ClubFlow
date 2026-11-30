import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { request } from '../../lib/api/request.mjs';
import {
  ActionMessage,
  Input,
  Resource,
  useAction,
  useResource,
} from './shared.jsx';

const fields = {
  name: 'Campaign name',
  club: 'Club',
  description: 'Description',
  instructions: 'Instructions',
  opensAt: 'Opening date',
  closesAt: 'Closing date',
};
const empty = {
  name: '',
  club: '',
  description: '',
  instructions: '',
  opensAt: '',
  closesAt: '',
  departments: [],
};
const positionFields = {
  title: 'Position title',
  description: 'Description',
  requirements: 'Requirements',
  quota: 'Quota',
};

function Editor({ initial, token }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [record, setRecord] = useState(initial);
  const [preview, setPreview] = useState(false);
  const [closed, setClosed] = useState(false);
  const action = useAction();
  const endpoint = record.id
    ? `/api/campaigns/${encodeURIComponent(record.id)}`
    : '/api/campaigns';
  const readOnly = record.state === 'Published' || record.locked;
  const errors = action.error?.fields ?? {};
  const change = (key, value) => setRecord((old) => ({ ...old, [key]: value }));
  function selectCampaign(campaign, notice) {
    if (!initial.id) {
      navigate(`/pa3/campaign?campaignId=${encodeURIComponent(campaign.id)}`, {
        replace: true,
        state: { notice },
      });
    }
  }
  function updateDepartment(index, update) {
    setRecord((old) => ({
      ...old,
      departments: old.departments.map((department, i) =>
        i === index ? update(department) : department,
      ),
    }));
  }
  function updatePositions(index, update) {
    updateDepartment(index, (department) => ({
      ...department,
      positions: update(department.positions),
    }));
  }
  async function save() {
    const body = Object.fromEntries(
      Object.keys(fields).map((key) => [
        key,
        key.endsWith('At') ? record[key] || null : record[key],
      ]),
    );
    const { campaign } = await request(endpoint, {
      token,
      method: record.id ? 'PUT' : 'POST',
      body: { ...body, departments: record.departments },
    });
    setRecord(campaign);
    return campaign;
  }
  function publish() {
    action.run(async () => {
      const saved = await save();
      const { campaign } = await request(
        `/api/campaigns/${encodeURIComponent(saved.id)}/publish`,
        { token, method: 'POST' },
      );
      setRecord(campaign);
      selectCampaign(campaign, 'Campaign published.');
    }, 'Campaign published.');
  }
  const campaignQuery = record.id
    ? `?campaignId=${encodeURIComponent(record.id)}`
    : '';
  return (
    <div className="space-y-4">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          action.run(
            async () => selectCampaign(await save(), 'Draft saved.'),
            'Draft saved.',
          );
        }}
      >
        <fieldset disabled={readOnly || action.busy} className="space-y-4">
          <legend>Campaign details</legend>
          {Object.entries(fields).map(([key, label]) => (
            <Input
              key={key}
              id={key}
              label={label}
              error={errors[key]}
              type={key.endsWith('At') ? 'date' : 'text'}
              value={record[key] ?? ''}
              onChange={(event) => change(key, event.target.value)}
            />
          ))}
          <section aria-label="Departments" className="space-y-3">
            {errors.departments && <p role="alert">{errors.departments}</p>}
            {record.departments.map((department, index) => {
              const path = `departments[${index}]`;
              return (
                <fieldset
                  key={department.id ?? index}
                  className="space-y-3 rounded-xl border p-4"
                >
                  <legend>Department {index + 1}</legend>
                  <Input
                    id={`${path}.name`}
                    label="Department name"
                    value={department.name}
                    error={errors[`${path}.name`]}
                    onChange={(event) =>
                      updateDepartment(index, (old) => ({
                        ...old,
                        name: event.target.value,
                      }))
                    }
                  />
                  <button
                    className="inline-flex min-h-11 items-center underline"
                    type="button"
                    onClick={() =>
                      change(
                        'departments',
                        record.departments.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Remove department {index + 1}
                  </button>
                  {errors[`${path}.positions`] && (
                    <p role="alert">{errors[`${path}.positions`]}</p>
                  )}
                  {department.positions.map((position, nested) => (
                    <fieldset
                      key={position.id ?? nested}
                      className="space-y-3 border p-3"
                    >
                      <legend>Position {nested + 1}</legend>
                      {Object.entries(positionFields).map(([key, label]) => {
                        const field = `${path}.positions[${nested}].${key}`;
                        return (
                          <Input
                            key={key}
                            id={field}
                            label={label}
                            error={errors[field]}
                            type={key === 'quota' ? 'number' : 'text'}
                            min={key === 'quota' ? 0 : undefined}
                            value={position[key] ?? ''}
                            onChange={(event) => {
                              const value = event.target.value;
                              updatePositions(index, (rows) =>
                                rows.map((row, i) =>
                                  i === nested
                                    ? {
                                        ...row,
                                        [key]:
                                          key === 'quota'
                                            ? value === ''
                                              ? null
                                              : Number(value)
                                            : value,
                                      }
                                    : row,
                                ),
                              );
                            }}
                          />
                        );
                      })}
                      <button
                        className="inline-flex min-h-11 items-center underline"
                        type="button"
                        onClick={() =>
                          updatePositions(index, (rows) =>
                            rows.filter((_, i) => i !== nested),
                          )
                        }
                      >
                        Remove position {nested + 1}
                      </button>
                    </fieldset>
                  ))}
                  <button
                    className="inline-flex min-h-11 items-center underline"
                    type="button"
                    onClick={() =>
                      updatePositions(index, (rows) => [
                        ...rows,
                        {
                          title: '',
                          description: '',
                          requirements: '',
                          quota: null,
                        },
                      ])
                    }
                  >
                    Add position
                  </button>
                </fieldset>
              );
            })}
            <button
              className="inline-flex min-h-11 items-center underline"
              type="button"
              onClick={() =>
                change('departments', [
                  ...record.departments,
                  { name: '', positions: [] },
                ])
              }
            >
              Add department
            </button>
          </section>
        </fieldset>
        <div className="flex flex-wrap gap-3">
          {!readOnly && (
            <button
              className="min-h-11 rounded bg-slate-800 px-4 text-white"
              type="submit"
              disabled={action.busy}
            >
              Save as Draft
            </button>
          )}
          <button
            className="inline-flex min-h-11 items-center underline"
            type="button"
            onClick={() => setPreview((current) => !current)}
          >
            {preview ? 'Hide preview' : 'Preview Campaign'}
          </button>
          {!readOnly && (
            <button
              className="min-h-11 rounded bg-teal-800 px-4 text-white"
              type="button"
              onClick={publish}
              disabled={action.busy}
            >
              Publish Campaign
            </button>
          )}
          {record.state === 'Published' && !record.locked && !closed && (
            <button
              className="inline-flex min-h-11 items-center underline"
              type="button"
              disabled={action.busy}
              onClick={() =>
                action.run(async () => {
                  await request(`${endpoint}/demo/close-applications`, {
                    token,
                    method: 'POST',
                  });
                  setClosed(true);
                }, 'Applications closed.')
              }
            >
              Close applications
            </button>
          )}
        </div>
        <ActionMessage action={action} />
        {state?.notice && !action.busy && !action.message && !action.error && (
          <p role="status" className="font-semibold text-teal-800">
            {state.notice}
          </p>
        )}
      </form>
      {preview && (
        <section
          aria-label="Campaign preview"
          className="space-y-2 rounded-xl border p-4"
        >
          <h2 className="font-bold">{record.name || 'Untitled campaign'}</h2>
          <p>{record.club}</p>
          <p>{record.description}</p>
          <p>
            {record.opensAt ?? ''} – {record.closesAt ?? ''}
          </p>
          <p>{record.instructions}</p>
          {record.departments.map((department, index) => (
            <div key={department.id ?? index}>
              <h3>{department.name}</h3>
              <ul>
                {department.positions.map((position, nested) => (
                  <li key={position.id ?? nested}>
                    {position.title} · {position.quota ?? '—'}
                    <p>{position.description}</p>
                    <p>{position.requirements}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      <nav aria-label="Campaign next steps" className="flex flex-wrap gap-3">
        <a
          className="inline-flex min-h-11 items-center underline"
          href="#/public"
        >
          Public campaign
        </a>
        {record.state === 'Published' && (
          <a
            className="inline-flex min-h-11 items-center underline"
            href={`#/pa3/setup${campaignQuery}`}
          >
            Interview setup
          </a>
        )}
        {record.id && (
          <a
            className="inline-flex min-h-11 items-center underline"
            href="#/pa3/campaign"
          >
            New draft
          </a>
        )}
      </nav>
    </div>
  );
}

export default function CampaignEditor({ token, campaignId }) {
  const resource = useResource(
    campaignId ? `/api/campaigns/${encodeURIComponent(campaignId)}` : null,
    token,
  );
  const published = useResource(
    campaignId ? null : '/api/campaigns/published',
    token,
  );
  if (!campaignId)
    return (
      <div className="space-y-4">
        {published.data?.campaign && (
          <a
            className="inline-flex min-h-11 items-center font-semibold text-teal-800 underline"
            href={`#/pa3/campaign?campaignId=${encodeURIComponent(published.data.campaign.id)}`}
          >
            {published.data.campaign.name}
          </a>
        )}
        <Editor key="new" initial={empty} token={token} />
      </div>
    );
  return (
    <Resource resource={resource} missing="Không tìm thấy chiến dịch.">
      {({ campaign }) => (
        <Editor key={campaign.id} initial={campaign} token={token} />
      )}
    </Resource>
  );
}
