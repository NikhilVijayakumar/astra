# Proposal

Add `useSequenceRunner`, `useSettingsForm` and `useLazyTranslations` (audit C1-C3). Additive root exports, no Node/Electron/UI-library import (D9). Excludes wave 3+ helpers and any boot or language UI. Stage shape and statuses are declared locally.

Knowledge: `knowledge/concepts/view-state-hooks.md`. Branch: develop; change ID: core-sequence-settings-hooks.

Open questions: `retry` also starts a sequence when `autoStart` is false (spec lists no start function); `useSettingsForm` trims only string values.
