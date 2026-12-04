# Proposal

Add `useFilterState` (audit G1); also adds optional `checksOf`/`summaryOf` mappers to `useSettingsForm` (audit F4) under core-filter-state. Additive root exports, no Node/Electron/UI-library import (D9). Rule contents stay in apps.

Knowledge: `knowledge/concepts/view-state-hooks.md`. Branch: develop; change ID: core-filter-state.

Open question: the spec does not say whether stored filters load on start; they do here.
