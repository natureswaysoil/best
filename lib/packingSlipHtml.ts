import type { PackingOrder } from './packingOrder';

function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

export function renderPackingSlip(order: PackingOrder, options: { embed?: boolean; autoPrint?: boolean } = {}): string {
  const money = (value: number) => new Intl.NumberFormat('en-US', {
    style: 'currency', currency: order.currency || 'USD',
  }).format(value / 100);
  const address = order.shippingAddress;
  const addressLines = address ? [address.line1, address.line2,
    [address.city, address.state, address.postal_code].filter(Boolean).join(', '), address.country,
  ].filter(Boolean) : [];
  const rows = order.items.filter((item) => !item.isShipping).map((item) => `<tr>
    <td>${escapeHtml(item.quantity)}</td><td>${escapeHtml(item.sku || 'Not recorded')}</td>
    <td>${escapeHtml(item.productName)}</td><td>${escapeHtml(item.sizeName || 'Not recorded')}</td>
    <td class="right">${escapeHtml(money(item.amountSubtotal))}</td></tr>`).join('');
  const autoPrint = options.autoPrint && !options.embed;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Packing Slip ${escapeHtml(order.id)}</title>
<style>
*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#17231d;margin:0;padding:20px;background:#f3f5f1}
.toolbar,.page{max-width:920px;margin:0 auto}.toolbar{display:flex;gap:12px;align-items:center;margin-bottom:16px;flex-wrap:wrap}
button,.toolbar a{font:inherit;font-weight:700;border:0;border-radius:8px;padding:12px 18px;background:#24583b;color:white;text-decoration:none;cursor:pointer}
.toolbar a{background:white;color:#24583b;border:1px solid #b7cbbb}.page{background:white;border:1px solid #d2dbd1;border-radius:10px;padding:30px}
header{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #24583b;padding-bottom:18px}h1{font-size:28px;margin:0 0 6px}h2{font-size:17px;margin:0 0 10px}
.muted{color:#526254;font-size:13px;overflow-wrap:anywhere}.grid{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin:24px 0}.box{border:1px solid #d2dbd1;border-radius:6px;padding:16px;line-height:1.5}
table{border-collapse:collapse;width:100%;margin:20px 0;font-size:14px}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid #d2dbd1;vertical-align:top;overflow-wrap:anywhere}th{border-bottom:2px solid #24583b}.right{text-align:right;white-space:nowrap}
.totals{margin-left:auto;max-width:340px}.totals div{display:flex;justify-content:space-between;gap:20px;padding:6px 0}.total{border-top:2px solid #24583b;font-size:18px;font-weight:bold;margin-top:6px}
.checklist{border-top:1px solid #d2dbd1;margin-top:26px;padding-top:18px;font-size:14px;line-height:1.8}.warning{background:#fff6d9;border:1px solid #d9b866;padding:12px;border-radius:6px;line-height:1.5}
@media(max-width:600px){body{padding:8px}.page{padding:16px}header{flex-direction:column}.grid{grid-template-columns:1fr}th,td{padding:8px 4px;font-size:12px}}
@media print{body{background:white;padding:0}.toolbar{display:none!important}.page{border:0;border-radius:0;max-width:none;padding:.15in}header{break-inside:avoid}.grid{grid-template-columns:1fr 1fr}tr{break-inside:avoid}.totals,.checklist{break-inside:avoid}@page{margin:.35in}}
</style></head><body>
${options.embed ? '' : '<nav class="toolbar"><button onclick="window.print()">Print Packing Slip</button><a href="/admin/packing-station">Open Packing Station</a></nav>'}
<main class="page" data-packing-slip-ready="true">
<header><div><h1>Nature’s Way Soil</h1><div>Packing Slip</div><div class="muted">natureswaysoil.com</div></div>
<div class="muted"><strong>Order date:</strong> ${escapeHtml(new Date(order.created * 1000).toLocaleDateString('en-US', { timeZone: 'America/New_York' }))}<br>
<strong>Payment:</strong> ${escapeHtml(order.paymentIntentId || order.id)}<br><strong>Status:</strong> ${escapeHtml(order.status)}</div></header>
${order.warnings.map((warning) => `<p class="warning">${escapeHtml(warning)}</p>`).join('')}
<section class="grid"><div class="box"><h2>Ship To</h2><strong>${escapeHtml(order.customerName)}</strong>
${addressLines.map((line) => `<div>${escapeHtml(line)}</div>`).join('') || '<div>Shipping address not recorded. Check the Stripe order before shipping.</div>'}
${order.customerPhone ? `<div>Phone: ${escapeHtml(order.customerPhone)}</div>` : ''}
${order.customerEmail ? `<div>${escapeHtml(order.customerEmail)}</div>` : ''}</div>
<div class="box"><h2>Seller</h2><strong>Nature’s Way Soil &amp; Vermicompost LLC</strong><div>Family Farm Soil Products</div>
<div>support@natureswaysoil.com</div><p>Verify each product, size, seal, and label before shipping.</p></div></section>
<table><thead><tr><th>Qty</th><th>SKU</th><th>Product</th><th>Size</th><th class="right">Before discount</th></tr></thead>
<tbody>${rows || '<tr><td colspan="5">No merchandise items found. Verify this order before packing.</td></tr>'}</tbody></table>
<section class="totals"><div><span>Product subtotal</span><span>${escapeHtml(money(order.subtotal))}</span></div>
${order.discount ? `<div><span>Discount</span><span>−${escapeHtml(money(order.discount))}</span></div>` : ''}
<div><span>Shipping</span><span>${escapeHtml(money(order.shipping))}</span></div><div><span>Tax</span><span>${escapeHtml(money(order.tax))}</span></div>
<div class="total"><span>${order.status === 'paid' || order.status === 'succeeded' ? 'Total paid' : 'Order total'}</span><span>${escapeHtml(money(order.total))}</span></div></section>
<section class="checklist"><h2>Packing checklist</h2><div>☐ Correct products and sizes &nbsp; ☐ Caps tightened &nbsp; ☐ Seals checked &nbsp; ☐ Labels readable</div>
<p>Carrier: ____________________ &nbsp; Tracking #: ____________________</p></section></main>
${autoPrint ? '<script>addEventListener("load",()=>setTimeout(()=>print(),500))</script>' : ''}
</body></html>`;
}
