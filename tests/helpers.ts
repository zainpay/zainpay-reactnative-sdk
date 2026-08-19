import type { FetchLike, HttpResponseLike } from '../src';

export function jsonResponse(status: number, body: unknown): HttpResponseLike {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

export interface CapturedRequest {
  input: string;
  init?: Record<string, unknown>;
  body?: unknown;
}

export interface MockFetch {
  /** All requests made through the mock, in order. */
  calls: CapturedRequest[];
  /** The last captured request (or undefined if none yet). */
  last: () => CapturedRequest | undefined;
  /** Replace the responder. */
  setResponder: (r: (input: string, init?: Record<string, unknown>) => HttpResponseLike | Promise<HttpResponseLike>) => void;
  fetchImpl: FetchLike;
}

/** Creates a fetch stub that records every call and returns 200 by default. */
export function createMockFetch(): MockFetch {
  const calls: CapturedRequest[] = [];
  let responder: (
    input: string,
    init?: Record<string, unknown>,
  ) => HttpResponseLike | Promise<HttpResponseLike> = () =>
    jsonResponse(200, { status: '200 OK', code: '00', description: 'successful', data: null });

  const fetchImpl = (async (input: string, init?: Record<string, unknown>) => {
    calls.push({ input, init });
    return responder(input, init);
  }) as FetchLike;

  return {
    calls,
    last: () => calls[calls.length - 1],
    setResponder: (r) => {
      responder = r;
    },
    fetchImpl,
  };
}

export function okEnvelope<T>(data: T) {
  return jsonResponse(200, { status: '200 OK', code: '00', description: 'successful', data });
}

/** Strips the scheme + host, returning only path and query. */
export function pathOf(url: string): string {
  const match = url.match(/^https?:\/\/[^/]+(.*)$/);
  return match ? match[1] : url;
}
