## ADDED Requirements

### Requirement: Filter state
`useFilterState` SHALL keep a draft separate from applied filters, show chips only for non-empty applied values, and persist applied filters without throwing when storage fails (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Storage failure
- **GIVEN** storage rejects writes
- **WHEN** save runs
- **THEN** it returns not ok and nothing throws.
