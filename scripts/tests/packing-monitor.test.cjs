const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const { test } = require('node:test');

const filename = path.resolve(__dirname, '../../lib/packing-monitor.ts');
const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded.paths = Module._nodeModulePaths(path.dirname(filename));
loaded._compile(compiled, filename);
const {
  acknowledgeOrder, emptyMonitorState, isPackingSlipPath, observeOrders,
  orderKey, restoreMonitorState, uniqueOrders,
} = loaded.exports;

const order = (id, created = 100) => ({ sessionId: `cs_${id}`, paymentIntentId: `pi_${id}`, created });
const start = () => ({ ...emptyMonitorState(), watching: true });

test('first enabled check seeds existing orders without opening historical slips', () => {
  const state = observeOrders(start(), [order('old1'), order('old2')]);
  assert.equal(state.initialized, true);
  assert.deepEqual(state.seenIds, ['pi_old1', 'pi_old2']);
  assert.deepEqual(state.pendingIds, []);
});

test('a Checkout Session and direct PaymentIntent are one order across polls', () => {
  const first = observeOrders(start(), [order('old')]);
  const pi = { sessionId: 'pi_new', paymentIntentId: 'pi_new', created: 200 };
  const session = order('new', 200);
  const next = observeOrders(first, [session, pi, order('old')]);
  assert.equal(uniqueOrders([session, pi]).length, 1);
  assert.equal(orderKey(session), orderKey(pi));
  assert.deepEqual(next.pendingIds, ['pi_new']);
  assert.deepEqual(next.seenIds, ['pi_old'], 'queued orders are not acknowledged until viewed and closed');
  assert.deepEqual(observeOrders(next, [pi, session, order('old')]).pendingIds, ['pi_new']);
});

test('reload keeps queued IDs and catches orders received while computer slept', () => {
  const first = observeOrders(start(), [order('old')]);
  const beforeSleep = observeOrders(first, [order('first', 200), order('old')]);
  const restored = restoreMonitorState(JSON.stringify(beforeSleep));
  const afterSleep = observeOrders(restored, [order('third', 400), order('second', 300), order('first', 200)]);
  assert.deepEqual(afterSleep.pendingIds, ['pi_first', 'pi_second', 'pi_third']);
});

test('viewing an order acknowledges only that order and never opens it again', () => {
  let state = observeOrders(start(), [order('old')]);
  state = observeOrders(state, [order('one', 200), order('two', 300)]);
  state = acknowledgeOrder(state, 'pi_one');
  assert.deepEqual(state.pendingIds, ['pi_two']);
  state = observeOrders(restoreMonitorState(JSON.stringify(state)), [order('one', 200), order('two', 300)]);
  assert.deepEqual(state.pendingIds, ['pi_two']);
});

test('paused checks do not seed or consume unseen orders', () => {
  const fresh = emptyMonitorState();
  assert.equal(observeOrders(fresh, [order('old')]), fresh);
  const baseline = observeOrders(start(), [order('old')]);
  const paused = { ...baseline, watching: false };
  assert.equal(observeOrders(paused, [order('new', 200)]), paused);
  assert.deepEqual(observeOrders({ ...paused, watching: true }, [order('new', 200)]).pendingIds, ['pi_new']);
});

test('saved state rejects invalid values and never restores customer data or credentials', () => {
  assert.deepEqual(restoreMonitorState('not json'), emptyMonitorState());
  assert.deepEqual(restoreMonitorState('{"version":2}'), emptyMonitorState());
  const restored = restoreMonitorState(JSON.stringify({
    version: 1, initialized: true, watching: true,
    seenIds: ['pi_ok', 'customer@example.com', 'private-token'],
    pendingIds: ['pi_pending', 'pi_pending'], customerEmail: 'secret@example.com', token: 'secret',
  }));
  assert.deepEqual(restored.seenIds, ['pi_ok']);
  assert.deepEqual(restored.pendingIds, ['pi_pending']);
  assert.equal(JSON.stringify(restored).includes('secret'), false);
});

test('missing recent orders stay pending across checks until acknowledged', () => {
  const restored = restoreMonitorState(JSON.stringify({ ...start(), initialized: true, seenIds: ['pi_older'], pendingIds: ['pi_older'] }));
  assert.deepEqual(observeOrders(restored, []).pendingIds, ['pi_older']);
});

test('only clean same-origin packing slip paths are accepted for the preview', () => {
  assert.equal(isPackingSlipPath('/api/packing-slip/cs_test_123'), true);
  assert.equal(isPackingSlipPath('/api/packing-slip/payment/pi_123'), true);
  for (const url of ['https://evil.example/slip', '//evil.example/slip', '/api/packing-slip/cs_test?token=secret', '/api/packing-slip/cs_test?auto=1', '/api/packing-slip/../orders', '/api/packing-slip/cs_test#x']) {
    assert.equal(isPackingSlipPath(url), false, url);
  }
});
