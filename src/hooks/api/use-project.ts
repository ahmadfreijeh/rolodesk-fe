import { useCallback, useEffect, useState } from "react";
import { ApiError, toApiError } from "@/api/api-error";
import { getProject, type ProjectDetails } from "@/api/projects-api";

type Result =
  | { id: string; project: ProjectDetails; error?: undefined }
  | { id: string; project?: undefined; error: ApiError };

export type ProjectState = {
  /** The last project that loaded. Kept on screen while it reloads. */
  project?: ProjectDetails;
  error?: ApiError;
  loading: boolean;
  /** Loads the project again, such as after a pipeline change. */
  reload: () => void;
};

/** Loads one project with its pipeline. */
export function useProject(id: string): ProjectState {
  const [result, setResult] = useState<Result>();
  const [reloads, setReloads] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string>();
  const key = `${id}:${reloads}`;

  useEffect(() => {
    const controller = new AbortController();
    getProject(id, controller.signal).then(
      (project) => {
        if (controller.signal.aborted) return;
        setResult({ id, project });
        setLoadedKey(key);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          id,
          error: error instanceof ApiError ? error : toApiError(error),
        });
        setLoadedKey(key);
      },
    );
    return () => controller.abort();
  }, [id, key]);

  const reload = useCallback(() => setReloads((count) => count + 1), []);
  const current = result?.id === id ? result : undefined;
  return {
    project: current?.project,
    error: current?.error,
    loading: loadedKey !== key,
    reload,
  };
}
