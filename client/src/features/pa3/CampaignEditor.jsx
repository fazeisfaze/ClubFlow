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
  name: 'Tên chiến dịch',
  club: 'Câu lạc bộ',
  description: 'Mô tả',
  instructions: 'Hướng dẫn ứng tuyển',
  opensAt: 'Ngày mở nhận hồ sơ',
  closesAt: 'Ngày đóng nhận hồ sơ',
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
  title: 'Tên vị trí',
  description: 'Mô tả',
  requirements: 'Yêu cầu',
  quota: 'Chỉ tiêu',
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
      selectCampaign(campaign, 'Đã công bố chiến dịch.');
    }, 'Đã công bố chiến dịch.');
  }
  const campaignQuery = record.id
    ? `?campaignId=${encodeURIComponent(record.id)}`
    : '';
  const stateLabel = record.locked
    ? 'Đã khóa'
    : record.state === 'Published'
      ? 'Đã công bố'
      : 'Bản nháp';
  const statePillClass =
    record.state === 'Published' ? 'status-confirmed' : 'status-submitted';

  return (
    <div className="space-y-5">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          action.run(
            async () => selectCampaign(await save(), 'Đã lưu bản nháp.'),
            'Đã lưu bản nháp.',
          );
        }}
      >
        <fieldset disabled={readOnly || action.busy} className="space-y-5">
          <legend className="sr-only">Thông tin chiến dịch</legend>

          <Card
            title="Thông tin chiến dịch"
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
          >
            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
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
            title="Các ban tuyển dụng"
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
                  Thêm ban
                </Button>
              )
            }
          >
            <section
              aria-label="Các ban tuyển dụng"
              className="space-y-4 p-5 sm:p-6"
            >
              {errors.departments && (
                <p role="alert" className="font-semibold text-red-700">
                  {errors.departments}
                </p>
              )}
              {record.departments.length === 0 && (
                <div className="surface-well rounded-xl px-4 py-5 text-sm text-slate-600">
                  Chưa có ban nào. Bấm “Thêm ban” để thêm ban tuyển dụng.
                </div>
              )}
              {record.departments.map((department, index) => {
                const path = `departments[${index}]`;
                return (
                  <fieldset
                    key={department.id ?? index}
                    className="university-card space-y-4 rounded-2xl bg-white p-4 sm:p-5"
                  >
                    <legend className="rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 font-display text-xs font-extrabold uppercase tracking-wider text-teal-800">
                      Ban {index + 1}
                    </legend>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div className="w-full min-w-0 sm:flex-1">
                        <Input
                          id={`${path}.name`}
                          label="Tên ban"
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
                          Xóa ban {index + 1}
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
                          className="surface-well space-y-3 rounded-xl p-4"
                        >
                          <legend className="rounded-md bg-white px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 shadow-xs">
                            Vị trí {nested + 1}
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
                              Xóa vị trí {nested + 1}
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
                          Thêm vị trí
                        </Button>
                      </div>
                    )}
                  </fieldset>
                );
              })}
            </section>
          </Card>
        </fieldset>

        <div className="university-card flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 sm:px-5">
          <div className="flex flex-wrap gap-2.5">
            {!readOnly && (
              <Button type="submit" variant="secondary" disabled={action.busy}>
                Lưu bản nháp
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPreview((current) => !current)}
            >
              {preview ? 'Ẩn xem trước' : 'Xem trước chiến dịch'}
            </Button>
            {!readOnly && (
              <Button
                type="button"
                variant="primary"
                onClick={publish}
                disabled={action.busy}
              >
                Công bố chiến dịch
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
                  }, 'Đã đóng nhận hồ sơ.')
                }
              >
                Đóng nhận hồ sơ
              </Button>
            )}
          </div>
          <nav
            aria-label="Bước tiếp theo của chiến dịch"
            className="flex flex-wrap gap-2"
          >
            <ButtonLink variant="secondary" href="#/public">
              Trang công khai
            </ButtonLink>
            {record.state === 'Published' && (
              <ButtonLink
                variant="secondary"
                href={`#/pa3/setup${campaignQuery}`}
              >
                Thiết lập phỏng vấn
              </ButtonLink>
            )}
            {record.id && (
              <ButtonLink variant="secondary" href="#/pa3/campaign">
                Tạo bản nháp mới
              </ButtonLink>
            )}
          </nav>
        </div>

        <ActionMessage action={action} />
        {state?.notice && !action.busy && !action.message && !action.error && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-sm font-semibold text-teal-800"
          >
            <span>{state.notice}</span>
          </div>
        )}
      </form>

      {preview && (
        <section
          aria-label="Xem trước chiến dịch"
          className="university-card space-y-4 rounded-2xl bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 pb-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
                {record.club || 'Xem trước câu lạc bộ'}
              </p>
              <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-slate-900">
                {record.name || 'Chiến dịch chưa đặt tên'}
              </h2>
            </div>
            <span className="tabular-mono rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-600">
              {record.opensAt ?? ''} – {record.closesAt ?? ''}
            </span>
          </div>
          <p className="text-slate-700">{record.description}</p>
          <p className="text-sm text-slate-600">{record.instructions}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {record.departments.map((department, index) => (
              <div
                key={department.id ?? index}
                className="surface-well rounded-xl p-4"
              >
                <h3 className="font-display font-extrabold text-slate-900">
                  {department.name}
                </h3>
                <ul className="mt-2.5 space-y-2.5">
                  {department.positions.map((position, nested) => (
                    <li
                      key={position.id ?? nested}
                      className="rounded-lg border border-slate-200/80 bg-white p-3"
                    >
                      <span className="font-bold text-slate-900">
                        {position.title} · {position.quota ?? '—'}
                      </span>
                      <p className="mt-1 text-sm text-slate-700">
                        {position.description}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {position.requirements}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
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
          <div className="university-card flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4">
            <div className="min-w-0">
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
