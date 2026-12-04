## ADDED Requirements

### Requirement: Paste loop
`usePasteLoop` SHALL never clear the reply, clear feedback when the reply is edited, ignore calls while busy, and surface a refusal message with any findings it carries (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Refusal
- **GIVEN** submit rejects
- **WHEN** submit runs
- **THEN** the error is set and the reply text is unchanged.

### Requirement: Async image sources
`useAsyncUrl` SHALL drop results for an older key, and `useAsyncUrls` SHALL cache per item id and leave a failed item without `src`.

#### Scenario: Stale key
- **GIVEN** a slow load for an old key
- **WHEN** the key changes and the old load resolves last
- **THEN** the newer result is shown.
