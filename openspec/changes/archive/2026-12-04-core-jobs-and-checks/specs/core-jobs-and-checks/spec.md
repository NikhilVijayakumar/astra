## ADDED Requirements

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
