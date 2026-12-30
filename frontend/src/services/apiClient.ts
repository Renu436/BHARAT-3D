// ─── BHARAT 3D — API Client ────────────────────────────────────────────────
// Thin wrapper around fetch with consistent error handling.
// API base URL is configured via VITE_API_BASE_URL env variable.
// In development, Vite proxies /api/* to the FastAPI backend automatically.

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly detail?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Accept': 'application/json',
        ...options?.headers,
      },
    });
  } catch (networkError) {
    throw new ApiError(
      `Network error reaching ${url}: ${(networkError as Error).message}`,
      0,
    );
  }

  if (!response.ok) {
    let detail: unknown;
    try { detail = await response.json(); } catch { /* ignore */ }
    throw new ApiError(
      `API request failed: ${response.status} ${response.statusText}`,
      response.status,
      detail,
    );
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
};
