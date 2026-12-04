# View state and async hooks (unreleased)

New, additive root exports. Astra declares its own plain shapes and imports no UI library.

| Export | Purpose |
|---|---|
| `ViewState<T>`, `ViewStatus`, `ViewError`, `Snack` (types) | `{ status: 'idle'\|'loading'\|'error'\|'ready'; data?; error?: { code?, message } }` and `{ open, message, severity? }` |
| `toViewState(appState)` | Map `AppState` to `ViewState`; data kept while loading |
| `parseError(text \| {code,message})` | Split Electron-wrapped / `code: message` / plain text; code is `undefined` when absent |
| `useCommandData(fn, params)` | `[ViewState, reload]`; `fn` must be stable, `null` = idle |
| `useOpFeedback()` | Snackbar, confirm target, busy flag |
| `useCrudResource(repo, options)` | List, add/edit dialog, validation, delete confirm, toast, reload events |
| `usePolledResource(load, { intervalMs, whilst })` | Poll while `whilst(data)` |
| `useSequenceRunner(steps, { onComplete, autoStart })` | Ordered steps with retry; returns `{ stages, canRetry, retry, running, done }`; `retry` resumes at the first unfinished step |
| `useSettingsForm({ get, check, save })` | Save allowed only after a check of exactly the current trimmed value |
| `useLazyTranslations(loaders, initial)` | `{ translations, load(code) }`; cached, one in-flight load per code |
| `stepState(done, total)`, `rollUp(states)` | `'todo' \| 'partial' \| 'done'` for a step and for a group; negatives count as 0 |
| `diffFields(before, after)` | Rows `{ field, before, after, change }`; changed/added/removed first, `same` last |
| `usePasteLoop({ check?, submit, initialReply? })` | Reply text is never cleared by the hook; returns `reply, onReplyChange, onCheck?, onSubmit, busy, findings, error, done` (`done` is `''` when submit returns no message) |
| `useAsyncUrl(load, key)`, `useAsyncUrls(items, load)` | `src` strings for image views; stale drop, per-id cache, failed item keeps `src` undefined |
| `useServiceChecks(checks, { checkOnMount })` | `{ services, check(id), checkAll() }`; one-shot, no polling; a throw becomes `disconnected` with the message |
| `useJobs(source, labelOf?)` | `{ jobs, running, finished, stop }`; states mapped to `running/done/failed/stopped`, newest first, last 60 lines; `finished` counts jobs seen ending after the first list |
| `useTerminalTabs(transport)` | Tabs, active id, buffered-then-replayed output via `subscribeFor(id)`, exit marking, neighbor selection on close; `TerminalTransport` is an interface only |
| `useFilterState(initial, { storageKey?, describe? })` | Draft/applied filters: `draft, setDraft, reset, applied, apply, clear, remove, save, active, saved`; a stored value starts as applied; storage failures return `{ ok: false }` |
| `groupBy`, `topN`, `byDay`, `compact`, `usd` | Pure figure helpers; `byDay`/`topN` output `{ label, value }` / `{ value }` items |
| `evaluateRules(rows, rules, ctx)` | Health rules: `unknown`/`na` never count, `info` rules excluded from the percent score, `null` when nothing known; `failing(ruleId)`, `why(rowId, ruleId)` |
| `useSettingsForm` `checksOf`/`summaryOf` | Optional mappers; return `checks` and `summary` from the check result |
| `createIpcRepository(prefix, { method: ['channel'] }, ipc?)` | `repo.method(...args)` invokes `prefix:channel` |
| `IpcService.on(channel, listener)` | Subscribe; returns unsubscribe |
| `ServerResponse.errorCode` | Set from a rejected IPC error's string `code` |
| `AppStateHandler keepDataOnReload` | Keep previous data visible while reloading |

Behavior changes: `useDataState` now ignores responses from superseded executions (latest started wins) and no longer drops responses after a React Strict Mode remount.

```tsx
const [state] = useCommandData(listProjects);
// state: ViewState<Project[]>; pass to any view that reads that shape
```
