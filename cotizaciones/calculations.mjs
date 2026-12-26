export const IVA = 19;
const MAX_PRICE = 999_999_999;
export function positivePrice(value) {
  const s = value.trim();
  if (!/^(?:\d{1,9}|\d{1,3}(?:\.\d{3}){1,2})$/.test(s)) return null;
  const n = Number(s.replaceAll('.', ''));
  return n <= MAX_PRICE ? n : null;
}
export function hundredths(value, max) {
  const s = value.trim();
  if (!/^\d{1,5}(?:[,.]\d{1,2})?$/.test(s)) return null;
  const [integer, decimal = ''] = s.split(/[,.]/);
  const n = Number(integer) * 100 + Number(decimal.padEnd(2, '0'));
  return n <= max ? n : null;
}
export function compute(lines, discount, vat) {
  const rows = lines.map(row => ({ ...row, total: Math.floor((row.qty * row.price + 50) / 100) }));
  const subtotal = rows.filter(row => !row.optional).reduce((sum, row) => sum + row.total, 0);
  const rebate = Number((BigInt(subtotal) * BigInt(discount) + 5000n) / 10000n);
  const net = subtotal - rebate;
  const tax = vat ? Math.floor((net * IVA + 50) / 100) : 0;
  return { rows, subtotal, rebate, net, tax, total: net + tax };
}
