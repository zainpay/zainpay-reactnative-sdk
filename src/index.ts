/**
 * Zainpay SDK for React Native.
 *
 * ```ts
 * import { Zainpay } from 'zainpay-reactnative-sdk';
 *
 * const zainpay = new Zainpay({ secretKey: 'sk_test_...', environment: 'sandbox' });
 * const { data } = await zainpay.zainbox.create({
 *   name: 'My Box',
 *   callbackUrl: 'https://example.com/webhook',
 * });
 * ```
 */

export { Zainpay, SANDBOX_BASE_URL, LIVE_BASE_URL } from './zainpay';
export type { ZainpayConfig } from './zainpay';
export { ZainpayError, isZainpayError } from './errors';
export type { FetchLike, HttpResponseLike } from './client';

export * from './types';
