const $ = id => document.getElementById(id);
const controls = ['title', 'place', 'date', 'note', 'theme'].map($);
const initial = controls.map(field => field.value);
const maxPhotos = 12;
const maxFileBytes = 12 * 1024 * 1024;
const accepted = new Set(['image/jpeg', 'image/png', 'image/webp']);
const demo = [
  ['La bahía al atardecer', 'El puerto encendió sus luces antes que nosotros.', 1],
  ['Una mesa después del brindis', 'Lo mejor de la noche pasó en la sobremesa.', 2],
  ['Dos personas bailan bajo guirnaldas', 'La última canción nunca fue la última.', 3],
];
let photos = [];
let sequence = 0;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}
function media(photo) {
  if (!photo) return node('div', 'art art-1');
  if (photo.art) {
    const art = node('div', 'art art-' + photo.art);
    art.setAttribute('role', 'img');
    art.setAttribute('aria-label', photo.name);
    return art;
  }
  const img = node('img');
  img.src = photo.url;
  img.alt = photo.caption || photo.name;
  return img;
}
function band(className, left, right) {
  const bar = node('div', className);
  bar.append(node('span', '', left), node('span', '', right));
  return bar;
}
const currentDate = () => {
  const raw = $('date').value;
  if (!raw) return '';
  const date = new Date(raw + 'T12:00:00Z');
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('es-CL', { timeZone: 'UTC', dateStyle: 'long' });
};
function drawMagazine() {
  const magazine = $('magazine');
  magazine.dataset.theme = $('theme').value;
  const title = $('title').value.trim() || 'Nuestra celebración';
  const place = $('place').value.trim();
  const note = $('note').value.trim();
  const date = currentDate();
  const cover = node('article', 'mag-page');
  const coverMedia = node('div', 'mag-cover-media');
  if (photos.length) coverMedia.append(media(photos[0]));
  else coverMedia.append(node('p', 'empty-media', 'Elige una foto para tu portada'));
  const heading = node('h3', 'mag-title');
  const words = title.split(/\s+/);
  const split = words.length > 3 ? Math.ceil(words.length * .58) : words.length;
  heading.append(document.createTextNode(words.slice(0, split).join(' ')));
  if (split !== words.length) heading.append(document.createTextNode(' '), node('em', '', words.slice(split).join(' ')));
  cover.append(band('mag-mast', 'Archivo personal', 'Vol. 01'), heading, coverMedia);
  if (photos[0]?.caption) cover.append(node('p', 'mag-caption', photos[0].caption));
  if (note) cover.append(node('p', 'mag-note', note));
  cover.append(band('mag-end', place || 'Edición especial', date || '01'));
  const pages = [cover];
  for (let index = 1; index < photos.length; index += 4) {
    const page = node('article', 'mag-page');
    const grid = node('div', 'mag-grid');
    const pageNumber = String(pages.length + 1).padStart(2, '0');
    for (const photo of photos.slice(index, index + 4)) {
      const figure = node('figure');
      const frame = node('div', 'mag-frame');
      frame.append(media(photo));
      figure.append(frame);
      if (photo.caption) figure.append(node('figcaption', '', photo.caption));
      grid.append(figure);
    }
    page.append(band('mag-mast', 'La fiesta desde todos', pageNumber),
      node('h3', 'mag-title', 'Entre fotos.'), grid, band('mag-end', 'Archivo personal', pageNumber));
    pages.push(page);
  }
  magazine.replaceChildren(...pages);
}
function render(focusId = null, action = null) {
  const list = $('photos');
  const rows = photos.map((photo, i) => {
    const row = $('photo-row').content.firstElementChild.cloneNode(true);
    row.dataset.id = String(photo.id);
    row.querySelector('.thumb').append(media(photo));
    const label = row.querySelector('label');
    const input = row.querySelector('input');
    input.id = 'caption-' + photo.id;
    label.htmlFor = input.id;
    label.textContent = (i === 0 ? 'Portada: ' : 'Foto ' + (i + 1) + ': ') + photo.name;
    input.value = photo.caption;
    input.addEventListener('input', () => { photo.caption = input.value; drawMagazine(); });
    for (const button of row.querySelectorAll('button')) {
      const action = button.dataset.action;
      const verb = { up: 'Subir', down: 'Bajar', remove: 'Quitar', cover: 'Usar de portada' }[action];
      button.setAttribute('aria-label', verb + ': ' + photo.name);
      if (action === 'cover' && i === 0) button.hidden = true;
      button.disabled = action === 'up' ? i === 0 : action === 'down' ? i === photos.length - 1 : false;
    }
    row.addEventListener('click', event => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      if (button.dataset.action === 'remove') {
        if (photo.url) URL.revokeObjectURL(photo.url);
        photos.splice(i, 1);
        render(photos[i]?.id ?? photos[i - 1]?.id, 'remove');
      } else if (button.dataset.action === 'cover') {
        if (i === 0) return;
        photos.splice(i, 1);
        photos.unshift(photo);
        render(photo.id, 'cover');
        $('status').textContent = photo.name + ' ahora es la portada.';
      } else {
        const j = i + (button.dataset.action === 'up' ? -1 : 1);
        if (j < 0 || j >= photos.length) return;
        [photos[i], photos[j]] = [photos[j], photos[i]];
        render(photo.id, button.dataset.action);
      }
    });
    return row;
  });
  list.replaceChildren(...rows);
  $('count').textContent = '(' + photos.length + '/' + maxPhotos + ')';
  $('print').disabled = photos.length === 0;
  if (focusId !== null) {
    const row = list.querySelector('[data-id="' + focusId + '"]');
    const target = row?.querySelector('button[data-action="' + action + '"]:not(:disabled):not([hidden])') ?? row?.querySelector('input');
    (target ?? $('files')).focus();
  }
  drawMagazine();
}
function reset() {
  for (const photo of photos) if (photo.url) URL.revokeObjectURL(photo.url);
  photos = demo.map(([name, caption, art]) => ({ name, caption, art, id: ++sequence }));
  controls.forEach((field, i) => { field.value = initial[i]; });
  $('status').textContent = '';
  render();
}
async function loadFile(file) {
  const src = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    // Decode once and cap output dimensions for mobile printing; retain a
    // print-quality local JPEG without holding many full camera files in memory.
    const ratio = Math.min(1, 1920 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const resized = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .91));
    if (!resized) throw new Error('No se pudo preparar la foto');
    return { id: ++sequence, name: file.name, caption: '', url: URL.createObjectURL(resized) };
  } finally {
    URL.revokeObjectURL(src);
  }
}
$('files').addEventListener('change', async event => {
  const files = [...event.target.files];
  event.target.value = '';
  if (!files.length) return;
  $('files').disabled = $('demo').disabled = true;
  $('status').textContent = 'Preparando tus fotos…';
  const selected = [];
  const skipped = [];
  const previous = photos.filter(photo => !photo.art);
  try {
    for (const file of files.slice(0, maxPhotos - previous.length)) {
      if (!accepted.has(file.type) || file.size > maxFileBytes) {
        skipped.push(file.name); continue;
      }
      try { selected.push(await loadFile(file)); } catch { skipped.push(file.name); }
    }
    const beyond = Math.max(0, files.length - (maxPhotos - previous.length));
    if (selected.length) photos = [...photos.filter(photo => !photo.art), ...selected];
    const pieces = [];
    if (selected.length) pieces.push(selected.length + (selected.length === 1 ? ' foto añadida.' : ' fotos añadidas.'));
    if (skipped.length) pieces.push('No pudimos abrir ' + skipped.length + (skipped.length === 1 ? ' foto.' : ' fotos.') + ' Revisa el formato y tamaño.');
    if (beyond) pieces.push('La revista admite hasta ' + maxPhotos + ' fotos.');
    $('status').textContent = pieces.join(' ');
    render();
  } finally {
    $('files').disabled = $('demo').disabled = false;
  }
});
for (const field of controls) field.addEventListener('input', drawMagazine);
$('demo').addEventListener('click', reset);
$('print').addEventListener('click', () => window.print());
reset();
