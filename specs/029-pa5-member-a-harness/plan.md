# Implementation Plan — PA5 Member A Harness and AI Dossier

**Date** 2026-12-07 · [Specification](spec.md)

## Summary

Audit committed history, update the root rules and dossier, and prepare the PA5 self-assessment. Keep verification of the final build and the two submission artifacts with Member B.

## Technical Context

Use Git history, the committed Actions workflow, local npm and Go gates, and Markdown. Run checks on the existing development checkout and label the observed scope. The separate release run requires a verified build, an isolated checkout, an available PostgreSQL 17 test database, and evidence from Actions.

## Constitution Check

Articles X–XIII require unmodified historical evidence, reviewed changes to shared rules, real gate output, and human authorization for release. The scope is documentary and has no HTTP, migration, or product behavior changes. The peer review and release decisions remain open while the local draft proceeds.

## Project Structure

- Root delivery files: `AGENTS.md`, `HARNESS.md`, `brief.md`, `AI-LOG.md`, and `SELF_ASSESSMENT_REPORT.md`.
- Preserve the PA3 report under `checks/`. Record local PA5 checks separately from B's official final release evidence.
- Feature files: [research](research.md), [evidence model](data-model.md), [quickstart](quickstart.md), and [tasks](tasks.md). No new external interfaces.
