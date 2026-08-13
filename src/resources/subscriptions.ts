import type { HttpClient } from '../client';
import type {
  ListSubscriptionsParams,
  SubscribeRequest,
  Subscription,
  ZainpayResponse,
} from '../types';
import { ApiResource } from './apiResource';

/**
 * Service Subscriptions — opt a Zainbox into notification services such as
 * email alerts for inflows and transfer outcomes.
 *
 * All routes are prefixed with `/zainbox/service-subscription` and require
 * Bearer auth.
 */
export class SubscriptionResource extends ApiResource {
  constructor(client: HttpClient) {
    super(client);
  }

  /**
   * Subscribes a Zainbox to a named service.
   * `POST /zainbox/service-subscription/subscribe`
   */
  subscribe(request: SubscribeRequest): Promise<ZainpayResponse<Subscription>> {
    return this.client.request({
      method: 'POST',
      path: '/zainbox/service-subscription/subscribe',
      body: request,
    });
  }

  /**
   * Unsubscribes a Zainbox from a named service.
   * `POST /zainbox/service-subscription/unsubscribe`
   */
  unsubscribe(request: SubscribeRequest): Promise<ZainpayResponse<Subscription>> {
    return this.client.request({
      method: 'POST',
      path: '/zainbox/service-subscription/unsubscribe',
      body: request,
    });
  }

  /**
   * Returns all (active and inactive) subscriptions for a Zainbox, optionally
   * filtered by service name.
   * `GET /zainbox/service-subscription/subscriptions/all/{zainbox_code}`
   */
  listAll(
    zainboxCode: string,
    params?: ListSubscriptionsParams,
  ): Promise<ZainpayResponse<Subscription[]>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/service-subscription/subscriptions/all/${encodeURIComponent(zainboxCode)}`,
      query: params,
    });
  }

  /**
   * Returns only active subscriptions for a Zainbox.
   * `GET /zainbox/service-subscription/subscriptions/active/{zainbox_code}`
   */
  listActive(zainboxCode: string): Promise<ZainpayResponse<Subscription[]>> {
    return this.client.request({
      method: 'GET',
      path: `/zainbox/service-subscription/subscriptions/active/${encodeURIComponent(zainboxCode)}`,
    });
  }
}
