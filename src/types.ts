/**
 * Type definitions for the Zainpay API.
 *
 * All monetary values (`amount`, `balance`, `fixedCharge`, `capAmount`, ...)
 * are expressed in **kobo** (₦1 = 100 kobo) and, unless noted, returned as
 * strings by the API.
 */

// ---------------------------------------------------------------------------
// General
// ---------------------------------------------------------------------------

/** Standard response envelope returned by every endpoint. */
export interface ZainpayResponse<T> {
  /** HTTP status string, e.g. `"200 OK"`. */
  status: string;
  /** Two-digit result code, e.g. `"00"` for success. */
  code: string;
  /** Human-readable message. */
  description: string;
  /** Endpoint-specific payload, or `null` when there is no payload. */
  data: T | null;
}

/** Supported API environments. */
export const ZainpayEnvironment = {
  /** Sandbox base URL: https://sandbox.zainpay.ng */
  Sandbox: 'sandbox',
  /** Live base URL: https://api.zainpay.ng */
  Live: 'live',
} as const;

export type ZainpayEnvironment = (typeof ZainpayEnvironment)[keyof typeof ZainpayEnvironment];

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const BankType = {
  GtBank: 'gtBank',
  Fidelity: 'fidelity',
  Moniepoint: 'moniepoint',
  ZainBank: 'ZainBank',
} as const;

export type BankType = (typeof BankType)[keyof typeof BankType];

export const PaymentChannel = {
  VirtualAccountDeposit: 'virtualAccountDeposit',
  CardPayment: 'cardPayment',
  Pos: 'pos',
  InterBankTransfer: 'interBankTransfer',
  Account2AccountTransfer: 'account2AccountTransfer',
} as const;

export type PaymentChannel = (typeof PaymentChannel)[keyof typeof PaymentChannel];

export const SettlementType = {
  /** Daily */
  T1: 'T1',
  /** Weekly — specify day of week in `schedulePeriod` */
  T7: 'T7',
  /** Monthly — specify date (1–31) or `lastDayOfMonth` in `schedulePeriod` */
  T30: 'T30',
} as const;

export type SettlementType = (typeof SettlementType)[keyof typeof SettlementType];

export const CurrencyCode = {
  NGN: 'NGN',
  USD: 'USD',
  GBP: 'GBP',
  EUR: 'EUR',
} as const;

export type CurrencyCode = (typeof CurrencyCode)[keyof typeof CurrencyCode];

export const CardPaymentTxnStatus = {
  Successful: 'successful',
  Failed: 'failed',
  Pending: 'pending',
  Reversed: 'reversed',
} as const;

export type CardPaymentTxnStatus = (typeof CardPaymentTxnStatus)[keyof typeof CardPaymentTxnStatus];

export const FundTransferStatus = {
  Success: 'success',
  Failed: 'failed',
  Pending: 'pending',
  Processing: 'processing',
} as const;

export type FundTransferStatus = (typeof FundTransferStatus)[keyof typeof FundTransferStatus];

export const DepositVerificationType = {
  ReferenceNumber: 'ReferenceNumber',
  AccountNumber: 'AccountNumber',
} as const;

export type DepositVerificationType =
  (typeof DepositVerificationType)[keyof typeof DepositVerificationType];

export const ZainboxServiceName = {
  EmailNotificationForInflows: 'emailNotificationForInflows',
  EmailNotificationForSuccessfulTransfers: 'emailNotificationForSuccessfulTransfers',
  EmailNotificationForFailedTransfers: 'emailNotificationForFailedTransfers',
  EmailNotificationForReversedTransfers: 'emailNotificationForReversedTransfers',
} as const;

export type ZainboxServiceName = (typeof ZainboxServiceName)[keyof typeof ZainboxServiceName];

// ---------------------------------------------------------------------------
// Zainbox Management
// ---------------------------------------------------------------------------

