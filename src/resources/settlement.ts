import type { HttpClient } from '../client';
import type {
  CreateSettlementRequest,
  SettlementConfig,
  SettlementHistoryItem,
  SettlementHistoryParams,
  ZainpayResponse,
} from '../types';
import { ApiResource } from './apiResource';

/**
 * Settlement — configure automatic settlement of funds from a Zainbox to
 * destination bank accounts, and inspect settlement history.
 *
 * All routes are prefixed with `/zainbox` and require Bearer auth.
 */
export class SettlementResource extends ApiResource {
  constructor(client: HttpClient) {
    super(client);
  }

  /**
   * Returns the settlement configuration for a Zainbox.
   * `GET /zainbox/settlement?zainboxCode={zainboxCode}`
   */
  getConfig(zainboxCode: string): Promise<ZainpayResponse<SettlementConfig>> {
    return this.client.request({
      method: 'GET',
      path: '/zainbox/settlement',
      query: { zainboxCode },
    });
  }

  /**
   * Creates a settlement configuration for a Zainbox.
   * `POST /zainbox/settlement`
   */
  createConfig(request: CreateSettlementRequest): Promise<ZainpayResponse<null>> {
    return this.client.request({
      method: 'POST',
      path: '/zainbox/settlement',
      body: request,
    });
  }

  /**
   * Returns settlement payment history for a Zainbox.
   * `GET /zainbox/settlement/history/{zainboxCode}`
   */
  getHistory(
    zainboxCode: string,
    params?: SettlementHistoryParams,
  ): Promise<ZainpayResponse<SettlementHistoryItem[]>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/settlement/history/${encodeURIComponent(zainboxCode)}`,
      query: params,
    });
  }
}
