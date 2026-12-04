## ADDED Requirements

### Requirement: Figure helpers
`groupBy`, `topN`, `byDay`, `compact` and `usd` SHALL be pure, preserve documented ordering and format edge cases (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Several rows per day
- **GIVEN** rows with the same date
- **WHEN** `byDay` runs
- **THEN** their values are summed under one ascending label.

### Requirement: Health rules
`evaluateRules` SHALL not count unknown or not-applicable verdicts, exclude info rules from the score and return null when nothing is known.

#### Scenario: Unknown only
- **GIVEN** a row whose counted rules are all unknown
- **WHEN** rules evaluate
- **THEN** its score is null.
