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
    <article className="university-card rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="break-all font-bold">
        {id} · {row.applicant} — {row.position}
      </h3>
      {!row.assessment ? (
        <p className="mt-3">Đang chờ đánh giá phỏng vấn.</p>
      ) : (
        <>
          <p className="mb-4 mt-3 break-words">
            <strong>Đánh giá:</strong> {row.assessment.feedback}
          </p>
          {result?.publishedAt ? (
            <div className="font-bold">
              <p>Đã công bố {id}.</p>
              <p>{result.decision === 'PASS' ? 'Đạt' : 'Không đạt'}</p>
            </div>
          ) : (
            <>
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
            </>
          )}
          <ActionMessage action={action} />
        </>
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
              <div className="grid gap-3 md:grid-cols-2">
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
