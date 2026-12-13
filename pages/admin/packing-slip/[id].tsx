import type { GetServerSideProps } from 'next';
import { authorizePackingSlip } from '../../../lib/packingAuth';

export default function LegacyPackingSlip() { return null; }

/** Keep bookmarked admin links, using the same complete Stripe slip as the station. */
export const getServerSideProps: GetServerSideProps = async (ctx) => {
  if (!authorizePackingSlip({ headers: ctx.req.headers, query: ctx.query, cookies: ctx.req.cookies }, ctx.res)) {
    return { notFound: true };
  }
  const id = ctx.params?.id;
  if (typeof id !== 'string' || !/^(pi_|cs_)[A-Za-z0-9_]+$/.test(id)) return { notFound: true };
  const path = id.startsWith('pi_') ? '/api/packing-slip/payment/' : '/api/packing-slip/';
  return { redirect: { destination: path + encodeURIComponent(id), permanent: false } };
};
