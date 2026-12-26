import { blank, palettes, products } from './model.js';

const KIND = 'dantagle-experience-draft';
export const MAX_BACKUP_BYTES = 750_000;
const text = (value, max) => {
  if (typeof value !== 'string' || value.length > max) throw new Error('Un campo del borrador no tiene el formato esperado.');
  return value;
};
function media(value, max, mime) {
  if (value === '') return value;
  if (typeof value !== 'string' || value.length > max || !mime.test(value)) {
    throw new Error('La foto o el audio no tienen el formato del borrador.');
  }
  return value;
}
function color(value) {
  if (!Number.isInteger(value) || value < 0 || value >= palettes.length) throw new Error('El borrador trae un color inválido.');
  return value;
}
function experience(product, source) {
  if (!Object.hasOwn(products, product) || !source || source.version !== 1) throw new Error('No se reconoce este borrador.');
  const draft = {
    ...blank(product),
    from: text(source.from, 40),
    to: text(source.to, 40),
    message: text(source.message, 900),
    photo: media(source.photo ?? '', 490_000, /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
    audio: media(source.audio ?? '', 181_000, /^data:audio\/(mpeg|mp4|ogg|webm|wav);base64,[A-Za-z0-9+/]+={0,2}$/),
  };
  if (product === 'aventura') {
    if (!Array.isArray(source.memories) || source.memories.length !== 3) throw new Error('Faltan los tres recuerdos.');
    draft.color = color(source.color);
    draft.otherColor = color(source.otherColor);
    draft.memories = source.memories.map(value => text(value, 280));
  } else {
    if (!Array.isArray(source.letters) || source.letters.length !== 5) throw new Error('Faltan las cinco cartas.');
    draft.letters = source.letters.map(letter => ({ title: text(letter?.title, 65), message: text(letter?.message, 900) }));
  }
  return draft;
}
export function encodeBackup(product, draft) {
  return JSON.stringify({ kind: KIND, version: 1, product, draft: experience(product, draft) });
}
export function decodeBackup(product, serialized) {
  if (typeof serialized !== 'string' || new TextEncoder().encode(serialized).byteLength > MAX_BACKUP_BYTES) {
    throw new Error('El archivo supera el tamaño máximo.');
  }
  let parsed;
  try { parsed = JSON.parse(serialized); } catch { throw new Error('Este archivo no es un borrador de Dan Tagle.'); }
  if (parsed?.kind !== KIND || parsed.version !== 1 || parsed.product !== product) {
    throw new Error('Este borrador no corresponde a esta experiencia.');
  }
  return experience(product, parsed.draft);
}
