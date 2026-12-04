// Astra public API — see docs/raw/architecture/core/api-surface.md

// MVVM hook
export { useDataState } from './common/hooks/useDataState';
export { useCommandData } from './common/hooks/useCommandData';
export { useOpFeedback } from './common/hooks/useOpFeedback';
export { useSequenceRunner } from './common/hooks/useSequenceRunner';
export type { Stage, StageStatus, SequenceStep, SequenceOptions } from './common/hooks/useSequenceRunner';
export { useSettingsForm } from './common/hooks/useSettingsForm';
export type { SettingsFormOptions } from './common/hooks/useSettingsForm';
export { useLazyTranslations } from './common/hooks/useLazyTranslations';
export { usePasteLoop } from './common/hooks/usePasteLoop';
export type { Finding, PasteLoopOptions } from './common/hooks/usePasteLoop';
export { useAsyncUrl, useAsyncUrls } from './common/hooks/useAsyncUrl';
export { stepState, rollUp } from './common/helpers/stepState';
export type { StepState } from './common/helpers/stepState';
export { diffFields } from './common/helpers/diffFields';
export type { FieldDiffRow } from './common/helpers/diffFields';
export { useServiceChecks } from './common/hooks/useServiceChecks';
export type { CheckResult, ServiceCheck, ServiceStatus } from './common/hooks/useServiceChecks';
export { useJobs } from './common/hooks/useJobs';
export type { RawJob, JobSource, JobItem } from './common/hooks/useJobs';
export { useTerminalTabs } from './common/hooks/useTerminalTabs';
export type { TerminalTransport, TerminalTab } from './common/hooks/useTerminalTabs';
export { useFilterState } from './common/hooks/useFilterState';
export type { FilterOptions } from './common/hooks/useFilterState';
export { groupBy, topN, byDay, compact, usd } from './common/helpers/figures';
export { evaluateRules } from './common/helpers/healthRules';
export type { Rule, Verdict } from './common/helpers/healthRules';
export { usePolledResource } from './common/hooks/usePolledResource';
export type { PolledOptions } from './common/hooks/usePolledResource';
export { useCrudResource } from './common/hooks/useCrudResource';
export type { CrudRepo, CrudOptions } from './common/hooks/useCrudResource';

// State contract
export type { AppState } from './common/state/AppState';
export { StateType, StateCode } from './common/state/AppState';

// Plain view shapes (declared locally; no UI-library import)
export { toViewState, parseError } from './common/state/ViewState';
export type { ViewState, ViewStatus, ViewError, Snack } from './common/state/ViewState';

// Conditional rendering
export { default as AppStateHandler } from './common/components/organisms/AppStateHandler';
export type { AppStateHandlerProps } from './common/components/organisms/AppStateHandler';
export { AppStateProvider, AppStateContext } from './common/components/organisms/AppStateContext';
export type { AppStateComponents } from './common/components/organisms/AppStateContext';

// Repository layer — WEB
export { ApiService } from './common/repo/ApiService';
export { getApiService } from './common/repo/apiServiceFactory';
export { HttpStatusCode, getStatusMessage } from './common/state/HttpStatusCode';
export { ServerResponse } from './common/repo/ServerResponse';

// Repository layer — ELECTRON
export { IpcService } from './common/repo/IpcService';
export { createIpcRepository } from './common/repo/createIpcRepository';

// Transport interface
export type { ITransportService, Platform } from './common/repo/types';
