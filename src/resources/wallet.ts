import type { HttpClient } from '../client';
import type {
  ReconcileBankDepositParams,
  TransferVerification,
  WalletBalance,
  WalletTransactionsParams,
  ZainboxTransaction,
  ZainpayResponse,
} from '../types';
import { ApiResource } from './apiResource';

/**
 * Wallet — balances, transaction history, verification and reconciliation.
 *
 * All routes are prefixed with `/virtual-account/wallet` and require Bearer
 * auth.
 */
export class WalletResource extends ApiResource {
  constructor(client: HttpClient) {
    super(client);
  }

  /**
   * Returns the current wallet balance including transit/pending funds for a
   * virtual account.
   * `GET /virtual-account/wallet/balance/v2/{account_number}`
   */
  getBalance(accountNumber: string): Promise<ZainpayResponse<WalletBalance>> {
    return this.client.request({
      method: 'GET',
      path: `/virtual-account/wallet/balance/v2/${encodeURIComponent(accountNumber)}`,
    });
  }

  /**
   * Verifies an outbound transfer transaction.
   * `GET /virtual-account/wallet/transaction/verify/{txn_ref}`
   */
  verifyTransaction(txnRef: string): Promise<ZainpayResponse<TransferVerification>> {
    return this.client.request({
      method: 'GET',
      path: `/virtual-account/wallet/transaction/verify/${encodeURIComponent(txnRef)}`,
    });
  }

  /**
   * Returns transaction history for a virtual account. `count` is optional
   * and defaults to 10.
   *
   * Note: `count` goes in the URL path for this endpoint — pass it as the
   * second positional argument (it is *not* read from `params.count`).
   * `GET /virtual-account/wallet/transactions/{account_number}/{count?}`
   */
  getTransactions(
    accountNumber: string,
    count?: number,
    params?: WalletTransactionsParams,
  ): Promise<ZainpayResponse<ZainboxTransaction[]>> {
    const path = count === undefined
      ? `/virtual-account/wallet/transactions/${encodeURIComponent(accountNumber)}`
      : `/virtual-account/wallet/transactions/${encodeURIComponent(accountNumber)}/${count}`;
    return this.client.request({
      method: 'GET',
      path,
      query: params,
    });
  }

  /**
   * Reconciles a bank deposit that was not credited.
   * `GET /virtual-account/wallet/transaction/reconcile/bank-deposit`
   */
  reconcileBankDeposit(
    params: ReconcileBankDepositParams,
  ): Promise<ZainpayResponse<null>> {
    return this.client.request({
      method: 'GET',
      path: '/virtual-account/wallet/transaction/reconcile/bank-deposit',
      query: params,
    });
  }

  /**
   * Reconciles a card payment transaction.
   * `GET /virtual-account/wallet/transaction/reconcile/card-payment`
   */
  reconcileCardPayment(txnRef: string): Promise<ZainpayResponse<null>> {
    return this.client.request({
      method: 'GET',
      path: '/virtual-account/wallet/transaction/reconcile/card-payment',
      query: { txnRef },
    });
  }
}
