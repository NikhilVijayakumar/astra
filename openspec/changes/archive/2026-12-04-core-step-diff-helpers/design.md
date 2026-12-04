# Design

Pure helpers have no state. Hooks keep latest inputs in refs and guard async results with a mount flag re-armed in effect setup. Failure modes: refusals become error text; failed image loads stay as placeholders. No ADR needed.
