# Design

Hooks keep latest inputs in refs and guard async results with counters and a mount flag re-armed in effect setup. Transport and source are interfaces supplied by the app; subscriptions are released on unmount and cleanup never throws. Failure modes: failed start, check or list surface as error state or are ignored without crashing. No ADR needed.
