# Design

Helpers are pure. The filter hook guards every storage access (SSR, private mode, quota, bad JSON). Failure modes: storage failure returns `{ ok: false }`; unknown verdicts are excluded from scores. No ADR needed.
