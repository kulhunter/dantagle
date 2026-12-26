import { giftImage, launchAdventure } from '../crear/play.js';

const root = document.getElementById('journey');
const key = /^#regalo=([a-f0-9]{64})$/;
const label = (tag, text, cls, parent) => {
  const element = document.createElement(tag);
  element.textContent = text;
  if (cls) element.className = cls;
  if (parent) parent.append(element);
  return element;
};
function screen(title, message, action, run) {
  const panel = document.createElement('section');
  panel.className = 'wizard';
  label('p', 'CORRESPONDENCIA PRIVADA', 'kicker', panel);
  const h = label('h1', title, '', panel);
  h.tabIndex = -1;
  const p = label('p', message, 'lead', panel);
  p.setAttribute('role', 'status');
  if (action) {
    const b = label('button', action, 'btn btn-primary', panel);
    b.type = 'button';
    b.addEventListener('click', run, { once: true });
  }
  root.replaceChildren(panel);
  h.focus({ preventScroll: true });
}
const text = (v, n, optional = false) =>
  typeof v === 'string' && v.length <= n && (optional || v.trim().length > 0);
const choices = v => Number.isInteger(v) && v >= 0 && v < 4;
function validGift(g) {
  return g?.version === 2 && text(g.from, 35) && text(g.to, 35) && text(g.occasion, 56) &&
    text(g.letter, 900) && text(g.question, 100, true) &&
    Array.isArray(g.avatars) && g.avatars.length === 2 &&
    g.avatars.every(a => a && Number.isInteger(a.color) && a.color >= 0 && a.color < 5 && choices(a.hair) && choices(a.skin)) &&
    Array.isArray(g.memories) && g.memories.length === 3 &&
    g.memories.every(m => m && text(m.title, 50) && text(m.text, 250) &&
      (m.photo === undefined || m.photo === '' || (m.photo?.length <= 165000 && !!giftImage(m.photo)))) &&
    Array.isArray(g.quiz) && g.quiz.length === 3 &&
    g.quiz.every(q => q && text(q.q, 100) && ['answer', 'wrong1', 'wrong2'].every(k => text(q[k], 65)) &&
      new Set([q.answer, q.wrong1, q.wrong2].map(a => a.trim().replace(/\s+/g, ' ').toLocaleLowerCase('es-CL'))).size === 3);
}
function unavailable() {
  screen('No encontramos esta aventura.', 'Revisa que el enlace esté completo o pídele a quien te lo envió que lo comparta de nuevo.');
}
let request;
let stopGame;
let generation = 0;
async function openLink() {
  const now = ++generation;
  request?.abort();
  stopGame?.();
  stopGame = null;
  const m = key.exec(location.hash);
  if (!m) return unavailable();
  const controller = new AbortController();
  request = controller;
  const expiry = setTimeout(() => controller.abort(), 12000);
  screen('Preparando tu viaje.', 'Estamos abriendo tu regalo. Esto puede tomar unos segundos.');
  try {
    const reply = await fetch('/api/checkout/v1/gift', {
      method: 'POST', credentials: 'omit', cache: 'no-store', redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ giftId: m[1] }), signal: controller.signal,
    });
    if (generation !== now) return;
    if ([400, 404, 410].includes(reply.status)) return unavailable();
    if (!reply.ok || !reply.headers.get('content-type')?.includes('application/json')) throw Error();
    const result = await reply.json();
    if (generation !== now) return;
    if (result?.product !== 'aventura-jugable' || !validGift(result.gift)) return unavailable();
    // This page has no store, cookies, analytics, personal social graphics or creator session.
    // Returning to the station also rechecks the live link before replaying.
    const returnToStation = finished => {
      stopGame = null;
      screen(finished ? 'Llegaste al último andén.' : 'El tren sigue aquí.',
        'Si quieres volver a empezar, tu enlace sigue siendo la puerta de entrada.',
        'Volver a jugar', openLink);
    };
    stopGame = launchAdventure(root, result.gift,
      { recipient: true, onExit: () => returnToStation(false), onFinish: () => returnToStation(true) });
  } catch {
    if (generation === now) screen('No pudimos abrir tu regalo.', 'Puede ser un problema de conexión. Intenta abrirlo de nuevo.', 'Reintentar', openLink);
  } finally {
    clearTimeout(expiry);
    if (request === controller) request = null;
  }
}
addEventListener('hashchange', openLink);
void openLink();
