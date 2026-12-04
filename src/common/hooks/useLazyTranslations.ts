// src/common/hooks/useLazyTranslations.ts
import { useCallback, useEffect, useRef, useState } from 'react';

type Bundle = Record<string, string>;

/** Load language bundles on demand. Loaded codes are skipped; concurrent loads of a code share one call. */
export function useLazyTranslations(loaders: Record<string, () => Promise<Bundle>>, initial: Record<string, Bundle>) {
  const [translations, setTranslations] = useState(initial);
  const ref = useRef({ loaders, translations });
  ref.current = { loaders, translations };
  const inflight = useRef(new Map<string, Promise<void>>());
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const load = useCallback((code: string): Promise<void> => {
    if (code in ref.current.translations) return Promise.resolve();
    const pending = inflight.current.get(code);
    if (pending) return pending;
    const loader = ref.current.loaders[code];
    if (!loader) return Promise.reject(new Error(`unknown language code: ${code}`));
    const p = loader()
      .then((bundle) => { if (mounted.current) setTranslations((t) => ({ ...t, [code]: bundle })); })
      .finally(() => inflight.current.delete(code));
    inflight.current.set(code, p);
    return p;
  }, []);

  return { translations, load };
}
