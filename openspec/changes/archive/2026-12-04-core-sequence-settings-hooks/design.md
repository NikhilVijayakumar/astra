# Design

Hooks keep latest inputs in refs and guard async results with an edit/run counter plus a mount flag re-armed in effect setup (Strict Mode safe). The sequence runner passes an AbortSignal per run, aborted on unmount; it cannot stop steps that ignore it. Language loads share an in-flight promise map per code. Failure modes: step errors become stage `error`; check/save errors become `error` text; failed language loads reject and can be retried. No ADR needed.
