## ADDED Requirements

### Requirement: Sequence runner
`useSequenceRunner` SHALL run steps in order, stop at the first failure leaving later steps pending, and resume at the failed step on retry (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Retry after failure
- **GIVEN** the second of three steps failed
- **WHEN** retry runs and succeeds
- **THEN** the first step is not rerun, all steps finish and completion fires once.

### Requirement: Verified settings save
`useSettingsForm` SHALL allow saving only after a successful check of exactly the current trimmed value.

#### Scenario: Edit after check
- **GIVEN** a verified value
- **WHEN** the value is edited
- **THEN** the check result is discarded and saving is disallowed.

### Requirement: Lazy translations
`useLazyTranslations` SHALL skip loaded codes, share concurrent loads and leave state unchanged on failure.

#### Scenario: Retry after failed load
- **GIVEN** a load that failed
- **WHEN** the same code is loaded again and succeeds
- **THEN** its bundle is added.
