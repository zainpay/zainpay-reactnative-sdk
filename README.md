# Zainpay React Native SDK

[![npm version](https://img.shields.io/npm/v/zainpay-reactnative-sdk.svg)](https://www.npmjs.com/package/zainpay-reactnative-sdk)
[![license](https://img.shields.io/npm/l/zainpay-reactnative-sdk.svg)](https://www.npmjs.com/package/zainpay-reactnative-sdk)

Official [Zainpay](https://zainpay.ng) SDK for React Native. Collection (Zainboxes),
virtual accounts (static & dynamic), wallets, payouts, card payments and settlement —
all typed, promise-based, and built on React Native's global `fetch`.

## Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Response & Error Handling](#response--error-handling)
- [API Reference](#api-reference)
- [Enums](#enums)
- [Webhooks](#webhooks)
- [Caveats](#caveats)
- [Development](#development)
- [License](#license)

## Features

- ✅ Full API coverage — all 40 endpoints across all 9 API sections
- ✅ TypeScript types for every request and response
- ✅ Sandbox & live environments
- ✅ Bearer token auth handled automatically
- ✅ Typed error handling (`ZainpayError`) with API result codes
- ✅ No Node-only dependencies — works in React Native, Expo, and browsers
- ✅ Optional request timeouts via `AbortController`

## Requirements

- React Native 0.60+ (relies on the global `fetch`; `AbortController` is used
  only when you set `timeoutMs` — if your JS runtime lacks the `AbortController`
  global, timeouts are silently skipped)
- TypeScript 4.5+ for typed usage (the package ships compiled CommonJS with
  `.d.ts` declarations, compatible with Metro bundling)

## Installation

```bash
npm install zainpay-reactnative-sdk
# or
yarn add zainpay-reactnative-sdk
```

## Quick Start

> 🔑 Get a test key by signing up at
> [zainpay.ng/signup](https://zainpay.ng/signup), then copy the private key
> from **Settings → API**.

```ts
import { Zainpay } from 'zainpay-reactnative-sdk';

const zainpay = new Zainpay({
  secretKey: 'sk_test_xxxxxxxxxxxxxxxx', // Settings → API tab on https://zainpay.ng
  environment: 'sandbox', // 'sandbox' (default) | 'live'
});
```

Create a Zainbox and collect a payment:

```ts
// 1. Create a Zainbox
const zainbox = await zainpay.zainbox.create({
  name: 'My Online Store',
  callbackUrl: 'https://mystore.com/webhook',
});
const { codeName } = zainbox.data!; // e.g. "STORE_Xy9Kp2mNqRtVwZ1sL"

// 2. Create a dynamic (one-time) virtual account to collect from a customer
const dva = await zainpay.virtualAccount.createDynamic({
  bankType: 'ZainBank',
  amount: '50000', // ₦500.00 in kobo
  email: 'customer@example.com',
  duration: 900, // seconds (60 – 2880)
  txnRef: 'ORDER_12345',
  zainboxCode: codeName,
});

console.log('Pay into:', dva.data!.accountNumber, dva.data!.accountName);
```

## Configuration

| Option          | Type                          | Default                 | Description                                            |
| --------------- | ----------------------------- | ----------------------- | ------------------------------------------------------ |
| `secretKey`     | `string`                      | — (required)            | Private key from Settings → API tab on zainpay.ng      |
| `environment`   | `'sandbox' \| 'live'`         | `'sandbox'`             | `sandbox` → `https://sandbox.zainpay.ng`, `live` → `https://api.zainpay.ng` |
| `baseUrl`       | `string`                      | derived from environment | Custom base URL (proxy/tests). Overrides `environment` |
| `timeoutMs`     | `number`                      | `undefined` (no timeout)| Request timeout in milliseconds                        |
| `fetch`         | `FetchLike`                   | global `fetch`          | Custom fetch implementation (e.g. for tests)           |

```ts
const zainpay = new Zainpay({
  secretKey: 'sk_live_xxx',
  environment: 'live', // requires approved KYC
  timeoutMs: 15000,
});
```

## Response & Error Handling

Every successful call resolves to the standard envelope:

```ts
interface ZainpayResponse<T> {
  status: string;      // "200 OK"
  code: string;        // "00"
  description: string; // "successful"
  data: T | null;      // endpoint payload
}
```

The SDK throws a `ZainpayError` on network failures and non-2xx responses.
Successful (2xx) responses are always returned as the envelope above — check
`code === '00'` yourself if you want to be defensive. 2xx responses with
non-`00` codes are not documented by the API and are passed through as-is.

```ts
import { Zainpay, ZainpayError } from 'zainpay-reactnative-sdk';

try {
  await zainpay.bank.transfer({ ... });
} catch (error) {
  if (error instanceof ZainpayError) {
    console.log(error.statusCode); // 400
    console.log(error.code);      // "23" → insufficient balance
    console.log(error.message);   // "Insufficient wallet balance"
  }
}
```

| Common result codes | Meaning |
| ------------------- | ------- |
| `00` | Success |
| `04` | Invalid / expired resource / application error |
| `20` | Business rule rejection / invalid account |
| `23` | Insufficient balance / amount too low for charges |
| `24` | Invalid destination account |
| `28` | Inactive source account |
| `32` | Upstream bank failed to create account |
| `33` | Source and destination account are the same |
| `34` | Transfer restriction active / daily limit exceeded |
| `35` | Zainbox is not active |

> 💡 **Monetary values** are in **kobo** (₦1 = 100 kobo). `"50000"` = ₦500.00.
> Minimum transfer/collection amount is `500` kobo (₦5.00).

## API Reference

### Zainbox Management — `zainpay.zainbox`

| Method | Endpoint |
| ------ | -------- |
| `create(request)` | `POST /zainbox/create/request` |
| `update(request)` | `PATCH /zainbox/update` |
| `list(params?)` | `GET /zainbox/list` |
| `getProfileV2(zainboxCode)` | `GET /zainbox/profile/v2/{zainboxCode}` |
| `getBillingConfig(zainboxCode)` | `GET /zainbox/billing/config/{zainboxCode}` |
| `getProfile(zainboxCode)` | `GET /zainbox/profile/{zainboxCode}` |
| `getVirtualAccounts(zainboxCode)` | `GET /zainbox/virtual-accounts/{zainboxCode}` |
| `getInternalSettlementAccount(zainboxCode)` | `GET /zainbox/internal-settlement-account/{zainboxCode}` |
| `getTransactions(params?)` | `GET /zainbox/transactions` |
| `getTransactionsSummary(params?)` | `GET /zainbox/transactions/summary` |
| `getAccountsBalance(zainboxCode)` | `GET /zainbox/accounts/balance/{zainboxCode}` |
| `getZainboxTransactions(zainboxCode, count?, params?)` | `GET /zainbox/transactions/{zainboxCode}/{count?}` |
| `getDepositTransferSummary(zainboxCode, params?)` | `GET /zainbox/transfer/deposit/summary/{zainboxCode}` |
| `repushDepositWebhook(txnRef)` | `GET /zainbox/repush/deposit/{txnRef}` |
| `repushCardPaymentWebhook(txnRef)` | `GET /zainbox/repush/card-payment/{txnRef}` |
| `getCardTransactions(zainboxCode, params?)` | `GET /zainbox/card/transactions/{zainboxCode}` |

```ts
// Filter transactions across all Zainboxes
const { data } = await zainpay.zainbox.getTransactions({
  count: 20,
  txnType: 'deposit',
  paymentChannel: 'virtualAccountDeposit',
  dateFrom: '2026-01-01',
  dateTo: '2026-06-30',
});
```

> ⚠️ For the Zainbox-scoped variant, `count` goes in the **URL path**, not the
> query string — pass it as the second positional argument:
> `getZainboxTransactions(codeName, 20, { txnType: 'deposit' })`.

### Service Subscriptions — `zainpay.subscriptions`

| Method | Endpoint |
| ------ | -------- |
| `subscribe(request)` | `POST /zainbox/service-subscription/subscribe` |
| `unsubscribe(request)` | `POST /zainbox/service-subscription/unsubscribe` |
| `listAll(zainboxCode, params?)` | `GET /zainbox/service-subscription/subscriptions/all/{zainbox_code}` |
| `listActive(zainboxCode)` | `GET /zainbox/service-subscription/subscriptions/active/{zainbox_code}` |

```ts
import { ZainboxServiceName } from 'zainpay-reactnative-sdk';

await zainpay.subscriptions.subscribe({
  zainboxCode: codeName,
  serviceName: ZainboxServiceName.EmailNotificationForInflows,
});
```

### Virtual Accounts — `zainpay.virtualAccount`

| Method | Endpoint |
| ------ | -------- |
| `createStatic(request)` | `POST /virtual-account/create/request` |
| `updateBvn(request)` | `POST /virtual-account/update/bvn` |
| `changeAccountStatus(request)` | `PATCH /virtual-account/change/account/status` |
| `verifyDeposit(txnRef)` | `GET /virtual-account/wallet/deposit/verify/v2/{txn_ref}` |
| `createDynamic(request)` | `POST /virtual-account/dynamic/create/request` |
| `getDynamicDepositStatus(txnRef)` | `GET /virtual-account/dynamic/deposit/status/{txnRef}` |

```ts
// Static (permanent) virtual account
await zainpay.virtualAccount.createStatic({
  bankType: 'ZainBank',
  zainboxCode: codeName,
  firstName: 'Muhammad',
  surname: 'Abdullahi',
  email: 'maa@example.com',
  mobileNumber: '08012345678',
  dob: '15-06-1990', // DD-MM-YYYY
  gender: 'M',
  address: '123 Main Street, Lagos',
  title: 'Mr',
  state: 'Lagos',
  bvn: '12345678901',
});

// Verify a deposit
const { data } = await zainpay.virtualAccount.verifyDeposit('ORDER_4471_DEP');
console.log(data!.txnType, data!.amountAfterCharges); // e.g. "deposit", "142900"
```

### Wallet — `zainpay.wallet`

| Method | Endpoint |
| ------ | -------- |
| `getBalance(accountNumber)` | `GET /virtual-account/wallet/balance/v2/{account_number}` |
| `verifyTransaction(txnRef)` | `GET /virtual-account/wallet/transaction/verify/{txn_ref}` |
| `getTransactions(accountNumber, count?, params?)` | `GET /virtual-account/wallet/transactions/{account_number}/{count?}` |
| `reconcileBankDeposit(params)` | `GET /virtual-account/wallet/transaction/reconcile/bank-deposit` |
| `reconcileCardPayment(txnRef)` | `GET /virtual-account/wallet/transaction/reconcile/card-payment` |

```ts
const { data } = await zainpay.wallet.getBalance('1234567890');
console.log(data!.balanceAmount, 'kobo available');
```

> ⚠️ As with Zainbox transactions, `count` here is positional (URL path):
> `wallet.getTransactions('1234567890', 20, { txnType: 'deposit' })`.

### Payouts / Funds Transfer — `zainpay.bank`

| Method | Endpoint |
| ------ | -------- |
| `nameEnquiry(params)` | `GET /bank/name-enquiry` |
| `transfer(request)` | `POST /bank/transfer/v2` |
| `listBanks()` | `GET /bank/list` |
| `getTransferNetworkStatus()` | `GET /bank/transfer/network/status` |

```ts
// Verify the beneficiary's name first
const enquiry = await zainpay.bank.nameEnquiry({
  bankCode: '000014',
  accountNumber: '0123456789',
});
console.log(enquiry.data!.accountName); // "Muhammad Ahmad"

// Then transfer
const { data } = await zainpay.bank.transfer({
  destinationAccountNumber: '0123456789',
  destinationBankCode: '000014',
  sourceAccountNumber: '9876543210',
  sourceBankCode: '090976',
  amount: '50000',
  txnRef: 'TXN_PAYOUT_001', // min 10 characters
  zainboxCode: codeName,
  narration: 'Payment for invoice #001',
});
console.log(data!.status, data!.txnFee, data!.paymentRef);
```

### Card Payments — `zainpay.card`

| Method | Endpoint |
| ------ | -------- |
| `initializePayment(request)` | `POST /zainbox/card/initialize/payment` |
| `recurringPurchase(request)` | `POST /zainbox/card/recurring/purchase` |

Card endpoints return a **redirect URL string** in `data`. In React Native,
render it in a WebView (requires [`react-native-webview`](https://github.com/react-native-webview/react-native-webview)):

```tsx
import { WebView } from 'react-native-webview';

const { data } = await zainpay.card.initializePayment({
  zainboxCode: codeName,
  txnRef: 'ORDER_PAY_001',
  mobileNumber: '08012345678',
  emailAddress: 'customer@example.com',
  callBackUrl: 'https://mystore.com/payment/complete',
  amount: '50000',
  paymentChannels: ['card', 'bank_transfer'],
});
// data === "https://zainpay.ng/card-payment/redirect?e=..."

<WebView
  source={{ uri: data! }}
  onNavigationStateChange={(nav) => {
    if (nav.url.includes('mystore.com/payment/complete')) {
      // Payment completed — verify on your backend via the verifyDeposit
      // endpoint (zainpay.virtualAccount.verifyDeposit('ORDER_PAY_001'))
    }
  }}
/>
```

### Settlement — `zainpay.settlement`

| Method | Endpoint |
| ------ | -------- |
| `getConfig(zainboxCode)` | `GET /zainbox/settlement?zainboxCode={zainboxCode}` |
| `createConfig(request)` | `POST /zainbox/settlement` |
| `getHistory(zainboxCode, params?)` | `GET /zainbox/settlement/history/{zainboxCode}` |

```ts
import { SettlementType } from 'zainpay-reactnative-sdk';

await zainpay.settlement.createConfig({
  name: 'Daily Settlement',
  scheduleType: SettlementType.T1, // T1 = daily, T7 = weekly, T30 = monthly
  schedulePeriod: 'Daily',
  zainboxCode: codeName,
  status: true,
  settlementAccountList: [
    { bankCode: '000014', accountNumber: '0123456789', percentage: '100' },
  ],
});
```

## Enums

The SDK exports typed constants for every documented enum. Import the ones you
need:

| Export | Values |
| ------ | ------ |
| `ZainpayEnvironment` | `Sandbox` (`'sandbox'`), `Live` (`'live'`) |
| `BankType` | `GtBank` (`'gtBank'`), `Fidelity` (`'fidelity'`), `Moniepoint` (`'moniepoint'`), `ZainBank` (`'ZainBank'`) |
| `PaymentChannel` | `VirtualAccountDeposit` (`'virtualAccountDeposit'`), `CardPayment` (`'cardPayment'`), `Pos` (`'pos'`), `InterBankTransfer` (`'interBankTransfer'`), `Account2AccountTransfer` (`'account2AccountTransfer'`) |
| `SettlementType` | `T1` (daily), `T7` (weekly), `T30` (monthly) |
| `CurrencyCode` | `NGN`, `USD`, `GBP`, `EUR` |
| `CardPaymentTxnStatus` | `Successful`, `Failed`, `Pending`, `Reversed` |
| `FundTransferStatus` | `Success`, `Failed`, `Pending`, `Processing` |
| `DepositVerificationType` | `ReferenceNumber`, `AccountNumber` |
| `ZainboxServiceName` | `EmailNotificationForInflows`, `EmailNotificationForSuccessfulTransfers`, `EmailNotificationForFailedTransfers`, `EmailNotificationForReversedTransfers` |

Every enum export also has a matching string-literal union type of the same
name (e.g. `SettlementType` is both a value and a type).

## Webhooks

Set a `callbackUrl` on your Zainbox (or per-transaction `callBackUrl`) to receive
deposit/payout/card notifications. The SDK does not process webhooks — verify
incoming payloads against Zainpay's signature/reference documentation and use
`zainpay.zainbox.repushDepositWebhook(txnRef)` /
`zainpay.zainbox.repushCardPaymentWebhook(txnRef)` to re-deliver missed events.

## Caveats

- **Card endpoint auth** — the API docs annotate the card routes with
  `Bearer JWT — access-token`, while the main auth section states the private
  key is the bearer token for all endpoints. This SDK sends your `secretKey` as
  the bearer token on card calls too. If card initialization returns `401` in
  your sandbox testing, this is the first thing to investigate.
- **`createStatic` response shape** — Zainpay does not document the exact
  payload returned by `POST /virtual-account/create/request` (it defers to the
  issuing bank). The SDK types it as `StaticVirtualAccount` with the common
  fields optional plus an index signature.
- **Error policy** — the SDK throws `ZainpayError` only on non-2xx responses
  and transport failures. A 2xx response is returned as-is even if `code` is
  not `'00'` (the API documentation shows no such case today, but it costs
  nothing to check defensively).

## Development

```bash
npm install
npm run typecheck # typecheck src + tests
npm test          # run unit tests (mocked fetch, no network)
npm run build     # compile to dist/ with type declarations
```

## License

MIT