export interface CreateZainboxRequest {
  /** Display name for the Zainbox. Minimum 3 characters. */
  name: string;
  /** Webhook URL where deposit/payout notifications are sent. */
  callbackUrl: string;
  /** Email address for transaction notifications. */
  emailNotification?: string;
  /** Free-text description of the Zainbox purpose. */
  description?: string;
  /** Comma-separated tags for grouping/filtering. */
  tags?: string;
  /**
   * Exactly 5 alphanumeric characters used as the prefix of the generated
   * `codeName`. If omitted, a random 5-digit numeric prefix is used.
   */
  codeNamePrefix?: string;
  /**
   * When `true`, incoming deposits are automatically transferred to the
   * internal settlement account of the Zainbox. Defaults to `false`.
   */
  allowAutoInternalTransfer?: boolean;
}

export interface CreateZainboxResponse {
  /** Display name of the newly created Zainbox. */
  name: string;
  /** System-generated unique identifier, format `{prefix}_{20-char alphanumeric}`. */
  codeName: string;
}

export interface UpdateZainboxRequest {
  /** The unique code name of the Zainbox to update. */
  codeName: string;
  /** New display name. Minimum 3 characters. */
  name: string;
  /** New webhook callback URL. */
  callbackUrl?: string;
  /** New email for notifications. */
  emailNotification?: string;
  /** Updated description. */
  description?: string;
  /** Updated tags. */
  tags?: string;
  /** Enable or disable auto internal transfer. */
  allowAutoInternalTransfer?: boolean;
  /** `true` to activate, `false` to deactivate. */
  status?: boolean;
}

export interface ZainboxListItem {
  /** Webhook URL configured for deposit/payout notifications. */
  callbackUrl: string;
  /** System-generated unique identifier for the Zainbox. */
  codeName: string;
  /** Email address that receives transaction notifications. */
  emailNotification: string;
  /** Whether the Zainbox is currently active. */
  isActive: boolean;
  /** Display name of the Zainbox. */
  name: string;
  /** Comma-separated tags associated with this Zainbox. */
  tags: string;
}

export interface ZainboxListParams {
  /** Filter active (`true`) or inactive (`false`) Zainboxes. */
  status?: boolean;
}

/** Profile returned by `GET /zainbox/profile/v2/{zainboxCode}`. */
export interface ZainboxProfileV2 {
  name: string;
  zainboxCode: string;
  callbackUrl: string;
  emailNotification: string | null;
  description: string | null;
  tags: string | null;
  isActive: boolean;
  allowAutoInternalTransfer: boolean;
  /** `YYYY-MM-DD HH:MM:SS` */
  createdOn: string;
  /** `YYYY-MM-DD HH:MM:SS` */
  updatedOn: string;
}

export interface BillingConfigItem {
  paymentChannel: string;
  /** Fixed fee in kobo (e.g. `"5000"` = ₦50.00). */
  fixedCharge: string;
  /** Percentage rate as a decimal (e.g. `"0.014"` = 1.4%). */
  percentageCharge: string;
  /** Maximum charge cap in kobo; `"0"` means no cap. */
  capAmount: string;
  /** Currency code, always `"NGN"`. */
  currencyCode: string;
  /** `"default"` = platform rate; `"custom"` = merchant-specific override. */
  billingType: string;
}

/** Per-channel billing config returned by `GET /zainbox/profile/{zainboxCode}`. */
export interface ChannelBilling {
  /** In kobo. */
  capAmount: string;
  /** In kobo. */
  fixedCharge: string;
  percentageCharge: number;
}

/** Full profile returned by `GET /zainbox/profile/{zainboxCode}`. */
export interface ZainboxProfile {
  zainbox: {
    name: string;
    callbackUrl: string;
    emailNotification: string;
    tags: string;
    codeName: string;
    isActive: boolean;
  };
  virtualAccountDepositBilling: ChannelBilling;
  cardPaymentBilling: ChannelBilling;
  posPaymentBilling: ChannelBilling;
  interbankTransferBilling: ChannelBilling;
  account2accountTransferBilling: ChannelBilling;
}

