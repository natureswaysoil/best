/** Browser monitor persistence contains order identifiers only, never customer data. */
export type MonitorOrder = {
  sessionId: string;
  paymentIntentId?: string | null;
  created: number;
};

export type PackingMonitorState = {
  version: 1;
  initialized: boolean;
  watching: boolean;
  seenIds: string[];
  pendingIds: string[];
};

export const PACKING_MONITOR_STORAGE_KEY = 'nws-packing-station-v1';
const MAX_SEEN_IDS = 5000;
const validId = (id: unknown): id is string =>
  typeof id === 'string' && /^(pi_|cs_)[A-Za-z0-9_]{1,196}$/.test(id);

export function emptyMonitorState(): PackingMonitorState {
  return { version: 1, initialized: false, watching: false, seenIds: [], pendingIds: [] };
}

export function orderKey(order: MonitorOrder): string {
  return order.paymentIntentId || order.sessionId;
}

function ids(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter(validId)));
}

/** Invalid or older saved values are treated as a fresh, paused station. */
export function restoreMonitorState(value: string | null): PackingMonitorState {
  if (!value) return emptyMonitorState();
  try {
    const saved = JSON.parse(value);
    if (!saved || saved.version !== 1 || !Array.isArray(saved.seenIds) || !Array.isArray(saved.pendingIds)) {
      return emptyMonitorState();
    }
    const pendingIds = ids(saved.pendingIds).slice(-MAX_SEEN_IDS);
    const seenIds = ids(saved.seenIds).slice(-MAX_SEEN_IDS);
    return {
      version: 1,
      initialized: saved.initialized === true,
      watching: saved.watching === true,
      seenIds,
      pendingIds,
    };
  } catch {
    return emptyMonitorState();
  }
}

/** A Checkout Session and its PaymentIntent represent one paid order. */
export function uniqueOrders<T extends MonitorOrder>(orders: T[]): T[] {
  const unique = new Map<string, T>();
  for (const order of orders) {
    const key = orderKey(order);
    if (validId(key) && !unique.has(key)) unique.set(key, order);
  }
  return Array.from(unique.values());
}

/**
 * The first successful check while enabled establishes a baseline. Later checks,
 * including after a reload or sleep, keep previously queued IDs until acknowledged.
 */
export function observeOrders(state: PackingMonitorState, orders: MonitorOrder[]): PackingMonitorState {
  if (!state.watching) return state;
  const orderedIds = uniqueOrders(orders)
    .sort((a, b) => a.created - b.created)
    .map(orderKey);
  if (!state.initialized) {
    return { ...state, initialized: true, seenIds: orderedIds, pendingIds: [] };
  }
  const seen = new Set([...state.seenIds, ...state.pendingIds]);
  const newIds = orderedIds.filter((id) => !seen.has(id));
  const pendingIds = Array.from(new Set([...state.pendingIds, ...newIds]));
  return {
    ...state,
    pendingIds,
  };
}

/** Closing a preview acknowledges viewing only. It never changes fulfillment. */
export function acknowledgeOrder(state: PackingMonitorState, id: string): PackingMonitorState {
  if (!validId(id)) return state;
  return {
    ...state,
    seenIds: Array.from(new Set([...state.seenIds, id])).slice(-MAX_SEEN_IDS),
    pendingIds: state.pendingIds.filter((pendingId) => pendingId !== id),
  };
}

/** Only the authenticated, same-origin slip endpoints may be embedded. */
export function isPackingSlipPath(value: unknown): value is string {
  return typeof value === 'string' &&
    /^\/api\/packing-slip\/(?:payment\/)?(?:pi_|cs_)[A-Za-z0-9_]+$/.test(value);
}
