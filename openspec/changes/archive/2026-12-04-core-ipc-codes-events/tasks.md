# Tasks

- [x] Implement A2, A6, B1, B2 with tests.
- [x] Update transports knowledge; run `python scripts/verify_knowledge.py`.
- [x] Exports listed in `docs/view-state-hooks.md`; archived 2026-12-04.

## Verification evidence

Same run as core-crud-feedback-hooks: type check clean, 90 tests pass, OKF verifier passes. Behavior across a real Electron context bridge (error `code` surviving serialization) is not verified.
