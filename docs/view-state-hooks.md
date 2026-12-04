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
| `createIpcRepository(prefix, { method: ['channel'] }, ipc?)` | `repo.method(...args)` invokes `prefix:channel` |
| `IpcService.on(channel, listener)` | Subscribe; returns unsubscribe |
| `ServerResponse.errorCode` | Set from a rejected IPC error's string `code` |
| `AppStateHandler keepDataOnReload` | Keep previous data visible while reloading |

Behavior changes: `useDataState` now ignores responses from superseded executions (latest started wins) and no longer drops responses after a React Strict Mode remount.

```tsx
const [state] = useCommandData(listProjects);
// state: ViewState<Project[]>; pass to any view that reads that shape
```
