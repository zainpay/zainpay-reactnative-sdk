import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  Zainpay,
  ZainboxServiceName,
  SettlementType,
} from '../src';
import { createMockFetch, okEnvelope, pathOf } from './helpers';

const SECRET = 'sk_test_123';
const BOX = 'STORE_Xy9Kp2mNqRtVwZ1sL';

function makeClient() {
  const mock = createMockFetch();
  const zainpay = new Zainpay({ secretKey: SECRET, environment: 'sandbox', fetch: mock.fetchImpl });
  return { mock, zainpay };
}

const calls = (mock: ReturnType<typeof createMockFetch>) => ({
  method: mock.last()!.init!.method as string,
  path: pathOf(mock.last()!.input),
  body: mock.last()!.init!.body === undefined ? undefined : JSON.parse(mock.last()!.init!.body as string),
});

test('zainbox.create posts to /zainbox/create/request', async () => {
  const { mock, zainpay } = makeClient();
  mock.setResponder(() => okEnvelope({ name: 'My Box', codeName: 'STORE_X' }));
  await zainpay.zainbox.create({ name: 'My Box', callbackUrl: 'https://example.com/webhook' });
  const { method, path, body } = calls(mock);
  assert.equal(method, 'POST');
  assert.equal(path, '/zainbox/create/request');
  assert.equal(body.name, 'My Box');
});

test('zainbox.update patches /zainbox/update', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.update({ codeName: BOX, name: 'Updated', status: true });
  const { method, path, body } = calls(mock);
  assert.equal(method, 'PATCH');
  assert.equal(path, '/zainbox/update');
  assert.equal(body.status, true);
});

test('zainbox.list sends optional status filter', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.list({ status: false });
  assert.equal(calls(mock).path, '/zainbox/list?status=false');
});

test('zainbox profile v2 and billing config paths', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.getProfileV2(BOX);
  assert.equal(calls(mock).path, `/zainbox/profile/v2/${BOX}`);
  await zainpay.zainbox.getBillingConfig(BOX);
  assert.equal(calls(mock).path, `/zainbox/billing/config/${BOX}`);
  await zainpay.zainbox.getProfile(BOX);
  assert.equal(calls(mock).path, `/zainbox/profile/${BOX}`);
});

test('zainbox virtual accounts and settlement account paths', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.getVirtualAccounts(BOX);
  assert.equal(calls(mock).path, `/zainbox/virtual-accounts/${BOX}`);
  await zainpay.zainbox.getInternalSettlementAccount(BOX);
  assert.equal(calls(mock).path, `/zainbox/internal-settlement-account/${BOX}`);
});

test('zainbox transactions summary and deposit summary paths', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.getTransactionsSummary({ dateFrom: '2026-01-01', dateTo: '2026-01-31' });
  assert.equal(calls(mock).path, '/zainbox/transactions/summary?dateFrom=2026-01-01&dateTo=2026-01-31');
  await zainpay.zainbox.getDepositTransferSummary(BOX, { dateFrom: '2026-01-01' });
  assert.equal(calls(mock).path, `/zainbox/transfer/deposit/summary/${BOX}?dateFrom=2026-01-01`);
});

test('zainbox repush endpoints use the txnRef path param', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.repushDepositWebhook('ORDER_4471_DEP');
  assert.equal(calls(mock).path, '/zainbox/repush/deposit/ORDER_4471_DEP');
  await zainpay.zainbox.repushCardPaymentWebhook('ORDER_PAY_001');
  assert.equal(calls(mock).path, '/zainbox/repush/card-payment/ORDER_PAY_001');
});

test('zainbox card transactions include filters as query params', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.getCardTransactions(BOX, { count: 5, status: 'successful', txnRef: 'ORDER_PAY_001' });
  assert.equal(
    calls(mock).path,
    `/zainbox/card/transactions/${BOX}?count=5&status=successful&txnRef=ORDER_PAY_001`,
  );
});

