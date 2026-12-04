# astra-contracts Specification

## Purpose

Record a draft, traceable baseline of Astra's documented library contracts. Historical sources and code observations require review; scenarios do not constitute executed tests. Unresolved requirements remain in `docs/requirements/raw-inventory.md` until decided.

## Requirements

### Requirement: Async state lifecycle
The hook SHALL expose INIT, LOADING and COMPLETED phases and preserve existing data while entering LOADING (REQ-STATE-001; `knowledge/concepts/async-state.md`).

#### Scenario: Start an operation with existing data
- **GIVEN** a state with existing data
- **WHEN** execution starts
- **THEN** the state is LOADING and the existing data is retained

### Requirement: Async result mapping
The hook SHALL map a resolved response to completion fields and turn a thrown operation into a completed error with status 500 and the configured fallback message, if any (REQ-STATE-002; `knowledge/concepts/async-state.md`).

#### Scenario: Operation throws
- **GIVEN** an unexpected error message is configured
- **WHEN** the operation throws while mounted
- **THEN** state is COMPLETED with an error, status 500 and that message

### Requirement: State rendering priority
The state handler SHALL choose loading before error, followed by success or empty, then fallback; a supplied slot SHALL take precedence over its context component (REQ-UI-001; `knowledge/concepts/state-rendering.md`).

#### Scenario: Loading takes precedence over error
- **GIVEN** state is LOADING and also marked as error
- **WHEN** the handler renders with a loading slot and context loading component
- **THEN** the loading slot is rendered

### Requirement: HTTP response normalization
The HTTP service SHALL return a ServerResponse for successful requests and ordinary request failures, distinguishing HTTP response status, network status 0 and unexpected status 500 (REQ-HTTP-001; `knowledge/concepts/transports.md`). The behavior of a throwing error callback is an open question.

#### Scenario: Network failure
- **GIVEN** an Axios request fails without a response and the error callback does not throw
- **WHEN** the service handles the failure
- **THEN** it returns an error response with status 0

### Requirement: API service cache
The API service factory SHALL reuse an instance for the same base URL (REQ-HTTP-002; `knowledge/concepts/transports.md`).

#### Scenario: Repeated factory request
- **GIVEN** an instance has been created for a base URL
- **WHEN** the factory is called again with that URL
- **THEN** it returns the existing instance

### Requirement: Electron transport
The IPC service SHALL provide request-response invocation, one-way send, and event reception with an unsubscribe function using the consumer's preload bridge (REQ-IPC-001; `knowledge/concepts/transports.md`).

#### Scenario: Bridge unavailable for invoke
- **GIVEN** a browser window without an Electron API
- **WHEN** invoke is called
- **THEN** it returns an error response with status 500

### Requirement: Public library boundaries
Public API changes SHALL be assessed against declared exports and peer compatibility; consumers provide presentation, localization, persistence and runtime bridge infrastructure (REQ-API-001, REQ-BOUNDARY-001; `knowledge/architecture/public-api-build.md` and `knowledge/architecture/mvvm-boundaries.md`).

#### Scenario: Proposed public export change
- **GIVEN** a proposed change to a public export
- **WHEN** it is reviewed
- **THEN** the review assesses declared entry points, declarations and consumer compatibility

### Requirement: Concurrent async completion
Concurrent executions SHALL be documented as independently completing without an invocation-order guard (REQ-STATE-003; `knowledge/concepts/async-state.md`).

#### Scenario: Earlier invocation finishes last
- **GIVEN** two operations are executing and the later invocation completes first
- **WHEN** the earlier invocation completes while the hook remains mounted
- **THEN** its response can update state after the later invocation's response

### Requirement: Default and overridden state
The hook SHALL initialize state to INIT, false result flags, IDLE status, an empty message and null data, with caller-provided partial overrides (REQ-STATE-004; `knowledge/concepts/async-state.md`).

#### Scenario: Override initial data
- **GIVEN** an initial data override
- **WHEN** the hook initializes
- **THEN** the data matches the override and unspecified fields retain their defaults

### Requirement: Preserve prior state during loading
The hook SHALL change the phase to LOADING while preserving all other previous fields (REQ-STATE-005; `knowledge/concepts/async-state.md`).