export interface VirtualAccountInfo {
  name: string;
  bankAccount: string;
  bankName: string;
  bankType: string;
}

export interface ZainboxTransaction {
  transactionRef: string;
  narration: string;
  transactionType: string;
  /** In kobo. */
  amount: number;
  /** In kobo. */
  balance: number;
  transactionDate: string;
  accountNumber: string;
  bankType: string;
  zainboxCode: string;
}

export interface ZainboxTransactionsParams {
  /** Max records to return. Default: `10`. */
  count?: number;
  /** Filter by type (e.g. `deposit`, `transfer`). */
  txnType?: string;
  /** Filter by virtual account number. */
  accountNumber?: string;
  /** `virtualAccountDeposit`, `cardPayment`, `interBankTransfer`, etc. */
  paymentChannel?: string;
  /** Start datetime, e.g. `2026-01-01` or `2026-01-01 00:00:00`. */
  dateFrom?: string;
  /** End datetime. */
  dateTo?: string;
}

export interface TransactionSummaryParams {
  /** Date format `YYYY-MM-DD`. */
  dateFrom?: string;
  /** Date format `YYYY-MM-DD`. */
  dateTo?: string;
}

export interface TransactionSummary {
  transactionType: string;
  /** In kobo. */
  total: string;
  count: number;
  dateFrom: string;
  dateTo: string;
}

export interface AccountBalance {
  accountNumber: string;
  accountName: string;
  bankCode: string;
  /** In kobo. */
  balanceAmount: number;
  transactionDate: string;
  bankType: string;
}

export interface CardBasicInfo {
  last4: string;
  scheme: string;
  bank: string;
  type: string;
}

export interface CardTransaction {
  zainboxCode: string;
  /** In kobo. */
  amount: string;
  txnStatus: CardPaymentTxnStatus;
  txnRef: string;
  createdOn: string;
  paymentRef: string;
  narration: string;
  mobileNumber: string;
  emailAddress: string;
  allowRecurringPayment: boolean;
  paymentCategory: string;
  currencyCode: string;
  conversionRate: string | null;
  logoUrl: string;
  internalTxnRef: string;
  cardBasicInfo: CardBasicInfo;
}

export interface CardTransactionsParams {
  /** Max records. Default: `10`. */
  count?: number;
  /** Start date filter, format `YYYY-MM-DD`. */
  dateFrom?: string;
  /** End date filter, format `YYYY-MM-DD`. */
  dateTo?: string;
  /** Filter by transaction status. */
  status?: string;
  /** Filter by payer email. */
  email?: string;
  /** Filter by transaction reference. */
  txnRef?: string;
}

// ---------------------------------------------------------------------------
// Service Subscriptions
// ---------------------------------------------------------------------------

export interface SubscribeRequest {
  /** The unique code of the Zainbox to subscribe. */
  zainboxCode: string;
  /** The service to subscribe to. */
  serviceName: ZainboxServiceName;
}

export interface Subscription {
  /** Unique identifier (UUID) of this subscription record. */
  id: string;
  zainboxCode: string;
  serviceName: ZainboxServiceName;
  isActive: boolean;
  subscribedAt: string;
  unsubscribedAt: string | null;
}

export interface ListSubscriptionsParams {
  /** Filter results to a specific service name. */
  service_name?: ZainboxServiceName;
}

// ---------------------------------------------------------------------------
// Virtual Accounts — Static
// ---------------------------------------------------------------------------

/**
 * Virtual account details returned by `POST /virtual-account/create/request`.
 *
 * The documentation does not pin down the exact response shape (it defers to
 * the issuing bank service), so the well-known fields are typed as optional
 * and an index signature keeps the payload fully accessible.
 */
export interface StaticVirtualAccount {
  accountNumber?: string;
  accountName?: string;
  bankCode?: string;
  bankName?: string;
  bankType?: string;
  [key: string]: unknown;
}