test('subscriptions subscribe/unsubscribe/list endpoints', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.subscriptions.subscribe({ zainboxCode: BOX, serviceName: ZainboxServiceName.EmailNotificationForInflows });
  let { method, path, body } = calls(mock);
  assert.equal(method, 'POST');
  assert.equal(path, '/zainbox/service-subscription/subscribe');
  assert.equal(body.serviceName, 'emailNotificationForInflows');

  await zainpay.subscriptions.unsubscribe({ zainboxCode: BOX, serviceName: ZainboxServiceName.EmailNotificationForInflows });
  assert.equal(calls(mock).path, '/zainbox/service-subscription/unsubscribe');

  await zainpay.subscriptions.listAll(BOX, { service_name: ZainboxServiceName.EmailNotificationForInflows });
  assert.equal(calls(mock).path, `/zainbox/service-subscription/subscriptions/all/${BOX}?service_name=emailNotificationForInflows`);

  await zainpay.subscriptions.listActive(BOX);
  assert.equal(calls(mock).path, `/zainbox/service-subscription/subscriptions/active/${BOX}`);
});

test('static virtual account endpoints', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.virtualAccount.createStatic({
    bankType: 'ZainBank',
    zainboxCode: BOX,
    firstName: 'Muhammad',
    surname: 'Abdullahi',
    email: 'maa@example.com',
    mobileNumber: '08012345678',
    dob: '15-06-1990',
    gender: 'M',
    address: '123 Main Street, Lagos',
    title: 'Mr',
    state: 'Lagos',
    bvn: '12345678901',
  });
  let { method, path, body } = calls(mock);
  assert.equal(method, 'POST');
  assert.equal(path, '/virtual-account/create/request');
  assert.equal(body.firstName, 'Muhammad');

  await zainpay.virtualAccount.updateBvn({ zainboxCode: BOX, accountNumber: '0123456789', bvn: '12345678901' });
  assert.equal(calls(mock).path, '/virtual-account/update/bvn');

  await zainpay.virtualAccount.changeAccountStatus({ zainboxCode: BOX, accountNumber: '0123456789', status: true });
  assert.equal(calls(mock).method, 'PATCH');
  assert.equal(calls(mock).path, '/virtual-account/change/account/status');
});

test('deposit verification endpoint path', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.virtualAccount.verifyDeposit('ORDER_4471_DEP');
  assert.equal(calls(mock).path, '/virtual-account/wallet/deposit/verify/v2/ORDER_4471_DEP');
});

test('dynamic virtual account endpoints', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.virtualAccount.createDynamic({
    bankType: 'ZainBank',
    amount: '50000',
    email: 'customer@example.com',
    duration: 900,
    txnRef: 'ORDER_12345_DVA',
    zainboxCode: BOX,
    callBackUrl: 'https://example.com/webhook/deposit',
  });
  let { method, path, body } = calls(mock);
  assert.equal(method, 'POST');
  assert.equal(path, '/virtual-account/dynamic/create/request');
  assert.equal(body.duration, 900);

  await zainpay.virtualAccount.getDynamicDepositStatus('ORDER_12345_DVA');
  assert.equal(calls(mock).path, '/virtual-account/dynamic/deposit/status/ORDER_12345_DVA');
});

test('wallet endpoints', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.wallet.getBalance('1234567890');
  assert.equal(calls(mock).path, '/virtual-account/wallet/balance/v2/1234567890');

  await zainpay.wallet.verifyTransaction('TXN_001');
  assert.equal(calls(mock).path, '/virtual-account/wallet/transaction/verify/TXN_001');

  await zainpay.wallet.getTransactions('1234567890', 20, { txnType: 'deposit' });
  assert.equal(calls(mock).path, '/virtual-account/wallet/transactions/1234567890/20?txnType=deposit');

  await zainpay.wallet.reconcileBankDeposit({
    bankType: 'gtBank',
    verificationType: 'AccountNumber',
    accountNumber: '1234567890',
  });
  assert.equal(
    calls(mock).path,
    '/virtual-account/wallet/transaction/reconcile/bank-deposit?bankType=gtBank&verificationType=AccountNumber&accountNumber=1234567890',
  );

  await zainpay.wallet.reconcileCardPayment('ORDER_PAY_001');
  assert.equal(calls(mock).path, '/virtual-account/wallet/transaction/reconcile/card-payment?txnRef=ORDER_PAY_001');
});

