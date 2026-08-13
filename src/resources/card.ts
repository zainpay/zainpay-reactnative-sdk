import type { HttpClient } from '../client';
import type {
  CardPaymentInitiation,
  InitializeCardPaymentRequest,
  RecurringPurchaseRequest,
  ZainpayResponse,
} from '../types';
import { ApiResource } from './apiResource';

/**
 * Card Payments — initialize a card payment session or charge a previously
 * tokenized card.
 *
 * Both endpoints return a plain redirect URL string as `data`; redirect the
 * customer's browser there to complete the payment.
 */
export class CardResource extends ApiResource {
  constructor(client: HttpClient) {
    super(client);
  }

  /**
   * Initializes a card payment session using the standard merchant JWT.
   * `POST /zainbox/card/initialize/payment`
   */
  initializePayment(
    request: InitializeCardPaymentRequest,
  ): Promise<ZainpayResponse<CardPaymentInitiation>> {
    return this.client.request({
      method: 'POST',
      path: '/zainbox/card/initialize/payment',
      body: request,
    });
  }

  /**
   * Charges a previously tokenized card without re-entering card details.
   * `POST /zainbox/card/recurring/purchase`
   */
  recurringPurchase(
    request: RecurringPurchaseRequest,
  ): Promise<ZainpayResponse<CardPaymentInitiation>> {
    return this.client.request({
      method: 'POST',
      path: '/zainbox/card/recurring/purchase',
      body: request,
    });
  }
}