export interface CreateStaticVirtualAccountRequest {
  /** The bank provider to issue the virtual account from (e.g. `"ZainBank"`). */
  bankType: string;
  /** The code of the Zainbox to associate this account with. */
  zainboxCode: string;
  /** Account holder's first name. Minimum 3 characters. */
  firstName: string;
  /** Account holder's middle name. */
  middleName?: string;
  /** Account holder's surname. Minimum 3 characters. */
  surname: string;
  /** Account holder's email address. */
  email: string;
  /** Nigerian phone number: `+234XXXXXXXXXX`, `234XXXXXXXXXX` or `0XXXXXXXXXX` (07xx–09xx). */
  mobileNumber: string;
  /** Date of birth in `DD-MM-YYYY` format. */
  dob: string;
  /** Account holder's gender (e.g. `"M"` or `"F"`). */
  gender: string;
  /** Account holder's residential address. */
  address: string;
  /** Account holder's title (e.g. `"Mr"`, `"Mrs"`). */
  title: string;
  /** State of residence. */
  state: string;
  /** Bank Verification Number — exactly 11 digits, starting with 22xxx. */
  bvn: string;
}

export interface UpdateBvnRequest {
  /** The Zainbox code the account belongs to. */
  zainboxCode: string;
  /** The virtual account number to update. */
  accountNumber: string;
  /** The new 11-digit BVN. */
  bvn: string;
}

export interface ChangeAccountStatusRequest {
  /** The Zainbox code the account belongs to. */
  zainboxCode: string;
  /** The 10-digit virtual account number to update. */
  accountNumber: string;
  /** `true` to activate the account, `false` to deactivate it. */
  status: boolean;
}

/** Result of `GET /virtual-account/wallet/deposit/verify/v2/{txn_ref}`. */
export interface DepositVerification {
  /** `"deposit"` for incoming deposits, `"transfer"` for outbound transfers. */
  txnType: string;
  /** Name of the person who sent the funds. */
  sender: string;
  /** Gross amount received in kobo before charges. */
  depositedAmount: string;
  /** Fees deducted from the deposited amount (in kobo). */
  txnChargesAmount: string;
  /** Net amount credited after fees (in kobo). */
  amountAfterCharges: string;
  senderName: string;
  narration: string;
  zainboxCode: string;
  zainboxName: string;
  beneficiaryAccountName: string;
  beneficiaryAccountNumber: string;
  paymentRef: string;
  txnRef: string;
  txnDate: string;
  bankName: string;
  paymentDate: string;
}

// ---------------------------------------------------------------------------
// Virtual Accounts — Dynamic
// ---------------------------------------------------------------------------

export interface CreateDynamicVirtualAccountRequest {
  /** The bank provider to issue the temporary account from. */
  bankType: string;
  /** Amount to collect in kobo. Minimum `500` (₦5.00). */
  amount: string;
  /** Payer's email address. */
  email: string;
  /** Account lifetime in seconds, between `60` (1 min) and `2880` (48 hrs). */
  duration: number;
  /** Merchant's unique transaction reference for this payment. */
  txnRef: string;
  /** The Zainbox code to collect into. */
  zainboxCode: string;
  /**
   * URL to receive the deposit notification webhook. Falls back to the
   * Zainbox default callback URL if omitted.
   */
  callBackUrl?: string;
}

export interface DynamicVirtualAccount {
  txnRef: string;
  /** The temporary virtual account number to pay into. */
  accountNumber: string;
  /** Account name displayed to the payer. */
  accountName: string;
  bankType: string;
  /** Net amount the merchant will receive after fees (in kobo). */
  amountAfterCharges: string;
  /** Current payment status (e.g. `"pending"`, `"paid"`). */
  paymentStatus: string;
  createdDate: string;
  /** Remaining lifetime of the account in seconds. */
  timeToLive: number;
  email: string;
  zainboxCode: string;
  /** Total lifetime of the account in seconds as originally set. */
  duration: number;
  /** Fee amount deducted (in kobo). */
  txnChargesAmount: string;
  /** Original requested collection amount (in kobo). */
  amount: string;
  callBackUrl: string;
}

