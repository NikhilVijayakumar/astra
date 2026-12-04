# Tasks

- [x] Implement with tests against fake transports and sources.
- [x] Update knowledge and docs; run `python scripts/verify_knowledge.py`.
- [ ] Open: verify against a real terminal transport and job source (archived with this outstanding).
- [x] Review and archive (self-review plus lint, tests, build and clean-consumer check; no independent review).

## Verification evidence

Type check clean; 129 tests pass. Lint cannot run locally (`eslint-plugin-storybook` missing). Only fakes were used.
