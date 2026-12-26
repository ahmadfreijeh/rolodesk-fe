import { useEffect, useEffectEvent, useState } from "react";
import { ApiError, toApiError } from "@/api/api-error";
import type { FetchPage, ListQuery, Paged } from "@/lib/paging";

type Result<T> =
  | { key: string; data: Paged<T>; error?: undefined }
  | { key: string; data?: undefined; error: ApiError };

export type PagedListState<T> = {
  /** The last page that loaded. Kept while the next one loads. */
  data?: Paged<T>;
  error?: ApiError;
  loading: boolean;
};

/** Loads a page for `query`, cancelling the request for any older query. */
export function usePagedList<T>(
  fetchPage: FetchPage<T>,
  query: ListQuery,
): PagedListState<T> {
  const key = JSON.stringify(query);
  const [result, setResult] = useState<Result<T>>();
  const [lastData, setLastData] = useState<Paged<T>>();
  const load = useEffectEvent((signal: AbortSignal) =>
    fetchPage(query, signal),
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setResult({ key, data });
        setLastData(data);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          key,
          error: error instanceof ApiError ? error : toApiError(error),
        });
      },
    );
    return () => controller.abort();
  }, [key]);

  const current = result?.key === key ? result : undefined;
  return {
    data: current ? current.data : lastData,
    error: current?.error,
    loading: !current,
  };
}
