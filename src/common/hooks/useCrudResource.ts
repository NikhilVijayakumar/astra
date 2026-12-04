// src/common/hooks/useCrudResource.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { useOpFeedback } from './useOpFeedback';

export interface CrudRepo<T> {
  list(): Promise<T[]>;
  create(values: Record<string, string>): Promise<unknown>;
  update(id: string | number, values: Record<string, string>): Promise<unknown>;
  remove(id: string | number): Promise<unknown>;
}

export interface CrudOptions<T> {
  keyField: keyof T;
  emptyValues: Record<string, string>;
  toValues(row: T): Record<string, string>;
  validate?(values: Record<string, string>): Record<string, string>;
  messages: { created: string; updated: string; deleted: string; createFailed: string; updateFailed: string; deleteFailed: string };
  /** Subscribe functions (e.g. "synced" events); each gets a listener that reloads and returns an unsubscribe. Read once on mount. */
  reloadOn?: Array<(onEvent: () => void) => () => void>;
  /** Keep the delete dialog open after a failed delete (default: clear). */
  keepDeleteTargetOnFail?: boolean;
}

type Values = Record<string, string>;

/** Per-field messages from a failure: `error.details.fields`. */
function fieldErrors(e: unknown): Values | undefined {
  const f = (e as { details?: { fields?: unknown } } | null)?.details?.fields;
  return f && typeof f === 'object' && Object.keys(f).length ? (f as Values) : undefined;
}

const errText = (e: unknown) => (e instanceof Error ? e.message : typeof e === 'string' ? e : (e as { message?: string } | null)?.message ?? '');

export function useCrudResource<T>(repo: CrudRepo<T>, options: CrudOptions<T>) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [values, setValues] = useState<Values>(options.emptyValues);
  const [errors, setErrors] = useState<Values>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRow, setEditRow] = useState<T | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);
  const fb = useOpFeedback<T>();

  // latest repo/options without re-subscribing effects
  const ref = useRef({ repo, options, fb });
  ref.current = { repo, options, fb };
  const mounted = useRef(true);
  const loadId = useRef(0);

  const reload = useCallback(async () => {
    const id = ++loadId.current;
    const live = () => mounted.current && id === loadId.current;
    setLoading(true);
    try {
      const list = await ref.current.repo.list();
      if (live()) setRows(list);
    } catch (e) {
      if (live()) ref.current.fb.showError(errText(e));
    } finally {
      if (live()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void reload();
    const unsubs = (ref.current.options.reloadOn ?? []).map((sub) => sub(() => void reload()));
    return () => {
      mounted.current = false;
      for (const u of unsubs) {
        try { u(); } catch { /* cleanup must not throw */ }
      }
    };
  }, [reload]);

  const onAdd = () => {
    setValues(options.emptyValues); setErrors({}); setSaveError(undefined); setEditRow(null); setDialogOpen(true);
  };
  const onEdit = (row: T) => {
    setValues(options.toValues(row)); setErrors({}); setSaveError(undefined); setEditRow(row); setDialogOpen(true);
  };
  const onFieldChange = (name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => { if (!(name in e)) return e; const rest = { ...e }; delete rest[name]; return rest; });
  };
  const onCancelDialog = () => setDialogOpen(false);

  const onSave = async () => {
    const o = options;
    const found = o.validate?.(values) ?? {};
    if (Object.keys(found).length) { setErrors(found); return; }
    const editing = editRow !== null;
    setSaving(true); setSaveError(undefined);
    try {
      if (editRow) await repo.update(editRow[o.keyField] as string | number, values);
      else await repo.create(values);
      if (!mounted.current) return;
      setDialogOpen(false);
      fb.showSuccess(editing ? o.messages.updated : o.messages.created);
      void reload();
    } catch (e) {
      if (!mounted.current) return;
      const fields = fieldErrors(e);
      if (fields) setErrors(fields); else setSaveError(errText(e));
      fb.showError(editing ? o.messages.updateFailed : o.messages.createFailed);
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  const onConfirmDelete = async () => {
    if (!deleteTarget) return;
    const o = options;
    setDeleting(true);
    try {
      await repo.remove(deleteTarget[o.keyField] as string | number);
      if (!mounted.current) return;
      setDeleteTarget(null);
      fb.showSuccess(o.messages.deleted);
      void reload();
    } catch {
      if (!mounted.current) return;
      if (!o.keepDeleteTargetOnFail) setDeleteTarget(null);
      fb.showError(o.messages.deleteFailed);
    } finally {
      if (mounted.current) setDeleting(false);
    }
  };

  return {
    rows, loading,
    values, errors, onFieldChange,
    dialogOpen, editing: editRow !== null, saving, saveError,
    onAdd, onEdit, onSave, onCancelDialog,
    deleteTarget, deleting, onDelete: (row: T) => setDeleteTarget(row), onConfirmDelete, onCancelDelete: () => setDeleteTarget(null),
    snack: fb.snack, onCloseSnack: fb.closeSnack, reload,
  };
}
