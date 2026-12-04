# Proposal

Add figure helpers and `evaluateRules` (audit G2, G3); also adds optional `checksOf`/`summaryOf` mappers to `useSettingsForm` (audit F4) under core-filter-state. Additive root exports, no Node/Electron/UI-library import (D9). Rule contents stay in apps.

Knowledge: `knowledge/concepts/view-state-hooks.md`. Branch: develop; change ID: core-figures-and-health.

Open question: the spec does not say whether stored filters load on start; they do here.
