import { HttpClient, type FetchLike } from './client';
import { ZainboxResource } from './resources/zainbox';
import { SubscriptionResource } from './resources/subscriptions';
import { VirtualAccountResource } from './resources/virtualAccount';
import { WalletResource } from './resources/wallet';
import { BankResource } from './resources/bank';
import { CardResource } from './resources/card';
import { SettlementResource } from './resources/settlement';
import { ZainpayEnvironment, type ZainpayEnvironment as ZainpayEnvironmentType } from './types';

/** Sandbox base URL. */
export const SANDBOX_BASE_URL = 'https://sandbox.zainpay.ng';
/** Live base URL. */
export const LIVE_BASE_URL = 'https://api.zainpay.ng';

export interface ZainpayConfig {
  /**
   * Your Zainpay private key, obtained from the dashboard
   * (Settings → API tab). Sent as `Authorization: Bearer <secretKey>` on
   * every request.
   */
  secretKey: string;
  /** API environment. Defaults to `'sandbox'`. */
  environment?: ZainpayEnvironmentType;
  /**
   * Custom base URL. Overrides `environment`. Useful for proxies or tests.
   */
  baseUrl?: string;
  /** Request timeout in milliseconds. `undefined` disables timeouts. */
  timeoutMs?: number;
  /** Custom fetch implementation (React Native's global `fetch` is default). */
  fetch?: FetchLike;
}

/**
 * Zainpay client for React Native.
 *
 * ```ts
 * const zainpay = new Zainpay({ secretKey: 'sk_test_...', environment: 'sandbox' });
 * const { data } = await zainpay.zainbox.create({ name: 'My Box', callbackUrl: 'https://example.com/webhook' });
 * ```
 */
export class Zainpay {
  /** Zainbox management (create, update, list, profiles, transactions). */
  readonly zainbox: ZainboxResource;
  /** Service subscriptions (email notifications for inflows/transfers). */
  readonly subscriptions: SubscriptionResource;
  /** Static and dynamic virtual accounts. */
  readonly virtualAccount: VirtualAccountResource;
  /** Wallet balances, history, verification and reconciliation. */
  readonly wallet: WalletResource;
  /** Payouts: name enquiry, transfers, bank lists. */
  readonly bank: BankResource;
  /** Card payment initialization and recurring purchases. */
  readonly card: CardResource;
  /** Settlement configuration and history. */
  readonly settlement: SettlementResource;

  constructor(config: ZainpayConfig) {
    if (!config.secretKey || typeof config.secretKey !== 'string') {
      throw new Error(
        'Zainpay: a `secretKey` is required. Get yours from the Zainpay dashboard (Settings → API tab).',
      );
    }

    const baseUrl =
      config.baseUrl ??
      (config.environment === ZainpayEnvironment.Live ? LIVE_BASE_URL : SANDBOX_BASE_URL);

    const client = new HttpClient({
      baseUrl,
      secretKey: config.secretKey,
      fetch: config.fetch,
      timeoutMs: config.timeoutMs,
    });

    this.zainbox = new ZainboxResource(client);
    this.subscriptions = new SubscriptionResource(client);
    this.virtualAccount = new VirtualAccountResource(client);
    this.wallet = new WalletResource(client);
    this.bank = new BankResource(client);
    this.card = new CardResource(client);
    this.settlement = new SettlementResource(client);
  }
}
