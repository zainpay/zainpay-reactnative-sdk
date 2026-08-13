import type { ZainpayResponse } from './types';

/**
 * Thrown for any failed Zainpay API call:
 * - Non-2xx HTTP responses (carry the API error envelope)
 * - Network / transport failures (no `code`/`statusCode`)
 * - JSON parsing failures
 *
 * When thrown from a response, `data` contains the API `data` field (usually
 * `null`), and `code` is the two-digit result code (e.g. `"23"` for
 * insufficient balance).
 */
export class ZainpayError extends Error {
  /** HTTP status code, e.g. `400`. `undefined` for transport errors. */
  readonly statusCode?: number;
  /** Two-digit API result code, e.g. `"04"`. `undefined` for transport errors. */
  readonly code?: string;
  /** HTTP status string, e.g. `"400 Bad Request"`. */
  readonly status?: string;
  /** The `data` field of the error envelope, if any. */
  readonly data?: unknown;

  constructor(
    message: string,
    options: { statusCode?: number; code?: string; status?: string; data?: unknown } = {},
  ) {
    super(message);
    this.name = 'ZainpayError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.status = options.status;
    this.data = options.data;
  }
}

/** Convenience guard: `error instanceof ZainpayError`. */
export function isZainpayError(error: unknown): error is ZainpayError {
  return error instanceof ZainpayError;
}

/**
 * Parses a Zainpay API error envelope out of a non-2xx response payload.
 * Falls back to generic values when the body isn't a valid envelope.
 */
export function errorFromPayload(payload: unknown, statusCode: number): ZainpayError {
  const envelope = (payload ?? null) as ZainpayResponse<unknown> | null;
  if (envelope && typeof envelope === 'object' && typeof envelope.description === 'string') {
    return new ZainpayError(envelope.description, {
      statusCode,
      code: envelope.code,
      status: envelope.status,
      data: envelope.data,
    });
  }
  return new ZainpayError(`Request failed with HTTP status ${statusCode}`, { statusCode });
}