#### Scenario: Reload after an error
- **GIVEN** an error state with existing data and status
- **WHEN** a new operation starts
- **THEN** its phase is LOADING while the previous flags, status, message and data remain

### Requirement: Empty and error rendering
The handler SHALL evaluate the empty predicate only for successful non-null data and pass the explicit errorMessage to a context error component when no error slot overrides it (REQ-UI-002; `knowledge/concepts/state-rendering.md`).

#### Scenario: Null successful data
- **GIVEN** success is true and data is null
- **WHEN** the handler renders
- **THEN** the empty predicate is not called

### Requirement: HTTP request methods
The HTTP service SHALL support GET, POST, PUT and DELETE, pass request configuration to Axios, and set its own URL and method after applying that configuration. POST and PUT also set the supplied data after applying configuration (REQ-HTTP-003; `knowledge/concepts/transports.md`).

#### Scenario: Request with configuration
- **GIVEN** a base URL, path and request configuration
- **WHEN** GET is invoked
- **THEN** Axios receives the configuration with the service's GET method and concatenated URL, even if configuration supplied different values for those fields

### Requirement: IPC event lifecycle
The IPC service SHALL suppress send errors and return the bridge's unsubscribe function for a registered receiver; the consumer owns listener disposal (REQ-IPC-003; `knowledge/concepts/transports.md`).

#### Scenario: Send failure
- **GIVEN** a bridge send operation that throws
- **WHEN** the service sends a message
- **THEN** the exception is suppressed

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

### Requirement: Error parsing
`parseError` SHALL split Electron-wrapped, bare or plain error text into an optional code and a message, never inventing a code (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Wrapped error
- **GIVEN** `Error invoking remote method 'x': Error: not_found: gone`
- **WHEN** it is parsed
- **THEN** the code is `not_found` and the message is `gone`.

### Requirement: Structured IPC error code
`IpcService.invoke` SHALL expose a rejected error's string `code` as `errorCode` on the response (`knowledge/concepts/transports.md`).

#### Scenario: Coded rejection
- **GIVEN** the bridge rejects with an error having `code`
- **WHEN** invoke runs
- **THEN** the response is an error with that `errorCode`.

### Requirement: Event subscription
`IpcService.on` SHALL subscribe to a channel and return an unsubscribe function.

#### Scenario: Unsubscribe
- **GIVEN** a subscription
- **WHEN** the returned function is called
- **THEN** the bridge unsubscribe is invoked.

### Requirement: IPC repository factory
`createIpcRepository` SHALL invoke `prefix:channel` with arguments passed through, using an injected transport when given.

#### Scenario: Injected transport
- **GIVEN** a repository built with a fake transport
- **WHEN** a method is called with arguments
- **THEN** the fake receives the prefixed channel and the same arguments.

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

### Requirement: Terminal tabs
`useTerminalTabs` SHALL buffer output until a view subscribes and replay it, drop output for closed ids, mark exited tabs without removing them, and select a neighbor when the active tab closes (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Output before subscribe
- **GIVEN** a started tab whose view has not subscribed
- **WHEN** output arrives and the view subscribes
- **THEN** the buffered output is written in order.

#### Scenario: Start failure
- **GIVEN** the transport rejects start
- **WHEN** start runs
- **THEN** an error is set and no tab is added.

### Requirement: Job mapping
`useJobs` SHALL map raw job states to running, done, failed or stopped, keep the last 60 lines, order newest first and count each job reaching an end state once after the initial list (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Job finishes
- **GIVEN** a running job
- **WHEN** updates report it succeeded twice
- **THEN** the finished count increases once.

### Requirement: Service checks
`useServiceChecks` SHALL start in checking when checking on mount, map a thrown check to disconnected with its message and drop superseded results per id.

#### Scenario: Thrown check
- **GIVEN** a check that throws
- **WHEN** it runs
- **THEN** the service is disconnected with the error message as detail.

### Requirement: Filter state
`useFilterState` SHALL keep a draft separate from applied filters, show chips only for non-empty applied values, and persist applied filters without throwing when storage fails (`knowledge/concepts/view-state-hooks.md`).

#### Scenario: Storage failure
- **GIVEN** storage rejects writes
- **WHEN** save runs
- **THEN** it returns not ok and nothing throws.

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
