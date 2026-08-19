import { ZainpayError, errorFromPayload } from './errors';
import type { ZainpayResponse } from './types';

/** Minimal shapes so the SDK has no dependency on DOM or Node typings. */
export interface HttpResponseLike {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

export type FetchLike = (input: string, init?: Record<string, unknown>) => Promise<HttpResponseLike>;

export interface RequestOptions {
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** Path relative to the base URL, e.g. `/zainbox/list`. */
  path: string;
  /** JSON body. Omitted entirely when `undefined`. */
  body?: unknown;
  /**
   * Query parameters. `undefined`/`null` values are skipped and every other
   * value is stringified. Accepts any object so typed params interfaces can
   * be passed directly.
   */
  query?: object;
}

const GLOBAL: Record<string, unknown> =
  typeof globalThis !== 'undefined' ? globalThis : {};

function defaultFetch(): FetchLike {
  const fetch = GLOBAL.fetch;
  if (typeof fetch !== 'function') {
    throw new ZainpayError(
      'A `fetch` implementation is required but was not found. ' +
        'React Native provides a global `fetch`; if you are not in React Native, ' +
        'pass a `fetch` implementation in the Zainpay client config.',
    );
  }
  return fetch as unknown as FetchLike;
}

function defaultAbortController(): (new () => { abort(): void; signal: unknown }) | undefined {
  const ctor = GLOBAL.AbortController;
  return typeof ctor === 'function' ? (ctor as never) : undefined;
}

function defaultSetTimeout(): (handler: () => void, timeout?: number) => unknown {
  const fn = GLOBAL.setTimeout;
  return typeof fn === 'function'
    ? (fn as (handler: () => void, timeout?: number) => unknown)
    : () => undefined;
}

function defaultClearTimeout(): (handle: unknown) => void {
  const fn = GLOBAL.clearTimeout;
  return typeof fn === 'function'
    ? (fn as (handle: unknown) => void)
    : () => undefined;
}

function buildQueryString(query: RequestOptions['query']): string {
  if (!query) {
    return '';
  }
  const parts: string[] = [];
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) {
      continue;
    }
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  }
  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

/**
 * Low-level HTTP client for the Zainpay API.
 *
 * Attaches the `Authorization: Bearer <secretKey>` header to every request,
 * serializes JSON bodies, and throws a {@link ZainpayError} on transport
 * failures or non-2xx responses. Successful responses are returned as the
 * standard `{ status, code, description, data }` envelope.
 */
export class HttpClient {
  private readonly baseUrl: string;
  private readonly secretKey: string;
  private readonly fetchImpl: FetchLike;
  private readonly AbortControllerImpl?: new () => { abort(): void; signal: unknown };
  private readonly setTimeoutImpl: (handler: () => void, timeout?: number) => unknown;
  private readonly clearTimeoutImpl: (handle: unknown) => void;
  private readonly timeoutMs?: number;

  constructor(config: {
    baseUrl: string;
    secretKey: string;
    fetch?: FetchLike;
    timeoutMs?: number;
  }) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.secretKey = config.secretKey;
    this.fetchImpl = config.fetch ?? defaultFetch();
    this.timeoutMs = config.timeoutMs;
    this.setTimeoutImpl = defaultSetTimeout();
    this.clearTimeoutImpl = defaultClearTimeout();
    this.AbortControllerImpl = defaultAbortController();
  }

  async request<T>(options: RequestOptions): Promise<ZainpayResponse<T>> {
    const url = `${this.baseUrl}${options.path}${buildQueryString(options.query)}`;

    let controller: { abort(): void; signal: unknown } | undefined;
    let timer: unknown;
    if (this.timeoutMs !== undefined && this.AbortControllerImpl) {
      controller = new this.AbortControllerImpl();
      timer = this.setTimeoutImpl(() => controller?.abort(), this.timeoutMs);
    }

    try {
      let response: HttpResponseLike;
      try {
        response = await this.fetchImpl(url, {
          method: options.method,
          headers: {
            Accept: 'application/json',
            ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            Authorization: `Bearer ${this.secretKey}`,
          },
          body: options.body === undefined ? undefined : JSON.stringify(options.body),
          ...(controller ? { signal: controller.signal } : {}),
        });
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          throw new ZainpayError(`Request timed out after ${this.timeoutMs}ms`, {});
        }
        throw new ZainpayError(
          `Network error while calling ${options.method} ${url}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        throw errorFromPayload(payload, response.status);
      }

      return payload as ZainpayResponse<T>;
    } finally {
      if (timer !== undefined) {
        this.clearTimeoutImpl(timer);
      }
    }
  }
}
