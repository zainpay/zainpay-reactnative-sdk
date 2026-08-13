import type { HttpClient } from '../client';
import type {
  AccountBalance,
  BillingConfigItem,
  CardTransaction,
  CardTransactionsParams,
  CreateZainboxRequest,
  CreateZainboxResponse,
  TransactionSummary,
  TransactionSummaryParams,
  UpdateZainboxRequest,
  VirtualAccountInfo,
  ZainboxListItem,
  ZainboxListParams,
  ZainboxProfile,
  ZainboxProfileV2,
  ZainboxTransaction,
  ZainboxTransactionsParams,
  ZainpayResponse,
} from '../types';
import { ApiResource } from './apiResource';

/**
 * Zainbox Management — collection containers, their virtual accounts,
 * balances and transactions.
 *
 * All routes are prefixed with `/zainbox` and require Bearer auth.
 */
export class ZainboxResource extends ApiResource {
  constructor(client: HttpClient) {
    super(client);
  }

  /**
   * Creates a new Zainbox collection container for a merchant.
   * `POST /zainbox/create/request`
   */
  create(request: CreateZainboxRequest): Promise<ZainpayResponse<CreateZainboxResponse>> {
    return this.client.request({
      method: 'POST',
      path: '/zainbox/create/request',
      body: request,
    });
  }

  /**
   * Updates an existing Zainbox.
   * `PATCH /zainbox/update`
   */
  update(request: UpdateZainboxRequest): Promise<ZainpayResponse<null>> {
    return this.client.request({
      method: 'PATCH',
      path: '/zainbox/update',
      body: request,
    });
  }

  /**
   * Returns all Zainboxes belonging to the authenticated merchant.
   * `GET /zainbox/list`
   */
  list(params?: ZainboxListParams): Promise<ZainpayResponse<ZainboxListItem[]>> {
    return this.client.request({
      method: 'GET',
      path: '/zainbox/list',
      query: params,
    });
  }

  /**
   * Returns the profile details for a specific Zainbox.
   * `GET /zainbox/profile/v2/{zainboxCode}`
   */
  getProfileV2(zainboxCode: string): Promise<ZainpayResponse<ZainboxProfileV2>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/profile/v2/${encodeURIComponent(zainboxCode)}`,
    });
  }

  /**
   * Returns the effective billing configuration for all payment channels on
   * a Zainbox. The response always contains all 4 payment channels.
   * `GET /zainbox/billing/config/{zainboxCode}`
   */
  getBillingConfig(zainboxCode: string): Promise<ZainpayResponse<BillingConfigItem[]>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/billing/config/${encodeURIComponent(zainboxCode)}`,
    });
  }

  /**
   * Returns a Zainbox profile with full billing configuration per payment
   * channel.
   * `GET /zainbox/profile/{zainboxCode}`
   */
  getProfile(zainboxCode: string): Promise<ZainpayResponse<ZainboxProfile>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/profile/${encodeURIComponent(zainboxCode)}`,
    });
  }

  /**
   * Lists all virtual accounts under a Zainbox.
   * `GET /zainbox/virtual-accounts/{zainboxCode}`
   */
  getVirtualAccounts(zainboxCode: string): Promise<ZainpayResponse<VirtualAccountInfo[]>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/virtual-accounts/${encodeURIComponent(zainboxCode)}`,
    });
  }

  /**
   * Returns the internal settlement account for a Zainbox.
   * `GET /zainbox/internal-settlement-account/{zainboxCode}`
   */
  getInternalSettlementAccount(zainboxCode: string): Promise<ZainpayResponse<VirtualAccountInfo>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/internal-settlement-account/${encodeURIComponent(zainboxCode)}`,
    });
  }

  /**
   * Returns all transactions for the authenticated merchant, across all
   * Zainboxes.
   * `GET /zainbox/transactions`
   */
  getTransactions(
    params?: ZainboxTransactionsParams,
  ): Promise<ZainpayResponse<ZainboxTransaction[]>> {
    return this.client.request({
      method: 'GET',
      path: '/zainbox/transactions',
      query: params,
    });
  }

  /**
   * Returns a transaction summary grouped by transaction type for the
   * authenticated merchant.
   * `GET /zainbox/transactions/summary`
   */
  getTransactionsSummary(
    params?: TransactionSummaryParams,
  ): Promise<ZainpayResponse<TransactionSummary[]>> {
    return this.client.request({
      method: 'GET',
      path: '/zainbox/transactions/summary',
      query: params,
    });
  }

  /**
   * Returns balances for all virtual accounts under a Zainbox.
   * `GET /zainbox/accounts/balance/{zainboxCode}`
   */
  getAccountsBalance(zainboxCode: string): Promise<ZainpayResponse<AccountBalance[]>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/accounts/balance/${encodeURIComponent(zainboxCode)}`,
    });
  }

  /**
   * Returns transactions for a specific Zainbox. `count` is optional and
   * defaults to 10.
   *
   * Note: `count` goes in the URL path for this endpoint — pass it as the
   * second positional argument (it is *not* read from `params.count`).
   * `GET /zainbox/transactions/{zainboxCode}/{count?}`
   */
  getZainboxTransactions(
    zainboxCode: string,
    count?: number,
    params?: ZainboxTransactionsParams,
  ): Promise<ZainpayResponse<ZainboxTransaction[]>> {
    const path = count === undefined
      ? `/zainbox/transactions/${encodeURIComponent(zainboxCode)}`
      : `/zainbox/transactions/${encodeURIComponent(zainboxCode)}/${count}`;
    return this.client.request({
      method: 'GET',
      path,
      query: params,
    });
  }

  /**
   * Returns deposit and transfer summary for a Zainbox, optionally filtered
   * by date range.
   * `GET /zainbox/transfer/deposit/summary/{zainboxCode}`
   */
  getDepositTransferSummary(
    zainboxCode: string,
    params?: TransactionSummaryParams,
  ): Promise<ZainpayResponse<TransactionSummary[]>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/transfer/deposit/summary/${encodeURIComponent(zainboxCode)}`,
      query: params,
    });
  }

  /**
   * Re-sends the webhook notification for a deposit that failed to deliver.
   * `GET /zainbox/repush/deposit/{txnRef}`
   */
  repushDepositWebhook(txnRef: string): Promise<ZainpayResponse<null>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/repush/deposit/${encodeURIComponent(txnRef)}`,
    });
  }

  /**
   * Re-sends the webhook notification for a card payment.
   * `GET /zainbox/repush/card-payment/{txnRef}`
   */
  repushCardPaymentWebhook(txnRef: string): Promise<ZainpayResponse<null>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/repush/card-payment/${encodeURIComponent(txnRef)}`,
    });
  }

  /**
   * Returns card payment transactions for a specific Zainbox.
   * `GET /zainbox/card/transactions/{zainboxCode}`
   */
  getCardTransactions(
    zainboxCode: string,
    params?: CardTransactionsParams,
  ): Promise<ZainpayResponse<CardTransaction[]>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/card/transactions/${encodeURIComponent(zainboxCode)}`,
      query: params,
    });
  }
}
