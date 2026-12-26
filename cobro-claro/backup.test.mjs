import test from 'node:test';
import assert from 'node:assert/strict';
import { readBackup, writeBackup, maxBackupBytes, maxAmount } from './backup.mjs';

const sample = {
  project: 'Maqueta de ficción', client: 'Comercio de ejemplo', total: 90000,
  rows: [
    { name: 'Anticipo', amount: 40000, due: '2028-02-29', paid: 40000 },
    { name: 'Entrega', amount: 50000, due: '', paid: 32000 }
  ]
};
const wrap = (plan, options = {}) => JSON.stringify({ format:'cobro-claro', version:1, plan, ...options });

test('round trip preserves CLP, ordered milestones, calendar deadlines and partial payments', () => {
  assert.deepEqual(readBackup(writeBackup(sample)), sample);
  assert.deepEqual(readBackup(wrap({...sample,total:1})), {...sample,total:1}); // editable unbalanced draft
});
test('strict version, schema, size, row and text bounds', () => {
  const invalid = ['a', 'Proyecto;Monto', 'null', '[]', '{}', wrap(sample,{version:2}), wrap(sample,{extra:true}),
    wrap({...sample,rows:[]}), wrap({...sample,rows:Array(31).fill(sample.rows[0])}),
    wrap({...sample,project:'a'.repeat(121)}), wrap({...sample,project:0}),
    wrap({...sample,rows:[{...sample.rows[0],unexpected:1}]}),
    wrap(sample) + ' '.repeat(maxBackupBytes)];
  for (const raw of invalid) assert.throws(() => readBackup(raw), /respaldo válido/);
});
test('amounts must be integer JSON numbers and dates must exist', () => {
  for (const amount of ['100', -1, 3.5, maxAmount+1, null]) {
    assert.throws(() => readBackup(wrap({...sample,rows:[{...sample.rows[0],amount}]})));
  }
  for (const due of ['2027-02-29','2028-02-31','2026-04-31','0000-01-01','2026-15-01','2026-1-1',null]) {
    assert.throws(() => readBackup(wrap({...sample,rows:[{...sample.rows[0],due}]})));
  }
});
