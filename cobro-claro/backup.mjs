export const maxBackupBytes = 64 * 1024;
export const maxAmount = 999999999999;
const format = 'cobro-claro';
const invalid = () => new Error('El archivo no tiene el formato de un respaldo válido de Cobro Claro.');
const exact = (value, keys) => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const text = value => typeof value === 'string' && value.length <= 120;
const amount = value => Number.isSafeInteger(value) && value >= 0 && value <= maxAmount;
function date(value) {
  if (value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function readBackup(raw) {
  if (typeof raw !== 'string' || new TextEncoder().encode(raw).byteLength > maxBackupBytes) throw invalid();
  let data;
  try { data = JSON.parse(raw); } catch { throw invalid(); }
  if (!exact(data, ['format', 'version', 'plan']) || data.format !== format || data.version !== 1) throw invalid();
  const p = data.plan;
  if (!exact(p, ['project', 'client', 'total', 'rows']) || !text(p.project) || !text(p.client) ||
      !amount(p.total) || !Array.isArray(p.rows) || p.rows.length < 1 || p.rows.length > 30) throw invalid();
  const rows = p.rows.map(r => {
    if (!exact(r, ['name', 'amount', 'due', 'paid']) || !text(r.name) || !amount(r.amount) ||
        !amount(r.paid) || !date(r.due)) throw invalid();
    // Preserve editable drafts, including under/over allocation or abonos; existing UI flags discrepancies.
    return { name: r.name, amount: r.amount, due: r.due, paid: r.paid };
  });
  return { project: p.project, client: p.client, total: p.total, rows };
}

export function writeBackup(plan) {
  const raw = JSON.stringify({ format, version: 1, plan }, null, 2) + '\n';
  readBackup(raw);
  return raw;
}
