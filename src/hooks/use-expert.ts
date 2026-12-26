import { useEffect, useState } from "react";
import { ApiError, toApiError } from "@/lib/api-error";
import { getExpert, type Expert } from "@/lib/experts-api";

type Result =
  | { id: string; expert: Expert; error?: undefined }
  | { id: string; expert?: undefined; error: ApiError };

export type ExpertState = {
  expert?: Expert;
  error?: ApiError;
  loading: boolean;
  /** Shows an expert the server just returned, such as after a save. */
  setExpert: (expert: Expert) => void;
};

/** Loads one expert. */
export function useExpert(id: string): ExpertState {
  const [result, setResult] = useState<Result>();

  useEffect(() => {
    const controller = new AbortController();
    getExpert(id, controller.signal).then(
      (expert) => {
        if (!controller.signal.aborted) setResult({ id, expert });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          id,
          error: error instanceof ApiError ? error : toApiError(error),
        });
      },
    );
    return () => controller.abort();
  }, [id]);

  const current = result?.id === id ? result : undefined;
  return {
    expert: current?.expert,
    error: current?.error,
    loading: !current,
    setExpert: (expert) => setResult({ id, expert }),
  };
}
