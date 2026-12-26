"use client";

import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "./api";

type Result<T> = {
  fetcher: () => Promise<T>;
  version: number;
  data?: T;
  error?: string;
};

/**
 * Loads data on mount and whenever `fetcher` changes, so wrap it in
 * useCallback. After `reload`, the previous data stays available while loading.
 */
export function useResource<T>(fetcher: () => Promise<T>) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    let active = true;
    fetcher().then(
      (data) => {
        if (active) setResult({ fetcher, version, data });
      },
      (error: unknown) => {
        if (!active) return;
        setResult((previous) => ({
          fetcher,
          version,
          data: previous?.fetcher === fetcher ? previous.data : undefined,
          error: errorMessage(error),
        }));
      },
    );
    return () => {
      active = false;
    };
  }, [fetcher, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  const current = result?.fetcher === fetcher ? result : null;
  const loading = current === null || current.version !== version;
  return {
    data: current?.data,
    error: loading ? undefined : current?.error,
    loading,
    reload,
  };
}
