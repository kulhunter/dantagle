import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blank, demo } from './model.js';
import { encodeBackup, decodeBackup, MAX_BACKUP_BYTES } from './draft-backup.js';

test('both editors round-trip drafts, including private media, without extra keys', () => {
  for (const product of ['aventura','abrelo-cuando']) {
    const draft = { ...demo(product), photo: 'data:image/png;base64,YQ==', audio: 'data:audio/mpeg;base64,Yg==' };
    assert.deepEqual(decodeBackup(product, encodeBackup(product, { ...draft, unexpected: 'ignore' })), draft);
    assert.deepEqual(decodeBackup(product, encodeBackup(product, blank(product))), blank(product));
  }
});
test('product mismatch, malformed/oversized input, unexpected media and arrays are rejected', () => {
  assert.throws(() => decodeBackup('aventura', encodeBackup('abrelo-cuando', demo('abrelo-cuando'))));
  assert.throws(() => decodeBackup('aventura', '['));
  assert.throws(() => decodeBackup('aventura', 'x'.repeat(MAX_BACKUP_BYTES + 1)));
  assert.throws(() => encodeBackup('aventura', { ...demo('aventura'), photo: 'https://example.invalid/image.png' }));
  assert.throws(() => encodeBackup('aventura', { ...demo('aventura'), color: '9' }));
  assert.throws(() => encodeBackup('abrelo-cuando', { ...demo('abrelo-cuando'), letters: [] }));
});