export interface DynamicDepositStatus {
  txnRef: string;
  status: string;
  /** In kobo. */
  amount: number;
  accountNumber: string;
  bankType: string;
  paymentRef: string;
  depositorName: string;
  createdOn: string;
}

// ---------------------------------------------------------------------------
// Wallet
// ---------------------------------------------------------------------------

export interface WalletBalance {
  accountNumber: string;
  accountName: string;
  bankCode: string;
  transactionDate: string;
  /** Current available balance in kobo. */
  balanceAmount: number;
  bankType: string;
  /** Funds currently in-transit (pending settlement), in kobo. */
  transitAmount: string;
}

export interface TransferVerification {
  destinationAccountNumber: string;
  destinationBankCode: string;
  /** In kobo. */
  amount: string;
  narration: string;
  txnDate: string;
  txnStatus: string;
  sourceAccountNumber: string;
}

export interface WalletTransactionsParams {
  /** Transaction type filter. */
  txnType?: string;
  /** Payment channel filter. */
  paymentChannel?: string;
  /** Start date. */
  dateFrom?: string;
  /** End date. */
  dateTo?: string;
}

export interface ReconcileBankDepositParams {
  /** `moniepoint`, `gtBank` or `fidelity`. */
  bankType: string;
  /** `ReferenceNumber` or `AccountNumber`. */
  verificationType: DepositVerificationType;
  /** Account number to check. */
  accountNumber: string;
  /** Session/reference ID (required for reference-based verification). */
  sessionId?: string;
}

// ---------------------------------------------------------------------------
// Payouts / Funds Transfer
// ---------------------------------------------------------------------------

export interface NameEnquiryParams {
  /** The 6-character bank code. */
  bankCode: string;
  /** The 10-digit bank account number to look up. */
  accountNumber: string;
}

export interface NameEnquiryResult {
  accountNumber: string;
  accountName: string;
  bankCode: string;
}

export interface TransferRequest {
  /** The 10-digit account number of the beneficiary. */
  destinationAccountNumber: string;
  /** The bank code of the destination bank. 3–6 characters. */
  destinationBankCode: string;
  /** The 10-digit virtual account to debit. Must differ from destination. */
  sourceAccountNumber: string;
  /** The bank code of the source virtual account. 3–6 characters. */
  sourceBankCode: string;
  /** Transfer amount in kobo as a numeric string. Minimum `500` (₦5.00). */
  amount: string;
  /** Merchant's unique transaction reference. Minimum 10 characters. */
  txnRef: string;
  /** The Zainbox the source account belongs to. */
  zainboxCode: string;
  /** URL to receive the transfer status notification. */
  callBackUrl?: string;
  /** Transfer description / payment narration. */
  narration?: string;
}

export interface TransferResult {
  txnRef: string;
  destinationAccountNumber: string;
  destinationAccountName: string;
  destinationBankCode: string;
  sourceAccountNumber: string;
  sourceBankAccountName: string;
  sourceBankCode: string;
  /** In kobo. */
  amount: string;
  /** In kobo. */
  txnFee: string;
  /** In kobo. */
  totalTxnAmount: string;
  narration: string;
  paymentRef: string;
  callBackUrl: string;
  zainboxCode: string;
  status: FundTransferStatus;
  txnDate: string;
}

export interface Bank {
  code: string;
  name: string;
}

export interface BankNetworkStatus {
  /** Display name of the bank (uppercase). */
  bankName: string;
  /** Recent transfer success rate (0–100). `0` means currently down. */
  successRate: number;
}

// ---------------------------------------------------------------------------
// Card Payments
// ---------------------------------------------------------------------------

