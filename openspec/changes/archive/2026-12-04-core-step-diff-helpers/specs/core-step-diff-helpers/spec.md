## ADDED Requirements

### Requirement: Step state
`stepState` SHALL return todo for a zero total, done when done reaches total, partial for progress below total, treating negatives as zero; `rollUp` SHALL combine states (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Over-complete step
- **GIVEN** done greater than total
- **WHEN** `stepState` runs
- **THEN** the result is done.

### Requirement: Field diff
`diffFields` SHALL list fields in first-seen order with changed, added and removed rows before unchanged rows.

#### Scenario: Added and removed fields
- **GIVEN** a key only in the new record and another only in the old record
- **WHEN** they are diffed
- **THEN** the rows are marked added and removed.
