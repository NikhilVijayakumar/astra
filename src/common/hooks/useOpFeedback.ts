// src/common/hooks/useOpFeedback.ts
import { useCallback, useState } from 'react';
import type { Snack } from '../state/ViewState';

/** Snackbar + confirm-target + busy flag for row operations. Messages are parameters. */
export function useOpFeedback<T = unknown>() {
  const [snack, setSnack] = useState<Snack>({ open: false, message: '', severity: 'info' });
  const [confirmTarget, setConfirmTarget] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);

  const show = (severity: NonNullable<Snack['severity']>) => (message: string) =>
    setSnack({ open: true, message, severity });
  // ponytail: new fns per render are fine; wrap in useCallback only if a consumer memoizes on them
  const showSuccess = show('success');
  const showError = show('error');
  const showInfo = show('info');
  // keep message/severity while closing so the toast doesn't flicker empty
  const closeSnack = useCallback(() => setSnack((s) => ({ ...s, open: false })), []);
  const requestConfirm = useCallback((row: T) => setConfirmTarget(row), []);
  const cancelConfirm = useCallback(() => setConfirmTarget(null), []);

  return { snack, showSuccess, showError, showInfo, closeSnack, confirmTarget, requestConfirm, cancelConfirm, busy, setBusy };
}
