# Proposal

Add additive hooks and shapes from the maintainer handover (audit items A1, A3, A4, A5, A7, B3, B5): `ViewState`/`Snack`, `toViewState`, `useCommandData`, `useOpFeedback`, `useCrudResource`, `usePolledResource`, `AppStateHandler` `keepDataOnReload`, and a latest-load guard in `useDataState`. Fixes the mount flag under React Strict Mode. Excludes B6 (static repository, API undefined), wave 2+ hooks and any Prati/adhara dependency (D9). Public API is additive; the guard changes behavior only for overlapping executions (the last started now wins).

Knowledge: `knowledge/concepts/view-state-hooks.md`, `knowledge/concepts/async-state.md`. Branch: develop; change ID: core-crud-feedback-hooks. Knowledge is draft, not proof.

Open questions: `reloadOn` subscribers receive a reload listener (spec was silent); `useCrudResource` stays on the root export (no subpath).
