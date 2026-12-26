import { useEffect, useState } from "react";
import { ApiError, toApiError } from "@/lib/api-error";
import { listSectors, type Sector } from "@/lib/experts-api";

type SectorsState = {
  sectors: Sector[];
  error?: ApiError;
};

/** Loads every sector once. */
export function useSectors(): SectorsState {
  const [state, setState] = useState<SectorsState>({ sectors: [] });

  useEffect(() => {
    const controller = new AbortController();
    listSectors(controller.signal).then(
      (sectors) => {
        if (!controller.signal.aborted) setState({ sectors });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          sectors: [],
          error: error instanceof ApiError ? error : toApiError(error),
        });
      },
    );
    return () => controller.abort();
  }, []);

  return state;
}
