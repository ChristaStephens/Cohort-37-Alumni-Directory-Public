import { useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getListAlumniQueryKey,
  useListAlumni,
  useRefreshDirectory,
  type Directory,
} from "@workspace/api-client-react";
import { CACHE_TTL_MS, clearCache, readCache, writeCache } from "@/lib/directory-cache";

export function useDirectory() {
  const cached = useMemo(() => readCache(), []);
  const query = useListAlumni({
    query: {
      queryKey: getListAlumniQueryKey(),
      staleTime: CACHE_TTL_MS,
      gcTime: CACHE_TTL_MS * 2,
      retry: 1,
      refetchOnWindowFocus: false,
      initialData: cached?.data,
      initialDataUpdatedAt: cached?.savedAt,
    },
  });

  useEffect(() => {
    if (query.data && query.dataUpdatedAt && query.dataUpdatedAt !== cached?.savedAt) {
      writeCache(query.data);
    }
  }, [query.data, query.dataUpdatedAt, cached?.savedAt]);

  return query;
}

export function useRefreshNow() {
  const qc = useQueryClient();
  const refresh = useRefreshDirectory();
  const run = async (): Promise<Directory> => {
    clearCache();
    const fresh = await refresh.mutateAsync();
    qc.setQueryData(getListAlumniQueryKey(), fresh);
    writeCache(fresh);
    return fresh;
  };
  return { run, isPending: refresh.isPending };
}

export function useForgetDirectory() {
  const qc = useQueryClient();
  return () => {
    clearCache();
    void qc.invalidateQueries({ queryKey: getListAlumniQueryKey() });
  };
}
