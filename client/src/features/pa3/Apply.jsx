import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Button,
  ButtonLink,
  Card,
  Field,
  formatDate,
  inputClass,
} from '../../components/Shared.jsx';
import { request } from '../../lib/api/request.mjs';
import {
  ActionMessage,
  Input,
  Resource,
  resourceId,
  useAction,
  useResource,
} from './shared.jsx';

function ApplicationForm({ campaign, position, availability, token }) {
  const navigate = useNavigate();
  const action = useAction();
  const [validation, setValidation] = useState({});
  const fields = { ...action.error?.fields, ...validation };
  const slotError = Object.entries(fields).find(
    ([name]) => name === 'slotIds' || name.startsWith('slotIds['),
  )?.[1];

  function openApplication(applicationId, submitted) {
    const query = new URLSearchParams({ applicationId });
    if (submitted) query.set('submitted', '1');
    navigate(`/pa3/mine?${query}`, { replace: true });
  }

  function submit(event) {
    event.preventDefault();
    if (action.busy) return;
    const element = event.currentTarget;
    const form = new FormData(element);
    const problems = {};
    const statement = form.get('statement').trim();
    const slots = form.getAll('available-slot');
    const cv = element.elements.namedItem('cv').files[0];
    if (!statement || statement.split(/\s+/u).length > 300)
      problems.statement = 'Nhập từ 1 đến 300 từ.';
    if (!slots.length) problems.slotIds = 'Chọn ít nhất một khung giờ.';
    if (
      !cv?.size ||
      cv.size > 5_000_000 ||
      cv.type !== 'application/pdf' ||
      !/\.pdf$/i.test(cv.name)
    ) {
      problems.cv = 'Chọn tệp PDF với dung lượng tối đa 5 MB.';
    }
    setValidation(problems);
    if (Object.keys(problems).length) return;
    form.delete('available-slot');
    form.set('cv', cv);
    form.set('slotIds', JSON.stringify(slots));
    form.set('positionId', position.id);
    action.run(async () => {
      try {
        const { application } = await request(
          `/api/campaigns/${resourceId(campaign.id)}/applications`,
          {
            method: 'POST',
            token,
            body: form,
          },
        );
        openApplication(application.id, true);
      } catch (error) {
        if (
          error.code === 'DUPLICATE_APPLICATION' &&
          error.details.existingApplicationId
        ) {
          openApplication(error.details.existingApplicationId, false);
          return;
        }
        throw error;
      }
    });
  }

  return (
    <Card
      title={position.title}
      subtitle={campaign.name}
      className="mx-auto max-w-3xl"
    >
      <form className="space-y-5 p-5 sm:p-6" onSubmit={submit}>
        <fieldset className="min-w-0 space-y-5" disabled={action.busy}>
          <legend className="sr-only">Hồ sơ ứng tuyển</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="apply-name"
              label="Họ và tên"
              name="studentName"
              autoComplete="name"
              maxLength={120}
              error={fields.studentName}
              required
            />
            <Input
              id="apply-student-id"
              label="Mã sinh viên"
              name="studentId"
              maxLength={40}
              error={fields.studentId}
              required
            />
            <div className="sm:col-span-2">
              <Input
                id="apply-email"
                label="Email liên hệ"
                name="studentEmail"
                type="email"
                autoComplete="email"
                maxLength={254}
                error={fields.studentEmail}
                required
              />
            </div>
          </div>

          <Field
            id="statement"
            label="Lý do ứng tuyển"
            hint="Tối đa 300 từ."
            error={fields.statement}
            required
          >
            <textarea
              id="statement"
              name="statement"
              className={`${inputClass} py-2.5`}
              rows={5}
              maxLength={12000}
              required
            />
          </Field>

          <fieldset
            className="surface-well min-w-0 rounded-2xl p-4 sm:p-5"
            aria-describedby={slotError ? 'slot-error' : undefined}
          >
            <legend className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-teal-800 shadow-xs">
              Giờ có thể phỏng vấn · {formatDate(availability.date)}
            </legend>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              {availability.slots.map((slot) => (
                <label
                  key={slot.id}
                  className="choice-tile tabular-mono text-sm font-bold text-slate-800"
                >
                  <input
                    type="checkbox"
                    name="available-slot"
                    value={slot.id}
                    className="size-5 shrink-0"
                  />
                  <span>
                    {slot.start}–{slot.end}
                  </span>
                </label>
              ))}
            </div>
            {slotError && (
              <p
                id="slot-error"
                role="alert"
                className="mt-2.5 text-sm font-semibold text-red-700"
              >
                {slotError}
              </p>
            )}
          </fieldset>

          <div className="surface-well rounded-2xl p-4 sm:p-5">
            <Field
              id="cv"
              label="CV mẫu"
              hint="Chỉ dùng tệp PDF mẫu, tối đa 5 MB."
              error={fields.cv}
              required
            >
              <input
                id="cv"
                name="cv"
                type="file"
                accept=".pdf,application/pdf"
                className={`${inputClass} py-2 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-1.5 file:text-sm file:font-bold file:text-teal-800 hover:file:bg-teal-100`}
                required
              />
            </Field>
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
          <ButtonLink variant="secondary" href="#/public">
            Xem chiến dịch
          </ButtonLink>
          <Button type="submit" disabled={action.busy}>
            {action.busy ? 'Đang gửi…' : 'Gửi hồ sơ'}
          </Button>
        </div>
        <ActionMessage action={action} />
      </form>
    </Card>
  );
}

function CampaignAvailability({ token, campaign, position }) {
  const resource = useResource(
    `/api/campaigns/${resourceId(campaign.id)}/slots`,
    token,
  );
  return (
    <Resource resource={resource}>
      {(availability) =>
        availability.slots.length ? (
          <ApplicationForm
            campaign={campaign}
            position={position}
            availability={availability}
            token={token}
          />
        ) : (
          <div className="university-card max-w-xl p-6 text-slate-600">
            <p>
              Chiến dịch chưa có khung giờ phỏng vấn. Vui lòng quay lại sau.
            </p>
          </div>
        )
      }
    </Resource>
  );
}

export default function Apply({ token }) {
  const [params] = useSearchParams();
  const campaignId = params.get('campaignId');
  const positionId = params.get('positionId');
  const resource = useResource('/api/campaigns/published', token);
  return (
    <Resource resource={resource}>
      {({ campaign }) => {
        const position =
          campaign?.id === campaignId &&
          campaign.departments
            .flatMap((department) => department.positions)
            .find((item) => item.id === positionId);
        if (position && campaign.acceptingApplications) {
          return (
            <CampaignAvailability
              key={`${campaignId}:${positionId}`}
              token={token}
              campaign={campaign}
              position={position}
            />
          );
        }
        return (
          <Card className="max-w-xl">
            <div className="space-y-4 p-6">
              <p className="font-semibold text-slate-800">
                {position
                  ? 'Chiến dịch đã đóng nhận hồ sơ.'
                  : 'Vị trí này không có trong chiến dịch đang công bố.'}
              </p>
              <ButtonLink href="#/public">Xem chiến dịch</ButtonLink>
            </div>
          </Card>
        );
      }}
    </Resource>
  );
}
