---
type: Concept
title: "View state and async hooks"
description: "Draft overview of the plain view shapes and the hooks that produce them."
status: draft
generated: { by: anthropic/claude, at: "2026-12-04T00:00:00Z" }
sources:
  - id: source-1
    resource: https://github.com/NikhilVijayakumar/astra/blob/develop/audit/ASTRA-SPEC.md
---

# View state and async hooks

Astra declares its own plain shapes, `ViewState<T>` (`idle | loading | error | ready`, optional data and `{ code?, message }` error) and `Snack`, and imports no UI library; consumers agree on names and literal values only. `toViewState` maps `AppState`: INIT is idle, LOADING keeps data, COMPLETED with an error is error with null data, otherwise ready. A structured `errorCode` takes precedence over a code parsed from the message.

`parseError` accepts an Electron-wrapped string, a bare `code: message`, plain text or an already split object. Codes are application defined: any lowercase snake_case token before the first colon is treated as a code, so plain text that happens to start that way is misread. No code yields `undefined`, never a placeholder.

`useCommandData(fn, params)` returns a view state and a reload function. It reloads when `fn` identity or the JSON of `params` changes, so `fn` must be stable; `null` means idle. `useOpFeedback` holds snackbar, confirm target and busy flag. `useCrudResource` combines list loading, an add/edit dialog with validation and server field errors (`error.details.fields`), delete confirmation, messages supplied by the caller and reload on subscribed events; stale list responses and post-unmount updates are dropped. `usePolledResource` re-runs a loader while a predicate on the latest data holds. `createIpcRepository` maps method names to `prefix:channel` invocations over a shared or injected `IpcService`. `AppStateHandler` can keep rendering previous data during a reload.

`useSequenceRunner` runs steps in order, marking each loading, success, skipped or error; a failure stops the sequence and leaves later steps pending, and `retry` resumes at the first unfinished step (which also starts a sequence created without auto start). Unmount aborts the step signal and silences results; steps that ignore the signal still run to completion. `useSettingsForm` allows saving only after a successful check of exactly the current trimmed value; any edit discards the check. `useLazyTranslations` skips loaded codes, shares one in-flight load per code, leaves state unchanged on failure and rejects unknown codes.

`stepState` and `rollUp` turn counts into `todo | partial | done`; `diffFields` compares two records as text and lists changed, added and removed fields before unchanged ones. `usePasteLoop` runs an optional dry-run check and a submit over pasted text, never clears the text itself, keeps feedback until the text is edited and ignores a call while one is running; a refusal can carry findings. `useAsyncUrl` and `useAsyncUrls` resolve image sources asynchronously with stale-result dropping; a failed item is not retried until its id leaves and re-enters the list.

`useServiceChecks` runs one-shot health checks per service, mapping a thrown error to disconnected with its message and dropping superseded results per id. `useJobs` maps raw job states onto running, done, failed and stopped, keeps the last 60 lines, orders newest first and counts jobs seen ending after the initial list so screens can reload. `useTerminalTabs` works over a declared `TerminalTransport` interface; astra ships no implementation. Output for an id is buffered until a view subscribes and then replayed, output for a closed id is dropped, an exit marks the tab without removing it, and a failed start adds no tab.

`useFilterState` keeps a draft that edits freely and an applied set the data uses; apply copies, clear resets both, remove clears one key in both, and a saved value (guarded `localStorage`, never throwing) starts as the applied set. Chips show only non-empty values. `groupBy`, `topN`, `byDay`, `compact` and `usd` are pure figure helpers (`usd` returns "n/a" for null, a fixed English string). `evaluateRules` runs caller-supplied rules per row; `unknown` and `na` are neither pass nor fail, `info` rules do not affect the percent score, and a row with nothing known scores null.

Subscribers passed to `useCrudResource` for reload events receive a listener to call; the source specification leaves this unspecified. No hook performs request cancellation.
