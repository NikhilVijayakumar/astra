// src/common/hooks/useAsyncUrl.ts
import { useEffect, useRef, useState } from 'react';

type Loader = () => Promise<string | null | undefined>;

/** '' until loaded; reloads when `key` changes; a result for an older key is dropped. `load` may be inline. */
export function useAsyncUrl(load: Loader, key: string): string {
  const [state, setState] = useState({ key, url: '' });
  const loadRef = useRef(load);
  loadRef.current = load;
  useEffect(() => {
    let live = true;
    loadRef.current().then(
      (u) => { if (live) setState({ key, url: u ?? '' }); },
      () => { if (live) setState({ key, url: '' }); },
    );
    return () => { live = false; };
  }, [key]);
  return state.key === key ? state.url : '';
}

/**
 * Resolve a `src` per item. Cached by `item.id`; a failed item keeps `src` undefined
 * (placeholder), is not retried until its id leaves and re-enters `items`, and does not affect others.
 */
export function useAsyncUrls<T extends { id: string }>(items: T[], load: (item: T) => Promise<string | null | undefined>): Array<T & { src?: string }> {
  const [srcs, setSrcs] = useState<Record<string, string>>({});
  const loadRef = useRef(load);
  loadRef.current = load;
  const tried = useRef(new Set<string>());
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const idsKey = items.map((i) => i.id).join('\u0000');
  useEffect(() => {
    const present = new Set(items.map((i) => i.id));
    for (const id of tried.current) if (!present.has(id)) tried.current.delete(id);
    for (const item of items) {
      if (tried.current.has(item.id)) continue;
      tried.current.add(item.id);
      loadRef.current(item).then(
        (u) => { if (u && mounted.current) setSrcs((s) => ({ ...s, [item.id]: u })); },
        () => { /* placeholder: src stays undefined */ },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- idsKey is the dependency on item ids
  }, [idsKey]);

  return items.map((i) => ({ ...i, src: srcs[i.id] }));
}
