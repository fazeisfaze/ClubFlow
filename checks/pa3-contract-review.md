# PA3 contract review and ordered replay

**Prepared** 2026-11-30 · **Status** Draft for A/B contract review

This ledger follows the [API index](../docs/api/README.md). Start one fresh normal mock with `node mock/server.mjs`. Read resources in numeric order and examples top to bottom. Resolve demo tokens first. Use the project root for curl multipart examples. Read status, headers and response body on every request. Capture new IDs from responses and substitute them in later requests. Apply the documented ellipsis rule to sample response values. No reset occurs between resources.

## Replay ledger

| # | Resource and operation | Expected result and later dependency |
| --- | --- | --- |
| 1 | 01 · Demo login | 200. Existing auth shape. Resolve additional demo tokens as described in the index. |
| 2 | 02 · Read seeded published campaign | 200. Discover `recruitment-2026` with applications closed. This occurs before public selection changes. |
| 3 | 02 · Create campaign | 201 Draft. Capture `campaignId`, `departmentId`, `positionId`. B seed remains unchanged. |
| 4 | 02 · Read draft by ID | 200 for Executive. Draft fields and IDs match creation. |
| 5 | 02 · Save draft | 200. Existing nested IDs stay stable. |
| 6 | 02 · Save zero quota | 200 Draft. Zero is allowed in draft only. |
| 7 | 02 · Attempt invalid publication | 400 with indexed quota error. Seed remains discoverable. |
| 8 | 02 · Restore valid quota | 200 Draft. Still private. |
| 9 | 02 · Publish new campaign | 200 Published. Select new public ID and preserve B's individually addressable IDs. |
| 10 | 04 · Read B setup | 200. Explicit B campaign ID bypasses the public selection. |
| 11 | 04 · Save B setup | 200. Equivalent save preserves initial revision 1. |
| 12 | 04 · Read B slots | 200 for Student A. B remains Published and its public slot projection is available by ID. |
| 13 | 04 · Configure new campaign | 200. 10 November slot references the new position. B revision remains 1. |
| 14 | 05 · Submit as Student A | 201. Capture `applicationId`. Date is 8 November and the new campaign is open. |
| 15 | 05 · Repeat as Student A | 409 `DUPLICATE_APPLICATION`. Includes the captured ID. |
| 16 | 05 · Close the new campaign | 200. Shared date moves to 10 November. The new application and all published dates remain unchanged. |
| 17 | 05 · Submit as Student B | 409 `STATE_CONFLICT`. Student B has no duplicate for the new campaign. |
| 18 | 05 · Read My Applications | 200 for Student A. The new record precedes their seeded records. No interview, result or note on the new record. |
| 19 | 06 · List submitted | 200. One match, consistent whole-campaign summary and filtered count. |
| 20 | 06 · Read review detail | 200 for Executive. Empty internal note and protected CV path. |
| 21 | 06 · Attempt Applicant note write | 403. No change. |
| 22 | 06 · Write Executive note | 200. Applies only to the new application ID. |
| 23 | 06 · Shortlist new application | 200. Does not alter A01, A02 or schedule S01. |
| 24 | 06 · Export review CSV | 200. Review-specific header and one filtered row without private fields. |
| 25 | 07 · B generation with invalid input | 400. Seeded S01 stays intact. |
| 26 | 07 · Read schedule S01 | 200. Revision 1 with seeded blockers. |
| 27 | 07 · Attempt confirm | 409. Includes B assignment blockers. |
| 28 | 07 · Repair I02 | 200. Revision 2. |
| 29 | 07 · Assign I04 | 200. Revision 3. |
| 30 | 07 · Save S01 | 200. Still a draft on revision 3. |
| 31 | 07 · Confirm S01 | 200. Confirms B only and locks its campaign and schedule. |
| 32 | 07 · Export seeded schedule CSV | 200. Preserve B schedule headers and rows. |
| 33 | 08 · Complete seeded interview session | 200. Shared date stays 10 November, after the 7 November interview. |
| 34 | 08 · Attempt screening write to confirmed A01 | 409. A01 is unchanged. |
| 35 | 08 · List assigned interviews | 200 for the seeded interviewer. The new campaign is still unconfirmed. |
| 36 | 08 · Open I01 | 200. Assigned and completed. |
| 37 | 08 · Read A01 CV as assigned interviewer | 200 PDF. |
| 38 | 08 · Read A01 CV as Student B | 404. No PDF contents. |
| 39 | 08 · Submit assessment for I01 | 201. Enables the B result decision. |
| 40 | 09 · Read B results | 200. Includes the recorded assessment. |
| 41 | 09 · Save PASS for A01 | 200. Private draft result. |
| 42 | 09 · Publish reviewed PASS | 200. One new notice for A01. |
| 43 | 09 · Read A01's published result | 200 for its owning Applicant. |
| 44 | 10 · Read Applicant notifications | 200. Contains the A01 notice. A examples did not publish a second outcome. |

## Evidence and runner compatibility

- All 22 existing B request/response pairs were replayed successfully against the baseline provider. A read-only replay used the committed contract text from Git and asserted that it sent exactly 22 example requests. The four baseline PA3 mock tests also passed before the draft changes.
- The 22 added pairs cover new operations and ordered negatives. The provider is still the baseline mock. Runtime replay of the new sequence is pending. The draft intentionally has a contract-before-provider gap.
- The in-repo test `tests/pa3-mock.test.mjs` reads LF-only paired `http` fences. Against the current draft it failed with an invalid URL because it skipped CRLF fences and treated a multipart response as a request. The integrated checker needs LF/CRLF handling, request counting, capture and substitution of returned IDs, the Student B alias, multipart execution using the sample file, and per-resource CSV assertions. Preserve the original B JSON, PDF and schedule CSV assertions.
- Structural validation matched all 33 unique method/path entries to examples, verified 44 ordered pairs and the corresponding ledger rows, preserved every original pair, and parsed JSON payloads after applying the documented ellipsis convention.
- No standalone official contract checker was found in this checkout. A manual replay after provider work can run the ledger with curl, compare status/content type and verify response shape. The PA3 checker can later automate the same sequence.
- P5 review covers the role matrix, field constraints, status and ownership cases, request/response fences and replay dependencies. Review the proposed empty setup projection for a new campaign, demo-only transitions and the newly drafted policies before the contract-only commit. [P4 decisions](../docs/decisions/PA3-A-integration-decisions.md#p4-shared-decisions)

### Integrated candidate replay

On 2026-11-30 the standalone 44-example replay and the original 22-example
Member B lane both passed against the candidate mock. The provider replay
uses the fixture bytes, checks exact executed counts, binds returned IDs
and distinguishes review CSV from schedule CSV. See the
[integrated verification report](pa3-integrated-verification.md).
