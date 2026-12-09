import { useCallback, useEffect, useRef, useState } from "react";
import { getErrMsg } from "@/utils/format";

/**
 * Runs an async function on mount / when deps change, optionally re-running
 * every `interval` ms (used for the live queue screens).
 * Returns { data, loading, error, reload }.
 */
export default function useFetch(fn, deps = [], interval = 0) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const fnRef = useRef(fn);
  const seq = useRef(0);

  useEffect(() => {
    fnRef.current = fn;
  });

  const load = useCallback(async () => {
    const id = ++seq.current;
    try {
      const data = await fnRef.current();
      if (id === seq.current) setState({ data, loading: false, error: "" });
    } catch (e) {
      if (id === seq.current) setState((s) => ({ ...s, loading: false, error: getErrMsg(e) }));
    }
  }, []);

  useEffect(() => {
    load();
    if (!interval) return undefined;
    const t = setInterval(load, interval);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, interval, ...deps]);

  return { ...state, reload: load };
}
