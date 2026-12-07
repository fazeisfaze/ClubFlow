import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, ButtonLink, Card } from '../../components/Shared.jsx';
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
  const stateLabel = record.locked
    ? 'Locked'
    : record.state === 'Published'
      ? 'Published'
      : 'Draft';
  const statePillClass =
    record.state === 'Published' ? 'status-confirmed' : 'status-submitted';

  return (
    <div className="space-y-5">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          action.run(
            async () => selectCampaign(await save(), 'Draft saved.'),
            'Draft saved.',
          );
        }}
      >
        <fieldset disabled={readOnly || action.busy} className="space-y-5">
          <legend className="sr-only">Campaign details</legend>

          <Card
            title="Campaign details"
            subtitle={
              readOnly
                ? 'Chiến dịch đã công bố hoặc đã chốt — chỉ xem.'
                : 'Điền thông tin chiến dịch tuyển thành viên và thời gian nhận hồ sơ.'
            }
            action={
              <span className={`status-pill ${statePillClass}`}>
                {stateLabel}
              </span>
            }
            className="bento-card-accent-0"
          >
            <div className="grid gap-4 p-5 sm:grid-cols-2">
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
            </div>
          </Card>

          <Card
            title="Departments"
            subtitle={
              readOnly
                ? 'Danh sách các ban và vị trí tuyển dụng thuộc chiến dịch.'
                : 'Quản lý các ban và vị trí tuyển dụng thuộc chiến dịch.'
            }
            action={
              !readOnly && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    change('departments', [
                      ...record.departments,
                      { name: '', positions: [] },
                    ])
                  }
                >
                  Add department
                </Button>
              )
            }
            className="bento-card-accent-1"
          >
            <section aria-label="Departments" className="space-y-4 p-5">
              {errors.departments && (
                <p role="alert" className="font-semibold text-red-700">
                  {errors.departments}
                </p>
              )}
              {record.departments.length === 0 && (
                <p className="text-sm text-slate-600">
                  Chưa có ban nào. Bấm “Add department” để thêm ban tuyển dụng.
                </p>
              )}
              {record.departments.map((department, index) => {
                const path = `departments[${index}]`;
                return (
                  <fieldset
                    key={department.id ?? index}
                    className={`university-card bento-card-accent-${index % 4} space-y-4 rounded-xl bg-white p-4 sm:p-5`}
                  >
                    <legend className="px-2 font-display text-sm font-extrabold uppercase tracking-wide text-teal-800">
                      Department {index + 1}
                    </legend>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div className="w-full min-w-0 sm:flex-1">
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
                      </div>
                      {!readOnly && (
                        <Button
                          variant="danger"
                          type="button"
                          onClick={() =>
                            change(
                              'departments',
                              record.departments.filter((_, i) => i !== index),
                            )
                          }
                        >
                          Remove department {index + 1}
                        </Button>
                      )}
                    </div>
                    {errors[`${path}.positions`] && (
                      <p role="alert" className="font-semibold text-red-700">
                        {errors[`${path}.positions`]}
                      </p>
                    )}
                    <div
                      className={`grid gap-4 ${department.positions.length > 1 ? 'lg:grid-cols-2' : ''}`}
                    >
                      {department.positions.map((position, nested) => (
                        <fieldset
                          key={position.id ?? nested}
                          className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                        >
                          <legend className="px-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                            Position {nested + 1}
                          </legend>
                          {Object.entries(positionFields).map(
                            ([key, label]) => {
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
                            },
                          )}
                          {!readOnly && (
                            <Button
                              variant="danger"
                              type="button"
                              onClick={() =>
                                updatePositions(index, (rows) =>
                                  rows.filter((_, i) => i !== nested),
                                )
                              }
                            >
                              Remove position {nested + 1}
                            </Button>
                          )}
                        </fieldset>
                      ))}
                    </div>
                    {!readOnly && (
                      <div>
                        <Button
                          variant="secondary"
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
                        </Button>
                      </div>
                    )}
                  </fieldset>
                );
              })}
            </section>
          </Card>
        </fieldset>

        <div className="university-card flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4">
          <div className="flex flex-wrap gap-2.5">
            {!readOnly && (
              <Button type="submit" variant="secondary" disabled={action.busy}>
                Save as Draft
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPreview((current) => !current)}
            >
              {preview ? 'Hide preview' : 'Preview Campaign'}
            </Button>
            {!readOnly && (
              <Button
                type="button"
                variant="primary"
                onClick={publish}
                disabled={action.busy}
              >
                Publish Campaign
              </Button>
            )}
            {record.state === 'Published' && !record.locked && !closed && (
              <Button
                type="button"
                variant="danger"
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
              </Button>
            )}
          </div>
          <nav
            aria-label="Campaign next steps"
            className="flex flex-wrap gap-2"
          >
            <ButtonLink variant="secondary" href="#/public">
              Public campaign
            </ButtonLink>
            {record.state === 'Published' && (
              <ButtonLink
                variant="secondary"
                href={`#/pa3/setup${campaignQuery}`}
              >
                Interview setup
              </ButtonLink>
            )}
            {record.id && (
              <ButtonLink variant="secondary" href="#/pa3/campaign">
                New draft
              </ButtonLink>
            )}
          </nav>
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
          className="university-card bento-card-accent-2 space-y-3 rounded-xl bg-white p-5"
        >
          <h2 className="font-display text-xl font-extrabold text-slate-900">
            {record.name || 'Untitled campaign'}
          </h2>
          <p className="font-semibold text-teal-700">{record.club}</p>
          <p>{record.description}</p>
          <p className="tabular-mono text-sm font-semibold text-slate-600">
            {record.opensAt ?? ''} – {record.closesAt ?? ''}
          </p>
          <p>{record.instructions}</p>
          {record.departments.map((department, index) => (
            <div
              key={department.id ?? index}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3.5"
            >
              <h3 className="font-bold text-slate-900">{department.name}</h3>
              <ul className="mt-2 space-y-2">
                {department.positions.map((position, nested) => (
                  <li key={position.id ?? nested}>
                    <span className="font-semibold">
                      {position.title} · {position.quota ?? '—'}
                    </span>
                    <p className="text-sm text-slate-700">
                      {position.description}
                    </p>
                    <p className="text-sm text-slate-600">
                      {position.requirements}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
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
      <div className="space-y-5">
        {published.data?.campaign && (
          <div className="university-card bento-card-accent-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-5 py-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
                Chiến dịch đang công bố
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                Mở chiến dịch hiện tại để xem hoặc tạo bản nháp mới ở biểu mẫu
                bên dưới.
              </p>
            </div>
            <ButtonLink
              variant="secondary"
              href={`#/pa3/campaign?campaignId=${encodeURIComponent(published.data.campaign.id)}`}
            >
              {published.data.campaign.name}
            </ButtonLink>
          </div>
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
