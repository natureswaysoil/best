import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2, ChevronRight, Clock3, Leaf, LockKeyhole, Package,
  Pause, Play, Printer, RefreshCw, WifiOff, X,
} from 'lucide-react';
import { getPackingStationAccess } from '../../lib/packingAuth';
import {
  acknowledgeOrder, emptyMonitorState, isPackingSlipPath, observeOrders,
  orderKey, PACKING_MONITOR_STORAGE_KEY, PackingMonitorState,
  restoreMonitorState, uniqueOrders,
} from '../../lib/packing-monitor';

type Order = {
  sessionId: string;
  paymentIntentId?: string | null;
  created: number;
  customerName?: string | null;
  customerEmail?: string | null;
  productName: string;
  sizeName?: string;
  sku?: string;
  quantity?: number;
  amountTotal: number;
  printableUrl: string;
};

type Status = 'idle' | 'checking' | 'ready' | 'offline' | 'error';
const usd = (value: number) => Number.isFinite(value)
  ? value.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) : '—';
const dateTime = (seconds: number) => new Date(seconds * 1000).toLocaleString('en-US', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
});

function parseOrders(value: unknown): Order[] {
  if (!Array.isArray(value)) throw new Error('The order list was not received. Please try again.');
  const validOrders = value.filter((order): order is Order => Boolean(
    order && typeof order.sessionId === 'string' &&
    (!order.paymentIntentId || typeof order.paymentIntentId === 'string') &&
    typeof order.created === 'number' && Number.isFinite(order.created) &&
    typeof order.productName === 'string' && typeof order.amountTotal === 'number' &&
    isPackingSlipPath(order.printableUrl),
  ));
  if (validOrders.length !== value.length) throw new Error('Some order details could not be loaded. Please check again.');
  return uniqueOrders(validOrders).sort((a, b) => b.created - a.created);
}

function savedOrder(id: string): Order {
  return {
    sessionId: id,
    paymentIntentId: id.startsWith('pi_') ? id : null,
    created: 0,
    productName: 'Saved order',
    amountTotal: Number.NaN,
    printableUrl: `/api/packing-slip/${id.startsWith('pi_') ? 'payment/' : ''}${id}`,
  };
}

