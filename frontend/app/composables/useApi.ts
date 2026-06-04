import type { ApiErrorPayload } from "~/types/api";

export function useApi() {
  const config = useRuntimeConfig();
  const baseURL = config.public.apiBase;

  async function request<TResponse>(
    path: string,
    options: Parameters<typeof $fetch<TResponse>>[1] = {}
  ): Promise<TResponse> {
    try {
      return await $fetch<TResponse>(path, {
        baseURL,
        credentials: "include",
        ...options
      });
    } catch (error) {
      const fetchError = error as {
        data?: ApiErrorPayload;
        message?: string;
      };
      const message =
        fetchError.data?.error?.message ??
        fetchError.message ??
        "No s'ha pogut completar la petició";

      throw new Error(message);
    }
  }

  return {
    request
  };
}
