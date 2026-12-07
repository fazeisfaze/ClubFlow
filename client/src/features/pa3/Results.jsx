import React, { useState } from 'react';
import { Button, Card } from '../../components/Shared.jsx';
import { request } from '../../lib/api/request.mjs';
import {
  ActionMessage,
  Resource,
  Select,
  resourceId,
  useAction,
  useResource,
} from './shared.jsx';

function ResultRow({ row, base, token }) {
  const id = row.applicationId;
  const [result, setResult] = useState(row.result);
  const [decision, setDecision] = useState(row.result?.decision ?? '');
  const action = useAction();
  function publish() {
    action.run(async () => {
      try {
        setResult(
          await request(`${base}/results/publish`, {
            method: 'POST',
            token,
            body: { applicationId: id, expectedDecision: decision },
          }),
        );
      } catch (error) {
        const current = error.details?.currentResult;
        if (!current) throw error;
        setResult(current);
        setDecision(current.decision);
        throw new Error(
          'Quyết định đã thay đổi. Kiểm tra lại trước khi công bố.',
        );
      }
    });
  }

  return (
    <article className="university-card bento-card-accent-0 flex flex-col justify-between rounded-xl bg-white p-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="break-words font-display text-base font-extrabold text-slate-900">
            {id} · {row.applicant} — {row.position}
          </h3>
          {result?.publishedAt ? (
            <span
              className={`status-pill ${result.decision === 'PASS' ? 'status-confirmed' : 'status-rejected'}`}
            >
              {result.decision === 'PASS' ? 'Đạt' : 'Không đạt'}
            </span>
          ) : !row.assessment ? (
            <span className="status-pill status-unassigned">Chờ đánh giá</span>
          ) : (
            <span className="status-pill status-submitted">Chờ công bố</span>
          )}
        </div>
        {!row.assessment ? (
          <p className="mt-3 text-sm text-slate-600">
            Đang chờ đánh giá phỏng vấn.
          </p>
        ) : (
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-700">
            <p className="break-words">
              <strong className="text-slate-900">Đánh giá:</strong>{' '}
              {row.assessment.feedback}
            </p>
          </div>
        )}
      </div>
      {row.assessment && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          {result?.publishedAt ? (
            <p className="text-sm font-bold text-teal-800">Đã công bố {id}.</p>
          ) : (
            <form
              className="space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                action.run(
                  async () =>
                    setResult(
                      await request(
                        `/api/applications/${resourceId(id)}/result`,
                        {
                          method: 'PATCH',
                          token,
                          body: { decision },
                        },
                      ),
                    ),
                  'Đã lưu quyết định.',
                );
              }}
            >
              <Select
                label={`Quyết định ${id}`}
                id={`decision-${id}`}
                value={decision}
                onChange={(event) => setDecision(event.target.value)}
                error={action.error?.fields?.decision}
                required
              >
                <option value="">Chọn quyết định</option>
                <option value="PASS">Đạt</option>
                <option value="FAIL">Không đạt</option>
              </Select>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={action.busy}>
                  Lưu {id}
                </Button>
                {result?.decision === decision && (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={action.busy}
                    onClick={publish}
                  >
                    Công bố {id}
                  </Button>
                )}
              </div>
            </form>
          )}
          <ActionMessage action={action} />
        </div>
      )}
    </article>
  );
}

export default function Results({ base, token }) {
  const resource = useResource(`${base}/results`, token);
  return (
    <Card
      title="Hồ sơ đã phỏng vấn"
      subtitle="Lưu quyết định và công bố riêng cho từng hồ sơ."
    >
      <div className="p-5">
        <Resource resource={resource}>
          {({ applications }) =>
            applications.length === 0 ? (
              <p>Chưa có hồ sơ trong lịch đã xác nhận.</p>
            ) : (
              <div className="grid items-start gap-3 md:grid-cols-2">
                {applications.map((row) => (
                  <ResultRow
                    key={row.applicationId}
                    base={base}
                    token={token}
                    row={row}
                  />
                ))}
              </div>
            )
          }
        </Resource>
      </div>
    </Card>
  );
}
