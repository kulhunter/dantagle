import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readPrevisit, MAX_FICHA_LENGTH } from './previsit.mjs';

const fixture = `Hola, quisiera pedir una cotización para instalar aire acondicionado.

Comuna: Viña del Mar
Equipo: Ya tengo el equipo · Split mural, 12.000 BTU
Distancia aproximada entre unidades: Hasta 3 m aprox.
Acceso a la unidad exterior: Desde un balcón o terraza
Alimentación eléctrica (información preliminar): No lo sé; que lo revise el técnico
Visita: Quiero saber si la visita tiene costo

¿Me puedes decir qué otros datos necesitas para cotizar y si corresponde una visita?`;

test('imports three operational fields from the canonical quote request, including CRLF', () => {
  const expected = { location: 'Viña del Mar', equipment: 'Split mural, 12.000 BTU', access: 'Desde un balcón o terraza' };
  assert.deepEqual(readPrevisit(fixture), expected);
  assert.deepEqual(readPrevisit(fixture.replaceAll('\n', '\r\n')), expected);
});
test('rejects unrelated, malformed and overlong input', () => {
  assert.equal(readPrevisit('Comuna: Macul'), null);
  assert.equal(readPrevisit(fixture + '\nPrecio: $180.000'), null);
  assert.equal(readPrevisit(fixture.replace('Hasta 3 m aprox.', 'Visita mañanita')), null);
  assert.equal(readPrevisit(fixture + ' '.repeat(MAX_FICHA_LENGTH)), null);
});
test('suppresses obviously personal tokens, prices and unconfirmed access', () => {
  for (const bad of ['+56 9 9876 5432', '12.123.123-K', '$180.000', 'a@ejemplo.cl', '<img src=x>']) {
    const parsed = readPrevisit(fixture.replace('Split mural, 12.000 BTU', bad));
    assert.equal(parsed.equipment, 'Ya tengo el equipo');
  }
  assert.deepEqual(readPrevisit(fixture.replace('Viña del Mar','1234 Dirección').replace('Ya tengo el equipo · Split mural, 12.000 BTU','No lo sé todavía').replace('Desde un balcón o terraza','No lo sé')), { location: '', equipment: '', access: '' });
});