function UnlockStation({ expired, invalid }: { expired?: boolean; invalid?: boolean }) {
  return (
    <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-stone-200 bg-white p-8 shadow-sm sm:mt-20">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-800">
        <LockKeyhole size={23} aria-hidden="true" />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-stone-900">
        {expired ? 'Unlock your packing station again' : 'Open your packing station'}
      </h2>
      <p className="mt-3 leading-7 text-stone-600">
        {expired ? 'Your access has expired. ' : ''}
        Use <strong className="font-semibold text-stone-800">Open Packing Station</strong> in a recent order email. If your email only has a packing-slip link, open that slip and choose Open Packing Station there. You can also enter your packing access key below.
      </p>
      {invalid && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800">That access key was not accepted. Check it and try again.</p>}
      <form action="/api/packing-session" method="post" className="mt-6">
        <label htmlFor="packing-access-key" className="block text-sm font-semibold text-stone-800">Packing access key</label>
        <input id="packing-access-key" name="token" type="password" autoComplete="current-password" required
          className="mt-2 block w-full rounded-lg border-stone-300 focus:border-green-700 focus:ring-green-700" />
        <button type="submit" className="mt-4 w-full rounded-lg bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800">
          Unlock packing station
        </button>
      </form>
      <p className="mt-5 text-sm leading-6 text-stone-500">This page is for your packing team. Keep your access key private.</p>
    </div>
  );
}

export default function PackingStation({ authorized }: { authorized: boolean }) {
  const router = useRouter();
  const [monitor, setMonitor] = useState<PackingMonitorState>(emptyMonitorState);
  const monitorRef = useRef(monitor);
  const [hydrated, setHydrated] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const expiredRef = useRef(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [slipState, setSlipState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [slipAttempt, setSlipAttempt] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const saveMonitor = useCallback((next: PackingMonitorState) => {
    monitorRef.current = next;
    setMonitor(next);
    try {
      window.localStorage.setItem(PACKING_MONITOR_STORAGE_KEY, JSON.stringify(next));
      setStorageWarning(false);
    } catch {
      setStorageWarning(true);
    }
  }, []);

  const expireSession = useCallback(() => {
    expiredRef.current = true;
    setSessionExpired(true);
    setOrders([]);
    setActiveOrder(null);
    saveMonitor({ ...monitorRef.current, watching: false });
  }, [saveMonitor]);

  const checkOrders = useCallback(async () => {
    if (requestRef.current || expiredRef.current) return;
    if (!navigator.onLine) {
      setStatus('offline');
      return;
    }
    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    setStatus('checking');
    setMessage('');
    try {
      const response = await fetch('/api/print-queue?browser=1&limit=50', {
        credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
      });
      if (!mountedRef.current) return;
      if (response.status === 401 || response.status === 403) {
        expireSession();
        return;
      }
      if (!response.ok) throw new Error('Orders could not be checked. We will try again while watching is on.');
      const data = await response.json();
      const nextOrders = parseOrders(data.orders);
      if (!mountedRef.current) return;
      setOrders(nextOrders);
      saveMonitor(observeOrders(monitorRef.current, nextOrders));
      const checkedAt = data.checkedAt ? new Date(data.checkedAt) : new Date();
      setLastChecked(Number.isNaN(checkedAt.getTime()) ? new Date() : checkedAt);
      setStatus('ready');
    } catch (error) {
      if (!mountedRef.current) return;
      setStatus(navigator.onLine ? 'error' : 'offline');
      setMessage(error instanceof Error && error.name !== 'AbortError'
        ? error.message : 'The order check took too long. Try again or wait for the next check.');
    } finally {
      window.clearTimeout(timeout);
      requestRef.current = null;
    }
  }, [expireSession, saveMonitor]);

  useEffect(() => {
    if (!authorized) return;
    mountedRef.current = true;
    try {
      const saved = restoreMonitorState(window.localStorage.getItem(PACKING_MONITOR_STORAGE_KEY));
      monitorRef.current = saved;
      setMonitor(saved);
    } catch {
      setStorageWarning(true);
    }
    setHydrated(true);
    return () => {
      mountedRef.current = false;
      requestRef.current?.abort();
    };
  }, [authorized]);

  useEffect(() => {
    if (!authorized || !hydrated || sessionExpired) return;
    void checkOrders();
    const interval = monitor.watching
      ? window.setInterval(() => { void checkOrders(); }, 30000) : null;
    const resume = () => { if (!document.hidden) void checkOrders(); };
    const offline = () => setStatus('offline');
    window.addEventListener('online', resume);
    window.addEventListener('offline', offline);
    window.addEventListener('focus', resume);
    document.addEventListener('visibilitychange', resume);
    return () => {
      if (interval !== null) window.clearInterval(interval);
      window.removeEventListener('online', resume);
      window.removeEventListener('offline', offline);
      window.removeEventListener('focus', resume);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [authorized, hydrated, sessionExpired, monitor.watching, checkOrders]);

  const openSlip = useCallback((order: Order) => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSlipState('loading');
    setSlipAttempt(0);
    setActiveOrder(order);
  }, []);

  useEffect(() => {
    if (!monitor.watching || activeOrder || sessionExpired) return;
    const nextId = monitor.pendingIds[0];
    const next = nextId ? orders.find((order) => orderKey(order) === nextId) || savedOrder(nextId) : undefined;
    if (next) openSlip(next);
  }, [monitor.watching, monitor.pendingIds, orders, activeOrder, sessionExpired, openSlip]);

  const closeSlip = useCallback((acknowledge = true) => {
    if (activeOrder) {
      saveMonitor(acknowledge
        ? acknowledgeOrder(monitorRef.current, orderKey(activeOrder))
        : { ...monitorRef.current, watching: false });
    }
    setActiveOrder(null);
    returnFocusRef.current?.focus();
  }, [activeOrder, saveMonitor]);

  useEffect(() => {
    if (!activeOrder || slipState !== 'loading') return;
    const timeout = window.setTimeout(() => setSlipState('error'), 20000);
    return () => window.clearTimeout(timeout);
  }, [activeOrder, slipState, slipAttempt]);

  useEffect(() => {
    if (!activeOrder) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeSlip(slipState === 'ready');
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), iframe, a[href]');
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeOrder, closeSlip, slipState]);

  const validateSlip = () => {
    try {
      const doc = iframeRef.current?.contentDocument;
      if (doc?.querySelector('[data-packing-slip-ready="true"]')) {
        setSlipState('ready');
      } else {
        setSlipState('error');
        void checkOrders();
      }
    } catch {
      setSlipState('error');
    }
  };

  const printSlip = () => {
    try {
      const frame = iframeRef.current;
      if (!frame?.contentDocument?.querySelector('[data-packing-slip-ready="true"]') || !frame.contentWindow) {
        setSlipState('error');
        return;
      }
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch {
      setSlipState('error');
    }
  };

  const toggleWatching = () => {
    saveMonitor({ ...monitorRef.current, watching: !monitorRef.current.watching });
  };

  const availablePending = monitor.pendingIds
    .map((id) => orders.find((order) => orderKey(order) === id) || savedOrder(id));
  const activePending = activeOrder ? monitor.pendingIds.includes(orderKey(activeOrder)) : false;
  const unlocked = authorized && !sessionExpired;
  const statusText = status === 'offline' ? 'You are offline' : status === 'error' ? 'Order check needs attention'
    : status === 'checking' ? 'Checking for paid orders…' : monitor.watching ? 'Watching for new paid orders' : 'Watching is paused';

  return (
    <>
      <Head>
        <title>Packing Station | Nature&apos;s Way Soil</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="referrer" content="no-referrer" />
      </Head>
      <main className="min-h-screen bg-stone-50 text-stone-900" aria-hidden={Boolean(activeOrder) || undefined}>
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-900 text-white"><Leaf size={24} aria-hidden="true" /></div>
              <div><p className="text-sm font-semibold text-green-900">Nature&apos;s Way Soil</p><h1 className="text-xl font-semibold tracking-tight">Packing station</h1></div>
            </div>
            {unlocked ? (
              <form action="/api/packing-session?action=logout" method="post"><button className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold hover:bg-stone-50">Lock station</button></form>
            ) : <Link href="/" className="text-sm font-medium text-green-800 hover:underline">Back to website</Link>}
          </div>
        </header>
        {!unlocked ? <div className="px-5 pb-12"><UnlockStation expired={sessionExpired} invalid={router.query.access === 'invalid'} /></div> : (
          <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
            <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div><p className="text-sm font-semibold uppercase tracking-widest text-green-800">Ready to pack</p><h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Your orders, in one place.</h2><p className="mt-3 max-w-2xl leading-7 text-stone-600">New paid orders open their packing slips here while watching is on. Choose Print when you are ready.</p></div>
              <button onClick={toggleWatching} disabled={!hydrated} className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800 disabled:opacity-50 ${monitor.watching ? 'border border-stone-300 bg-white hover:bg-stone-100' : 'bg-green-800 text-white hover:bg-green-900'}`}>
                {monitor.watching ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{monitor.watching ? 'Pause watching' : 'Start watching'}
              </button>
            </div>

            <section aria-label="Monitor status" className={`rounded-2xl border p-5 ${status === 'offline' || status === 'error' ? 'border-amber-300 bg-amber-50' : monitor.watching ? 'border-green-200 bg-green-50' : 'border-stone-200 bg-white'}`}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3" role="status" aria-live="polite">
                  {status === 'offline' ? <WifiOff size={22} className="mt-0.5 shrink-0 text-amber-800" aria-hidden="true" /> : status === 'checking' ? <RefreshCw size={22} className="mt-0.5 shrink-0 animate-spin text-green-800" aria-hidden="true" /> : <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${monitor.watching && status !== 'error' ? 'bg-green-600' : 'bg-stone-400'}`} />}
                  <div><p className="font-semibold">{statusText}</p><p className="mt-1 text-sm leading-6 text-stone-600">
                    {status === 'offline' ? 'Reconnect to the internet. This page will check again when you return online.' : status === 'error' ? message : monitor.watching ? 'Checks every 30 seconds, and again when you return to this tab.' : 'You can open any recent order below or check for orders now.'}
                  </p></div>
                </div>
                <button onClick={() => void checkOrders()} disabled={!hydrated || status === 'checking'} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-stone-50 disabled:opacity-50"><RefreshCw size={16} aria-hidden="true" />Check now</button>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-black/10 pt-4 text-sm text-stone-600">
                <span className="inline-flex items-center gap-2"><Clock3 size={15} aria-hidden="true" />Last successful check: {lastChecked ? lastChecked.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }) : 'Waiting for first check'}</span>
                <span>Keep this tab open and your computer awake.</span>
              </div>
            </section>

            {!monitor.initialized && <p className="mt-4 text-sm leading-6 text-stone-600">The first time you start watching, existing orders stay in the list below. Only orders found after that first check open automatically.</p>}
            {storageWarning && <p role="alert" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">This browser could not save your watching preferences. Keep this tab open; after closing it, you may need to start watching again.</p>}

            {monitor.pendingIds.length > 0 && (
              <section className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-green-300 bg-white p-5 sm:flex-row sm:items-center" aria-label="New orders">
                <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-800"><Package size={23} aria-hidden="true" /></div><div><h3 className="font-semibold">{monitor.pendingIds.length} new {monitor.pendingIds.length === 1 ? 'order' : 'orders'} to review</h3><p className="mt-1 text-sm text-stone-600">Open a slip to check the items and print it.</p></div></div>
                {availablePending.length > 0 && <button onClick={() => openSlip(availablePending[0])} className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-900">Open next slip<ChevronRight size={16} aria-hidden="true" /></button>}
              </section>
            )}
            <section className="mt-9" aria-labelledby="recent-orders-heading">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h3 id="recent-orders-heading" className="text-xl font-semibold">Recent paid orders</h3><span className="text-sm text-stone-500">Most recent {orders.length} {orders.length === 1 ? 'order' : 'orders'}</span></div>
              <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-stone-200 bg-stone-100/70 text-stone-600"><tr><th scope="col" className="px-5 py-4 font-semibold">Order</th><th scope="col" className="px-5 py-4 font-semibold">Customer</th><th scope="col" className="px-5 py-4 font-semibold">Items to pack</th><th scope="col" className="px-5 py-4 text-right font-semibold">Paid</th><th scope="col" className="px-5 py-4"><span className="sr-only">Packing slip</span></th></tr></thead>
                  <tbody className="divide-y divide-stone-100">
                    {orders.map((order) => <tr key={orderKey(order)} className="align-top hover:bg-stone-50/70">
                      <td className="px-5 py-5"><div className="whitespace-nowrap font-medium">{dateTime(order.created)}</div><div className="mt-1 font-mono text-xs text-stone-500" title={orderKey(order)}>…{orderKey(order).slice(-10)}</div>{monitor.pendingIds.includes(orderKey(order)) && <span className="mt-2 inline-block rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">New</span>}</td>
                      <td className="max-w-[230px] px-5 py-5"><div className="font-medium">{order.customerName || 'Customer'}</div>{order.customerEmail && <div className="mt-1 break-all text-xs text-stone-500">{order.customerEmail}</div>}</td>
                      <td className="max-w-sm px-5 py-5"><div className="font-medium leading-6">{order.productName}</div><div className="mt-1 text-xs leading-5 text-stone-500">{[order.sizeName, order.sku, order.quantity ? `Qty ${order.quantity}` : ''].filter(Boolean).join(' · ')}</div></td>
                      <td className="whitespace-nowrap px-5 py-5 text-right font-semibold">{usd(order.amountTotal)}</td>
                      <td className="px-5 py-5 text-right"><button onClick={() => openSlip(order)} className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-green-800 px-3 py-2 font-semibold text-green-800 hover:bg-green-50"><Printer size={16} aria-hidden="true" />Open / print</button></td>
                    </tr>)}
                  </tbody>
                </table>
                {!orders.length && <div className="px-6 py-14 text-center"><Package size={34} className="mx-auto text-stone-400" aria-hidden="true" /><p className="mt-3 font-semibold">{status === 'checking' ? 'Loading paid orders…' : lastChecked ? 'No paid orders found yet' : 'Waiting to load your orders'}</p><p className="mt-2 text-sm text-stone-500">{lastChecked ? 'New orders will appear here after payment is confirmed.' : 'Check your connection and choose Check now if needed.'}</p></div>}
              </div>
              <p className="mt-4 text-sm leading-6 text-stone-500">Opening or printing a slip does not mark an order as shipped.</p>
            </section>
          </div>
        )}
      </main>

      {activeOrder && unlocked && <div ref={dialogRef} className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-2 sm:p-5" role="dialog" aria-modal="true" aria-labelledby="packing-preview-title">
        <section className="flex h-full max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          <header className="flex shrink-0 items-start justify-between gap-3 border-b border-stone-200 p-4 sm:px-6">
            <div><p className="text-xs font-semibold uppercase tracking-widest text-green-800">{activePending ? 'New paid order' : 'Order preview'}</p><h2 id="packing-preview-title" className="mt-1 text-lg font-semibold">Packing slip{activeOrder.customerName ? ` · ${activeOrder.customerName}` : ''}</h2><p className="mt-1 text-xs text-stone-500">{activeOrder.created ? `${dateTime(activeOrder.created)} · ${usd(activeOrder.amountTotal)}` : 'Saved order · see details on the slip'}{monitor.pendingIds.length > 1 ? ` · ${monitor.pendingIds.length - (activePending ? 1 : 0)} more waiting` : ''}</p></div>
            <button ref={closeRef} onClick={() => closeSlip(slipState === 'ready')} aria-label="Close packing slip" className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900"><X size={22} aria-hidden="true" /></button>
          </header>
          <div className="relative min-h-0 flex-1 bg-stone-100">
            {slipState === 'loading' && <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-center gap-2 bg-white p-4 text-sm text-stone-600" role="status"><RefreshCw size={17} className="animate-spin" aria-hidden="true" />Loading packing slip…</div>}
            {slipState === 'error' && <div className="absolute inset-0 z-10 flex items-center justify-center bg-stone-50 p-6"><div className="max-w-md text-center"><p className="text-lg font-semibold">The packing slip could not be opened.</p><p className="mt-3 text-sm leading-6 text-stone-600">Your connection or access may need to be refreshed. The print button stays off until the order slip is ready.</p><button onClick={() => { setSlipState('loading'); setSlipAttempt((attempt) => attempt + 1); }} className="mt-5 rounded-lg bg-green-800 px-4 py-2.5 font-semibold text-white hover:bg-green-900">Try loading again</button><p className="mt-3 text-xs text-stone-500">Close this preview to pause watching and keep the order waiting.</p></div></div>}
            <iframe key={`${orderKey(activeOrder)}-${slipAttempt}`} ref={iframeRef} src={`${activeOrder.printableUrl}?embed=1`} title={`Packing slip for ${activeOrder.customerName || 'order'}`} onLoad={validateSlip} onError={() => setSlipState('error')} referrerPolicy="no-referrer" className="h-full w-full border-0 bg-white" />
          </div>
          <footer className="flex shrink-0 flex-col justify-between gap-3 border-t border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:px-6">
            <p className="max-w-md text-xs leading-5 text-stone-500">Print opens your printer options. Done closes this preview; it does not confirm printing or shipping.</p>
            <div className="flex shrink-0 items-center justify-end gap-3"><button onClick={() => closeSlip()} disabled={slipState !== 'ready'} className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-semibold hover:bg-stone-50 disabled:opacity-40"><CheckCircle2 size={16} aria-hidden="true" />{activePending && monitor.pendingIds.length > 1 && monitor.watching ? 'Done / next' : 'Done'}</button><button onClick={printSlip} disabled={slipState !== 'ready'} className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-40"><Printer size={17} aria-hidden="true" />Print slip</button></div>
          </footer>
        </section>
      </div>}
    </>
  );
}

export const getServerSideProps = getPackingStationAccess;
