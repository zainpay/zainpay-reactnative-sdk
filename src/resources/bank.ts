import type { HttpClient } from '../client';
import type {
  Bank,
  BankNetworkStatus,
  NameEnquiryParams,
  NameEnquiryResult,
  TransferRequest,
  TransferResult,
  ZainpayResponse,
} from '../types';
import { ApiResource } from './apiResource';

/**
 * Payouts / Funds Transfer — name enquiry, bank transfers, supported banks
 * and network status.
 *
 * All routes are prefixed with `/bank` and require Bearer auth.
 */
export class BankResource extends ApiResource {
  constructor(client: HttpClient) {
    super(client);
  }

  /**
   * Verifies a bank account holder's name before initiating a transfer.
   * `GET /bank/name-enquiry`
   */
  nameEnquiry(params: NameEnquiryParams): Promise<ZainpayResponse<NameEnquiryResult>> {
    return this.client.request({
      method: 'GET',
      path: '/bank/name-enquiry',
      query: params,
    });
  }

  /**
   * Initiates a funds transfer from a virtual account to a destination bank
   * account.
   * `POST /bank/transfer/v2`
   */
  transfer(request: TransferRequest): Promise<ZainpayResponse<TransferResult>> {
    return this.client.request({
      method: 'POST',
      path: '/bank/transfer/v2',
      body: request,
    });
  }

  /**
   * Returns a list of supported banks with their codes.
   * `GET /bank/list`
   */
  listBanks(): Promise<ZainpayResponse<Bank[]>> {
    return this.client.request({
      method: 'GET',
      path: '/bank/list',
    });
  }

  /**
   * Checks transfer network availability for each supported bank. A
   * `successRate` of `0` means the bank is currently unavailable.
   * `GET /bank/transfer/network/status`
   */
  getTransferNetworkStatus(): Promise<ZainpayResponse<BankNetworkStatus[]>> {
    return this.client.request({
      method: 'GET',
      path: '/bank/transfer/network/status',
    });
  }
}
