const HEADER = 'Hola, quisiera pedir una cotización para instalar aire acondicionado.';
const FOOTER = '¿Me puedes decir qué otros datos necesitas para cotizar y si corresponde una visita?';
const MARKERS = [
  'Comuna: ', 'Equipo: ', 'Distancia aproximada entre unidades: ', 'Acceso a la unidad exterior: ',
  'Alimentación eléctrica (información preliminar): ', 'Visita: ',
];
const EQUIPMENT = new Set([
  'No lo sé todavía', 'Ya tengo el equipo', 'Necesito equipo e instalación', 'Quiero reemplazar un equipo existente',
]);
const ACCESS = new Set([
  'No lo sé', 'A nivel de piso', 'Desde un balcón o terraza', 'Fachada, techo u otro acceso elevado', 'Otro acceso o por confirmar',
]);
const DISTANCE = new Set([
  'No lo sé', 'Hasta 3 m aprox.', 'Más de 3 m y hasta 5 m aprox.', 'Más de 5 m y hasta 10 m aprox.', 'Más de 10 m aprox.',
]);
const POWER = new Set([
  'No lo sé; que lo revise el técnico', 'Veo un punto eléctrico cerca, sin verificar',
  'No identifico un punto eléctrico cerca', 'El técnico ya revisó ese punto',
]);
const VISIT = new Set([
  'Primero quiero conversar con el técnico', 'Sí, quiero coordinar una visita', 'Quiero saber si la visita tiene costo', 'Ya tengo una visita coordinada',
]);
export const MAX_FICHA_LENGTH = 1800;
const SENSITIVE = /[@$]|\b(?:rut|tel[eé]fono|clp|contacto|direcci[oó]n|whatsapp|precio|https?)\b|\b\d{1,2}(?:\.\d{3}){2}-[\dKk]|\b\d{7,8}-[\dKk]|(?:\d[ ()+.\-]*){7,}\d/iu;

/** Parse only the site's own generated message, never generic client prose. */
export function readPrevisit(text) {
  if (typeof text !== 'string' || text.length > MAX_FICHA_LENGTH) return null;
  const lines = text.replace(/\r\n/g, '\n').trim().split('\n');
  if (lines.length !== 10 || lines[0] !== HEADER || lines[1] || lines[8] || lines[9] !== FOOTER) return null;
  const values = MARKERS.map((marker, i) => lines[i + 2].startsWith(marker) ? lines[i + 2].slice(marker.length).trim() : '');
  if (values.some(v => !v || /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(v))) return null;
  const [commune, equipmentLine, distance, access, power, visit] = values;
  const [selection, model = '', ...remaining] = equipmentLine.split(' · ');
  if (!EQUIPMENT.has(selection) || remaining.length || !ACCESS.has(access) || !DISTANCE.has(distance) ||
      !POWER.has(power) || !VISIT.has(visit)) return null;
  const location = commune !== 'Por indicar' && commune.length <= 50 && /^[\p{L}\p{M} .'-]+$/u.test(commune) && !SENSITIVE.test(commune)
    ? commune : '';
  const usableModel = model && model.length <= 90 && /^[\p{L}\p{M}\d .,()\/'°+-]+$/u.test(model) && !SENSITIVE.test(model) ? model : '';
  const equipment = usableModel || (selection === 'No lo sé todavía' ? '' : selection);
  return {
    location,
    equipment,
    access: access === 'No lo sé' || access === 'Otro acceso o por confirmar' ? '' : access,
  };
}
