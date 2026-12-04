## ADDED Requirements

### Requirement: View state mapping
`toViewState` SHALL map INIT to idle, LOADING to loading with data retained, COMPLETED errors to error with null data and a parsed error, and other COMPLETED states to ready (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Error without code
- **GIVEN** a completed error whose message has no code
- **WHEN** it is mapped
- **THEN** the error message is preserved and the code is undefined.

### Requirement: Command data loading
`useCommandData` SHALL be idle for a null function, reload on function or parameter change, and ignore superseded or post-unmount responses.

#### Scenario: Slow first response
- **GIVEN** two overlapping loads
- **WHEN** the first resolves last
- **THEN** state shows the second result.

### Requirement: CRUD resource
`useCrudResource` SHALL validate before saving, keep the dialog open on failure, map server field errors, confirm deletes, report caller-supplied messages and reload after success or subscribed events.

#### Scenario: Save fails with field errors
- **GIVEN** a repository rejecting with `details.fields`
- **WHEN** save runs
- **THEN** the errors map into field errors and no generic save error is set.

### Requirement: Polling
`usePolledResource` SHALL poll only while its predicate holds and stop on unmount.

#### Scenario: Predicate turns false
- **GIVEN** a polling resource
- **WHEN** the latest data fails the predicate
- **THEN** no further loads are scheduled.

### Requirement: Keep data on reload
`AppStateHandler` SHALL, when `keepDataOnReload` is set, render previous successful data while loading.

#### Scenario: Reload with data
- **GIVEN** a LOADING state with successful data and the option set
- **WHEN** the handler renders
- **THEN** the content is shown instead of the loading view.
