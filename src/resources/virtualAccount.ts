import type { HttpClient } from '../client';
import type {
  ChangeAccountStatusRequest,
  CreateDynamicVirtualAccountRequest,
  CreateStaticVirtualAccountRequest,
  DepositVerification,
  DynamicDepositStatus,
  DynamicVirtualAccount,
  StaticVirtualAccount,
  UpdateBvnRequest,
  ZainpayResponse,
} from '../types';
import { ApiResource } from './apiResource';

/**
 * Virtual Accounts — static (permanent, KYC-linked) and dynamic
 * (time-limited, one-time collection) accounts.
 *
 * All routes are prefixed with `/virtual-account` and require Bearer auth.
 */
export class VirtualAccountResource extends ApiResource {
  constructor(client: HttpClient) {
    super(client);
  }

  // -------------------------------------------------------------------------
  // Static virtual accounts
  // -------------------------------------------------------------------------

  /**
   * Creates a permanent (static) virtual account linked to a real person's
   * KYC details.
   * `POST /virtual-account/create/request`
   */
  createStatic(
    request: CreateStaticVirtualAccountRequest,
  ): Promise<ZainpayResponse<StaticVirtualAccount>> {
    return this.client.request({
      method: 'POST',
      path: '/virtual-account/create/request',
      body: request,
    });
  }

  /**
   * Updates the BVN for an existing virtual account.
   * `POST /virtual-account/update/bvn`
   */
  updateBvn(request: UpdateBvnRequest): Promise<ZainpayResponse<null>> {
    return this.client.request({
      method: 'POST',
      path: '/virtual-account/update/bvn',
      body: request,
    });
  }

  /**
   * Activates or deactivates a static virtual account.
   * `PATCH /virtual-account/change/account/status`
   */
  changeAccountStatus(request: ChangeAccountStatusRequest): Promise<ZainpayResponse<null>> {
    return this.client.request({
      method: 'PATCH',
      path: '/virtual-account/change/account/status',
      body: request,
    });
  }

  /**
   * Verifies the status of a deposit transaction by its merchant transaction
   * reference.
   * `GET /virtual-account/wallet/deposit/verify/v2/{txn_ref}`
   */
  verifyDeposit(txnRef: string): Promise<ZainpayResponse<DepositVerification>> {
    return this.client.request({
      method: 'GET',
      path: `/virtual-account/wallet/deposit/verify/v2/${encodeURIComponent(txnRef)}`,
    });
  }

  // -------------------------------------------------------------------------
  // Dynamic virtual accounts
  // -------------------------------------------------------------------------

  /**
   * Creates a time-limited (dynamic) virtual account for a one-time
   * collection. Returns either a new account or an existing unexpired one for
   * the same `txnRef`.
   * `POST /virtual-account/dynamic/create/request`
   */
  createDynamic(
    request: CreateDynamicVirtualAccountRequest,
  ): Promise<ZainpayResponse<DynamicVirtualAccount>> {
    return this.client.request({
      method: 'POST',
      path: '/virtual-account/dynamic/create/request',
      body: request,
    });
  }

  /**
   * Checks the deposit status of a dynamic virtual account.
   * `GET /virtual-account/dynamic/deposit/status/{txnRef}`
   */
  getDynamicDepositStatus(txnRef: string): Promise<ZainpayResponse<DynamicDepositStatus>> {
    return this.client.request({
      method: 'GET',
      path: `/virtual-account/dynamic/deposit/status/${encodeURIComponent(txnRef)}`,
    });
  }
}
