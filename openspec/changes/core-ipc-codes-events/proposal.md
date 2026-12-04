# Proposal

Add IPC conveniences (audit A2, A6, B1, B2): `parseError`, `createIpcRepository`, `ServerResponse.errorCode`/`AppState.errorCode` filled from a rejected invoke's string `code`, and `IpcService.on`. Excludes the adhara client (later change) and any wire-contract implementation. Additive; no Node or Electron import.

Knowledge: `knowledge/concepts/transports.md`, `knowledge/concepts/view-state-hooks.md`. Branch: develop; change ID: core-ipc-codes-events.
