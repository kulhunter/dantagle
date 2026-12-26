'use strict';
const form = document.getElementById('form');
const field = id => document.getElementById(id);
const preview = field('preview');
const status = field('status');
const oneLine = value => value.replace(/[\r\n\t]/g, ' ').trim().replace(/\s{2,}/g, ' ');
const value = id => oneLine(field(id).value);

const guidance = field('guidance');
const formatList = new Intl.ListFormat('es-CL', { style: 'long', type: 'conjunction' });

function nextStep() {
  const choices = ['distancia', 'acceso', 'electricidad'].map(id => field(id).selectedOptions[0].dataset);
  const review = choices.map(option => option.review).filter(Boolean);
  const check = choices.map(option => option.check).filter(Boolean);
  const visit = field('visita').selectedOptions[0].dataset.visit;
  const reasons = review.length ? ' Motivos: ' + formatList.format(review) + '.' : '';
  if (visit === 'scheduled') {
    const points = [...review, ...check];
    return 'Si ya tienes visita, envía la ficha antes.' +
      (points.length ? ' Pide que revisen: ' + formatList.format(points) + '.' : ' Pide que confirmen el recorrido y el acceso en terreno.');
  }
  const cost = visit === 'price' ? ' Pregunta cuánto cuesta antes de coordinar.' : '';
  if (review.length) return 'Conviene preguntar por una visita antes de cerrar la cotización.' + reasons + cost;
  if (visit === 'request') return 'Comparte la ficha para coordinar la visita con tu técnico.' + (check.length ? ' Aún falta confirmar: ' + formatList.format(check) + '.' : '');
  if (check.length) return 'Puedes partir por mensaje. Pide confirmar: ' + formatList.format(check) + '.' + (cost || ' El técnico te dirá si hace falta ir.');
  return 'Puedes partir con una cotización preliminar por mensaje. El técnico te dirá si necesita confirmar algo en terreno.' + cost;
}

function update() {
  field('comuna').setCustomValidity('');
  status.textContent = '';
  const message = [
    'Hola, quisiera pedir una cotización para instalar aire acondicionado.',
    '',
    'Comuna: ' + (value('comuna') || 'Por indicar'),
    'Equipo: ' + value('equipo') + (value('modelo') ? ' · ' + value('modelo') : ''),
    'Distancia aproximada entre unidades: ' + value('distancia'),
    'Acceso a la unidad exterior: ' + value('acceso'),
    'Alimentación eléctrica (información preliminar): ' + value('electricidad'),
    'Visita: ' + value('visita'),
    '',
    '¿Me puedes decir qué otros datos necesitas para cotizar y si corresponde una visita?',
  ];
  preview.value = message.join('\n');
  const suggestion = nextStep();
  if (guidance.textContent !== suggestion) guidance.textContent = suggestion;
  field('guidance-box').hidden = false;
}
function ready() {
  const comuna = field('comuna');
  comuna.setCustomValidity(value('comuna') ? '' : 'Escribe la comuna del lugar donde quieres instalar el equipo.');
  return form.reportValidity();
}
form.addEventListener('input', update);
form.addEventListener('change', update);
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!ready()) return;
  try {
    await navigator.clipboard.writeText(preview.value);
    status.textContent = 'Ficha copiada. Abre WhatsApp y pégala en el chat que tú decidas.';
  } catch {
    preview.focus();
    preview.select();
    preview.setSelectionRange(0, preview.value.length);
    status.textContent = 'No se pudo copiar automáticamente. Copia el texto seleccionado o descarga la ficha.';
  }
});
field('download').addEventListener('click', () => {
  if (!ready()) return;
  const file = new Blob([preview.value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ficha-previsita-aire-acondicionado.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  status.textContent = 'Descarga solicitada. Si tu navegador abre una vista previa, usa su menú para guardar el texto.';
});
field('example').addEventListener('click', () => {
  if ((value('comuna') || value('modelo') || Array.from(form.querySelectorAll('select')).some(el => el.selectedIndex !== 0))
    && !window.confirm('¿Reemplazar la ficha actual por un ejemplo ficticio?')) return;
  field('comuna').value = 'Macul';
  field('equipo').selectedIndex = 1;
  field('modelo').value = 'Split mural, 12.000 BTU';
  field('distancia').selectedIndex = 1;
  field('acceso').selectedIndex = 2;
  field('electricidad').selectedIndex = 0;
  field('visita').selectedIndex = 2;
  update();
  status.textContent = 'Ejemplo ficticio cargado. Ajusta los datos antes de compartir.';
});
field('clear').addEventListener('click', () => {
  form.reset();
  update();
  field('comuna').focus();
});
update();

const invite = field('invite');
const copyInvite = field('copy-invite');
copyInvite.addEventListener('click', async () => {
  const inviteStatus = field('invite-status');
  try {
    await navigator.clipboard.writeText(invite.value);
    inviteStatus.textContent = 'Invitación copiada. Pégala en el chat que tú elijas.';
  } catch {
    invite.focus();
    invite.select();
    invite.setSelectionRange(0, invite.value.length);
    inviteStatus.textContent = 'Copia el mensaje seleccionado y pégalo en el chat que tú elijas.';
  }
});
copyInvite.hidden = false;
