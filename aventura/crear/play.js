const scenes = [
  { number: '01', name: 'Ruta de señales', subtitle: 'Reabre la ruta' },
  { number: '02', name: 'Cabina de radio', subtitle: 'Prueba de sintonía' },
  { number: '03', name: 'Cielo de bolsillo', subtitle: 'Reconecta las estrellas' },
  { number: '04', name: 'Último andén', subtitle: 'Una carta por abrir' }
];
const stations = [
  { glyph: '✶', name: 'Lucero', note: 'Enciende la primera señal' },
  { glyph: '◇', name: 'Puente', note: 'Cruza el río nocturno' },
  { glyph: '▰', name: 'Mirador', note: 'Llega al extremo de la línea' }
];
const stationOrder = [2, 0, 1];
const memoryDeck = [
  { id: '01-a', pair: 0, symbol: '✶' }, { id: '02-a', pair: 1, symbol: '◇' },
  { id: '03-a', pair: 2, symbol: '▰' }, { id: '02-b', pair: 1, symbol: '◇' },
  { id: '01-b', pair: 0, symbol: '✶' }, { id: '03-b', pair: 2, symbol: '▰' }
];
const colors = ['#ee776b','#75cdb4','#b5a0f2','#eeb25d','#83a8ed','#ed9dc6'];
const skinTones=['#f0c3a4','#d49b78','#a97152','#714631'];
const str = (v, limit = 500) => typeof v === 'string' ? v.trim().slice(0, limit) : '';
export function giftImage(value) {
  if (typeof value !== 'string' || value.length > 1200000) return '';
  return /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value) ? value : '';
}
const demoMemories = [
  { title: 'La primera caminata', text: 'Íbamos a dar una vuelta corta y nos quedamos conversando hasta que encendieron todas las luces.' },
  { title: 'La ventana del tren', text: 'Inventamos nombres para cada pueblo que pasaba por la ventana.' },
  { title: 'Un plan sin mapa', text: 'Perdernos terminó siendo nuestra parte favorita del día.' }
];
const demoQuiz = [
  { q: '¿Qué se supone que iba a durar poco?', answer: 'Una caminata', wrong1: 'Una siesta', wrong2: 'Una canción' },
  { q: '¿De dónde inventamos nombres?', answer: 'De los pueblos', wrong1: 'De los trenes', wrong2: 'De las estrellas' },
  { q: '¿Qué terminó siendo nuestra parte favorita?', answer: 'Perdernos', wrong1: 'Llegar primero', wrong2: 'Medir el tiempo' }
];
export const adventureDemo = Object.freeze({
  from: 'Alex', to: 'Sofi', occasion: 'Porque sí',
  avatars: [{ color: 0 }, { color: 1 }], memories: demoMemories, quiz: demoQuiz,
  letter: 'Si pudiera volver al primer día, volvería a elegir el mismo camino contigo. Gracias por las vueltas largas, por inventar historias y por hacer que incluso perderse se sienta como llegar.',
  question: '¿Tomamos otra ruta juntos?'
});
export function prepareAdventure(input = {}) {
  if (!input || typeof input !== 'object') input = {};
  const memories = demoMemories.map((fallback, i) => {
    const raw = Array.isArray(input.memories) ? input.memories[i] || {} : {};
    return { title: str(raw.title, 80) || fallback.title, text: str(raw.text, 500) || fallback.text, photo: giftImage(raw.photo) };
  });
  const quiz = demoQuiz.map((fallback, i) => {
    const raw = Array.isArray(input.quiz) ? input.quiz[i] || {} : {};
    const q = str(raw.q, 140), a = str(raw.answer, 100);
    const b = str(raw.wrong1, 100), c = str(raw.wrong2, 100);
    return q && a && b && c && new Set([a,b,c].map(v => v.toLocaleLowerCase('es'))).size === 3
      ? { q, answer: a, wrong1: b, wrong2: c }
      : { ...fallback };
  });
  return { from: str(input.from, 42) || 'Alex', to: str(input.to, 42) || 'Sofi',
    occasion: str(input.occasion, 56), avatars: [0,1].map(i => {
      const a = Array.isArray(input.avatars) ? input.avatars[i] : null;
      const n = a?.color;
      return colors[Number.isInteger(n) && n >= 0 && n < colors.length ? n : i];
    }),
    avatarDetails: [0,1].map(i=>{const a=Array.isArray(input.avatars)?input.avatars[i]:null;return {hair:Number.isInteger(a?.hair)&&a.hair>=0&&a.hair<=3?a.hair:i, skin:skinTones[a?.skin]||skinTones[i+1]};}),
    memories, quiz, letter: str(input.letter, 1800) || adventureDemo.letter,
    question: str(input.question, 160) };
}
export function launchAdventure(root, data, { onExit = () => {}, onFinish = () => {}, onReview = null, onEvent = () => {}, demo = false, recipient = false } = {}) {
  const gift = prepareAdventure(data);
  let disposed = false, started = false, finished = false, phase = 0;
  let stamps = 0, questionIndex = 0, tries = new Set(), selected = null;
  let opened = [], matched = new Set(), moves = 0, letterOpen = false, replied = false;
  let shownMemory = null;
  const initialScroll = () => root.scrollIntoView?.({ block: 'start' });
  const detach = () => {
    if (disposed) return;
    disposed = true;
    if (document.fullscreenElement===root) document.exitFullscreen?.().catch(()=>{});
    root.replaceChildren();
  };
  function emit(type) {
    try { onEvent(type, type === 'game_finished' ? {} : { stage: phase + 1 }); } catch { /* optional hooks cannot stop a chapter */ }
  }
  const E = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  function button(label, fn, cls = 'btn btn-ghost') {
    const el = E('button', cls, label);
    el.type = 'button';
    el.addEventListener('click', () => { if (!disposed) fn(el); });
    return el;
  }
  function heading(tag, txt, cls) {
    const el = E(tag, cls, txt);
    el.tabIndex = -1;
    return el;
  }
  function focus(el, scroll = false) {
    if (!el || disposed) return;
    if (scroll) initialScroll();
    el.focus({ preventScroll: !scroll });
  }
  function avatar(name, color, detail) {
    const wrap=E('span','game-crew-member');
    const token=E('span','avatar-preview game-avatar');
    token.style.setProperty('--avatar-color',color);
    token.style.setProperty('--avatar-skin',detail.skin);
    token.dataset.hair=String(detail.hair);token.setAttribute('aria-hidden','true');
    token.append(E('span','avatar-hair'),E('span','avatar-face'),E('span','avatar-shirt'));
    wrap.append(token,E('span','game-crew-name',name));return wrap;
  }
  function shell() {
    const view = E('section', 'game-scene');
    view.dataset.stage = started ? String(phase + 1) : '0';
    const top = E('div', 'game-top');
    top.append(E('p', 'kicker', demo ? 'VIAJE DE MUESTRA / SIN CUENTA' : recipient ? 'TU AVENTURA / REGALO PRIVADO' : 'VISTA PREVIA / REGALO PERSONALIZADO'));
    const tools=E('div','game-tools');
    if (!demo && onReview) tools.append(button('Envío y activación',()=>{detach();onReview();}));
    if (document.fullscreenEnabled && root.requestFullscreen) {
      const toggle=button(document.fullscreenElement===root?'Reducir pantalla':'Pantalla completa',async el=>{
        try { if(document.fullscreenElement===root)await document.exitFullscreen();else await root.requestFullscreen();
          el.textContent=document.fullscreenElement===root?'Reducir pantalla':'Pantalla completa';
        } catch { el.textContent='Pantalla completa no disponible'; }
      });tools.append(toggle);
    }
    tools.append(button('Salir', () => { detach(); if(document.fullscreenElement===root)document.exitFullscreen?.().catch(()=>{}); onExit(); }));top.append(tools);
    view.append(top);
    const strip = E('ol', 'game-progress');
    strip.setAttribute('aria-label', 'Capítulos');
    scenes.forEach((s, i) => {
      const li = E('li', i < phase ? 'is-complete' : '', s.number + ' · ' + s.name);
      if (i === phase && started) li.setAttribute('aria-current', 'step');
      strip.append(li);
    });
    view.append(strip);
    root.replaceChildren(view);
    return view;
  }
  function intro() {
    const view = shell(), hero = E('div', 'game-intro');
    hero.append(E('div', 'game-orbit', '·      ✦      ·'));
    const title = heading('h1', gift.to + ' y ' + gift.from + ': turno de noche');
    hero.append(title);
    const crew = E('div', 'game-crew');
    crew.append(avatar(gift.to,gift.avatars[1],gift.avatarDetails[1]), E('span','game-crew-cross','×'), avatar(gift.from,gift.avatars[0],gift.avatarDetails[0]));
    hero.append(crew, E('p', '', 'Una línea nocturna, tres recuerdos y una carta que sólo aparece al final. Empieza en el primer andén.'));
    if (gift.occasion) hero.append(E('p', 'game-tag', gift.occasion));
    hero.append(button('Comenzar el viaje', () => { started = true; emit('stage_started'); render(true); }, 'btn btn-primary'));
    view.append(hero);
    focus(title, true);
  }
  function render(scroll = false) {
    if (disposed) return;
    const view = shell();
    const s = scenes[phase];
    const title = heading('h1', s.name);
    view.append(E('p', 'kicker', 'CAPÍTULO ' + s.number + ' / ' + s.subtitle), title);
    const board = E('div', 'game-board');
    view.append(board);
    function prompt(text) { board.append(E('p', 'game-prompt', text)); }
    function status(text) {
      const el = E('p', 'game-status', text);
      el.setAttribute('role', 'status');
      board.append(el);
      return el;
    }
    function advance() {
      emit('stage_completed');
      phase++;
      shownMemory = null;
      emit('stage_started');
      render(true);
    }
    function memory(index) {
      const m = gift.memories[index];
      if (!m) return;
      const container = E('aside', 'game-memory');
      container.append(E('p', 'kicker', 'RECUERDO ' + String(index + 1).padStart(2, '0')), E('h2', '', m.title));
      if (m.photo) {
        const img = E('img', 'game-photo');
        img.alt = 'Foto del recuerdo';
        img.src = m.photo;
        img.decoding = 'async';
        container.append(img);
      }
      container.append(E('p', '', m.text));
      board.append(container);
    }
    if (phase === 0) {
      prompt('En el mapa de servicio, la línea va de Lucero a Puente y termina en Mirador. Activa sus tres señales en ese orden.');
      const route = E('div', 'game-route');
      route.setAttribute('aria-label', 'Orden de la ruta: Lucero, Puente, Mirador');
      for (const station of stations) route.append(E('span', '', station.glyph + ' ' + station.name));
      board.append(route);
      const choices = E('div', 'game-choices game-signals');
      board.append(choices);
      const message = status(stamps + ' de 3 señales activadas.');
      for (const i of stationOrder) {
        const { glyph, name } = stations[i];
        const control = button(glyph + ' ' + name, () => {
          if (i !== stamps) {
            message.textContent = 'Aún no: la siguiente señal está en ' + stations[stamps].name + '. Tu avance se conserva.';
            return;
          }
          shownMemory = stamps;
          stamps++;
          render();
          focus(root.querySelector(stamps === 3 ? '[data-action="advance"]' : '[data-station="' + stamps + '"]'));
        }, 'btn game-choice');
        control.disabled = i < stamps;
        control.dataset.station = String(i);
        choices.append(control);
      }
      if (shownMemory !== null) memory(shownMemory);
      if (stamps === 3) {
        const next = button('Entrar a la cabina de radio', advance, 'btn btn-primary');
        next.dataset.action = 'advance';
        board.append(next);
      }
    } else if (phase === 1) {
      if (questionIndex === gift.quiz.length) {
        prompt('Sintonía completa. Las tres frecuencias coinciden.');
        board.append(button('Abrir el cielo de bolsillo', advance, 'btn btn-primary'));
      } else {
        const q = gift.quiz[questionIndex];
        prompt('Frecuencia ' + (questionIndex + 1) + ' de ' + gift.quiz.length);
        board.append(E('h2', 'game-question', q.q));
        const answers = [q.wrong1, q.answer, q.wrong2];
        const offset = questionIndex % 3;
        const choices = E('div', 'game-choices');
        board.append(choices);
        const message = status('Prueba una de las tres respuestas.');
        answers.forEach((_, i) => {
          const id = (i + offset) % answers.length;
          const b = button(answers[id], () => {
            if (selected !== null) return;
            if (id !== 1) {
              tries.add(id);
              b.disabled = true;
              message.textContent = 'Esa frecuencia no abre la siguiente. Prueba otra.';
              focus(Array.from(choices.querySelectorAll('button')).find(x => !x.disabled));
              return;
            }
            selected = id;
            message.textContent = 'Señal correcta.';
            for (const control of choices.querySelectorAll('button')) control.disabled = true;
            const go = button(questionIndex + 1 === gift.quiz.length ? 'Cerrar la prueba de radio' : 'Siguiente frecuencia', () => {
              questionIndex++;
              selected = null;
              tries = new Set();
              render();
              focus(root.querySelector('.game-board h2') || root.querySelector('.game-board button'));
            }, 'btn btn-primary');
            board.append(go);
            focus(go);
          }, 'btn game-choice');
          b.disabled = tries.has(id);
          choices.append(b);
        });
      }
    } else if (phase === 2) {
      prompt('Destapa dos cartas. Si tienen el mismo símbolo, esa pareja queda en el cielo. No hay límite de intentos.');
      const deck = E('div', 'game-deck');
      board.append(deck);
      const message = status(matched.size + ' de 3 parejas · ' + moves + (moves === 1 ? ' intento' : ' intentos'));
      memoryDeck.forEach((card, i) => {
        const visible = opened.includes(i) || matched.has(card.pair);
        const b = button(visible ? card.symbol + ' · ' + stations[card.pair].name : '✦  ' + String(i + 1).padStart(2, '0'), () => {
          if (opened.length === 2) return;
          opened.push(i);
          if (opened.length === 2) {
            moves++;
            const [first, second] = opened;
            if (memoryDeck[first].pair === memoryDeck[second].pair) {
              matched.add(memoryDeck[first].pair);
              shownMemory = memoryDeck[first].pair;
              opened = [];
              render();
              const next = root.querySelector('[data-action="advance"]') || Array.from(root.querySelectorAll('.game-deck button')).find(x => !x.disabled);
              focus(next);
              return;
            }
          }
          render();
          if (opened.length === 2) focus(root.querySelector('[data-action="hide"]'));
          else focus(Array.from(root.querySelectorAll('.game-deck button')).find((x,j) => j !== i && !x.disabled));
        }, 'btn game-choice game-card' + (visible ? ' is-flipped' : ''));
        b.disabled = visible || opened.length === 2;
        b.setAttribute('aria-label', 'Carta ' + (i + 1) + (visible ? ': ' + stations[card.pair].name : ', tapada'));
        deck.append(b);
      });
      if (opened.length === 2) {
        message.textContent = 'Son símbolos distintos. Míralos antes de volver a taparlos.';
        const close = button('Volver a tapar las cartas', () => {
          opened = [];
          render();
          focus(Array.from(root.querySelectorAll('.game-deck button')).find(x => !x.disabled));
        });
        close.dataset.action = 'hide';
        board.append(close);
      }
      if (shownMemory !== null) memory(shownMemory);
      if (matched.size === 3) {
        const next = button('Ir al último andén', advance, 'btn btn-primary');
        next.dataset.action = 'advance';
        board.append(next);
      }
    } else {
      if (!letterOpen) {
        prompt('El tren termina aquí. ' + gift.from + ' te dejó una carta.');
        board.append(button('Abrir mi carta', () => { letterOpen = true; render(); focus(root.querySelector('.game-letter h2')); }, 'btn btn-primary'));
      } else {
        const letter = E('article', 'game-letter');
        letter.append(E('p', 'kicker', 'CORRESPONDENCIA PRIVADA'), heading('h2', 'Para ' + gift.to), E('p', 'game-letter-body', gift.letter), E('p', 'game-signature', gift.from));
        board.append(letter);
        if (gift.question && !replied) {
          const surprise = E('section', 'game-surprise');
          surprise.append(E('h2', '', gift.question));
          const reply = () => { replied = true; render(); focus(root.querySelector('[data-action="finish"]')); };
          const responses = E('div', 'game-choices');
          responses.append(button('Sí', reply, 'btn game-choice'), button('No', reply, 'btn game-choice'));
          surprise.append(responses, E('p', 'game-note', 'Tu respuesta no se guarda ni se envía.'));
          board.append(surprise);
        }
        if (!gift.question || replied) {
          const end = button('Cerrar el viaje', () => {
            if (finished) return;
            finished = true;
            emit('stage_completed');
            emit('game_finished');
            detach();
            onFinish();
          }, 'btn btn-primary');
          end.dataset.action = 'finish';
          board.append(end);
        }
      }
    }
    if (scroll) focus(title, true);
  }
  intro();
  return detach;
}
