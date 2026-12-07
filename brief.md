# Project Brief

## Goal

ClubFlow is a prototype for the Executive's recruitment flow: campaign setup, CV screening,
and interview scheduling for one student club and one campaign.

## Delivered scope

- Create Recruitment Campaign: campaign details and dates, application instructions, departments,
  positions, quotas, descriptions, requirements, draft, preview, and publish validation.
- Application Review: sample applications, search and filters, sort, pagination, counts, CSV
  export, individual CV/statement preview, internal notes, and per-application decisions.
- Interview Scheduling: shortlisted-only assignments, first-available draft generation, proposed,
  conflict and unassigned states, manual edits, CSV export, guarded confirmation, and read-only
  confirmed state.

## Technical approach

React 19 and Vite build a single application; Tailwind CSS is compiled into local CSS assets.
Three hash-addressable screens are listed in `PROTOTYPE.md`. Prototype state is stored in browser
local storage; no production backend, real CV upload service, or server-side persistence is
claimed. Sample applicants and interviewers are separate people.

## Validation

Run `npm test` for domain-rule checks and `npm run build` for the production bundle. Browser,
W3C, viewport, interaction, and brief audit results are recorded in `checks/`. Screenshots are in
`screenshots/`.

## AI Prompt Inputs

The following are English translations of the user's actual requests; they are included as prompt
evidence, not as additional product requirements:

1. “Switch to the existing Figma theme: University UI Kit by Magika.” Reference: [Figma Community
   file 1193461935826510859](https://www.figma.com/community/file/1193461935826510859/university-ui-kit-by-magika).
2. “Fix the issues shown in the evaluation screenshot.” The reported issues concerned semantic
   navigation and visible labels, small low-contrast text, missing prompt/change evidence, and a
   history with one large implementation commit.

The corresponding implementation and validation records are in `AI-LOG.md` and
`checks/accessibility-review.md`.

## PA3 — Member B prompt inputs

English translations of the requests that changed the PA3 run:

1. “Implement all 13 specs using Specify. Use Superdesign for UI work.”
2. “Do not create draft PRs for Member A to approve. Member A will adapt their code to the contract later.”
3. “Keep following the 100x skill”; then “Continue and implement everything.”
4. “Do not upload everything as pull requests; make the changes locally only.”

Implementation uses the committed interfaces under `docs/api/`. The Member B mock and UI use only those endpoints; unimplemented Member A screens remain explicit handoffs. See `FRONTEND.md` and `checks/pa3-member-b.md` for the run and evidence.

## Team

- Huynh Thanh Phuc — Student ID 24127105
- Nguyen Diep Than — Student ID 24127120

## PA3 Member A documentation request, 30 November 2026

The owner supplied ClubFlow_PA3_Member_A_SpecKit_Prompts.md and asked the assistant to read it and create or repair the appropriate Markdown files (English translation). The pack identifies human review gates. This request produced the baseline audit and proposed decision register.

### 30 November 2026 — Member A P2 governance request

The requester approved D01–D05 in the conversation and then asked to continue running the Member A prompt pack. P2 applies the pack's governance and documentation instructions. Its intended frontend constraints are recorded in AGENTS.md. The frontend implementation prompt remains a later stage of the pack.

### 30 November 2026 — Member A P3 specification request

The requester approved the constitution and asked to continue. P3 applies the pack's requirements-only instructions for the 12 Member A modules. See [the requirements index](specs/PA3-member-A.md) for the resulting drafts and open decisions.

### 30 November 2026 — Member A P4 integration request

The requester approved the P3 requirements and asked to continue. P4 applies the pack's instructions to propose shared state, timeline, route and replay decisions before changing the HTTP contract. [P4 research](specs/_crosscutting/pa3-a/research.md)

### 30 November 2026 — Member A P5 contract request

The requester approved the P4 proposals and asked to continue. P5 applies the pack's contract-only instructions for Member A operations, existing Member B seams and replay order. [Draft API](docs/api/README.md) · [Review ledger](checks/pa3-contract-review.md)

### 30 November 2026 — Member A P6 planning request

The requester approved the P5 draft and asked to continue. P6 applies the pack's module and integration planning instructions. [Shared plan](specs/_crosscutting/pa3-a/plan.md) · [Quickstart](specs/_crosscutting/pa3-a/quickstart.md)

### 30 November 2026 — Member A P7 tasks request

The requester approved the P6 plan and asked to continue. P7 applies the pack's task breakdown, traceability and rubric-target instructions. [Shared tasks](specs/_crosscutting/pa3-a/tasks.md)

### 30 November 2026 — Member A P8 audit and P9 request

The requester approved P7 and asked to continue through P9. P8 applied the pack's pre-implementation review instructions and checked the P9 entry gate. [Audit findings](checks/pa3-a-spec-audit.md)

## P8 remediation request — 2026-11-30

Verbatim requester input:

> Sửa chữa các mâu thuẫn và lỗi ở Báo cáo P8 và checklist mở P9 và báo cáo lại cho tôi

Earlier summaries remain labeled historical summaries; missing verbatim inputs are not reconstructed.

## PA3 integrated implementation request — 2026-11-30

Verbatim requester input following the speckit-implement invocation:

> tạo branch mới từ branch hiện tại, implement tiếp mà không cần review của thành viên B, có thể sửa code của thành viên B để phù hợp với thành viên A và đạt điểm tối đa trong rubric.
> Sau mỗi chức năng mới được implement, commit. Sau khi implement xong hoàn toàn, push branch và tạo pull request.

## PA5 Member A specification request — 2026-12-07

Verbatim requester input

> dựa trên ClubFlow_FINAL_MASTER_PLAN xây dựng spec cho PA5 của member A

English translation — Build the specification for Member A's PA5 work based on the ClubFlow final master plan. [Specification](specs/029-pa5-member-a-harness/spec.md)

## PA5 Member A implementation request — 2026-12-07

Verbatim requester input

> bắt đầu implement cho PA5 member A

English translation — Start implementing PA5 for Member A. [Task register](specs/029-pa5-member-a-harness/tasks.md)