export type CardPaymentChannel = 'card' | 'bank_transfer';

export interface InitializeCardPaymentRequest {
  /** The Zainbox code to associate this payment with. */
  zainboxCode: string;
  /** Merchant's unique transaction reference. Minimum 10 characters. */
  txnRef: string;
  /** Payer's Nigerian phone number. */
  mobileNumber: string;
  /** Payer's email address. */
  emailAddress: string;
  /** URL to redirect / notify after payment. */
  callBackUrl: string;
  /** Amount to charge in kobo. Minimum `500` (₦5.00). */
  amount: string;
  /** Enables tokenized recurring payments. Defaults to `false`. */
  allowRecurringPayment?: boolean;
  /** URL of the merchant logo shown on the payment page. */
  logoUrl?: string;
  /** ISO 4217 currency code. Defaults to `"NGN"`. */
  currencyCode?: CurrencyCode;
  /** Allowed payment channels. If omitted, all channels are enabled. */
  paymentChannels?: CardPaymentChannel[];
}

export interface RecurringPurchaseRequest {
  /** The Zainbox code to associate this payment with. */
  zainboxCode: string;
  /** Merchant's unique transaction reference. Minimum 10 characters. */
  txnRef: string;
  /** Payer's Nigerian phone number. */
  mobileNumber: string;
  /** Payer's email address. */
  emailAddress: string;
  /** URL to redirect / notify after payment. */
  callBackUrl: string;
  /** Amount to charge in kobo. Minimum `500` (₦5.00). */
  amount: string;
  /** Token from a prior successful payment with `allowRecurringPayment: true`. */
  cardToken: string;
  /** URL of the merchant logo shown on the payment page. */
  logoUrl?: string;
  /** ISO 4217 currency code. Defaults to `"NGN"`. */
  currencyCode?: CurrencyCode;
}

/**
 * Card payment endpoints return a plain redirect URL string as `data` (the
 * customer's browser should be redirected there to complete payment).
 */
export type CardPaymentInitiation = string;

// ---------------------------------------------------------------------------
// Settlement
// ---------------------------------------------------------------------------

export interface SettlementAccount {
  /** CBN bank code of the destination. */
  bankCode: string;
  /** Destination account number. */
  accountNumber: string;
  /** Percentage of funds to route here (e.g. `"100"`). */
  percentage: string;
}

export interface SettlementConfig {
  name: string;
  zainbox: string;
  schedulePeriod: string;
  scheduleType: SettlementType;
  settlementAccounts: SettlementAccount[];
}

export interface CreateSettlementRequest {
  /** Configuration name. */
  name: string;
  /** `T1` = daily, `T7` = weekly, `T30` = monthly. */
  scheduleType: SettlementType;
  /**
   * For T1: `"Daily"`. For T7: day of week (e.g. `"monday"`).
   * For T30: date 1–31 or `"lastDayOfMonth"`.
   */
  schedulePeriod: string;
  /** Free-text description. */
  description?: string;
  /** The unique code of the Zainbox. */
  zainboxCode: string;
  /** Enable this config immediately. */
  status: boolean;
  /** List of destination accounts. Percentages must sum to 100. */
  settlementAccountList: SettlementAccount[];
}

export interface SettlementHistoryParams {
  /** Max records. Default: `10`. */
  count?: number;
  /** Start date filter, format `YYYY-MM-DD`. */
  dateFrom?: string;
  /** End date filter, format `YYYY-MM-DD`. */
  dateTo?: string;
  /** Filter by settlement status. */
  status?: string;
}

export interface SettlementHistoryItem {
  id: string;
  zainboxCode: string;
  merchantId: string;
  /** In kobo. */
  amount: string;
  txnRef: string;
  status: string;
  description: string;
  createdOn: string;
  destinationAccountNumber: string;
  destinationBankCode: string;
  destinationAccountName: string;
  paymentChannel: string;
  settlementType: string;
  zainboxName: string;
}
