import { readPrevisit } from './previsit.mjs';
import { compute, hundredths, positivePrice } from './calculations.mjs';

const $ = id => document.getElementById(id);
const form = $('quote');
const input = name => form.elements.namedItem(name);
const value = name => input(name).value.trim();
const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
const units = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const money = value => clp.format(value);
const formatDate = value => value ? date.format(new Date(value + 'T00:00:00Z')) : '';
const fields = ['business', 'customer', 'contact', 'folio', 'issued', 'expires', 'equipment', 'location', 'access', 'included', 'notes'];
let logoVersion = 0;

function today() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}
function renumber() {
  const lines = Array.from($('lines').children);
  lines.forEach((el, i) => {
    for (const [cls, name] of [['name', 'Descripción'], ['qty', 'Cantidad'], ['price', 'Unitario CLP'], ['optional', 'Opcional']]) {
      el.querySelector('.item-' + cls).setAttribute('aria-label', name + ' ítem ' + (i + 1));
    }
    el.querySelector('.remove').setAttribute('aria-label', 'Quitar ítem ' + (i + 1));
  });
  $('add-line').disabled = lines.length >= 30;
  document.querySelectorAll('[data-preset]').forEach(btn => { btn.disabled = lines.length >= 30; });
}
function addLine(name = '', qty = '1', price = '', optional = false, focus = false) {
  if ($('lines').childElementCount >= 30) return;
  const node = $('line-template').content.firstElementChild.cloneNode(true);
  node.querySelector('.item-name').value = name;
  node.querySelector('.item-qty').value = qty;
  node.querySelector('.item-price').value = price;
  node.querySelector('.item-optional').checked = optional;
  $('lines').append(node);
  node.querySelector('.remove').addEventListener('click', () => {
    node.remove();
    if (!$('lines').childElementCount) addLine();
    renumber(); render(); $('add-line').focus();
  });
  renumber();
  if (focus) node.querySelector(name ? '.item-price' : '.item-name').focus();
}
function read() {
  const data = Object.fromEntries(fields.map(name => [name, value(name)]));
  const issues = [];
  function check(ok, el, msg) { if (!ok) issues.push([el, msg]); }
  check(data.business, input('business'), 'Completa el nombre de tu negocio.');
  check(data.customer, input('customer'), 'Completa el nombre del cliente.');
  check(data.issued, input('issued'), 'Indica la fecha de emisión.');
  check(!data.issued || !data.expires || data.expires >= data.issued, input('expires'), 'La vigencia no puede terminar antes de la emisión.');
  const discount = data.discount = hundredths(value('discount') || '0', 10000);
  check(discount !== null, input('discount'), 'Ingresa un descuento entre 0 y 100 con hasta dos decimales.');
  if (data.included) check(hundredths(data.included, 999999) !== null, input('included'), 'Revisa los metros incluidos.');
  const lines = [];
  for (const el of $('lines').children) {
    const [name, qty, price, opt] = ['name', 'qty', 'price', 'optional'].map(cls => el.querySelector('.item-' + cls));
    if (!name.value.trim() && !price.value.trim()) continue;
    const q = hundredths(qty.value, 999999);
    const p = positivePrice(price.value);
    const desc = name.value.trim();
    check(desc, name, 'Escribe la descripción del ítem.');
    check(q !== null && q > 0, qty, 'Ingresa una cantidad mayor a 0 con hasta dos decimales.');
    check(p !== null, price, 'Ingresa un precio entero en CLP, como 25.000. Usa 0 para un ítem incluido.');
    if (desc && q !== null && q > 0 && p !== null) lines.push({ name: desc, qty: q, price: p, optional: opt.checked });
  }
  check(lines.some(l => !l.optional), $('lines').querySelector('.item-name'), 'Agrega al menos un ítem que sí esté incluido.');
  data.vat = input('vat').checked;
  data.scope = [
    data.equipment && 'Equipo: ' + data.equipment,
    data.location && 'Ubicación: ' + data.location,
    data.access && 'Acceso: ' + data.access,
    data.included && 'Cañería incluida en el servicio base: ' + data.included + ' m',
  ].filter(Boolean);
  return { ...data, ...compute(lines, discount ?? 0, data.vat), issues };
}
function write(id, value) { $(id).textContent = value; }
function show(id, visible) { $(id).hidden = !visible; }
function render() {
  const q = read();
  write('doc-business', q.business || 'Tu empresa');
  write('doc-contact', q.contact); show('doc-contact', q.contact);
  write('doc-customer', q.customer || 'Nombre del cliente');
  write('doc-folio', q.folio); show('doc-folio', q.folio);
  write('doc-issued', formatDate(q.issued) || '—');
  write('doc-expires', formatDate(q.expires)); show('expires-block', q.expires);
  write('doc-scope', q.scope.join('\n')); show('scope-block', q.scope.length);
  write('doc-notes', q.notes); show('notes-block', q.notes);
  const body = $('doc-lines');
  const optional = $('doc-optional');
  body.replaceChildren(); optional.replaceChildren();
  for (const row of q.rows) {
    if (row.optional) {
      const li = document.createElement('li');
      li.textContent = row.name + ' · ' + units.format(row.qty / 100) + ' × ' + money(row.price) + ' = ' + money(row.total) + (q.vat ? ' neto' : '');
      optional.append(li); continue;
    }
    const tr = body.insertRow();
    for (const val of [row.name, units.format(row.qty / 100), money(row.price), money(row.total)]) tr.insertCell().textContent = val;
  }
  if (!body.rows.length) {
    const cell = body.insertRow().insertCell(); cell.colSpan = 4; cell.className = 'empty';
    cell.textContent = 'Agrega un ítem incluido para verlo aquí.';
  }
  show('optional-block', optional.childElementCount);
  write('doc-subtotal', money(q.subtotal)); write('doc-discount', '−' + money(q.rebate)); show('discount-block', q.rebate);
  write('doc-vat', money(q.tax)); show('vat-block', q.vat);
  write('doc-total', money(q.total));
  write('tax-status', q.vat ? 'IVA incluido en el total' : 'Sin IVA agregado');
}
function clearStatus() {
  show('form-error', false); show('copy-status', false); show('copy-fallback', false);
}
function requireValid() {
  clearStatus();
  const q = read();
  if (!q.issues.length) return q;
  const [element, problem] = q.issues[0];
  write('form-error', problem); show('form-error', true); element.focus(); return null;
}
function reset() {
  logoVersion++;
  form.reset(); $('previsit-status').textContent = ''; input('issued').value = today();
  $('doc-logo').removeAttribute('src'); show('doc-logo', false);
  $('lines').replaceChildren(); addLine(); clearStatus(); render();
}
const previsitText = $('previsit-text');
const previsitStatus = $('previsit-status');
previsitText.addEventListener('input', () => { previsitStatus.textContent = ''; });
$('apply-previsit').addEventListener('click', () => {
  const incoming = readPrevisit(previsitText.value);
  if (!incoming) {
    previsitStatus.textContent = 'No reconocimos la ficha. Pega el mensaje completo de la herramienta de previsita, sin agregar otros textos.';
    return;
  }
  const names = { location: 'ubicación/comuna', equipment: 'equipo', access: 'acceso' };
  const added = [];
  const kept = [];
  for (const [field, label] of Object.entries(names)) {
    if (!incoming[field]) continue;
    if (value(field)) kept.push(label);
    else {
      input(field).value = incoming[field];
      added.push(label);
    }
  }
  const sentence = added.length ? 'Importé: ' + added.join(', ') + '.' : 'No había datos nuevos para importar.';
  previsitStatus.textContent = sentence + (kept.length ? ' Conservé lo ya escrito en: ' + kept.join(', ') + '.' : '');
  previsitText.value = '';
  render();
});
form.addEventListener('input', () => { clearStatus(); render(); });
form.noValidate = true;
form.addEventListener('submit', event => {
  event.preventDefault();
  if (requireValid()) window.print();
});
$('clear').addEventListener('click', () => {
  if (window.confirm('¿Limpiar la cotización actual?')) reset();
});
$('add-line').addEventListener('click', () => { addLine('', '1', '', false, true); render(); });
document.querySelectorAll('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
  addLine(btn.dataset.preset, '1', '', false, true); render();
}));
$('example').addEventListener('click', () => {
  if (value('business') || value('customer') || value('notes') || Array.from($('lines').querySelectorAll('.item-name')).some(el => el.value)) {
    if (!window.confirm('¿Reemplazar lo que editaste con los datos ficticios del ejemplo?')) return;
  }
  reset(); $('lines').replaceChildren();
  const data = { business: 'Clima Norte · Ejemplo', customer: 'Cliente de ejemplo', contact: 'ventas@example.com', folio: 'EJ-001',
    equipment: 'Split mural de 12.000 BTU, aportado por el cliente', location: 'Macul, Santiago', included: '3',
    access: 'Terraza accesible; por confirmar en visita', notes: 'Precios ilustrativos. El alcance y las condiciones se confirman antes de comenzar. No incluye obras eléctricas.' };
  for (const [key, val] of Object.entries(data)) input(key).value = val;
  input('vat').checked = true; input('discount').value = '5';
  addLine('Instalación base', '1', '105.000'); addLine('Cañería adicional (m)', '2,5', '10.000');
  addLine('Kit de materiales', '1', '8.500'); addLine('Visita técnica por separado', '1', '20.000', true);
  render(); $('editor').scrollIntoView({ block: 'start' });
});
$('copy').addEventListener('click', async () => {
  const q = requireValid(); if (!q) return;
  const message = [
    'Cotización de aire acondicionado' + (q.folio ? ' · ' + q.folio : ''), q.business + ' para ' + q.customer,
    'Emisión: ' + formatDate(q.issued) + (q.expires ? ' · Válida hasta: ' + formatDate(q.expires) : ''),
    '', ...q.scope, '', ...q.rows.filter(row => !row.optional).map(row => '• ' + row.name + ' × ' + units.format(row.qty / 100) + ': ' + money(row.total)),
    ...(q.rebate ? ['Descuento: −' + money(q.rebate)] : []), ...(q.vat ? ['IVA (19%): ' + money(q.tax)] : []),
    'Total: ' + money(q.total) + ' CLP (' + (q.vat ? 'IVA incluido' : 'sin IVA agregado') + ')',
    ...q.rows.filter(row => row.optional).map(row => 'Opcional, no incluido: ' + row.name + ' × ' + units.format(row.qty / 100) + ' · ' + money(row.total) + (q.vat ? ' neto' : '')),
    q.notes && 'Condiciones: ' + q.notes, q.contact && 'Contacto: ' + q.contact,
  ].filter((v, i, all) => v || (i && all[i - 1])).join('\n');
  try { await navigator.clipboard.writeText(message); write('copy-status', 'Resumen copiado. Pégalo en WhatsApp cuando quieras.'); }
  catch {
    const box = $('copy-fallback'); box.value = message; show('copy-fallback', true); box.focus(); box.select();
    write('copy-status', 'El navegador no permitió copiar automáticamente. Copia el texto seleccionado.');
  }
  show('copy-status', true);
});
$('logo').addEventListener('change', async () => {
  const version = ++logoVersion;
  const file = $('logo').files[0];
  const logo = $('doc-logo');
  logo.removeAttribute('src'); show('doc-logo', false);
  if (!file) return;
  const reject = () => {
    write('form-error', 'Elige una imagen PNG, JPG o WebP válida de hasta 2 MB.');
    show('form-error', true); $('logo').value = '';
  };
  if (file.size > 2_000_000 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { reject(); return; }
  const reader = new FileReader();
  reader.onerror = () => { if (version === logoVersion) reject(); };
  reader.onload = async () => {
    if (version !== logoVersion) return;
    const image = new Image(); image.src = String(reader.result);
    try {
      await image.decode();
      if (version === logoVersion) { logo.src = image.src; show('doc-logo', true); }
    } catch { if (version === logoVersion) reject(); }
  };
  reader.readAsDataURL(file);
});
reset();
