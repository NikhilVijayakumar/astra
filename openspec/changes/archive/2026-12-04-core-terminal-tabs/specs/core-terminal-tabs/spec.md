## ADDED Requirements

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
