# Design

`IpcService.invoke` copies `error.code` (string only) to `errorCode`; message text is untouched, and `parseError` text parsing remains a fallback in `toViewState`. `on` delegates to `receive`. `createIpcRepository` builds `prefix:channel` invokers over a lazily created shared `IpcService` or an injected one; only the channel-map form exists. Failure modes unchanged: missing bridge returns an error response. No ADR needed.
