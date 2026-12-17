/**
 * Typed HTTP client for the 4mytarot API: bearer token, JSON, timeouts, offline detection and
 * one error type with a small set of codes the UI translates (strings `errors.<code>`).
 * Pure apart from the injected dependencies, so it is unit-tested without a network.
 */

/** Error codes the UI knows. Server codes outside this list map by HTTP status. */
export const API_ERROR_CODES = [
  'offline',
  'timeout',
  'network',
  'invalid_credentials',
  'email_not_verified',
  'email_unverified',
  'invalid_token',
  'provider_disabled',
  'blocked',
  'rate_limited',
  'invalid_code',
  'invalid_password',
  'user_exists',
  'invalid_input',
  'unauthorized',
  'forbidden',
  'not_found',
  'server_error',
  'unknown',
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

const KNOWN = new Set<string>(API_ERROR_CODES);

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number | null;
  /** The server's own error string, when it sent one (for logs; the UI uses `code`). */
  readonly serverCode: string | null;

  constructor(code: ApiErrorCode, status: number | null = null, serverCode: string | null = null) {
    super(serverCode ?? code);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.serverCode = serverCode;
  }
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;

/** The UI code of a failed response: the server's `error` when the app knows it, else by status. */
export function errorCodeFrom(status: number, body: unknown): ApiErrorCode {
  const server = body && typeof body === 'object' && 'error' in body ? (body as { error: unknown }).error : null;
  if (typeof server === 'string' && KNOWN.has(server)) return server as ApiErrorCode;
  if (status === 400 || status === 413 || status === 422) return 'invalid_input';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not_found';
  if (status === 409) return 'user_exists';
  if (status === 429) return 'rate_limited';
  if (status >= 500) return 'server_error';
  return 'unknown';
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Send the bearer token (default true when one exists). */
  auth?: boolean;
  timeoutMs?: number;
}

export interface ClientDeps {
  baseUrl: string;
  fetch: typeof fetch;
  getToken: () => Promise<string | null>;
  /** False when the device is known to be offline (NetInfo). */
  isOnline: () => Promise<boolean>;
  /** Called on 401 for a request that sent a token (expired or revoked session). */
  onUnauthorized?: () => void;
  defaultTimeoutMs?: number;
  /** Sent as Accept-Language. */
  getLocale?: () => string;
}

export interface ApiClient {
  request<T>(path: string, options?: RequestOptions): Promise<T>;
}

export function createApiClient(deps: ClientDeps): ApiClient {
  const defaultTimeout = deps.defaultTimeoutMs ?? 15_000;

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    if (!(await deps.isOnline())) throw new ApiError('offline');

    const headers: Record<string, string> = { Accept: 'application/json' };
    const locale = deps.getLocale?.();
    if (locale) headers['Accept-Language'] = locale;
    const token = options.auth === false ? null : await deps.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    let payload: string | undefined;
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(options.body);
    }

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, options.timeoutMs ?? defaultTimeout);

    let response: Response;
    try {
      response = await deps.fetch(`${deps.baseUrl}${path}`, {
        method: options.method ?? 'GET',
        headers,
        body: payload,
        signal: controller.signal,
      });
    } catch {
      if (timedOut) throw new ApiError('timeout');
      throw new ApiError((await deps.isOnline()) ? 'network' : 'offline');
    } finally {
      clearTimeout(timer);
    }

    let body: unknown = null;
    const text = await response.text().catch(() => '');
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = null;
      }
    }

    if (!response.ok) {
      const code = errorCodeFrom(response.status, body);
      const server = body && typeof body === 'object' && typeof (body as { error?: unknown }).error === 'string' ? (body as { error: string }).error : null;
      if (response.status === 401 && token) deps.onUnauthorized?.();
      throw new ApiError(code, response.status, server);
    }
    return body as T;
  }

  return { request };
}
