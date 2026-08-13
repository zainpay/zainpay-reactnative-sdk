import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Zainpay, ZainpayError, isZainpayError } from '../src';
import { createMockFetch, jsonResponse, pathOf } from './helpers';

const SECRET = 'sk_test_123';

function makeClient(mock = createMockFetch()) {
  return {
    mock,
    zainpay: new Zainpay({
      secretKey: SECRET,
      environment: 'sandbox',
      fetch: mock.fetchImpl,
    }),
  };
}

test('throws when no secret key is provided', () => {
  assert.throws(
    () => new Zainpay({ secretKey: '' }),
    /secretKey.*required/,
  );
});

test('uses sandbox base URL by default and live when requested', () => {
  const sandbox = makeClient();
  void sandbox.zainpay.wallet.getBalance('1234567890');
  assert.ok(sandbox.mock.last()!.input.startsWith('https://sandbox.zainpay.ng/'));

  const live = createMockFetch();
  const liveClient = new Zainpay({ secretKey: SECRET, environment: 'live', fetch: live.fetchImpl });
  void liveClient.bank.listBanks();
  assert.ok(live.last()!.input.startsWith('https://api.zainpay.ng/'));
});

test('baseUrl overrides environment and trailing slashes are trimmed', () => {
  const mock = createMockFetch();
  const client = new Zainpay({
    secretKey: SECRET,
    baseUrl: 'https://proxy.example.com/',
    fetch: mock.fetchImpl,
  });
  void client.zainbox.list();
  assert.equal(mock.last()!.input, 'https://proxy.example.com/zainbox/list');
});

test('sends the bearer token on every request', async () => {
  const { mock, zainpay } = makeClient();
  mock.setResponder(() => jsonResponse(200, { status: '200 OK', code: '00', description: 'ok', data: [] }));
  await zainpay.zainbox.list();
  const headers = mock.last()!.init!.headers as Record<string, string>;
  assert.equal(headers.Authorization, `Bearer ${SECRET}`);
  assert.equal(headers.Accept, 'application/json');
});

test('serializes the JSON body and sets Content-Type only when a body exists', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.create({ name: 'My Box', callbackUrl: 'https://example.com/webhook' });

  const init = mock.last()!.init!;
  assert.equal(init.method, 'POST');
  assert.equal(JSON.parse(init.body as string).name, 'My Box');
  const headers = init.headers as Record<string, string>;
  assert.equal(headers['Content-Type'], 'application/json');

  await zainpay.bank.listBanks();
  const getInit = mock.last()!.init!;
  const getHeaders = getInit.headers as Record<string, string>;
  assert.equal(getHeaders['Content-Type'], undefined);
  assert.equal(getInit.body, undefined);
});

test('builds query strings, skipping undefined/null values and encoding', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.getTransactions({
    count: 5,
    txnType: 'deposit',
    accountNumber: undefined,
    dateFrom: '2026-01-01 00:00:00',
  });
  const url = pathOf(mock.last()!.input);
  assert.equal(url, '/zainbox/transactions?count=5&txnType=deposit&dateFrom=2026-01-01%2000%3A00%3A00');
});

test('returns the standard envelope on success', async () => {
  const { mock, zainpay } = makeClient();
  mock.setResponder(() =>
    jsonResponse(200, {
      status: '200 OK',
      code: '00',
      description: 'successful',
      data: { name: 'My Box', codeName: 'STORE_Xy9Kp2mNqRtVwZ1sL' },
    }),
  );
  const res = await zainpay.zainbox.create({
    name: 'My Box',
    callbackUrl: 'https://example.com/webhook',
  });
  assert.equal(res.code, '00');
  assert.equal(res.data!.codeName, 'STORE_Xy9Kp2mNqRtVwZ1sL');
});

test('throws a ZainpayError with envelope details on non-2xx responses', async () => {
  const { mock, zainpay } = makeClient();
  mock.setResponder(() =>
    jsonResponse(400, {
      status: '400 Bad Request',
      code: '23',
      description: 'Insufficient wallet balance',
      data: null,
    }),
  );
  const error = await zainpay.bank
    .transfer({
      destinationAccountNumber: '0123456789',
      destinationBankCode: '000014',
      sourceAccountNumber: '9876543210',
      sourceBankCode: '090976',
      amount: '50000',
      txnRef: 'TXN_PAYOUT_001',
      zainboxCode: 'STORE_Xy9Kp2mNqRtVwZ1sL',
    })
    .then(() => null, (e: unknown) => e);

  assert.ok(error instanceof ZainpayError);
  assert.equal(error.statusCode, 400);
  assert.equal(error.code, '23');
  assert.equal(error.message, 'Insufficient wallet balance');
  assert.equal(isZainpayError(error), true);
});

test('throws a generic ZainpayError when the error body is not a JSON envelope', async () => {
  const { mock, zainpay } = makeClient();
  mock.setResponder(() => ({
    ok: false,
    status: 502,
    json: async () => {
      throw new Error('not json');
    },
  }));
  const error = await zainpay.zainbox
    .getProfile('STORE_X')
    .then(() => null, (e: unknown) => e);
  assert.ok(error instanceof ZainpayError);
  assert.equal(error.statusCode, 502);
  assert.match(error.message, /HTTP status 502/);
});

test('wraps network failures in a ZainpayError', async () => {
  const { mock, zainpay } = makeClient();
  mock.setResponder(() => {
    throw new TypeError('Network request failed');
  });
  const error = await zainpay.wallet
    .getBalance('1234567890')
    .then(() => null, (e: unknown) => e);
  assert.ok(error instanceof ZainpayError);
  assert.match(error.message, /Network error/);
});

test('converts abort/timeout errors into a timeout ZainpayError', async () => {
  const { mock, zainpay } = makeClient();
  mock.setResponder(() => {
    const err = new Error('aborted') as Error & { name: string };
    err.name = 'AbortError';
    throw err;
  });
  const error = await zainpay.bank
    .listBanks()
    .then(() => null, (e: unknown) => e);
  assert.ok(error instanceof ZainpayError);
  assert.match(error.message, /timed out/);
});

test('optional path segments are omitted when count is not provided', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.zainbox.getZainboxTransactions('STORE_Xy9Kp2mNqRtVwZ1sL');
  assert.equal(
    pathOf(mock.last()!.input),
    '/zainbox/transactions/STORE_Xy9Kp2mNqRtVwZ1sL',
  );

  await zainpay.zainbox.getZainboxTransactions('STORE_Xy9Kp2mNqRtVwZ1sL', 25);
  assert.equal(
    pathOf(mock.last()!.input),
    '/zainbox/transactions/STORE_Xy9Kp2mNqRtVwZ1sL/25',
  );
});

test('encodes path parameters', async () => {
  const { mock, zainpay } = makeClient();
  await zainpay.wallet.getBalance('77600000 01');
  assert.match(pathOf(mock.last()!.input), /77600000%2001/);
});