test('bank endpoints', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.bank.nameEnquiry({ bankCode: '000014', accountNumber: '0123456789' });
  assert.equal(calls(mock).path, '/bank/name-enquiry?bankCode=000014&accountNumber=0123456789');

  await zainpay.bank.transfer({
    destinationAccountNumber: '0123456789',
    destinationBankCode: '000014',
    sourceAccountNumber: '9876543210',
    sourceBankCode: '090976',
    amount: '50000',
    txnRef: 'TXN_PAYOUT_001',
    zainboxCode: BOX,
    narration: 'Payment for invoice #001',
  });
  let { method, path, body } = calls(mock);
  assert.equal(method, 'POST');
  assert.equal(path, '/bank/transfer/v2');
  assert.equal(body.amount, '50000');

  await zainpay.bank.listBanks();
  assert.equal(calls(mock).path, '/bank/list');

  await zainpay.bank.getTransferNetworkStatus();
  assert.equal(calls(mock).path, '/bank/transfer/network/status');
});

test('card endpoints return the redirect URL string in data', async () => {
  const { mock, zainpay } = makeClient();
  mock.setResponder(() => okEnvelope('https://zainpay.ng/card-payment/redirect?e=abc123'));
  const res = await zainpay.card.initializePayment({
    zainboxCode: BOX,
    txnRef: 'ORDER_PAY_001',
    mobileNumber: '08012345678',
    emailAddress: 'customer@example.com',
    callBackUrl: 'https://example.com/payment/complete',
    amount: '50000',
    paymentChannels: ['card', 'bank_transfer'],
  });
  let { method, path, body } = calls(mock);
  assert.equal(method, 'POST');
  assert.equal(path, '/zainbox/card/initialize/payment');
  assert.deepEqual(body.paymentChannels, ['card', 'bank_transfer']);
  assert.equal(res.data, 'https://zainpay.ng/card-payment/redirect?e=abc123');

  await zainpay.card.recurringPurchase({
    zainboxCode: BOX,
    txnRef: 'RECUR_PAY_002',
    mobileNumber: '08012345678',
    emailAddress: 'customer@example.com',
    callBackUrl: 'https://example.com/payment/complete',
    amount: '50000',
    cardToken: 'tok_1a2b3c4d5e6f',
  });
  ({ path, body } = calls(mock));
  assert.equal(path, '/zainbox/card/recurring/purchase');
  assert.equal(body.cardToken, 'tok_1a2b3c4d5e6f');
});

test('settlement endpoints', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.settlement.getConfig(BOX);
  assert.equal(calls(mock).path, `/zainbox/settlement?zainboxCode=${BOX}`);

  await zainpay.settlement.createConfig({
    name: 'Daily Settlement',
    scheduleType: SettlementType.T1,
    schedulePeriod: 'Daily',
    zainboxCode: BOX,
    status: true,
    settlementAccountList: [{ bankCode: '000014', accountNumber: '0123456789', percentage: '100' }],
  });
  let { method, path, body } = calls(mock);
  assert.equal(method, 'POST');
  assert.equal(path, '/zainbox/settlement');
  assert.equal(body.scheduleType, 'T1');

  await zainpay.settlement.getHistory(BOX, { count: 5, status: 'success' });
  assert.equal(calls(mock).path, `/zainbox/settlement/history/${BOX}?count=5&status=success`);
});
