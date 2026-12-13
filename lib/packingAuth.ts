import { createHmac, createHash, randomBytes, timingSafeEqual } from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import type { GetServerSidePropsContext, GetServerSidePropsResult, NextApiRequest } from 'next';

export const PACKING_COOKIE = 'nws_packing_session';
const SESSION_SECONDS = 30 * 24 * 60 * 60;
const INVITATION_SECONDS = 7 * 24 * 60 * 60;
const STATION_PATH = '/admin/packing-station';
type PackingRequest = Pick<IncomingMessage, 'headers'> & {
  query?: NextApiRequest['query'];
  cookies?: Partial<Record<string, string>>;
};

function configuredKeys(): string[] {
  return [process.env.PRINT_QUEUE_SECRET, process.env.PRINT_SLIP_TOKEN]
    .map(value => value?.trim() || '').filter(Boolean);
}

function equalSecret(left: string, right: string): boolean {
  return timingSafeEqual(createHash('sha256').update(left).digest(), createHash('sha256').update(right).digest());
}

/** Accept old emailed keys containing CR/LF as well as clean copied keys. */
export function isPackingKey(value: unknown): boolean {
  if (typeof value !== 'string' || value.length > 2048 || !value.trim()) return false;
  const supplied = value.trim();
  return configuredKeys().some(key => equalSecret(supplied, key));
}

function sign(value: string, purpose: string): string {
  const key = configuredKeys()[0];
  if (!key) throw new Error('Packing access is not configured');
  return createHmac('sha256', key).update(`nws-packing:${purpose}:${value}`).digest('base64url');
}

function createSignedValue(purpose: string, lifetime: number, now: number): string {
  const payload = `v1.${Math.floor(now / 1000) + lifetime}.${randomBytes(18).toString('base64url')}`;
  return `${payload}.${sign(payload, purpose)}`;
}

function verifySignedValue(value: unknown, purpose: string, lifetime: number, now = Date.now()): boolean {
  if (!configuredKeys().length || typeof value !== 'string' || value.length > 256) return false;
  const match = /^(v1\.(\d{10,11})\.[A-Za-z0-9_-]{24})\.([A-Za-z0-9_-]{43})$/.exec(value);
  if (!match) return false;
  const expires = Number(match[2]);
  const seconds = Math.floor(now / 1000);
  if (expires <= seconds || expires > seconds + lifetime + 60) return false;
  return equalSecret(match[3], sign(match[1], purpose));
}

export function createPackingSessionValue(now = Date.now()): string {
  return createSignedValue('session', SESSION_SECONDS, now);
}

export function createPackingInvitation(now = Date.now()): string {
  return createSignedValue('invitation', INVITATION_SECONDS, now);
}

export function isPackingInvitation(value: unknown, now = Date.now()): boolean {
  return verifySignedValue(value, 'invitation', INVITATION_SECONDS, now);
}

function cookieValue(req: PackingRequest): string | undefined {
  if (req.cookies?.[PACKING_COOKIE]) return req.cookies[PACKING_COOKIE];
  const raw = req.headers.cookie?.split(';').map(part => part.trim())
    .find(part => part.startsWith(`${PACKING_COOKIE}=`))?.slice(PACKING_COOKIE.length + 1);
  if (!raw) return undefined;
  try { return decodeURIComponent(raw); } catch { return undefined; }
}

export function hasPackingSession(req: PackingRequest, now = Date.now()): boolean {
  return verifySignedValue(cookieValue(req), 'session', SESSION_SECONDS, now);
}

export function hasPackingAccess(req: PackingRequest): boolean {
  return hasPackingSession(req) || isPackingKey(req.query?.token) || isPackingKey(req.query?.secret);
}

export function applyPackingHeaders(res: Pick<ServerResponse, 'setHeader'>): void {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0, must-revalidate');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
  res.setHeader('Vary', 'Cookie');
}

function appendCookie(res: Pick<ServerResponse, 'setHeader' | 'getHeader'>, value: string): void {
  const previous = res.getHeader('Set-Cookie');
  const cookies = Array.isArray(previous) ? previous.map(String) : previous ? [String(previous)] : [];
  res.setHeader('Set-Cookie', [...cookies, value]);
}

export function setPackingSession(res: Pick<ServerResponse, 'setHeader' | 'getHeader'>): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  appendCookie(res, `${PACKING_COOKIE}=${createPackingSessionValue()}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; SameSite=Lax${secure}`);
}

export function clearPackingSession(res: Pick<ServerResponse, 'setHeader' | 'getHeader'>): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  appendCookie(res, `${PACKING_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`);
}

/** Existing protected order-email links also sign this browser into the station. */
export function authorizePackingSlip(req: PackingRequest, res: Pick<ServerResponse, 'setHeader' | 'getHeader'>): boolean {
  applyPackingHeaders(res);
  if (hasPackingSession(req)) return true;
  if (!isPackingKey(req.query?.token) && !isPackingKey(req.query?.secret)) return false;
  setPackingSession(res);
  return true;
}

export async function getPackingStationAccess(ctx: GetServerSidePropsContext): Promise<GetServerSidePropsResult<{ authorized: boolean }>> {
  applyPackingHeaders(ctx.res);
  const { token, secret, invite } = ctx.query;
  if (isPackingKey(token) || isPackingKey(secret) || isPackingInvitation(invite)) {
    setPackingSession(ctx.res);
    return { redirect: { destination: STATION_PATH, permanent: false } };
  }
  if (token !== undefined || secret !== undefined || invite !== undefined) {
    return { redirect: { destination: `${STATION_PATH}?access=invalid`, permanent: false } };
  }
  return { props: { authorized: hasPackingSession(ctx.req) } };
}

export function packingSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.natureswaysoil.com').trim();
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid site URL');
    return url.origin;
  } catch { return 'https://www.natureswaysoil.com'; }
}

export function getPackingSlipUrl(type: 'session' | 'payment', id: string, auto = false): string {
  const token = (process.env.PRINT_SLIP_TOKEN || process.env.PRINT_QUEUE_SECRET || '').trim();
  const query = new URLSearchParams();
  if (token) query.set('token', token);
  if (auto) query.set('auto', '1');
  const suffix = query.size ? `?${query.toString()}` : '';
  return `${packingSiteUrl()}/api/packing-slip/${type === 'payment' ? 'payment/' : ''}${encodeURIComponent(id)}${suffix}`;
}

/** Expiring invitation; the permanent queue/slip keys never enter page props. */
export function packingStationUrl(): string {
  if (!configuredKeys().length) return `${packingSiteUrl()}${STATION_PATH}`;
  return `${packingSiteUrl()}${STATION_PATH}?invite=${encodeURIComponent(createPackingInvitation())}`;
}

export function isSameOriginPackingPost(req: PackingRequest): boolean {
  if (req.headers['sec-fetch-site'] === 'cross-site') return false;
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}
