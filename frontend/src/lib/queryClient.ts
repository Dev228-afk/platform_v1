import { QueryClient, QueryFunction } from "@tanstack/react-query";

import { apiFetch } from "./api";

export const getQueryFn = <T>(): QueryFunction<T> =>
  async ({ queryKey }) => {
    const path = String(queryKey[0]);
    return await apiFetch(path);
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn(),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
