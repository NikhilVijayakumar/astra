## ADDED Requirements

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
