// Dantagle checkout | Rompehielo pricing v2, campaña Que no se enfríe la noche. Fuente: workers/dantagle-checkout/index.mjs

// taller/print.js
(() => {
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
  const sh = (title, body, n, type = "") => '<article class="sheet ' + type + '"><header class="sheethead"><span>DANTAGLE / ' + esc(title) + "</span><span>" + String(n).padStart(2, "0") + "</span></header>" + body + '<footer class="sheetfoot"><span>DANTAGLE.CL</span><span>EDICIÓN PERSONALIZADA · CARTA</span></footer></article>';
  const presets = {
    "Macul": ["Palacio Vásquez", "Estadio Monumental", "Viña Santa Carolina", "Parque Macul Oriente", "Plaza Arabia", "Plaza Juan Renz", "Espacio Macul", "Campus San Joaquín", "Avenida Macul", "Avenida Quilín", "Complejo Juan Pinto Durán", "Complejo Violeta Parra"],
    "Ñuñoa": ["Plaza Ñuñoa", "Estadio Nacional", "Palacio Ossa", "Parque Juan XXIII", "Teatro UC", "Café Literario Ñuñoa", "Avenida Irarrázaval", "Barrio Suárez Mujica", "Villa Olímpica", "Villa Frei", "Liceo Manuel de Salas", "Edificio Consistorial"],
    "Santiago": ["Cerro Santa Lucía", "Plaza de Armas", "Barrio Lastarria", "Plaza de la Constitución", "Museo de Artes Visuales", "Castillo Hidalgo", "Plaza Mulato Gil", "Catedral Metropolitana", "Museo Histórico Nacional", "Palacio de La Moneda", "Barrio París-Londres", "Paseo Ahumada"],
    "Valparaíso": ["Cerro Alegre", "Paseo Yugoslavo", "Cerro Concepción", "Ascensor El Peral", "Plaza Sotomayor", "Palacio Baburizza", "Paseo 21 de Mayo", "Cerro Bellavista", "La Sebastiana", "Plaza Wheelwright", "Ascensor Artillería", "Museo a Cielo Abierto"],
    "Viña del Mar": ["Reloj de Flores", "Castillo Wulff", "Quinta Vergara", "Palacio Vergara", "Teatro Municipal", "Museo Fonck", "Palacio Rioja", "Muelle Vergara", "Playa del Deporte", "Cerro Castillo", "Palacio Carrasco", "Reloj de Sol"],
    "Concepción": ["Parque Ecuador", "Cerro Caracol", "Plaza de la Independencia", "Universidad de Concepción", "Barrio Universitario", "Plaza Perú", "Diagonal Pedro Aguirre Cerda", "Mirador Alemán", "Pinacoteca UdeC", "Museo de Historia Natural", "Casa del Arte", "Avenida Chacabuco"]
  };
  const generic = ["La plaza principal", "El almacén favorito", "Mi calle", "La feria", "La panadería del barrio", "El parque", "El lugar de encuentro", "La cancha", "La cafetería", "El paseo de los domingos", "El mural del barrio", "Nuestra esquina"];
  const groups2 = ["Barrio", "Cultura", "Encuentro", "Paseo"], palette = ["#7c9b77", "#c77c52", "#d2a44e", "#6e92a6"];
  const symbols = ["◆", "●", "▲", "✳"];
  function properties(d) {
    return d.places.map((name, i) => ({ name, group: groups2[i % 4], color: palette[i % 4], symbol: symbols[i % 4], cost: 3 + Math.floor(i / 4), toll: 1 + Number(i >= 8), id: i + 1 }));
  }
  const events = [
    ["Feria de barrio", "Gana 2 créditos: encontraste una oferta increíble."],
    ["Vecino solidario", "Entrega 1 crédito a otro jugador; ambos avanzan 1 casilla."],
    ["Día de partido", "Avanza 2 casillas. No resuelvas la nueva casilla."],
    ["Domingo tranquilo", "Recibe 1 crédito por compartir un paseo."],
    ["Desvío de tránsito", "Retrocede 2 casillas, sin resolver la nueva casilla."],
    ["Invitación sorpresa", "Elige otro jugador. Los dos ganan 1 crédito."],
    ["Mercado local", "Paga 1 crédito y gana 2 al inicio de tu siguiente turno. Si no tienes, no pasa nada."],
    ["Hallazgo del barrio", "Gana 3 créditos."],
    ["Concierto al aire libre", "Todos los jugadores ganan 1 crédito."],
    ["Café pendiente", "Paga 1 crédito a otro jugador, si tienes."],
    ["Camino corto", "Avanza 3 casillas sin resolver la nueva casilla."],
    ["Historias de la comuna", "Cuenta un recuerdo real de este lugar. Si lo haces, gana 2 créditos."]
  ];
  function board(d) {
    const p = properties(d), brand = d.boardBrand || "MI COMUNA";
    const cells = Array.from({ length: 24 }, (_, i) => i % 2 === 1 ? { kind: "place", p: p[(i - 1) / 2] } : i === 0 ? { kind: "start", name: "Punto de encuentro", desc: "Gana 3 créditos al completar una vuelta", icon: "↗" } : i === 12 ? { kind: "rest", name: "Pausa de barrio", desc: "Gana 1 crédito", icon: "☕" } : { kind: "event", name: "Sorpresa", desc: "Saca una carta", icon: "✳" });
    const rows = [cells.slice(0, 6), cells.slice(6, 12).reverse(), cells.slice(12, 18), cells.slice(18).reverse()];
    const item = (c, i) => {
      const num = String(cells.indexOf(c) + 1).padStart(2, "0");
      if (c.p) return '<div class="tile location" style="--tile:' + c.p.color + '"><div class="tile-top"><b>' + num + "</b><span>" + esc(c.p.symbol) + " " + esc(c.p.group) + "</span></div><strong>" + esc(c.p.name) + "</strong><small>" + c.p.cost + " créditos · visita " + c.p.toll + "</small></div>";
      return '<div class="tile ' + c.kind + '"><div class="tile-top"><b>' + num + "</b><span>" + esc(c.icon) + "</span></div><strong>" + esc(c.name) + "</strong><small>" + esc(c.desc) + "</small></div>";
    };
    let pages = [];
    for (let q = 0; q < 4; q++) {
      const rr = Math.floor(q / 2) * 2, cc = q % 2 * 3, box = rows.slice(rr, rr + 2).flatMap((r) => r.slice(cc, cc + 3));
      pages.push(sh(brand, '<div class="board-title"><div><span>EL TABLERO · PIEZA ' + (q + 1) + " / 4</span><h1>" + esc(d.comuna) + "</h1><p>" + esc(d.edition) + '</p></div><div class="mini-map">' + [0, 1, 2, 3].map((x) => '<i class="' + (x === q ? "on" : "") + '">' + (x + 1) + "</i>").join("") + '</div></div><div class="board-cut"><div class="board-part">' + box.map(item).join("") + '</div></div><p class="assemble">Recorta por la línea punteada. Une las piezas ' + (q === 0 ? "1 y 2 arriba; 3 y 4 abajo." : "según el esquema superior.") + " Sigue la numeración de las casillas; de la 24 vuelve a la 01.</p>", q + 1, "board-sheet"));
    }
    chunk(p, 6).forEach((part, i) => pages.push(sh(brand, '<h2 class="sheet-title">Lugares de ' + esc(d.comuna) + '</h2><p class="sheet-sub">Recorta cada tarjeta. El propietario conserva su tarjeta.</p><div class="six-cards">' + part.map((x) => '<div class="cut-card property" style="--tile:' + x.color + '"><div class="card-stripe"><span>' + x.symbol + " " + esc(x.group) + "</span><b>" + String(x.id).padStart(2, "0") + '</b></div><div class="card-body"><h3>' + esc(x.name) + '</h3><div class="card-cost"><span>Adquirir</span><strong>' + x.cost + '</strong></div><div class="card-cost"><span>Visita</span><strong>' + x.toll + '</strong></div><p>Mejora (2): +1 visita y +2 puntos finales.</p><div class="check-line">□ Mejorado</div></div></div>').join("") + "</div>", 5 + i, "cards-sheet")));
    chunk(events, 6).forEach((part, i) => pages.push(sh(brand, '<h2 class="sheet-title">Sorpresas del barrio</h2><p class="sheet-sub">Baraja las cartas y déjalas boca abajo.</p><div class="six-cards">' + part.map((x, j) => '<div class="cut-card event-card"><div class="card-stripe"><span>✳ SORPRESA</span><b>' + String(i * 6 + j + 1).padStart(2, "0") + '</b></div><div class="card-body"><h3>' + esc(x[0]) + "</h3><p>" + esc(x[1]) + '</p><span class="card-insignia">✳</span></div></div>').join("") + "</div>", 7 + i, "cards-sheet")));
    pages.push(sh(brand, '<h2 class="sheet-title">Fichas y registro</h2><p class="sheet-sub">Recorta las fichas y elige una. Usa lápiz para anotar créditos y mejoras; no hace falta imprimir billetes.</p><div class="pawns">' + palette.map((c, i) => '<div class="pawn" style="--tile:' + c + '"><b>' + symbols[i] + "</b><span>JUGADOR " + (i + 1) + "</span></div>").join("") + '</div><div class="ledger-grid">' + palette.map((c, i) => '<section class="ledger" style="--tile:' + c + '"><h3>' + symbols[i] + " Jugador " + (i + 1) + "</h3><p>Nombre __________________</p><p>Créditos iniciales <b>18</b></p><table><thead><tr><th>Ronda</th><th>Créditos</th><th>Lugares</th></tr></thead><tbody>" + Array.from({ length: 8 }, (_, j) => "<tr><td>" + (j + 1) + "</td><td></td><td></td></tr>").join("") + "</tbody></table><p>Puntaje final _____________</p></section>").join("") + "</div>", 9, "ledger-sheet"));
    pages.push(sh(brand, '<div class="rules-cover"><span class="caps">EDICIÓN PERSONALIZADA</span><h1>' + esc(d.boardBrand ? "Mi tablero" : "Mi comuna") + ":<br>" + esc(d.comuna) + "</h1><p>" + esc(d.edition) + " · " + esc(d.players) + '</p><div class="rule-dedication">' + esc(d.dedication) + '</div></div><div class="rules-body"><h2>Cómo jugar</h2><p class="rule-meta">2–4 jugadores · 8 rondas · 25–40 min estimados · 1 dado (no incluido)</p><ol><li><b>Prepara.</b> Junta las cuatro piezas del tablero. Recorta las fichas, cartas de lugar y sorpresas. Cada jugador recibe 18 créditos en su registro. Coloca las fichas en la casilla 01.</li><li><b>Turno.</b> Lanza un dado de seis caras y avanza según la numeración. Al completar una vuelta (pasar o caer en 01) gana 3 créditos. Si un evento te mueve, no resuelvas la casilla de destino ni sumes créditos por vueltas de evento.</li><li><b>Lugar libre.</b> Puedes pagar su coste y quedarte con su tarjeta. Si ya es tuyo, puedes mejorarlo pagando 2 créditos, una sola vez por lugar. Si es de otro jugador, paga el valor de visita (+1 si está mejorado); si no puedes, paga lo que tengas. Nadie queda eliminado.</li><li><b>Sorpresas.</b> Roba una carta y aplica su efecto. Déjala abajo del mazo. En la pausa de barrio gana 1 crédito.</li><li><b>Negocia.</b> Antes de lanzar, puedes proponer un intercambio de lugares o créditos, siempre voluntario. No se permiten deudas. Una vez que todos jugaron, marca una ronda.</li><li><b>Final.</b> Tras 8 rondas, suma los créditos que te quedan + coste impreso de tus lugares + 2 por cada mejora + 3 por cada grupo del que poseas los tres lugares. Gana el mayor total. Empate: más grupos completos, después empate compartido.</li></ol><p class="rule-note">Los lugares son referencias personales o culturales. Las compras y los créditos son ficticios; no representan propiedad ni dinero real.</p></div>', 10, "rules-sheet"));
    return pages;
  }
  function invitation(d) {
    const art = () => '<div class="invite-art theme-' + esc(d.theme) + '"><div class="invite-frame"><div class="invite-flourish">✦</div><span class="caps">' + esc(d.event) + "</span><h2>" + esc(d.names) + '</h2><div class="invite-rule"></div><p class="invite-note">' + esc(d.note) + '</p><div class="invite-date"><b>' + esc(d.date) + "</b><span>" + esc(d.time) + '</span></div><div class="invite-place"><strong>' + esc(d.place) + "</strong><span>" + esc(d.address) + "</span></div>" + (d.rsvp ? '<p class="invite-rsvp">' + esc(d.rsvp) + "</p>" : "") + '<span class="invite-flourish end">✧</span></div></div>';
    return [sh("LA INVITACIÓN", '<div class="inv-one"><div class="trim">' + art() + '</div></div><div class="print-label">Formato 12 × 18 cm · recorta por la línea exterior</div>', 1, "invite-sheet"), sh("LA INVITACIÓN", '<div class="inv-two"><div class="trim">' + art() + '</div><div class="trim">' + art() + '</div></div><div class="print-label">Dos invitaciones por hoja · 10 × 15 cm en orientación horizontal al recortar.</div>', 2, "invite-sheet")];
  }
  const coupleBase = {
    "Recuerdos": ["¿Qué detalle recuerdas de nuestro primer encuentro?", "¿Qué momento cotidiano te gustaría guardar para siempre?", "¿Cuándo fue la última vez que sentiste que éramos un equipo?", "¿Qué cosa pequeña hago que te hace sentir querido/a?", "¿Qué viaje repetirías conmigo?", "¿Qué foto nuestra cuenta una historia sin palabras?", "¿Qué día te gustaría revivir?", "¿Qué cambió en ti desde que nos conocimos?", "¿Cuál fue nuestra primera aventura improvisada?", "¿Qué recuerdo te da risa incluso hoy?", "¿Cuándo te sorprendí para bien?", "¿Qué canción asocias a nosotros?"],
    "Conexión": ["Mírense durante 20 segundos. Después di una cosa que admiras.", "Cada uno cuenta algo que le da tranquilidad del otro.", "¿Qué necesitas cuando tuviste un día difícil?", "Digan tres cosas que han aprendido del otro.", "¿Cómo sería una cita ideal sin gastar dinero?", "Cada uno inventa un apodo nuevo para el otro.", "¿Qué te hace sentir acompañado/a?", "Cuéntale algo que te gustaría que recordara siempre.", "Describe el mejor plan para un domingo juntos.", "¿Qué gesto pequeño podemos repetir más seguido?", "Den las gracias por un detalle reciente.", "Escriban una palabra que defina su historia."],
    "Futuro": ["Inventen un viaje de un día sin consultar el teléfono.", "¿Qué costumbre quieren crear juntos?", "Elijan un lugar nuevo para visitar este año.", "¿Qué quieren aprender el uno del otro?", "Dibujen como sería su hogar ideal, sin juzgar el dibujo.", "¿Qué cosa les gustaría celebrar dentro de un año?", "Planifiquen una cita sorpresa: cada uno elige una pista.", "¿Qué nuevo recuerdo quieren construir?", "Compartan una meta y un pequeño primer paso.", "Escriban una promesa simple y realista.", "¿Qué harían con un día entero libre?", "Inventen una tradición para los próximos años."]
  };
  const friendsBase = {
    "Historias": ["Cuenta una anécdota de alguien del grupo sin decir su nombre.", "¿Cuál fue la mejor improvisación del grupo?", "¿Quién tiene la frase más repetida? Imítala con cariño.", "Describe una salida épica en tres palabras.", "¿Qué momento merece una foto enmarcada?", "Inventa el título de la película de este grupo.", "¿Qué comida define a este grupo?", "¿Qué mensaje del chat se volvió clásico?", "Cuenta una historia que siempre termina en risa.", "¿Quién organizó la mejor junta?", "¿Qué cosa nos une aunque seamos distintos?", "Cada persona menciona un recuerdo favorito."],
    "Desafíos": ["Describe una película sin pronunciar nombres; los demás adivinan.", "Dibuja un animal con los ojos cerrados.", "Inventa una pose para la foto grupal.", "Di tres películas en cinco segundos.", "Hagan una historia: cada persona agrega una palabra.", "Imita un sonido común, sin palabras.", "Nombra cinco cosas que llevarías a una isla.", "Dibuja una comida favorita; el resto adivina.", "Cuenta un chiste corto que nadie conozca.", "Inventa un eslogan para el grupo.", "Nombra tres ciudades en cinco segundos.", "Tienes 15 segundos para inventar un nombre de banda."],
    "¿Quién?": ["¿Quién armaría el plan perfecto para un fin de semana?", "¿Quién sería el mejor guía turístico?", "¿Quién convierte cualquier situación en una historia?", "¿Quién pediría postre para compartir con todos?", "¿Quién podría improvisar un discurso genial?", "¿Quién prepara la mejor playlist?", "¿Quién ganaría una competencia de dibujos?", "¿Quién se atrevería a cantar karaoke primero?", "¿Quién tiene las mejores recomendaciones de comida?", "¿Quién elegiría una película que nos guste a todos?", "¿Quién planearía el viaje más espontáneo?", "¿Quién salvaría una junta aburrida?"]
  };
  function deck(d, kind) {
    const couples = kind === "couple", name = couples ? d.name + " & " + d.other : d.group;
    const base = couples ? coupleBase : friendsBase;
    const custom = couples ? [["Volvamos al inicio", "Vuelvan a " + d.first + ". ¿Qué detalle cambiarían si pudieran prepararlo otra vez?"], ["Nuestra historia", d.memory + " — ¿qué fue lo mejor de ese momento?"], ["La broma secreta", d.inside + " — cuéntense cómo empezó."], ["Un plan pendiente", "Imaginen " + d.dream + ". ¿Qué primer paso pueden dar?"], ["Para " + d.other, d.name + " le dice tres cosas que aprecia de su compañía."], ["Para " + d.name, d.other + " elige el próximo panorama de ambos."]] : [["Los protagonistas", d.names + " — cada persona cuenta un recuerdo con alguien."], ["La sede", "¿Qué ha pasado en " + d.place + " que merezca una historia?"], ["Ese día", d.memory + " — ¿quién recuerda más detalles?"], ["Frase legendaria", d.inside + " — inventen una versión nueva."], ["Nuestra próxima junta", "Cada persona propone una idea para " + d.occasion + "."], ["Para " + d.group, "Cada persona dice algo bueno del jugador a su derecha."]];
    const categories = Object.keys(base), all = categories.flatMap((cat, i) => base[cat].map((prompt, j) => ({ cat, prompt, title: cat, style: i })));
    custom.forEach(([title, prompt], i) => {
      all[i * 6] = { cat: all[i * 6].cat, prompt, title, style: all[i * 6].style, custom: true };
    });
    let pages = [sh(couples ? "NOSOTROS DOS" : "¿QUIÉN NOS CONOCE?", '<div class="deck-cover theme-' + esc(d.theme) + '"><span class="caps">36 CARTAS · EDICIÓN PERSONALIZADA</span><h1>' + esc(name) + "</h1><p>" + esc(d.note) + '</p><span class="deck-glyph">' + (couples ? "♡" : "✳") + '</span><div class="cover-cats">' + categories.map((c) => "<span>" + esc(c) + "</span>").join("") + '</div></div><div class="deck-instructions"><h2>Cómo jugar</h2><p>' + (couples ? "Recorta las cartas, mézclalas y elijan una por turno. Cada uno puede responder, pasar o proponer otra carta. No hay respuestas incorrectas. Disfruten el momento, sin presión." : "Recorten y mezclen las cartas. Por turnos, roben una y respondan o hagan el reto. Las cartas ¿Quién? se responden señalando al mismo tiempo. Se puede pasar cualquier reto. Cada respuesta o reto suma un punto; en empate, comparten la victoria.") + "</p><p>Imprime a tamaño real, preferentemente en papel grueso. Son seis páginas de cartas, más esta hoja de portada e instrucciones.</p></div>", 1, "deck-sheet")];
    chunk(all, 6).forEach((part, i) => pages.push(sh(couples ? "NOSOTROS DOS" : "¿QUIÉN NOS CONOCE?", '<h2 class="sheet-title">' + esc(name) + '</h2><p class="sheet-sub">Recorta por el borde punteado. Página ' + (i + 1) + ' de 6.</p><div class="six-cards">' + part.map((x, j) => '<div class="cut-card prompt-card prompt-' + x.style + " theme-" + esc(d.theme) + '"><div class="card-stripe"><span>' + esc(x.cat) + "</span><b>" + String(i * 6 + j + 1).padStart(2, "0") + '</b></div><div class="card-body"><span class="prompt-icon">' + ["✦", "♡", "☀"][x.style] + "</span>" + (x.custom ? "<h3>" + esc(x.title) + "</h3>" : "") + "<p>" + esc(x.prompt) + '</p><span class="prompt-brand">' + esc(name) + "</span></div></div>").join("") + "</div>", i + 2, "cards-sheet")));
    return pages;
  }
  function story(d) {
    const q = d.quality.toLowerCase(), n = d.name, c = d.companion, p = d.place, t = "un zorrito";
    const art = "/taller/story-cover.webp";
    const lines = [
      ["La noche de las estrellas", n + " miró por la ventana y descubrió una luz que parpadeaba como si quisiera hablar. «¿Adónde vas?», preguntó. La chispa dio tres vueltas y dibujó un camino hasta " + p + ". Era el inicio de una aventura."],
      ["Un compañero especial", "Al cruzar el camino, " + n + " encontró a " + c + ", " + t + " que también seguía las luces. Acordaron viajar juntos: cuando uno tuviera dudas, el otro recordaría que no estaban solos."],
      ["El puente de las preguntas", "Un arroyo les cortó el paso. " + n + " respiró despacio y miró a su alrededor. Las piedras formaban un camino pequeño. Con " + c + " a su lado, avanzó una por una. Cada paso hacía brillar una estrella."],
      ["El mapa que no existía", "Más adelante, el viento borró las huellas. " + n + " escuchó el susurro de las hojas, observó las luces y recordó todo lo que había aprendido sobre " + q + ". Descubrió que podía encontrar una nueva ruta."],
      ["El regalo de la luna", "En lo alto de una colina, la luna les mostró una caja de cristal. Dentro no había joyas: había un brillo que nacía de cada gesto amable y cada pequeño esfuerzo. " + n + " comprendió que la verdadera magia estaba en cómo elegía actuar."],
      ["Volver a casa", "Al regresar, " + c + " dejó una huella luminosa en la puerta. " + n + " guardó aquel recuerdo, sabiendo que cada nuevo día podía ser otra aventura. Y cuando una estrella brillaba, recordaba el camino que habían recorrido juntos."],
      ["Para " + n, d.note + " Con todo mi cariño, " + d.from + "."]
    ];
    let pages = [sh("EL PEQUEÑO GRAN VIAJE", '<div class="story-cover"><img src="' + art + '" alt=""><div class="story-overlay"><span class="caps">UN CUENTO PARA</span><h1>' + esc(n) + "</h1><p>El pequeño gran viaje</p><small>Un regalo de " + esc(d.from) + "</small></div></div>", 1, "story-sheet")];
    lines.forEach(([title, text], i) => {
      pages.push(sh("EL PEQUEÑO GRAN VIAJE", '<div class="story-spread story-theme-' + esc(d.theme) + '"><div class="story-picture ' + (i < 6 ? "scene scene-" + i : "") + '"><img src="' + (i < 6 ? "/taller/story-scenes.webp" : art) + '" alt="Ilustración del bosque mágico"><div class="story-star">' + ["✦", "◇", "☾", "✧", "✷", "✦", "♡"][i] + '</div></div><div class="story-text"><span class="caps">' + (i === 6 ? "DEDICATORIA" : "CAPÍTULO " + (i + 1)) + "</span><h2>" + esc(title) + "</h2><p>" + esc(text) + "</p>" + (i === 6 ? "<small>Con amor, " + esc(d.from) + "</small>" : "") + "</div></div>", i + 2, "story-sheet"));
    });
    return pages;
  }
  globalThis.PrintStudio = { esc, chunk, presets, generic, render: (kind, d) => kind === "board" ? board(d) : kind === "board-personal" ? board({ ...d, boardBrand: "MI TABLERO" }) : kind === "invite" ? invitation(d) : kind === "story" ? story(d) : deck(d, kind) };
})();

// workers/dantagle-checkout/print-style.mjs
var css = '@font-face{font-family:Fraunces;src:url("/mision/assets/fraunces.woff") format("woff");font-display:swap}\n@font-face{font-family:DM;src:url("/mision/assets/dm-sans.woff") format("woff");font-display:swap}\n@font-face{font-family:DM;src:url("/mision/assets/dm-sans-bold.woff") format("woff");font-weight:700;font-display:swap}\n:root{color-scheme:light;--bg:#f7f5ef;--paper:#fffdf7;--ink:#222b25;--muted:#676f64;--accent:#2f5b45;--soft:#e5e9dc;--border:#d8d9d1;--warm:#f4e9d1}\n*{box-sizing:border-box}html,body{margin:0;min-height:100%;font-family:DM,Arial,sans-serif;color:var(--ink);background:var(--bg)}button,input,select,textarea{font:inherit}button,a,input,select,textarea{touch-action:manipulation}button{cursor:pointer}a{color:inherit;text-decoration:none}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #b98947;outline-offset:3px}button:disabled{opacity:.55;cursor:not-allowed}h1,h2,h3,p{margin:0}h1,h2{font-family:Fraunces,Georgia,serif;letter-spacing:-.035em}p{line-height:1.65}body[data-accent=rose]{--accent:#8d4547;--soft:#f4e6e4;--warm:#f4e5de}body[data-accent=forest]{--accent:#315b50;--soft:#e1e9dc;--warm:#ebebd9}body[data-accent=blue]{--accent:#315078;--soft:#e2e9f0;--warm:#e7eced}body[data-accent=ochre]{--accent:#85603c;--soft:#ede6d1;--warm:#f5ebd6}\n.top{max-width:1200px;margin:auto;height:72px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;border-bottom:1px solid var(--border);gap:15px}.mark{font-weight:700;letter-spacing:-.04em;font-size:23px}.brand-sub{font-size:12px;color:var(--muted);margin-left:8px}.topnav{display:flex;gap:22px;font-size:13px;align-items:center}.topnav button{background:transparent;border:0;color:var(--muted);padding:8px 0}\n.main-shell{max-width:1200px;padding:0 28px;margin:auto}.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:50px;align-items:center;padding:54px 0 52px}.hero h1{font-size:clamp(46px,6vw,86px);line-height:.99;margin:14px 0 20px;max-width:640px}.hero p{font-size:17px;max-width:500px;color:var(--muted)}.eyebrow,.caps{font-size:11px;text-transform:uppercase;letter-spacing:.16em;font-weight:700}.eyebrow{color:var(--accent)}.hero-price{display:flex;align-items:baseline;gap:10px;margin:23px 0 14px}.hero-price b{font-size:31px;letter-spacing:-.04em}.hero-price span{font-size:13px;color:var(--muted)}.primary{display:inline-flex;align-items:center;justify-content:center;gap:18px;background:var(--accent);color:#fff;border:1px solid var(--accent);font-weight:700;border-radius:8px;padding:16px 22px;min-height:51px;transition:background .2s,transform .2s}.primary:hover{filter:brightness(.92);transform:translateY(-1px)}.outline{display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--border);background:var(--paper);border-radius:8px;padding:12px 16px;color:var(--ink);font-weight:700;min-height:44px}.micro{font-size:12px;color:var(--muted);line-height:1.5;margin-top:10px}.hero-preview{position:relative;min-width:0;background:var(--soft);border:1px solid var(--border);border-radius:27px;padding:25px 36px 26px;overflow:hidden;display:grid;justify-items:center;gap:13px}.hero-preview:before{content:"";position:absolute;background:#fff5;border-radius:50%;width:340px;height:340px;right:-100px;top:-80px}.hero-preview .preview-page{width:min(100%,310px);box-shadow:0 15px 28px #372f2129;transform:rotate(-3deg);border:1px solid #cbc8bd;position:relative;z-index:1}.hero-preview .labelline{font-weight:700;z-index:1;display:flex;justify-content:space-between;align-items:center;width:100%;font-size:12px;color:var(--muted)}.feature-strip{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:18px 0;gap:20px}.feature-strip>div{display:flex;gap:10px;align-items:center;font-size:14px;font-weight:700}.feature-strip i{font-style:normal;color:var(--accent)}\n.studio{display:grid;grid-template-columns:minmax(290px,400px) 1fr;gap:35px;align-items:start;padding:48px 0 64px}.edit-panel{background:var(--paper);border:1px solid var(--border);border-radius:18px;padding:24px}.edit-panel h2{font-size:32px;margin:5px 0 7px;line-height:1.12}.edit-panel .muted{font-size:13px;color:var(--muted);margin-bottom:18px}.fields{display:grid;gap:15px}.field{display:grid;gap:7px;min-width:0}.field label{font-size:13px;font-weight:700}.field input,.field select,.field textarea{width:100%;min-width:0;border:1px solid var(--border);background:#fff;border-radius:8px;padding:12px;color:var(--ink);font-size:14px}.field textarea{resize:vertical;min-height:90px}.field small{font-size:11px;color:var(--muted)}.section-label{font-size:14px;font-weight:700;margin:23px 0 10px}.places{display:grid;grid-template-columns:1fr;gap:7px;max-height:unset}.place-row{display:flex;align-items:center;gap:7px}.place-row b{color:var(--accent);width:23px;font-size:12px;text-align:center}.place-row input{width:100%;padding:9px 10px;border:1px solid var(--border);background:#fff;border-radius:6px;font-size:13px}.place-note{font-size:12px;color:var(--muted);padding:10px 12px;background:var(--soft);border-radius:7px;line-height:1.5}.styles{display:flex;gap:8px}.style-button{flex:1;padding:10px 5px;border:1px solid var(--border);border-radius:9px;background:white;display:grid;justify-items:center;gap:6px;font-size:11px;font-weight:700}.style-button[aria-pressed=true]{border:2px solid var(--accent);padding:9px 4px;background:var(--soft)}.swatch{width:30px;height:30px;border-radius:50%;background:#b57c63;border:1px solid #0001}.swatch.classic{background:#ead7b7}.swatch.midnight{background:#2d4654}.swatch.modern{background:#9bb5a1}.editor-actions{display:grid;gap:8px;margin-top:22px}.editor-actions .primary{width:100%}\n.preview-panel{position:sticky;top:16px;min-width:0}.preview-bar{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:12px}.preview-bar strong{font-size:14px}.preview-bar .counter{font-size:12px;color:var(--muted)}.preview-area{background:#e8e8e0;border:1px solid #dcdcd2;border-radius:14px;padding:20px;overflow:hidden}.preview-page{position:relative;aspect-ratio:215.9/279.4;width:min(100%,480px);margin:auto;overflow:hidden;background:#fff;box-shadow:0 5px 14px #0002}.preview-page>.sheet{transform-origin:top left;transform:scale(var(--scale,.5));position:absolute;left:0;top:0}.preview-page.locked:after{content:"VISTA PREVIA";position:absolute;top:48%;left:5%;width:90%;text-align:center;transform:rotate(-25deg);font-size:clamp(23px,4vw,48px);font-weight:700;color:#535b5745;letter-spacing:.1em;pointer-events:none;z-index:5}.thumbs{display:flex;gap:7px;overflow-x:auto;padding:11px 2px 3px}.thumbs button{flex:0 0 auto;border:1px solid var(--border);border-radius:7px;background:var(--paper);font-size:12px;padding:10px 13px;font-weight:700}.thumbs button[aria-current=true]{background:var(--accent);color:white;border-color:var(--accent)}.page-caption{font-size:12px;color:var(--muted);text-align:center;padding:10px 0}.checkout-box{background:var(--paper);border:1px solid var(--border);border-radius:14px;padding:22px;margin-bottom:30px;display:grid;gap:14px}.checkout-box h2{font-size:30px;line-height:1.1}.checkout-box p{font-size:14px;color:var(--muted)}.checkout-form{display:grid;gap:12px}.checkout-consent{display:flex;gap:10px;font-size:12px;line-height:1.6;align-items:flex-start}.checkout-consent input{width:19px;height:19px;flex:none;accent-color:var(--accent)}.checkout-consent a{text-decoration:underline}.status{padding:12px;background:var(--soft);border-radius:8px}.status.error{background:#f5dfdb;color:#863e32}.status-panel{max-width:640px;margin:55px auto;padding:30px;background:var(--paper);border-radius:20px;border:1px solid var(--border);display:grid;gap:16px}.status-panel h1{font-size:44px;line-height:1.05}.status-panel input{width:100%;padding:12px;border:1px solid var(--border);border-radius:7px}.status-panel .primary,.status-panel .outline{width:100%}.status-panel details{background:var(--soft);padding:12px;border-radius:8px}.status-panel details input{margin:10px 0}.footer{border-top:1px solid var(--border);padding:24px 0 40px;display:flex;justify-content:space-between;gap:15px;font-size:12px;color:var(--muted)}.footer a{text-decoration:underline}\n#app[hidden],#status-view[hidden],#checkout[hidden],#editor[hidden],#print-area{display:none}\n@media(max-width:760px){.top{padding:0 16px;height:62px}.brand-sub{display:none}.topnav{gap:13px;font-size:12px}.main-shell{padding:0 16px}.hero{grid-template-columns:1fr;gap:24px;padding:32px 0}.hero h1{font-size:clamp(43px,10vw,65px)}.hero p{font-size:15px}.hero-preview{padding:20px}.hero-price{margin-top:15px}.feature-strip{grid-template-columns:1fr;gap:12px;padding:17px 0}.studio{grid-template-columns:1fr;gap:22px;padding:28px 0}.preview-panel{position:relative;top:0}.edit-panel{padding:19px}.preview-area{padding:12px}.preview-page{width:min(100%,480px)}.status-panel{margin:23px 0;padding:22px}.status-panel h1{font-size:36px}.footer{flex-wrap:wrap}.hero .primary{width:100%}.editor-actions .primary{position:sticky;bottom:10px}.topnav a{display:none}}\n\n/* Letter-size sheets. Fixed physical dimensions; Jubbly card sizing approach\n   (MIT, Charlie McConnell) adapted to letter and a six-card layout. */\n.sheet{position:relative;box-sizing:border-box;width:215.9mm;height:279.4mm;padding:10mm 9mm 12mm;background:#fffef9;color:#252e29;font-family:DM,Arial,sans-serif;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n.sheethead,.sheetfoot{display:flex;justify-content:space-between;align-items:center;font-size:8pt;font-weight:700;letter-spacing:.08em;color:#5f645a}.sheethead{border-bottom:.3mm solid #d5d2c6;padding-bottom:3mm;margin-bottom:5mm}.sheetfoot{position:absolute;left:9mm;right:9mm;bottom:6mm;border-top:.3mm solid #d5d2c6;padding-top:2.5mm;font-size:7pt}.sheet h1,.sheet h2,.sheet h3,.sheet p{margin:0}.sheet h1,.sheet h2{font-family:Fraunces,Georgia,serif}.sheet .caps{font-size:8.5pt}.sheet-title{font-size:25pt;line-height:1.05;margin:4mm 0 2mm!important}.sheet-sub{font-size:9.5pt;color:#62665b;margin-bottom:5mm!important}.board-title{display:flex;justify-content:space-between;align-items:center;margin:4mm 0 7mm}.board-title span{font-size:9pt;font-weight:700;letter-spacing:.12em;color:#7c633d}.board-title h1{font-size:40pt;line-height:1.05;max-width:160mm;overflow-wrap:anywhere;margin:2mm 0}.board-title p{font-size:13pt;color:#786c58}.mini-map{display:grid;grid-template-columns:repeat(2,1fr);gap:1mm;width:22mm;height:22mm}.mini-map i{border:1px solid #aa9c86;display:grid;place-items:center;font-style:normal;font-size:10pt}.mini-map i.on{background:#85603c;color:white}.board-cut{width:190mm;height:190mm;border:.4mm dashed #666a60;margin:auto;overflow:hidden}.board-part{width:100%;height:100%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr);gap:0;background:#b8b5a7}.tile{padding:5mm 3.5mm;position:relative;min-width:0;display:flex;flex-direction:column;justify-content:center;min-height:0;border:.3mm solid #fdf8ea;overflow:hidden;background:#f7f0e1;gap:4mm}.tile:after{content:"";position:absolute;bottom:0;left:0;right:0;height:5mm;background:#d7c5a3}.tile.location{background:color-mix(in srgb,var(--tile) 20%,white);border:.35mm solid white}.tile.location:after{background:var(--tile)}.tile-top{display:flex;justify-content:space-between;align-items:center;font-size:9pt;color:#505c50;gap:3mm}.tile-top b{font-size:14pt}.tile-top span{font-size:9pt;font-weight:700}.tile strong{font-family:Fraunces,Georgia,serif;font-size:19pt;line-height:1.05;overflow-wrap:anywhere}.tile small{font-size:10pt;line-height:1.35;color:#4b584f}.tile.start{background:#2d5749;color:white}.tile.start .tile-top,.tile.start small{color:#e1ede3}.tile.event{background:#f3e4c8}.tile.rest{background:#e4e8d4}.assemble{font-size:9pt;color:#62665b;margin:3mm auto!important;text-align:center;max-width:190mm}\n.six-cards{--card-width:95mm;--card-height:65mm;--card-bleed:0mm;--card-full-width:calc(var(--card-width) + var(--card-bleed)*2);--card-full-height:calc(var(--card-height) + var(--card-bleed)*2);display:grid;grid-template-columns:repeat(2,var(--card-full-width));grid-template-rows:repeat(3,var(--card-full-height));gap:3mm;justify-content:center;align-content:start}.cut-card{position:relative;width:var(--card-full-width);height:var(--card-full-height);overflow:hidden;break-inside:avoid;page-break-inside:avoid;border:.3mm dashed #7c857b;background:#fffdf5;display:flex;flex-direction:column}.card-stripe{display:flex;justify-content:space-between;align-items:center;padding:3mm 4mm;background:var(--tile,#c5a174);color:#253a30;font-size:8.5pt;text-transform:uppercase;letter-spacing:.06em;font-weight:700;min-height:10mm}.card-body{flex:1;padding:4mm;position:relative;display:flex;flex-direction:column;gap:2mm;overflow:hidden}.card-body h3{font-family:Fraunces,Georgia,serif;font-size:17pt;line-height:1.05;overflow-wrap:anywhere;color:#21362a}.card-body p{font-size:11pt;line-height:1.35;overflow-wrap:anywhere}.card-cost{display:flex;justify-content:space-between;align-items:center;font-size:9pt;border-bottom:.25mm solid #ddd9cd}.card-cost strong{font-size:15pt}.property .card-body p{font-size:8pt;line-height:1.2}.check-line{font-size:8.5pt}.event-card{background:#f7efdf}.event-card .card-body{gap:5mm}.card-insignia{position:absolute;right:3mm;bottom:1mm;font-size:30pt;color:#aa8c5340}\n.pawns{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:4mm 0 7mm}.pawn{height:30mm;border:.3mm dashed #777;display:grid;align-content:center;justify-items:center;background:color-mix(in srgb,var(--tile) 20%,white);gap:2mm}.pawn b{font-size:28pt;color:var(--tile)}.pawn span{font-size:7pt;font-weight:700}.ledger-grid{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.ledger{padding:3mm;border:1px solid #c6c7b8;border-top:4mm solid var(--tile)}.ledger h3{font-size:13pt}.ledger p{font-size:9pt;margin:2mm 0}.ledger table{border-collapse:collapse;width:100%;font-size:8pt}.ledger td,.ledger th{border:.25mm solid #c6c7b8;padding:1.4mm;text-align:left;height:6mm}.ledger th{background:#eeeadd}.rules-cover{padding:7mm 8mm;background:#eae0c8;border-left:4mm solid #85603c;border-radius:1mm;margin:4mm 0 5mm}.rules-cover h1{font-size:31pt;line-height:1.05;margin:3mm 0}.rules-cover p,.rule-dedication{font-size:11pt;line-height:1.4}.rule-dedication{margin-top:4mm;font-style:italic}.rules-body h2{font-size:22pt}.rule-meta,.rule-note{font-size:9pt!important;color:#62665b}.rules-body ol{padding-left:5mm;margin:3mm 0;font-size:10.4pt;line-height:1.42}.rules-body li{margin-bottom:2.5mm}.rule-note{border-top:.3mm solid #ddd;padding-top:2mm}\n.theme-classic{--theme-bg:#f8eddb;--theme-ink:#533d32;--theme-accent:#ab7951}.theme-midnight{--theme-bg:#23394a;--theme-ink:#f7e7c8;--theme-accent:#c99d5a}.theme-modern{--theme-bg:#e4eddf;--theme-ink:#304c43;--theme-accent:#6e9b80}\n.inv-one{height:218mm;display:grid;place-items:center}.inv-two{display:grid;gap:7mm;justify-items:center;padding:5mm 0}.trim{border:.35mm dashed #75766c;overflow:hidden;box-sizing:content-box}.inv-one .invite-art{width:120mm;height:180mm}.inv-two .invite-art{width:150mm;height:100mm}.invite-art{padding:7mm;background:var(--theme-bg);color:var(--theme-ink);text-align:center;display:grid;place-items:stretch}.invite-frame{border:.35mm solid var(--theme-accent);padding:7mm 5mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4mm;overflow:hidden}.invite-flourish{font-size:21pt;color:var(--theme-accent)}.invite-art h2{font-size:32pt;line-height:1;overflow-wrap:anywhere;max-width:100%}.invite-rule{width:18mm;height:.4mm;background:var(--theme-accent)}.invite-note{font-size:11pt;line-height:1.35;max-width:90mm;overflow-wrap:anywhere}.invite-date,.invite-place{display:grid;gap:1mm;line-height:1.25;font-size:11pt}.invite-date b{font-size:12pt}.invite-rsvp{font-size:8pt;line-height:1.25}.invite-frame .end{font-size:15pt}.inv-two .invite-art{padding:4mm}.inv-two .invite-frame{gap:1.5mm;padding:3mm 4mm}.inv-two .invite-flourish{font-size:11pt}.inv-two .invite-art h2{font-size:22pt}.inv-two .invite-note{font-size:8.5pt;max-width:128mm}.inv-two .invite-date,.inv-two .invite-place{font-size:8.5pt;gap:.4mm}.inv-two .invite-date b{font-size:9.5pt}.inv-two .invite-frame .end{display:none}.inv-two .caps{font-size:7.5pt}.inv-two .invite-rsvp{font-size:7pt}.print-label{font-size:9pt;text-align:center;color:#777;margin:2mm 0}\n.deck-cover{height:135mm;margin-top:4mm;padding:12mm;background:var(--theme-bg);color:var(--theme-ink);border:.5mm solid var(--theme-accent);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6mm}.deck-cover h1{font-size:42pt;line-height:1.05;max-width:100%;overflow-wrap:anywhere}.deck-cover p{font-size:15pt;max-width:150mm;line-height:1.45;overflow-wrap:anywhere}.deck-glyph{font-size:44pt;color:var(--theme-accent)}.cover-cats{display:flex;flex-wrap:wrap;justify-content:center;gap:4mm;font-size:10pt}.cover-cats span{border:.3mm solid var(--theme-accent);padding:2mm 3mm}.deck-instructions{padding:7mm 5mm}.deck-instructions h2{font-size:25pt;margin:0 0 3mm!important}.deck-instructions p{font-size:11pt;margin:2mm 0}.prompt-card{background:var(--theme-bg);color:var(--theme-ink)}.prompt-card .card-stripe{background:var(--theme-accent);color:#fff}.prompt-1 .card-stripe{background:#9c6267}.prompt-2 .card-stripe{background:#7d8861}.prompt-card .card-body{align-items:center;text-align:center;justify-content:center;padding:3mm 4mm;gap:1.3mm}.prompt-card .card-body h3{color:var(--theme-ink);font-size:12pt}.prompt-card .card-body p{font-size:12.1pt;line-height:1.25}.prompt-icon{font-size:14pt;color:var(--theme-accent);line-height:1}.prompt-brand{font-size:6.8pt;color:var(--theme-ink);font-weight:700;opacity:.75;overflow-wrap:anywhere}\n.story-cover{height:236mm;position:relative;background:#153d42;overflow:hidden}.story-cover>img{width:100%;height:100%;object-fit:cover;object-position:31% center}.story-overlay{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding:14mm 7mm;background:linear-gradient(180deg,#0d262db5,transparent 55%,#0b242d88);color:#fff4dd}.story-overlay h1{font-size:54pt;line-height:1.1;margin:7mm 0 1mm!important;overflow-wrap:anywhere;max-width:100%}.story-overlay p{font-family:Fraunces,Georgia,serif;font-size:22pt}.story-overlay small{margin-top:auto;font-size:12pt}.story-spread{height:235mm;background:#f8eddb;display:flex;flex-direction:column;border:.3mm solid #e4d8bd;overflow:hidden}.story-picture{height:117mm;position:relative;overflow:hidden;background:#235450}.story-picture img{width:100%;height:100%;object-fit:cover}.story-star{position:absolute;bottom:5mm;right:5mm;color:white;font-size:25pt;text-shadow:0 1px 5px #333}.story-text{padding:9mm 10mm;display:grid;align-content:center;gap:5mm;flex:1}.story-text h2{font-size:28pt;line-height:1.05;overflow-wrap:anywhere}.story-text p{font-size:15pt;line-height:1.55;overflow-wrap:anywhere}.story-text small{font-size:10pt;color:#85603c}\n@page{size:letter portrait;margin:0}\n@media print{html,body{margin:0;padding:0;background:#fff;width:215.9mm}.top,.main-shell{display:none!important}body.print-authorized #print-area{display:block!important}body:not(.print-authorized):after{display:block;content:"La vista previa no es un archivo de impresión. Activa tu producto para obtener las hojas completas.";font:14pt Arial;padding:20mm}#print-area .sheet{margin:0;page-break-after:always;break-after:page;box-shadow:none}#print-area .sheet:last-child{page-break-after:auto;break-after:auto}}\n.story-picture.scene img{position:absolute;width:200%;height:auto;max-width:none;object-fit:initial;left:var(--scene-x,0);top:var(--scene-y,-40mm)}\n.scene-1,.scene-3,.scene-5{--scene-x:-100%}.scene-2,.scene-3{--scene-y:-238mm}.scene-4,.scene-5{--scene-y:-436mm}\n/* An honest view of the complete assembled board instead of only one quarter. */\n.hero-preview .assembled-preview{width:100%;max-width:440px;aspect-ratio:1/1.07;transform:rotate(-2deg);padding:12px;display:flex;flex-direction:column;background:#fffef7;gap:7px;border-radius:2px}\n.board-display-title{display:grid;gap:1px;text-align:center}.board-display-title span{font-size:8px;letter-spacing:.18em;font-weight:700;color:#7c633d}.board-display-title strong{font-family:Fraunces,Georgia,serif;font-size:clamp(19px,3.3vw,33px);line-height:1.05;overflow-wrap:anywhere}.board-display-title small{font-size:9px;color:#6f6c5f}.full-board{flex:1;min-height:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr));gap:1px;background:#d8d5c6;padding:1px}.full-board .tile{padding:3px 3px 6px;gap:3px;min-height:0;justify-content:space-between;border:0}.full-board .tile:after{height:4px}.full-board .tile-top{font-size:6px;gap:1px}.full-board .tile-top b{font-size:9px}.full-board .tile-top span{font-size:6px;line-height:1}.full-board .tile strong{font-size:clamp(7px,.8vw,11px);line-height:1.1;overflow-wrap:anywhere}.full-board .tile small{font-size:6px;line-height:1.1}.board-display-foot{display:flex;justify-content:space-between;font-size:7px;color:#635e4c;font-weight:700;letter-spacing:.05em}.hero-preview .assembled-preview.locked:after{font-size:25px;color:#34493d31}.sample-button{display:flex;margin:8px auto 0;font-size:12px;min-height:38px}\n@media(max-width:760px){.full-board .tile strong{font-size:8px}.hero-preview .assembled-preview{max-width:360px}}\n@media print{body.sample-print-authorized #print-area{display:block!important}body.sample-print-authorized:after{display:none!important}body.sample-print-authorized #print-area .sheet:after{content:"MUESTRA GRATUITA";position:absolute;top:44%;left:5%;width:90%;text-align:center;transform:rotate(-25deg);font-size:36pt;letter-spacing:.08em;color:#7b837b55;font-weight:700;z-index:10;pointer-events:none}}\n';
var assets = {
  "/mision/assets/fraunces.woff": "a83dcfcb8fddc28ef92f9dfcca35bfa391d645189fac277d2d63194e178a3c7b",
  "/mision/assets/dm-sans.woff": "d31250780387fa375bf0b7ebfb0c4df4386a07f15c6a773fa223a07952898f96",
  "/mision/assets/dm-sans-bold.woff": "60e1829fdb1f07bc6a58bc56e152ea131003bccb5a3edb5a26b8165f5e2c02bb",
  "/taller/story-cover.webp": "05af00f869feae66db53901ab261a4b916fdf2aab5116bfc867d0faaefeea72c",
  "/taller/story-scenes.webp": "53f2e156d91a9822436a4aa9669054538c60e64d500bb1fc348bbb5f09068ffd"
};

// workers/dantagle-checkout/pdf.mjs
var kinds = { micomuna: "board", juegodemesa: "board-personal", invitacion: "invite", "14febrero": "couple", cuentopersonalizado: "story", juegopersonalizado: "friends" };
var accents = { micomuna: "ochre", juegodemesa: "blue", invitacion: "rose", "14febrero": "rose", cuentopersonalizado: "forest", juegopersonalizado: "blue" };
var assetOrigin = "https://dantagle.cl";
var hex = (a) => Array.from(new Uint8Array(a), (x) => x.toString(16).padStart(2, "0")).join("");
function b64(a) {
  let s = "";
  for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192));
  return btoa(s);
}
async function asset(path) {
  const r = await fetch(assetOrigin + path, { redirect: "error", signal: AbortSignal.timeout(1e4) });
  if (!r.ok || Number(r.headers.get("content-length")) > 1e6) throw Error("Asset unavailable");
  const data = await r.arrayBuffer();
  if (data.byteLength > 1e6 || hex(await crypto.subtle.digest("SHA-256", data)) !== assets[path]) throw Error("Asset integrity mismatch");
  return "data:" + (path.endsWith(".woff") ? "font/woff" : "image/webp") + ";base64," + b64(new Uint8Array(data));
}
async function buildHTML(product, gift2) {
  if (!Object.hasOwn(kinds, product)) throw Error("Invalid product");
  let style = css, pages = globalThis.PrintStudio.render(kinds[product], gift2).join("");
  const paths = Object.keys(assets).filter((p) => p.endsWith(".woff") || product === "cuentopersonalizado");
  const values = await Promise.all(paths.map(asset));
  for (let i = 0; i < paths.length; i++) {
    style = style.replaceAll(paths[i], values[i]);
    pages = pages.replaceAll('src="' + paths[i] + '"', 'src="' + values[i] + '"');
  }
  const policy = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'";
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + policy + '"><style>' + style + '</style></head><body class="print-authorized" data-accent="' + accents[product] + '"><main id="print-area">' + pages + "</main></body></html>";
}
async function makePDF(env, product, gift2) {
  const html = await buildHTML(product, gift2);
  const r = await env.BROWSER.quickAction("pdf", { html, pdfOptions: { format: "letter", preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false, timeout: 3e4 }, rejectResourceTypes: ["script", "xhr", "fetch", "websocket", "eventsource", "media"], rejectRequestPattern: ["^https?://"] });
  if (!r.ok || !r.headers.get("content-type")?.includes("application/pdf")) throw Error("PDF failed");
  const b = new Uint8Array(await r.arrayBuffer());
  if (b.length < 100 || b.length > 2e7 || new TextDecoder().decode(b.subarray(0, 5)) !== "%PDF-") throw Error("Invalid PDF");
  return b;
}

// rompehielo/extra.mjs
var groups = [
  ["suave", "humor", [
    ["¿Qué objeto cotidiano merecería ser nuestro trofeo oficial?", "¿Dónde lo exhibiríamos?"],
    ["Si nos inventaran un feriado propio, ¿qué celebraríamos?", "¿Cuál sería la tradición obligatoria?"],
    ["¿Qué título le pondrías a una foto espontánea de este momento?", "¿Qué detalle delata a cada uno?"],
    ["¿Quién sería mejor inventando una excusa absurda para llegar tarde?", "Inventa una ahora."],
    ["¿Qué comida sería la mascota simbólica de nuestro grupo?", "¿Qué nombre tendría?"],
    ["Si hiciéramos una radio de 24 horas, ¿qué sección conducirías?", "¿Qué invitado llamarías?"],
    ["¿Qué actividad harías fatal pero con mucha confianza?", "¿Quién te acompañaría?"],
    ["¿Qué emoji describe mejor nuestra energía cuando estamos juntos?", "¿Qué emoji nos falta?"],
    ["¿Qué objeto llevarías a una cápsula del tiempo de hoy?", "¿Qué nota le dejarías al futuro?"],
    ["Si pudiéramos intercambiar un talento durante un día, ¿cuál elegirías?", "¿En qué lo aprovecharías?"],
    ["¿Qué pequeño lujo barato alegra cualquier día?", "¿Con quién lo compartirías?"],
    ["¿Qué fue lo más inesperado que te hizo sonreír esta semana?", "¿Podríamos repetir esa sensación?"],
    ["¿Qué apodo inventarías para una versión de nosotros de dibujos animados?", "¿Qué poderes tendría?"],
    ["¿Qué plan improvisado harías con un presupuesto mínimo?", "¿Qué llevarías en la mochila?"],
    ["¿Cuál sería nuestra regla más divertida en un juego inventado?", "¿Y el premio por ganar?"],
    ["¿Qué olor, sabor o sonido elegirías para describir una tarde ideal?", "¿Qué recuerdo te provoca?"],
    ["Si una máquina pudiera preparar un plato perfecto cada vez, ¿cuál sería?", "¿A quién invitarías?"],
    ["¿Qué detalle del día de hoy contarías en una anécdota dentro de diez años?", "¿Qué parte exagerarías?"],
    ["¿Qué tradición inventarías para celebrar cualquier logro pequeño?", "¿Cómo ensayaríamos hoy?"],
    ["Si pudiéramos crear un museo de nuestros momentos graciosos, ¿qué iría en la entrada?", "¿Qué diría la placa?"],
    ["¿Qué juguete o pasatiempo de tu infancia rescatarías para una tarde juntos?", "¿Quién aprendería más rápido?"],
    ["¿Qué pregunta inesperada te gustaría hacerle a todos los que están aquí?", "Responde tú primero."],
    ["¿Qué película elegirías para una noche sin celulares?", "¿Qué picoteo la acompañaría?"],
    ["¿Qué costumbre ajena te parecía rara hasta que la probaste?", "¿La recomendarías?"]
  ]],
  ["medio", "conexión", [
    ["¿Qué detalle pequeño te ayuda a sentir que alguien realmente te escuchó?", "¿Cómo podríamos hacerlo más seguido?"],
    ["¿Qué conversación recuerdas por la calma que te dejó?", "¿Qué la hizo distinta?"],
    ["¿Qué te gustaría que entendiéramos mejor de tus días comunes?", "¿Cómo podemos preguntarte sin presionar?"],
    ["¿Qué gesto de cariño o amistad te resulta más natural dar?", "¿Y cuál te gusta recibir?"],
    ["¿Qué parte de tu carácter aprecias más ahora que antes?", "¿Quién te ayudó a descubrirla?"],
    ["¿Qué cosa sencilla podríamos aprender juntos durante una tarde?", "¿Qué sería un buen primer intento?"],
    ["¿Qué significa para ti pasar tiempo de calidad sin hacer nada especial?", "Describe ese momento."],
    ["¿Qué desacuerdo pequeño nos podría enseñar a escucharnos mejor?", "¿Qué haría que fuera más fácil conversarlo?"],
    ["¿Qué cosa te hace confiar en que puedes ser tú mismo con alguien?", "¿Cómo podemos cuidar ese espacio?"],
    ["¿Qué actividad te devuelve energía después de un día agotador?", "¿Prefieres compañía o tranquilidad?"],
    ["¿Qué enseñanza de alguien querido te gustaría transmitir?", "¿Cuándo empezó a tener sentido?"],
    ["¿Qué logro cotidiano te gustaría que celebráramos más?", "¿Cómo se vería esa celebración?"],
    ["¿Qué historia de tu infancia todavía influye en tus decisiones?", "¿Qué aprendiste de ella?"],
    ["¿Qué pregunta amable te gustaría recibir cuando estás muy ocupado?", "¿Cómo te gustaría responderla?"],
    ["¿Cuál es una señal de que necesitas un descanso?", "¿Qué ayuda concreta agradecerías?"],
    ["¿Qué recuerdo de nosotros te gustaría contar desde tu propia perspectiva?", "¿Qué viste que tal vez los demás no notaron?"],
    ["¿Qué lugar imaginario sería perfecto para una sobremesa interminable?", "¿Qué temas aparecerían?"],
    ["¿En qué aspecto has cambiado de opinión últimamente?", "¿Qué te hizo considerar otra perspectiva?"],
    ["¿Qué hábito pequeño te gustaría compartir con quienes te acompañan?", "¿Cuándo podríamos probarlo?"],
    ["¿Qué cualidad te sorprende encontrar en alguien cercano?", "¿En qué situación la viste?"],
    ["¿Qué haría que una conversación difícil se sintiera más humana?", "¿Qué frase nos ayudaría a comenzar?"],
    ["¿Qué instante del último mes merece un poco más de atención?", "¿Qué aprendiste de él?"],
    ["¿Qué plan pendiente podríamos convertir en una fecha concreta?", "¿Cuál sería el primer paso?"],
    ["¿Qué detalle te hace sentir bienvenido cuando llegas a un lugar?", "¿Cómo podríamos replicarlo?"]
  ]],
  ["profundo", "reflexión", [
    ["¿Qué parte de ti te gustaría poder mostrar sin sentir que tienes que explicarla?", "¿Qué ambiente ayudaría a hacerlo?"],
    ["¿Qué valor quieres que se note en la forma en que tratas a los demás?", "¿Cuándo fue más difícil practicarlo?"],
    ["¿Qué decisión de tu pasado entiendes con más cariño después de crecer?", "¿Qué le dirías a aquella versión de ti?"],
    ["¿Qué idea de una vida plena ha evolucionado para ti?", "¿Qué ya no necesitas demostrar?"],
    ["¿Qué límite saludable aprendiste a poner con el paso del tiempo?", "¿Cómo pueden respetarlo quienes te quieren?"],
    ["¿Qué te gustaría reconstruir cuando sientas que pierdes el rumbo?", "¿Qué gesto de apoyo sería útil?"],
    ["¿Qué diferencia hay para ti entre que alguien te aconseje y que te acompañe?", "¿Qué necesitas en este momento?"],
    ["¿Qué miedo cotidiano ha perdido fuerza gracias a una experiencia positiva?", "¿Qué hizo posible ese cambio?"],
    ["¿Qué te gustaría conservar de ti aunque cambien tus circunstancias?", "¿Qué te ayuda a recordarlo?"],
    ["¿Qué idea sobre el éxito decidiste dejar atrás?", "¿Qué medirías de otra manera hoy?"],
    ["¿Qué aprendiste de recibir una disculpa sincera?", "¿Cómo te gustaría pedir perdón tú?"],
    ["¿Qué significa la paciencia cuando alguien que quieres está creciendo?", "¿Cómo podemos practicarla juntos?"],
    ["¿Qué tema merece una pausa antes de formarnos una opinión?", "¿Qué sería una buena pregunta para comprenderlo?"],
    ["¿Qué momento te enseñó que no tienes que resolver todo solo?", "¿Qué aprendiste sobre pedir ayuda?"],
    ["¿Qué recuerdo te recuerda que las cosas pequeñas importan?", "¿Qué podríamos hacer para cuidarlas?"],
    ["¿Qué sueño has reformulado sin dejar de sentir ilusión?", "¿Qué versión nueva te entusiasma?"],
    ["¿Qué quieres que las personas sientan después de pasar tiempo contigo?", "¿Qué acción sencilla puede ayudar a lograrlo?"],
    ["¿Qué rasgo admiras en alguien que piensa distinto a ti?", "¿Qué podrías aprender de esa diferencia?"],
    ["¿Qué parte de tu futuro te gustaría construir con más libertad?", "¿Qué compromiso contigo facilitaría ese camino?"],
    ["¿Qué verdad amable te gustaría recordar en los días difíciles?", "¿Cómo podemos recordárnosla?"],
    ["¿Qué significa para ti ser una persona presente?", "¿Cómo notarías que lo estás logrando?"],
    ["¿Qué conversación te gustaría tener sin reloj ni distracciones?", "¿Con quién la tendrías?"],
    ["¿Qué promesa pequeña contigo mismo te gustaría mantener?", "¿Qué apoyo te gustaría recibir?"],
    ["¿Qué aprendizaje de nuestras conversaciones quisieras llevarte de esta mesa?", "¿Cómo lo convertirías en una acción?"]
  ]]
];
var EXTRA = groups.flatMap(([level, category, pairs]) => pairs.map(([question, followUp]) => ({ question, followUp, level, category })));

// rompehielo/avatar.mjs
var PALETTES = {
  skin: { Porcelana: "#F7D8C4", Clara: "#F2BD98", Durazno: "#ECAA80", Trigueña: "#C98A60", Oliva: "#B77B51", Marrón: "#996047", Ébano: "#684438", Profunda: "#4A302B" },
  hairColor: { Negro: "#242330", Castaño: "#593A30", Chocolate: "#82523C", Rubio: "#E8B755", Cobrizo: "#AD5037", Gris: "#9BA4AA", Blanco: "#E9E4DB", Rosa: "#D76C9E", Azul: "#4274A7", Violeta: "#7965AD", Verde: "#397F72" },
  eyeColor: { Café: "#5A3C30", Miel: "#A66D31", Negro: "#252A34", Azul: "#4983A0", Verde: "#5B8460", Gris: "#87939A", Avellana: "#94914F" },
  clothingColor: { Crema: "#F3E2C5", Negro: "#343746", Rojo: "#CE5651", Rosa: "#DA8CA7", Azul: "#496FA4", Verde: "#4C927E", Violeta: "#8A76B3", Amarillo: "#EBC16A", Blanco: "#EEECE8", Naranja: "#DA8A4F", Terracota: "#AA514B" },
  accessoryColor: { Dorado: "#E5B94E", Negro: "#33313D", Plata: "#C5CED6", Rojo: "#CD5654", Rosa: "#D987A8", Azul: "#4B7BA2", Verde: "#559580", Crema: "#F4E5CE", Violeta: "#9878B7" }
};
var AVATAR_OPTIONS = {
  face: { round: "Redonda", oval: "Ovalada", square: "Cuadrada", heart: "Corazón", long: "Alargada" },
  hair: { side: "Corto de lado", crop: "Corto texturizado", curly: "Rulos", afro: "Afro", waves: "Ondas largas", long: "Liso largo", bob: "Melena", bun: "Moño alto", ponytail: "Cola de caballo", braid: "Trenza", fringe: "Flequillo", spike: "Puntas", shaved: "Rapado", bald: "Sin cabello" },
  eyes: { round: "Redondos", almond: "Almendrados", happy: "Sonrientes", wink: "Guiño", sleepy: "Relajados", wide: "Grandes" },
  mouth: { smile: "Sonrisa", grin: "Sonrisa con dientes", laugh: "Risa abierta", neutral: "Seria", kiss: "Beso", lips: "Labios pintados" },
  nose: { small: "Pequeña", round: "Redondeada", straight: "Recta", wide: "Ancha" },
  facialHair: { none: "Sin barba", stubble: "Barba corta", beard: "Barba completa", mustache: "Bigote", goatee: "Candado" },
  extras: { none: "Sin detalle", freckles: "Pecas", blush: "Rubor", piercing: "Piercing", beauty: "Lunar" },
  glasses: { none: "Sin lentes", round: "Redondos", square: "Rectangulares", sun: "De sol", heart: "Corazón" },
  clothing: { tee: "Polera", hoodie: "Polerón", sweater: "Chaleco", jacket: "Chaqueta", suit: "Traje", dress: "Blusa", sport: "Camiseta deportiva", overalls: "Overol", turtleneck: "Cuello alto" },
  headwear: { none: "Sin accesorio", cap: "Gorra", beanie: "Gorro", crown: "Corona", flower: "Flor", headband: "Cintillo", headphones: "Audífonos", cowboy: "Sombrero", bow: "Lazo" },
  gesture: { none: "Manos abajo", wave: "Saludando", peace: "Paz", heart: "Corazón", coffee: "Café", flower: "Flor", book: "Libro", guitar: "Guitarra", camera: "Cámara" }
};
var FIELD_LABELS = { face: "Forma del rostro", skin: "Tono de piel", eyes: "Forma de ojos", eyeColor: "Color de ojos", nose: "Nariz", mouth: "Boca y expresión", facialHair: "Barba / bigote", extras: "Detalle facial", hair: "Peinado", hairColor: "Color del pelo", headwear: "Gorros y accesorios", accessoryColor: "Color del accesorio", clothing: "Ropa", clothingColor: "Color de ropa", gesture: "Manos / elemento", glasses: "Lentes" };
var fieldOptions = { ...AVATAR_OPTIONS, ...PALETTES };
function validateAvatar(v) {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw Error("Personaje inválido.");
  const out = {};
  for (const [k, options] of Object.entries(fieldOptions)) {
    if (typeof v[k] !== "string" || !Object.hasOwn(options, v[k])) throw Error("Opción de personaje inválida: " + FIELD_LABELS[k]);
    out[k] = v[k];
  }
  return out;
}
var LAYOUTS = { classic: "Clásico", portrait: "Protagonistas", badge: "Sello" };
var PATTERNS = { plain: "Liso", dots: "Puntos", lines: "Rayas", stars: "Estrellas", grid: "Cuadrícula", hearts: "Corazones" };
var BORDERS = { double: "Doble", single: "Simple", none: "Sin marco" };
var MODES = { icon: "Símbolo", avatars: "Personajes", photo: "Mi foto" };
var MAX_PHOTO_CHARS = 21e4;
function validatePhoto(data) {
  if (typeof data !== "string" || data.length > MAX_PHOTO_CHARS || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(data)) throw Error("La fotografía debe ser un JPEG válido y optimizado.");
  let b;
  try {
    b = atob(data.split(",")[1]);
  } catch {
    throw Error("Fotografía inválida.");
  }
  const at = (i2) => b.charCodeAt(i2);
  if (b.length < 10 || at(0) !== 255 || at(1) !== 216 || at(b.length - 2) !== 255 || at(b.length - 1) !== 217) throw Error("Fotografía inválida.");
  let i = 2, dim = null;
  while (i + 4 < b.length) {
    if (at(i) !== 255) break;
    while (at(i) === 255) i++;
    const mark = at(i++);
    if (mark === 218 || mark === 217) break;
    if (mark === 1 || mark >= 208 && mark <= 215) continue;
    const len = at(i) * 256 + at(i + 1);
    if (len < 2 || i + len > b.length) break;
    if ([192, 193, 194].includes(mark) && len >= 8) {
      dim = [at(i + 5) * 256 + at(i + 6), at(i + 3) * 256 + at(i + 4)];
      break;
    }
    i += len;
  }
  if (!dim || dim[0] !== dim[1] || dim[0] < 200 || dim[0] > 1024) throw Error("La fotografía debe ser cuadrada y tener entre 200 y 1024 píxeles.");
  return data;
}
function validateAppearance(v, names = []) {
  if (v === void 0) return void 0;
  if (!v || typeof v !== "object" || Array.isArray(v) || v.version !== 1 || !Object.hasOwn(MODES, v.mode) || !Object.hasOwn(LAYOUTS, v.layout) || !Object.hasOwn(PATTERNS, v.pattern) || !Object.hasOwn(BORDERS, v.border)) throw Error("Diseño de retiro inválido.");
  const out = { version: 1, mode: v.mode, layout: v.layout, pattern: v.pattern, border: v.border };
  if (v.mode === "avatars") {
    if (!Array.isArray(v.avatars) || v.avatars.length !== names.length || !names.length || names.length > 12) throw Error("Crea un personaje por cada nombre (máximo 12).");
    out.avatars = v.avatars.map(validateAvatar);
  }
  if (v.mode === "photo") out.photo = validatePhoto(v.photo);
  return out;
}

// rompehielo/deck.mjs
var PRICE = 9990;
var COUNT = 54;
var EXTENSION_PRICE = 5e3;
var PRINT_PRICE = 34990;
var PRINT_EXTENSION_PRICE = 2e4;
var BUNDLE_PRICE = 54990;
var PRICING_VERSION = 2;
var MAX_COUNT = COUNT * 2;
function priceBreakdown(count, physical = false) {
  if (![COUNT, MAX_COUNT].includes(count)) throw Error("Cantidad de cartas inválida.");
  const expanded = count === MAX_COUNT, digital = PRICE + (expanded ? EXTENSION_PRICE : 0), printing = physical ? PRINT_PRICE + (expanded ? PRINT_EXTENSION_PRICE : 0) : 0, subtotal = digital + printing, discount = physical && expanded ? subtotal - BUNDLE_PRICE : 0;
  return { digital, printing, subtotal, discount, total: subtotal - discount };
}
var priceFor = (count, physical = false) => priceBreakdown(count, physical).total;
function excludedShippingDestination(...parts) {
  const normalized = parts.join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ");
  return /\b(?:punta arenas|isla de pascua|rapa nui|hanga roa)\b/.test(normalized);
}
var CONTEXTS = {
  tinder_primera_cita: "Primera cita",
  cita_ambigua: "Nos estamos conociendo",
  cita_no_romantica: "Encuentro no romántico",
  pareja_reciente: "Pareja reciente",
  pareja_estable: "Pareja de tiempo",
  desconocidos_mesa: "Gente nueva",
  amigos_antiguos: "Amigos de siempre",
  amigos_recientes: "Amigos recientes",
  parejas_amigos: "Amigos y parejas",
  doble_cita: "Doble cita",
  familia_reunion: "Reunión familiar",
  familia_hermanos: "Hermanos",
  familia_primos: "Primos",
  carrete_fiesta: "Fiesta o previa"
};
var COLORS = {
  coral: { label: "Terracota", hex: "#A9483E", ink: "#79362F" },
  forest: { label: "Bosque", hex: "#28594C", ink: "#22463D" },
  violet: { label: "Lavanda", hex: "#67519B", ink: "#493777" },
  rose: { label: "Frambuesa", hex: "#9C315D", ink: "#76274C" },
  blue: { label: "Azul hielo", hex: "#244D70", ink: "#244D70" },
  black: { label: "Medianoche", hex: "#222638", ink: "#222638" },
  teal: { label: "Petróleo", hex: "#236773", ink: "#20515B" },
  plum: { label: "Ciruela", hex: "#67415C", ink: "#513448" },
  ochre: { label: "Ocre", hex: "#926124", ink: "#6C471A" },
  olive: { label: "Oliva", hex: "#596238", ink: "#414A29" },
  slate: { label: "Pizarra", hex: "#475B6D", ink: "#364756" },
  berry: { label: "Vino", hex: "#783A42", ink: "#602C34" }
};
var ICONS = {
  ice: { label: "Hielo", paths: [[[12, 2], [21, 7], [21, 17], [12, 22], [3, 17], [3, 7], [12, 2]], [[3, 7], [12, 12], [21, 7]], [[12, 12], [12, 22]]] },
  heart: { label: "Corazón", paths: [[[12, 21], [3, 12], [2, 8], [4, 4], [8, 3], [12, 7], [16, 3], [20, 4], [22, 8], [21, 12], [12, 21]]] },
  home: { label: "Casa", paths: [[[2, 11], [12, 2], [22, 11]], [[5, 10], [5, 22], [19, 22], [19, 10]], [[10, 22], [10, 15], [14, 15], [14, 22]]] },
  spark: { label: "Estrella", paths: [[[12, 2], [14.8, 9], [22, 12], [14.8, 15], [12, 22], [9.2, 15], [2, 12], [9.2, 9], [12, 2]]] },
  sun: { label: "Sol", circles: [[12, 12, 5]], paths: [[[12, 1], [12, 4]], [[12, 20], [12, 23]], [[1, 12], [4, 12]], [[20, 12], [23, 12]], [[4, 4], [6, 6]], [[18, 18], [20, 20]], [[4, 20], [6, 18]], [[18, 6], [20, 4]]] },
  moon: { label: "Luna", paths: [[[17, 2], [12, 3], [8, 6], [6, 10], [7, 15], [10, 18], [15, 19], [20, 16], [18, 20], [13, 22], [7, 21], [3, 17], [2, 12], [3, 7], [7, 3], [12, 2], [17, 2]]] },
  mountain: { label: "Montaña", paths: [[[1, 21], [9, 7], [13, 14], [17, 3], [23, 21], [1, 21]], [[14.5, 10], [17, 12], [19.5, 10]]] },
  link: { label: "Infinito", paths: [[[12, 12], [7, 7], [3, 8], [1, 12], [3, 16], [7, 17], [12, 12], [17, 7], [21, 8], [23, 12], [21, 16], [17, 17], [12, 12]]] },
  flower: { label: "Flor", circles: [[12, 12, 3], [12, 5, 4], [19, 12, 4], [12, 19, 4], [5, 12, 4]], paths: [] },
  coffee: { label: "Café", paths: [[[3, 8], [17, 8], [17, 14], [15, 18], [5, 18], [3, 14], [3, 8]], [[17, 9], [21, 9], [22, 12], [20, 15], [17, 15]], [[3, 21], [19, 21]], [[7, 5], [8, 2]], [[12, 5], [13, 2]]] },
  music: { label: "Música", paths: [[[8, 19], [8, 4], [20, 2], [20, 16]], [[8, 8], [20, 6]]], circles: [[5, 19, 3], [17, 16, 3]] },
  paw: { label: "Mascotas", paths: [[[5, 17], [7, 12], [12, 10], [17, 12], [19, 17], [17, 21], [12, 19], [7, 21], [5, 17]]], circles: [[4, 8, 2.5], [9, 5, 2.5], [15, 5, 2.5], [20, 8, 2.5]] },
  camera: { label: "Cámara", paths: [[[2, 7], [7, 7], [9, 4], [15, 4], [17, 7], [22, 7], [22, 20], [2, 20], [2, 7]]], circles: [[12, 13, 4]] },
  plane: { label: "Viaje", paths: [[[2, 10], [10, 9], [12, 2], [14, 2], [14, 9], [22, 10], [22, 13], [14, 12], [14, 19], [17, 21], [17, 23], [12, 21], [7, 23], [7, 21], [10, 19], [10, 12], [2, 13], [2, 10]]] },
  book: { label: "Libro", paths: [[[12, 5], [8, 3], [2, 3], [2, 19], [8, 19], [12, 21], [16, 19], [22, 19], [22, 3], [16, 3], [12, 5], [12, 21]]] },
  tree: { label: "Árbol", paths: [[[12, 2], [5, 9], [8, 9], [2, 16], [9, 16], [9, 22], [15, 22], [15, 16], [22, 16], [16, 9], [19, 9], [12, 2]]] },
  leaf: { label: "Naturaleza", paths: [[[3, 21], [8, 15], [17, 6]], [[4, 15], [5, 8], [11, 4], [22, 2], [20, 13], [16, 19], [8, 19], [4, 15]]] },
  flame: { label: "Llama", paths: [[[12, 2], [17, 9], [21, 13], [21, 17], [18, 21], [12, 23], [6, 21], [3, 17], [4, 12], [8, 10], [8, 5], [12, 2]], [[12, 13], [16, 18], [12, 21], [9, 18], [12, 13]]] },
  lightning: { label: "Rayo", paths: [[[13, 1], [3, 14], [10, 14], [9, 23], [21, 10], [14, 10], [13, 1]]] },
  diamond: { label: "Diamante", paths: [[[2, 8], [7, 2], [17, 2], [22, 8], [12, 23], [2, 8], [22, 8]], [[7, 2], [12, 23], [17, 2]]] },
  crown: { label: "Corona", paths: [[[2, 6], [7, 11], [12, 3], [17, 11], [22, 6], [19, 20], [5, 20], [2, 6]], [[5, 17], [19, 17]]] },
  bow: { label: "Lazo", paths: [[[12, 12], [3, 4], [3, 20], [12, 12], [21, 4], [21, 20], [12, 12]], [[12, 12], [8, 23]], [[12, 12], [16, 23]]] },
  gift: { label: "Regalo", paths: [[[3, 9], [21, 9], [21, 22], [3, 22], [3, 9]], [[2, 6], [22, 6], [22, 10], [2, 10], [2, 6]], [[12, 6], [12, 22]], [[12, 6], [6, 2], [3, 3], [5, 6]], [[12, 6], [18, 2], [21, 3], [19, 6]]] },
  globe: { label: "Mundo", circles: [[12, 12, 10]], paths: [[[2, 12], [22, 12]], [[12, 2], [8, 6], [7, 12], [8, 18], [12, 22], [16, 18], [17, 12], [16, 6], [12, 2]]] },
  chat: { label: "Conversación", paths: [[[3, 3], [21, 3], [21, 17], [12, 17], [6, 22], [6, 17], [3, 17], [3, 3]], [[7, 8], [17, 8]], [[7, 12], [15, 12]]] },
  smile: { label: "Sonrisa", circles: [[12, 12, 10], [8, 9, 1], [16, 9, 1]], paths: [[[7, 14], [9, 17], [12, 18], [15, 17], [17, 14]]] },
  puzzle: { label: "Puzle", paths: [[[3, 3], [9, 3], [9, 7], [12, 8], [15, 7], [15, 3], [21, 3], [21, 9], [17, 9], [16, 12], [17, 15], [21, 15], [21, 21], [15, 21], [15, 17], [12, 16], [9, 17], [9, 21], [3, 21], [3, 15], [7, 15], [8, 12], [7, 9], [3, 9], [3, 3]]] },
  anchor: { label: "Ancla", circles: [[12, 4, 3]], paths: [[[12, 7], [12, 22]], [[6, 12], [18, 12]], [[2, 15], [2, 19], [7, 22], [12, 22], [17, 22], [22, 19], [22, 15]], [[2, 15], [6, 17]], [[22, 15], [18, 17]]] },
  planet: { label: "Planeta", circles: [[12, 12, 7]], paths: [[[3, 17], [1, 16], [2, 13], [7, 8], [17, 4], [22, 5], [23, 7], [22, 10], [17, 14], [8, 19], [3, 19], [3, 17]]] },
  butterfly: { label: "Mariposa", paths: [[[12, 12], [8, 4], [3, 3], [2, 9], [7, 13], [2, 17], [5, 22], [10, 18], [12, 12], [14, 18], [19, 22], [22, 17], [17, 13], [22, 9], [21, 3], [16, 4], [12, 12]], [[12, 8], [9, 3]], [[12, 8], [15, 3]]] },
  ribbon: { label: "Lazo de apoyo", paths: [[[12, 3], [17, 5], [18, 10], [6, 22], [3, 19], [13, 8], [12, 6], [10, 8], [21, 19], [18, 22], [6, 10], [7, 5], [12, 3]]] },
  compass: { label: "Brújula", circles: [[12, 12, 10]], paths: [[[16, 7], [14, 14], [7, 17], [10, 10], [16, 7]]] },
  ball: { label: "Deporte", circles: [[12, 12, 10]], paths: [[[2, 12], [22, 12]], [[12, 2], [12, 22]], [[5, 5], [9, 10], [9, 14], [5, 19]], [[19, 5], [15, 10], [15, 14], [19, 19]]] },
  guitar: { label: "Guitarra", paths: [[[5, 21], [2, 17], [3, 13], [7, 11], [10, 13], [12, 11], [11, 7], [15, 3], [19, 3], [21, 6], [10, 17], [10, 20], [5, 21]]], circles: [[7, 16, 2]] },
  stars: { label: "Constelación", paths: [[[5, 2], [6, 6], [10, 7], [6, 8], [5, 12], [4, 8], [0, 7], [4, 6], [5, 2]], [[17, 9], [19, 14], [24, 16], [19, 17], [17, 23], [15, 17], [10, 16], [15, 14], [17, 9]]] },
  cat: { label: "Gato", paths: [[[3, 13], [3, 3], [10, 8], [14, 8], [21, 3], [21, 13], [19, 19], [12, 22], [5, 19], [3, 13]], [[10, 16], [12, 18], [14, 16]], [[1, 15], [6, 16]], [[18, 16], [23, 15]]], circles: [[8, 13, 1], [16, 13, 1]] },
  dog: { label: "Perro", paths: [[[5, 5], [1, 8], [2, 17], [5, 18], [7, 7], [12, 5], [17, 7], [19, 18], [22, 17], [23, 8], [19, 5], [17, 7], [19, 17], [17, 21], [7, 21], [5, 17], [7, 7]], [[9, 17], [12, 19], [15, 17]]], circles: [[8, 13, 1], [16, 13, 1], [12, 16, 1.3]] },
  glasses: { label: "Lentes", circles: [[6, 12, 5], [18, 12, 5]], paths: [[[11, 11], [13, 11]], [[1, 11], [0, 7]], [[23, 11], [24, 7]]] },
  handshake: { label: "Amistad", paths: [[[1, 8], [6, 4], [10, 8], [7, 11], [10, 14], [14, 10], [22, 17], [17, 22], [6, 16], [1, 8]], [[10, 8], [14, 5], [23, 10], [22, 17]], [[11, 14], [17, 20]], [[8, 16], [14, 22]]] },
  ring: { label: "Anillo", circles: [[12, 15, 7]], paths: [[[8, 8], [7, 4], [10, 1], [14, 1], [17, 4], [16, 8], [8, 8]], [[7, 4], [17, 4]]] },
  heart2: { label: "Dos corazones", paths: [[[9, 16], [1, 9], [1, 5], [5, 3], [9, 7], [13, 3], [17, 5], [17, 9], [9, 16]], [[15, 22], [8, 16], [8, 12], [12, 10], [15, 13], [18, 10], [23, 12], [23, 16], [15, 22]]] }
};
function clean(s, max = 100) {
  return String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
function validateDeck(deck) {
  if (!deck || deck.version !== 1 || !Object.hasOwn(CONTEXTS, deck.context) || !Object.hasOwn(ICONS, deck.icon) || !Object.hasOwn(COLORS, deck.color) || !Array.isArray(deck.cards) || ![COUNT, MAX_COUNT].includes(deck.cards.length)) throw Error("Mazo inválido.");
  const edition = clean(deck.edition, 48);
  if (!edition) throw Error("El nombre de edición es obligatorio.");
  const printable = (s) => !/[^ -ÿ‘’“”–—…]/.test(s);
  if (!printable(edition)) throw Error("Usa letras, números y signos latinos en el nombre de tu edición (el ícono se elige aparte).");
  const cards = deck.cards.map((c) => {
    if (!c || typeof c.question !== "string" || typeof c.followUp !== "string" || !["suave", "medio", "profundo"].includes(c.level)) throw Error("Carta inválida.");
    const question = clean(c.question, 320), followUp = clean(c.followUp, 240);
    if (!question || !followUp) throw Error("Carta incompleta.");
    if (!printable(question) || !printable(followUp)) throw Error("Para imprimir el mazo, usa letras y signos latinos en tus nombres y recuerdos.");
    return { question, followUp, level: c.level, category: clean(c.category, 30) || "conexión" };
  });
  if (new Set(cards.map((c) => c.question.toLocaleLowerCase())).size !== cards.length) throw Error("Hay preguntas repetidas.");
  const names = Array.isArray(deck.names) ? deck.names.slice(0, 12).map((n) => clean(n, 30)).filter(Boolean) : [];
  const backDesign = validateAppearance(deck.backDesign, names);
  return { version: 1, edition, context: deck.context, icon: deck.icon, color: deck.color, names, cards, ...backDesign ? { backDesign } : {} };
}

// workers/dantagle-checkout/index.mjs
var APP = "https://dantagle.cl";
var API = "/api/checkout/v1";
const collectionProducts={
 cuento:{title:'Mi mundo de cuento',price:12990,tag:'Cuentos para niños',headline:'La próxima aventura lleva su nombre.',intro:'Conviértelo en protagonista de una historia ilustrada: elige su mundo, personaje, compañero y una dedicatoria para siempre.',benefits:['8 páginas ilustradas','3 aventuras originales','Libro digital + PDF'],theme:'story',action:'Crear su cuento',fields:[
 [{name:'name',label:'¿Cómo se llama?',max:35,hint:'Luna'},{name:'age',label:'Edad',opts:['3–5 años','6–8 años','9–11 años']}],
 [{name:'world',label:'¿Dónde vivirá su aventura?',opts:['Bosque de las estrellas','Isla de los secretos','Ciudad de las nubes']},{name:'companion',label:'Su compañero de aventura',max:35,hint:'Pipo, el zorrito'},{name:'value',label:'Su superpoder',opts:['Valentía','Amabilidad','Curiosidad','Creatividad']}],
 [{name:'skin',label:'Tono de piel',opts:['Arena','Miel','Cobre','Cacao']},{name:'hair',label:'Color de pelo',opts:['Negro','Castaño','Rubio','Azul noche']},{name:'style',label:'Peinado',opts:['Corto','Largo','Rizos','Gorra']},{name:'coat',label:'Ropa',opts:['Coral','Menta','Oro','Lila']}],
 [{name:'from',label:'Un regalo de…',max:40,hint:'Mamá y Papá'},{name:'note',label:'Dedicatoria que quedará en su libro',max:220,hint:'Nunca dejes de imaginar…',long:true}]
 ]},
 tablero:{title:'La ruta de nosotros',price:14990,tag:'Juego de mesa personalizado',headline:'Su historia merece su propio tablero.',intro:'Sus lugares, anécdotas y desafíos se convierten en un juego de mesa original. Jugable en el navegador y listo para imprimir.',benefits:['24 casillas','36 cartas','2 a 6 jugadores'],theme:'board',action:'Crear mi tablero',fields:[
 [{name:'edition',label:'Edición',max:42,hint:'Los de siempre'},{name:'group',label:'¿Para quién es?',opts:['Familia','Amigos','Pareja']},{name:'players',label:'Nombres separados por coma (2 a 6)',max:100,hint:'Alex, Dani, Fran, Nico'}],
 [{name:'place1',label:'Lugar de encuentro',max:45,hint:'La casa de la abuela'},{name:'place2',label:'Lugar de una aventura',max:45,hint:'La playa'},{name:'place3',label:'Lugar favorito',max:45,hint:'La pizzería'},{name:'place4',label:'Lugar inolvidable',max:45,hint:'El sur'}],
 [{name:'memory',label:'Una anécdota memorable',max:150,hint:'Cuando nos perdimos en el viaje…',long:true},{name:'joke',label:'Una broma o frase interna',max:100,hint:'¡Se tenía que decir!'},{name:'mode',label:'Modalidad',opts:['Competitivo','Cooperativo']}],
 [{name:'palette',label:'Diseño del tablero',opts:['Costa','Bosque','Atardecer']},{name:'note',label:'Dedicatoria',max:180,hint:'Para todas las aventuras que nos faltan.',long:true}]
 ]},
 citas:{title:'52 citas pendientes',price:9990,tag:'Un año para conectar',headline:'Que no se les pase otro año diciendo «algún día».',intro:'Un año de panoramas pensados para ustedes. Arma su calendario de 52 citas con planes sencillos, aventuras, casa y tiempo para conversar.',benefits:['52 planes distintos','Calendario descargable','Cartas imprimibles'],theme:'dates',action:'Crear nuestras 52 citas',fields:[
 [{name:'a',label:'Tu nombre',max:28,hint:'Dani'},{name:'b',label:'Su nombre',max:28,hint:'Alex'},{name:'place',label:'Su lugar especial',max:55,hint:'El parque donde nos conocimos'}],
 [{name:'budget',label:'Presupuesto preferido',opts:['Casi sin gasto','Económico','Variado']},{name:'style',label:'¿Qué disfrutan más?',opts:['Casa y calma','Aventura y aire libre','Comida y conversación','Un poco de todo']},{name:'pace',label:'Su mejor momento',opts:['Mañanas','Tardes','Noches','Flexible']}],
 [{name:'food',label:'Comida que les encanta',max:55,hint:'Pizza casera'},{name:'dream',label:'Algo que siempre han querido hacer',max:100,hint:'Ver el amanecer juntos'},{name:'start',label:'¿Cuándo empezarán?',type:'date'}],
 [{name:'note',label:'Mensaje de inicio',max:180,long:true,hint:'Este año quiero que tengamos más historias juntos.'}]
 ]}
};
const collectionKeys=Object.keys(collectionProducts);
function validateCollection(product,v){
 const spec=collectionProducts[product];if(!spec||!v||typeof v!=='object'||v.version!==1)throw Error('Personalización inválida.');
 const d={version:1};
 for(const f of spec.fields.flat()){
  const x=v[f.name];
  if(typeof x!=='string'||!x.trim()||x.length>(f.max||50)||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(x))throw Error('Completa '+f.label+'.');
  d[f.name]=x.normalize('NFC').trim();
  if(f.opts&&!f.opts.includes(d[f.name]))throw Error('Opción inválida.');
  if(f.type==='date'&&(!/^20\d\d-\d\d-\d\d$/.test(x)||Number.isNaN(Date.parse(x+'T00:00:00Z'))||new Date(x+'T00:00:00Z').toISOString().slice(0,10)!==x))throw Error('Fecha inválida.');
 }
 if(product==='tablero'){const names=collectionPlayers(d);if(names.length<2||names.length>6||names.some(n=>n.length>24)||new Set(names.map(n=>n.toLowerCase())).size!==names.length)throw Error('Escribe entre 2 y 6 nombres distintos (máx. 24 caracteres cada uno).');}
 return d;
}
function collectionPlayers(d){return d.players.split(',').map(x=>x.trim()).filter(Boolean)}

var RESCUE = "videojuego-personalizado-para-parejas";
var PRODUCTS = {
 cuento:{title:"Mi mundo de cuento",amount:12990,digital:true},
 tablero:{title:"La ruta de nosotros",amount:14990,digital:true},
 citas:{title:"52 citas pendientes",amount:9990,digital:true},
  rompehielo: { title: "Rompehielo", amount: PRICE, digital: true },
  [RESCUE]: { title: "Rescate en las nubes", amount: 9990, digital: true },
  mision: { title: "MISIÓN", amount: 19900, digital: true },
  aventura: { title: "Nuestra aventura", amount: 19900, digital: true },
  "abrelo-cuando": { title: "Ábrelo cuando…", amount: 9900, digital: true },
  micomuna: { title: "MI COMUNA", amount: 19900, fields: { comuna: 45, edition: 45, players: 55, dedication: 110 }, places: true },
  juegodemesa: { title: "MI TABLERO", amount: 14900, fields: { comuna: 45, edition: 45, players: 55, dedication: 110 }, places: true },
  invitacion: { title: "LA INVITACIÓN", amount: 9900, fields: { event: 45, names: 55, date: 45, time: 25, place: 65, address: 85, note: 150, rsvp: 85 } },
  "14febrero": { title: "NOSOTROS DOS", amount: 9900, fields: { name: 35, other: 35, first: 65, memory: 85, inside: 60, dream: 85, note: 140 } },
  cuentopersonalizado: { title: "EL PEQUEÑO GRAN VIAJE", amount: 14900, fields: { name: 35, companion: 35, place: 55, quality: 30, from: 50, note: 160 } },
  juegopersonalizado: { title: "¿QUIÉN NOS CONOCE?", amount: 9900, fields: { group: 50, occasion: 55, names: 85, place: 65, memory: 85, inside: 75, note: 140 } }
};
var productOf = (v) => typeof v === "string" && Object.hasOwn(PRODUCTS, v) ? v : null;
var productPath = (p) => APP + "/" + (productOf(p) || "mision") + "/";
function printableGift(v, p) {
  const spec = PRODUCTS[p];
  if (!v || typeof v !== "object" || v.version !== 1) fail(400, "Personalización inválida.");
  const gift2 = { version: 1, theme: ["classic", "midnight", "modern"].includes(v.theme) ? v.theme : "classic" };
  for (const [k, max] of Object.entries(spec.fields)) {
    if (typeof v[k] !== "string" || v[k].length > max || !v[k].trim() && k !== "rsvp") fail(400, "Completa los datos de tu producto.");
    gift2[k] = clean2(v[k]);
  }
  if (spec.places) {
    if (!Array.isArray(v.places) || v.places.length !== 12 || v.places.some((x) => typeof x !== "string" || !x.trim() || x.length > 50) || new Set(v.places.map((x) => x.trim().toLocaleLowerCase())).size !== 12) fail(400, "Ingresa 12 lugares distintos.");
    gift2.places = v.places.map(clean2);
    if (new Set(gift2.places.map((x) => x.toLocaleLowerCase())).size !== 12) fail(400, "Ingresa 12 lugares distintos.");
  }
  return gift2;
}
var encoder = new TextEncoder();
var hex2 = (value) => Array.from(new Uint8Array(value), (x) => x.toString(16).padStart(2, "0")).join("");
var token = () => hex2(crypto.getRandomValues(new Uint8Array(32)));
var hash = async (s) => hex2(await crypto.subtle.digest("SHA-256", encoder.encode(s)));
var tokenValid = (t) => typeof t === "string" && /^[a-f0-9]{64}$/.test(t);
var HTTPError = class extends Error {
  constructor(status2, message) {
    super(message);
    this.status = status2;
  }
};
var fail = (status2, message) => {
  throw new HTTPError(status2, message);
};
var fields = { to: 50, from: 50, place: 80, memory: 500, question: 120, answer: 80, wrong1: 80, wrong2: 80, letter: 900, wish: 120 };
function validateGift(v) {
  if (!v || typeof v !== "object" || v.version !== 1) fail(400, "Regalo inválido.");
  const gift2 = { version: 1, step: 4 };
  for (const [k, max] of Object.entries(fields)) {
    if (typeof v[k] !== "string" || v[k].length > max || !v[k].trim() && k !== "wish") fail(400, "Completa todos los detalles de la misión.");
    gift2[k] = clean2(v[k]);
  }
  if (new Set([gift2.answer, gift2.wrong1, gift2.wrong2].map((x) => x.toLocaleLowerCase())).size !== 3) fail(400, "Las respuestas deben ser diferentes.");
  for (const [k, values] of Object.entries({ occasion: ["Porque sí", "Aniversario", "Cumpleaños", "Una cita", "Amistad", "Celebración"], theme: ["valley", "night", "dawn"], symbol: ["✦", "◇", "☾"] })) {
    if (!values.includes(v[k])) fail(400, "Personalización inválida.");
    gift2[k] = v[k];
  }
  if (typeof v.photo !== "string" || v.photo.length > 7e5 || v.photo && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v.photo)) fail(400, "Fotografía inválida.");
  if (v.photo) validatePhoto2(v.photo);
  gift2.photo = v.photo;
  return gift2;
}
function experienceGift(v, p) {
 if(collectionKeys.includes(p)){try{return validateCollection(p,v)}catch(e){fail(400,e.message)}}
  if (!v || typeof v !== "object" || v.version !== 1) fail(400, "Personalización inválida.");
  const str = (x, max) => {
    if (typeof x !== "string" || x.length > max || !x.trim()) fail(400, "Completa todos los campos.");
    return clean2(x);
  };
  const gift2 = { version: 1, from: str(v.from, 40), to: str(v.to, 40), message: str(v.message, 900) };
  if (p === RESCUE) {
    if (gift2.from.length > 28 || gift2.to.length > 28 || !Array.isArray(v.memories) || v.memories.length !== 2) fail(400, "Historia incompleta.");
    gift2.memories = v.memories.map((x) => str(x, 280));
    for (const role of ["hero", "love"]) {
      const a = v[role];
      if (!a || typeof a.crown !== "boolean") fail(400, "Personaje inválido.");
      gift2[role] = { crown: a.crown };
      for (const prop of ["skin", "hair", "style", "coat"]) {
        if (!Number.isInteger(a[prop]) || a[prop] < 0 || a[prop] > 3) fail(400, "Personaje inválido.");
        gift2[role][prop] = a[prop];
      }
    }
    return gift2;
  }
  if (typeof v.photo !== "string" || v.photo.length > 49e4) fail(400, "Foto inválida.");
  if (v.photo) validatePhoto2(v.photo);
  gift2.photo = v.photo;
  const audio = v.audio ?? "";
  if (typeof audio !== "string" || audio.length > 181e3) fail(400, "Audio inválido.");
  if (audio) validateAudio(audio);
  gift2.audio = audio;
  if (p === "aventura") {
    if (!Number.isInteger(v.color) || v.color < 0 || v.color > 4 || !Number.isInteger(v.otherColor) || v.otherColor < 0 || v.otherColor > 4 || !Array.isArray(v.memories) || v.memories.length !== 3) fail(400, "Aventura inválida.");
    gift2.color = v.color;
    gift2.otherColor = v.otherColor;
    gift2.memories = v.memories.map((x) => str(x, 280));
  } else {
    if (!Array.isArray(v.letters) || v.letters.length !== 5) fail(400, "Debes escribir cinco cartas.");
    gift2.letters = v.letters.map((x) => {
      if (!x || typeof x !== "object") fail(400, "Carta inválida.");
      return { title: str(x.title, 65), message: str(x.message, 900) };
    });
  }
  return gift2;
}
function validateAudio(s) {
  const m = /^data:audio\/(mpeg|mp4|ogg|webm|wav);base64,([A-Za-z0-9+/]+={0,2})$/.exec(s);
  if (!m) fail(400, "Audio inválido.");
  let b;
  try {
    b = atob(m[2]);
  } catch {
    fail(400, "Audio inválido.");
  }
  const ok = m[1] === "mpeg" ? b.startsWith("ID3") || b.charCodeAt(0) === 255 && (b.charCodeAt(1) & 224) === 224 : m[1] === "mp4" ? b.slice(4, 8) === "ftyp" : m[1] === "ogg" ? b.startsWith("OggS") : m[1] === "webm" ? b.startsWith("Eß£") : b.startsWith("RIFF") && b.slice(8, 12) === "WAVE";
  if (!ok) fail(400, "Audio inválido.");
}
async function sign(params, secret) {
  const data = Object.keys(params).filter((k) => k !== "s").sort().map((k) => k + String(params[k])).join("");
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex2(await crypto.subtle.sign("HMAC", key, encoder.encode(data)));
}
async function flow(env, path, params, method = "GET") {
  if (!ready(env)) fail(503, "El servicio de pago no está configurado.");
  const signed = { apiKey: env.FLOW_API_KEY, ...params };
  signed.s = await sign(signed, env.FLOW_SECRET_KEY);
  const base = mode(env) === "production" ? "https://www.flow.cl/api" : "https://sandbox.flow.cl/api";
  const query = new URLSearchParams(signed);
  const signal = AbortSignal.timeout(9e3);
  const r = await fetch(base + path + (method === "GET" ? "?" + query : ""), { method, signal, redirect: "manual", ...method === "POST" ? { headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: query.toString() } : {} });
  if (!r.ok) {
    const body = await r.json().catch(() => null);
    const code = Number(body?.code);
    throw Object.assign(Error("Flow request failed"), { gateway: r.status, reason: Number.isSafeInteger(code) ? code : 0 });
  }
  return r.json();
}
function checkoutURL(url, t) {
  if (typeof t !== "string" || t.length < 1 || t.length > 512) throw Error("Invalid token");
  const u = new URL(url);
  if (u.protocol !== "https:" || u.username || u.password || !(u.hostname === "flow.cl" || u.hostname.endsWith(".flow.cl"))) throw Error("Invalid checkout url");
  u.searchParams.set("token", t);
  return u.href;
}
var now = () => Date.now();
var DAY = 864e5;
var expiresDays = 365;
var headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'", "X-Frame-Options": "DENY", "Strict-Transport-Security": "max-age=31536000", "Permissions-Policy": "camera=(), microphone=(), geolocation=()", "X-Robots-Tag": "noindex, nofollow, noarchive" };
var json = (v, status2 = 200, extra = {}) => new Response(JSON.stringify(v), { status: status2, headers: { ...headers, ...extra } });
var mode = (env) => ["sandbox", "production"].includes(env.FLOW_MODE) ? env.FLOW_MODE : null;
var ready = (env) => !!(env.DB && (env.RESCUE_ONLY === "true" || env.FILES && env.BROWSER) && env.WRITE_LIMIT && env.READ_LIMIT && env.CALLBACK_LIMIT && env.FLOW_API_KEY && env.FLOW_SECRET_KEY && tokenValid(env.DATA_ENCRYPTION_KEY) && tokenValid(env.RATE_LIMIT_KEY) && mode(env));
var sellable = (env, p) => p === "rompehielo" ? env.ROMPEHIELO_ENABLED === "true" : p === RESCUE || collectionKeys.includes(p) || env.RESCUE_ONLY !== "true" && mode(env) === "sandbox" && env.TEST_LEGACY === "true";
var printEnabled = (env) => env.ROMPEHIELO_PRINT_ENABLED === "true" && tokenValid(env.ROMPEHIELO_FULFILLMENT_KEY);
var enabled = (env) => ready(env) && env.CHECKOUT_ENABLED === "true" && (mode(env) === "sandbox" || env.PRODUCTION_APPROVED === "true");
function clean2(v) {
  const t = v.normalize("NFC").trim();
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(t)) fail(400, "El texto contiene caracteres no admitidos.");
  return t;
}
function validatePhoto2(s) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(s);
  if (!m) fail(400, "Fotografía inválida.");
  let b;
  try {
    b = atob(m[2]);
  } catch {
    fail(400, "Fotografía inválida.");
  }
  const ok = m[1] === "jpeg" ? b.startsWith("ÿØÿ") : m[1] === "png" ? b.startsWith("PNG\r\n\n") : b.startsWith("RIFF") && b.slice(8, 12) === "WEBP";
  if (!ok) fail(400, "Fotografía inválida.");
}
var fromHex = (s) => Uint8Array.from(s.match(/../g), (x) => parseInt(x, 16));
function b642(a) {
  let s = "";
  for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192));
  return btoa(s);
}
async function cryptKey(env) {
  return crypto.subtle.importKey("raw", fromHex(env.DATA_ENCRYPTION_KEY), "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function seal(env, id, purpose, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: encoder.encode(id + ":" + purpose) }, await cryptKey(env), encoder.encode(value));
  return hex2(iv) + "." + b642(new Uint8Array(c));
}
async function unseal(env, id, purpose, value) {
  const [iv, c] = value.split(".");
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromHex(iv), additionalData: encoder.encode(id + ":" + purpose) }, await cryptKey(env), Uint8Array.from(atob(c), (x) => x.charCodeAt(0))));
}
var schema = [
  `CREATE TABLE IF NOT EXISTS checkout_sessions_v2 (session_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS checkout_orders_v2 (
 id TEXT PRIMARY KEY, receipt_hash TEXT NOT NULL UNIQUE, receipt_enc TEXT NOT NULL,
 session_hash TEXT NOT NULL, gift_hash TEXT UNIQUE, gift_enc TEXT, payload_enc TEXT,
 product TEXT NOT NULL, mode TEXT NOT NULL, amount INTEGER NOT NULL, status TEXT NOT NULL,
 flow_hash TEXT UNIQUE, flow_enc TEXT, flow_order TEXT, created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL,last_checked INTEGER NOT NULL DEFAULT 0,paid_at INTEGER,expires_at INTEGER,
 pdf_lock INTEGER NOT NULL DEFAULT 0
)`,
  "CREATE INDEX IF NOT EXISTS checkout_owner_v2 ON checkout_orders_v2(session_hash,product,mode,created_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS checkout_pending_v2 ON checkout_orders_v2(session_hash,product,mode) WHERE status IN ('creating','pending','create_uncertain')",
  "CREATE INDEX IF NOT EXISTS checkout_expiry_v2 ON checkout_orders_v2(expires_at)",
  "CREATE TABLE IF NOT EXISTS checkout_rate_v2 (bucket TEXT PRIMARY KEY,n INTEGER NOT NULL,expires_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS rompehielo_dispatch_v1 (order_id TEXT PRIMARY KEY,status TEXT NOT NULL,tracking TEXT NOT NULL DEFAULT '',updated_at INTEGER NOT NULL)"
];
var initializers = /* @__PURE__ */ new WeakMap();
async function init(db) {
  let p = initializers.get(db);
  if (!p) {
    p = (async () => {
      for (const q of schema) await db.prepare(q).run();
    })();
    initializers.set(db, p);
  }
  try {
    await p;
  } catch (e) {
    initializers.delete(db);
    throw e;
  }
}
async function readBody(req, limit, media) {
  if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== media) fail(415, "Formato no admitido.");
  if (Number(req.headers.get("content-length")) > limit) fail(413, "Solicitud demasiado grande.");
  const reader = req.body?.getReader();
  if (!reader) fail(400, "Solicitud vacía.");
  const chunks = [];
  let n = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.length;
    if (n > limit) {
      await reader.cancel();
      fail(413, "Solicitud demasiado grande.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(n);
  let pos = 0;
  for (const ch of chunks) {
    bytes.set(ch, pos);
    pos += ch.length;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    fail(400, "Codificación inválida.");
  }
}
async function readJSON(req, limit = 74e4) {
  const body = await readBody(req, limit, "application/json");
  try {
    const v = JSON.parse(body);
    if (!v || typeof v !== "object" || Array.isArray(v)) throw Error();
    return v;
  } catch {
    fail(400, "Solicitud inválida.");
  }
}
var COOKIE = "__Host-dan_session";
async function session(req, env) {
  const matches = (req.headers.get("cookie") || "").split(";").map((x) => x.trim()).filter((x) => x.startsWith(COOKIE + "="));
  if (matches.length !== 1) return null;
  const raw = matches[0].slice(COOKIE.length + 1);
  if (!tokenValid(raw)) return null;
  const h = await hash(raw);
  const row = await env.DB.prepare("SELECT session_hash FROM checkout_sessions_v2 WHERE session_hash=? AND expires_at>?").bind(h, now()).first();
  return row?.session_hash || null;
}
async function requireSession(req, env) {
  const s = await session(req, env);
  if (!s) fail(401, "Inicia o recupera tu sesión.");
  return s;
}
async function newSession(req, env) {
  await readJSON(req, 1024);
  const old = await session(req, env);
  if (old) return json({ ok: true });
  const raw = token();
  await env.DB.prepare("INSERT INTO checkout_sessions_v2(session_hash,expires_at) VALUES(?,?)").bind(await hash(raw), now() + 30 * DAY).run();
  return json({ ok: true }, 200, { "Set-Cookie": COOKIE + "=" + raw + "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000" });
}
async function edgeRate(req, env, binding, scope) {
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const key = await sign({ ip, scope }, env.RATE_LIMIT_KEY);
  const r = await env[binding].limit({ key });
  if (!r?.success) fail(429, "Demasiadas solicitudes. Intenta más tarde.");
}
async function rate(req, env, scope, limit) {
  const interval = 6e5, part = Math.floor(now() / interval), ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const key = await sign({ ip, scope, part }, env.RATE_LIMIT_KEY);
  const r = await env.DB.prepare("INSERT INTO checkout_rate_v2(bucket,n,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n").bind(key, (part + 2) * interval).first();
  if (Number(r?.n) > limit) fail(429, "Demasiadas solicitudes. Intenta más tarde.");
}
var byId = (db, id) => db.prepare("SELECT * FROM checkout_orders_v2 WHERE id=?").bind(id).first();
var byReceipt = (db, h) => db.prepare("SELECT * FROM checkout_orders_v2 WHERE receipt_hash=?").bind(h).first();
var latest = (db, s, p, m) => db.prepare("SELECT * FROM checkout_orders_v2 WHERE session_hash=? AND product=? AND mode=? ORDER BY created_at DESC LIMIT 1").bind(s, p, m).first();
var pending = (db, s, p, m) => db.prepare("SELECT * FROM checkout_orders_v2 WHERE session_hash=? AND product=? AND mode=? AND status IN ('creating','pending','create_uncertain')").bind(s, p, m).first();
var validId = (s) => typeof s === "string" && /^DAN-[a-f0-9-]{36}$/.test(s);
var REGIONS = ["Arica y Parinacota", "Tarapacá", "Antofagasta", "Atacama", "Coquimbo", "Valparaíso", "Metropolitana", "O'Higgins", "Maule", "Ñuble", "Biobío", "La Araucanía", "Los Ríos", "Los Lagos", "Aysén", "Magallanes"];
function shippingData(v, email) {
  if (!v || typeof v !== "object" || Array.isArray(v)) fail(400, "Completa los datos de despacho.");
  const out = { email };
  for (const [k, max] of Object.entries({ recipient: 100, phone: 25, region: 60, commune: 80, address: 180, shippingNote: 160 })) {
    if (typeof v[k] !== "string" || v[k].length > max || !v[k].trim() && k !== "shippingNote") fail(400, "Completa los datos de despacho.");
    out[k] = clean2(v[k]);
  }
  if (excludedShippingDestination(out.commune, out.address)) fail(400, "El despacho incluido no cubre Punta Arenas, Rapa Nui ni Isla de Pascua.");
  if (!REGIONS.includes(out.region) || !/^\+?[0-9 ()-]{8,25}$/.test(out.phone) || out.phone.replace(/\D/g, "").length < 8 || v.continental !== true) fail(400, "Confirma teléfono, región, dirección y cobertura de Blue Express.");
  return out;
}
async function rompePayload(row, env) {
  if (!row.payload_enc) return null;
  const raw = JSON.parse(await unseal(env, row.id, "payload", row.payload_enc));
  return raw.version === 2 && raw.deck ? raw : { version: 2, deck: raw, shipping: null };
}
async function dispatchFor(db, id) {
  return await db.prepare("SELECT status,tracking FROM rompehielo_dispatch_v1 WHERE order_id=?").bind(id).first();
}
var dispatchLabels = { preparing: "Preparando impresión", shipped: "Enviado", delivered: "Entregado" };
async function fulfillment(req, env) {
  if (!tokenValid(env.ROMPEHIELO_FULFILLMENT_KEY)) fail(404, "No encontrado.");
  const auth = req.headers.get("Authorization") || "", candidate = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!tokenValid(candidate)) fail(401, "Clave de administración inválida.");
  const a = await hash(candidate), b = await hash(env.ROMPEHIELO_FULFILLMENT_KEY);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  if (diff) fail(401, "Clave de administración inválida.");
  const v = await readJSON(req, 2048);
  if (v.action === "list") {
    const at = v.before?.at ?? Number.MAX_SAFE_INTEGER, beforeId = v.before?.id ?? "~";
    if (!Number.isSafeInteger(at) || at < 0 || typeof beforeId !== "string" || beforeId.length > 48) fail(400, "Cursor inválido.");
    const { results } = await env.DB.prepare("SELECT id,amount,created_at,paid_at,payload_enc FROM checkout_orders_v2 WHERE product='rompehielo' AND mode=? AND status='paid' AND payload_enc IS NOT NULL AND amount>? AND (created_at<? OR (created_at=? AND id<?)) ORDER BY created_at DESC,id DESC LIMIT 26").bind(mode(env), PRICE + EXTENSION_PRICE, at, at, beforeId).all();
    const orders = [];
    for (const row2 of results.slice(0, 25)) {
      const payload2 = await rompePayload(row2, env);
      if (!payload2?.shipping) continue;
      const d = await dispatchFor(env.DB, row2.id);
      orders.push({ orderId: row2.id, amount: row2.amount, paidAt: row2.paid_at, edition: payload2.deck.edition, cards: payload2.deck.cards.length, shipping: payload2.shipping, status: d?.status || "preparing", tracking: d?.tracking || "" });
    }
    const last = results[24];
    return json({ orders, next: results.length > 25 ? { at: last.created_at, id: last.id } : null });
  }
  if (!validId(v.orderId)) fail(404, "Pedido no encontrado.");
  const row = await byId(env.DB, v.orderId);
  if (!row || row.product !== "rompehielo" || row.mode !== mode(env) || row.status !== "paid" || !row.payload_enc) fail(404, "Pedido no encontrado.");
  const payload = await rompePayload(row, env);
  if (!payload?.shipping) fail(404, "No es un pedido físico.");
  if (v.action === "deck") return json({ orderId: row.id, deck: payload.deck });
  if (v.action === "dispatch") {
    if (!Object.hasOwn(dispatchLabels, v.status) || typeof v.tracking !== "string" || v.tracking.length > 100) fail(400, "Estado de despacho inválido.");
    const tracking = clean2(v.tracking);
    await env.DB.prepare("INSERT INTO rompehielo_dispatch_v1(order_id,status,tracking,updated_at) VALUES(?,?,?,?) ON CONFLICT(order_id) DO UPDATE SET status=excluded.status,tracking=excluded.tracking,updated_at=excluded.updated_at").bind(row.id, v.status, tracking, now()).run();
    return json({ ok: true, status: v.status, tracking });
  }
  fail(400, "Acción inválida.");
}
async function ownerOrder(row, env) {
  if (!row) return { status: "not_found" };
  if (row.mode !== mode(env)) return { status: "environment_mismatch" };
  const out = { status: row.status, orderId: row.id, product: row.product, mode: row.mode, ...row.product === "rompehielo" ? { amount: row.amount } : {} };
  if (row.status === "paid" && row.expires_at <= now()) return { ...out, status: "expired" };
  if (row.product === "rompehielo" && row.payload_enc) {
    const p = await rompePayload(row, env);
    out.rompehielo = { cards: p.deck.cards.length, physical: !!p.shipping };
    if (p.shipping && row.status === "paid") {
      const d = await dispatchFor(env.DB, row.id);
      out.rompehielo.dispatch = dispatchLabels[d?.status] || dispatchLabels.preparing;
      out.rompehielo.tracking = d?.tracking || "";
    }
  }
  if (row.receipt_enc) out.recoveryCode = await unseal(env, row.id, "receipt", row.receipt_enc);
  if (row.status === "paid") return { ...out, expiresAt: row.expires_at, url: row.gift_enc ? productPath(row.product) + "#regalo=" + await unseal(env, row.id, "gift", row.gift_enc) : null };
  if (row.status === "pending" && row.flow_enc) out.checkoutUrl = JSON.parse(await unseal(env, row.id, "flow", row.flow_enc)).url;
  return out;
}
async function createOrder(req, env) {
  if (!enabled(env)) fail(503, "La activación aún no está disponible.");
  const s = await requireSession(req, env);
  await rate(req, env, "create", 8);
  const v = await readJSON(req);
  const p = productOf(v.product || "mision");
  if (!p) fail(400, "Producto desconocido.");
  const spec = PRODUCTS[p];
  if (!sellable(env, p)) fail(403, "Este recurso no se vende.");
  if (!tokenValid(v.receipt)) fail(400, "Código inválido.");
  const h = await hash(v.receipt), existing = await byReceipt(env.DB, h);
  if (existing) {
    if (existing.session_hash !== s || existing.product !== p || existing.mode !== mode(env)) fail(404, "Pedido no encontrado.");
    return json(await ownerOrder(existing, env));
  }
  const prior = await pending(env.DB, s, p, mode(env));
  if (prior) return json(await ownerOrder(prior, env));
  if (v.consent !== true) fail(400, "Autoriza el almacenamiento para continuar.");
  const email = typeof v.email === "string" ? v.email.trim() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, "Indica un correo válido.");
  let gift2, amount = spec.amount, subject = spec.title;
  if (p === "rompehielo") {
    let deck;
    try {
      deck = validateDeck(v.gift);
    } catch (e) {
      fail(400, "Mazo de Rompehielo inválido.");
    }
    if (v.physical !== void 0 && typeof v.physical !== "boolean") fail(400, "Opción de impresión inválida.");
    const physical = v.physical === true;
    if (physical && !printEnabled(env)) fail(403, "La impresión física todavía no está disponible.");
    if (!physical && v.shipping !== void 0) fail(400, "Los datos de envío solo se aceptan para pedidos físicos.");
    amount = priceFor(deck.cards.length, physical);
    if (v.expectedAmount !== void 0 && v.expectedAmount !== amount) fail(409, "El importe cambió. Actualiza la página y revisa el total.");
    subject = spec.title + " " + deck.cards.length + " cartas" + (physical ? " + impresión y envío" : "");
    gift2 = physical ? { version: 2, deck, shipping: shippingData(v.shipping, email) } : deck;
  } else gift2 = p === "mision" ? validateGift(v.gift) : spec.digital ? experienceGift(v.gift, p) : printableGift(v.gift, p);
  if(collectionKeys.includes(p)&&v.expectedAmount!==undefined&&v.expectedAmount!==amount)fail(409,"El importe cambió. Revisa el total.");
  const id = "DAN-" + crypto.randomUUID(), g = token(), created = now();
  const ins = await env.DB.prepare("INSERT OR IGNORE INTO checkout_orders_v2(id,receipt_hash,receipt_enc,session_hash,gift_hash,gift_enc,payload_enc,product,mode,amount,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id, h, await seal(env, id, "receipt", v.receipt), s, await hash(g), await seal(env, id, "gift", g), await seal(env, id, "payload", JSON.stringify(gift2)), p, mode(env), amount, "creating", created, created).run();
  if (!ins.meta?.changes) {
    const row = await byReceipt(env.DB, h) || await pending(env.DB, s, p, mode(env));
    if (!row || row.session_hash !== s || row.product !== p || row.mode !== mode(env)) fail(404, "Pedido no encontrado.");
    return json(await ownerOrder(row, env));
  }
  try {
    const f = await flow(env, "/payment/create", { commerceOrder: id, subject: subject + " - Dan Tagle", currency: "CLP", amount, email, urlConfirmation: APP + API + "/confirmation", urlReturn: APP + API + "/return", timeout: 86400 }, "POST");
    const url = checkoutURL(f.url, f.token);
    if (f.flowOrder === void 0 || f.flowOrder === null) throw Error("Missing order");
    await env.DB.prepare("UPDATE checkout_orders_v2 SET status='pending',flow_hash=?,flow_enc=?,flow_order=?,updated_at=? WHERE id=? AND status='creating'").bind(await hash(f.token), await seal(env, id, "flow", JSON.stringify({ token: f.token, url })), String(f.flowOrder), now(), id).run();
  } catch (error) {
    const kind = error?.gateway ? "flow-" + error.gateway + "-" + error.reason : error instanceof SyntaxError ? "response-format" : error instanceof TypeError ? "request-type" : error?.name === "TimeoutError" ? "timeout" : error?.message?.startsWith("D1_ERROR") ? "storage" : "gateway";
    await env.DB.prepare("UPDATE checkout_orders_v2 SET status='create_uncertain',updated_at=? WHERE id=? AND status='creating'").bind(now(), id).run();
    return json({ status: "create_uncertain", orderId: id, diagnostic: kind });
  }
  const result = await byId(env.DB, id);
  if (!result || result.session_hash !== s) fail(404, "Pedido no encontrado.");
  return json(await ownerOrder(result, env));
}
async function synchronize(row, env, strict = false) {
  if (!row?.flow_enc || row.mode !== mode(env) || row.status === "paid" || row.status === "revoked") return row;
  const lock = await env.DB.prepare("UPDATE checkout_orders_v2 SET last_checked=? WHERE id=? AND last_checked<? AND status NOT IN ('paid','revoked')").bind(now(), row.id, now() - 12e3).run();
  if (!lock.meta?.changes) {
    if (strict) fail(503, "Verificación en curso.");
    return row;
  }
  try {
    const { token: t } = JSON.parse(await unseal(env, row.id, "flow", row.flow_enc));
    const f = await flow(env, "/payment/getStatus", { token: t });
    if (f.commerceOrder !== row.id || String(f.flowOrder) !== row.flow_order || f.currency !== "CLP" || Number(f.amount) !== row.amount) throw Error("Mismatch");
    const status2 = { 1: "pending", 2: "paid", 3: "rejected", 4: "canceled" }[Number(f.status)];
    if (!status2) throw Error("Unknown status");
    const at = now();
    if (status2 === "paid") await env.DB.prepare("UPDATE checkout_orders_v2 SET status='paid',paid_at=COALESCE(paid_at,?),expires_at=COALESCE(expires_at,?),updated_at=? WHERE id=? AND status NOT IN ('revoked','paid')").bind(at, at + expiresDays * DAY, at, row.id).run();
    else await env.DB.prepare("UPDATE checkout_orders_v2 SET status=?,updated_at=? WHERE id=? AND status IN ('pending','creating')").bind(status2, at, row.id).run();
    return await byId(env.DB, row.id);
  } catch (e) {
    if (strict) fail(503, "No se pudo verificar el pago.");
    return row;
  }
}
async function callback(req, env, isReturn) {
  const body = await readBody(req, 4096, "application/x-www-form-urlencoded"), params = new URLSearchParams(body), t = params.get("token");
  if (!t || t.length > 512 || params.getAll("token").length !== 1) fail(400, "Token inválido.");
  const row = await env.DB.prepare("SELECT * FROM checkout_orders_v2 WHERE flow_hash=?").bind(await hash(t)).first();
  if (row && row.mode === mode(env)) {
    try {
      await synchronize(row, env, !isReturn);
    } catch (e) {
      if (!isReturn) throw e;
    }
  } else if (!isReturn) fail(404, "Orden no encontrada.");
  return isReturn ? new Response(null, { status: 303, headers: { ...headers, Location: productPath(row?.product) + "#pago" } }) : json({ ok: true });
}
async function status(req, env) {
  const v = await readJSON(req, 1024), p = productOf(v.product || "mision");
  if (!p) fail(400, "Producto desconocido.");
  const s = await session(req, env);
  if (!s) return json({ status: "not_found" });
  let row = v.orderId ? validId(v.orderId) ? await byId(env.DB, v.orderId) : null : await latest(env.DB, s, p, mode(env));
  if (!row || row.session_hash !== s || row.product !== p) return json({ status: "not_found" });
  if (row.status === "creating" && row.updated_at < now() - 6e4) {
    await env.DB.prepare("UPDATE checkout_orders_v2 SET status='create_uncertain' WHERE id=? AND status='creating'").bind(row.id).run();
    row = await byId(env.DB, row.id);
  }
  if (row.status === "pending") row = await synchronize(row, env);
  const current = await byId(env.DB, row.id);
  if (!current || current.session_hash !== s) return json({ status: "not_found" });
  return json(await ownerOrder(current, env));
}
async function recover(req, env) {
  const s = await requireSession(req, env);
  await rate(req, env, "recover", 10);
  const v = await readJSON(req, 1024);
  if (!tokenValid(v.receipt)) fail(404, "Pedido no encontrado.");
  const row = await byReceipt(env.DB, await hash(v.receipt));
  if (!row || row.mode !== mode(env) || !row.receipt_enc || v.product && row.product !== v.product) fail(404, "Pedido no encontrado.");
  if (row.session_hash !== s) {
    if (["creating", "pending", "create_uncertain"].includes(row.status) && await pending(env.DB, s, row.product, row.mode)) fail(409, "Ya hay un pedido pendiente en esta sesión.");
    const next = token();
    const changed = await env.DB.prepare("UPDATE checkout_orders_v2 SET session_hash=?,receipt_hash=?,receipt_enc=? WHERE id=? AND session_hash=? AND receipt_hash=?").bind(s, await hash(next), await seal(env, row.id, "receipt", next), row.id, row.session_hash, row.receipt_hash).run();
    if (!changed.meta?.changes) fail(409, "Intenta recuperar nuevamente.");
  }
  const current = await byId(env.DB, row.id);
  if (current.session_hash !== s) fail(409, "Intenta recuperar nuevamente.");
  return json(await ownerOrder(current, env));
}
async function share(req, env) {
  const s = await requireSession(req, env);
  await rate(req, env, "share", 10);
  const v = await readJSON(req, 1024);
  const row = validId(v.orderId) ? await byId(env.DB, v.orderId) : null;
  if (!row || row.session_hash !== s || row.mode !== mode(env) || row.status !== "paid" || row.expires_at <= now()) fail(404, "Pedido no encontrado.");
  if (!["rotate", "revoke"].includes(v.action)) fail(400, "Acción inválida.");
  const g = v.action === "rotate" ? token() : null;
  await env.DB.prepare("UPDATE checkout_orders_v2 SET gift_hash=?,gift_enc=? WHERE id=? AND session_hash=? AND status='paid'").bind(g ? await hash(g) : null, g ? await seal(env, row.id, "gift", g) : null, row.id, s).run();
  const current = await byId(env.DB, row.id);
  if (current.session_hash !== s) fail(404, "Pedido no encontrado.");
  return json(await ownerOrder(current, env));
}
async function giftRow(req, env) {
  const v = await readJSON(req, 1024);
  if (!tokenValid(v.giftId)) fail(404, "Regalo no encontrado.");
  const h = await hash(v.giftId);
  const row = await env.DB.prepare("SELECT * FROM checkout_orders_v2 WHERE gift_hash=? AND status='paid' AND expires_at>?").bind(h, now()).first();
  if (!row || row.mode !== mode(env) || !row.payload_enc) fail(404, "Regalo no encontrado o vencido.");
  return row;
}
async function gift(req, env) {
  const row = await giftRow(req, env);
  if (row.product === "rompehielo") {
    const p = await rompePayload(row, env);
    return json({ mode: row.mode, product: row.product, gift: p.deck });
  }
  return json({ mode: row.mode, product: row.product, ...PRODUCTS[row.product]?.digital ? { gift: JSON.parse(await unseal(env, row.id, "payload", row.payload_enc)) } : {} });
}
async function download(req, env) {
  const row = await giftRow(req, env);
  if (PRODUCTS[row.product]?.digital) fail(404, "Archivo no encontrado.");
  const key = "orders/" + row.id + ".pdf";
  let file = await env.FILES.get(key);
  if (!file) {
    const lock = await env.DB.prepare("UPDATE checkout_orders_v2 SET pdf_lock=? WHERE id=? AND pdf_lock<? AND status='paid' AND gift_hash=?").bind(now(), row.id, now() - 12e4, row.gift_hash).run();
    if (!lock.meta?.changes) fail(429, "El PDF está en preparación. Intenta nuevamente en unos momentos.");
    try {
      const bytes = await makePDF(env, row.product, JSON.parse(await unseal(env, row.id, "payload", row.payload_enc)));
      await env.FILES.put(key, bytes, { httpMetadata: { contentType: "application/pdf" } });
      file = await env.FILES.get(key);
    } finally {
      await env.DB.prepare("UPDATE checkout_orders_v2 SET pdf_lock=0 WHERE id=?").bind(row.id).run();
    }
  }
  const current = await byId(env.DB, row.id);
  if (!file || current.gift_hash !== row.gift_hash || current.status !== "paid" || current.expires_at <= now() || current.mode !== mode(env)) fail(404, "Enlace no disponible.");
  return new Response(file.body, { headers: { ...headers, "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="dantagle-' + row.product + '.pdf"' } });
}
var index_default = {
  async fetch(req, env) {
    try {
      const u = new URL(req.url), path = u.pathname;
      if (u.origin !== APP) fail(404, "No encontrado.");
      if (path === API + "/config" && req.method === "GET") {
        const p = productOf(u.searchParams.get("product") || "mision");
        if (!p) fail(400, "Producto desconocido.");
        return json({ enabled: enabled(env) && sellable(env, p), mode: mode(env), amount: PRODUCTS[p].amount, currency: "CLP", expiresDays, product: p, delivery: p === "rompehielo" || collectionKeys.includes(p) ? "experience+pdf" : PRODUCTS[p].digital ? "experience" : "pdf", ...p === "rompehielo" ? { options: { designVersion: 1, extension: { cards: COUNT, amount: EXTENSION_PRICE }, physical: { enabled: printEnabled(env) && enabled(env) && sellable(env, p), amount: PRINT_PRICE, pricingVersion: PRICING_VERSION, extensionAmount: PRINT_EXTENSION_PRICE, bundleTotal: BUNDLE_PRICE, baseTotal: priceFor(COUNT, true), extendedTotal: priceFor(MAX_COUNT, true) } } } : {} });
      }
      const routes = { session: newSession, orders: createOrder, status, recover, share, gift, download, "rompehielo-fulfillment": fulfillment };
      const name = path.startsWith(API + "/") ? path.slice(API.length + 1) : "", cb = name === "confirmation" || name === "return";
      if (!cb && !Object.hasOwn(routes, name)) fail(404, "No encontrado.");
      if (req.method !== "POST") fail(405, "Método no admitido.");
      if (!cb && req.headers.get("Origin") !== APP) fail(403, "Origen no autorizado.");
      if (!ready(env)) fail(503, "La activación aún no está disponible.");
      await edgeRate(req, env, cb ? "CALLBACK_LIMIT" : ["session", "orders", "recover", "share", "download", "rompehielo-fulfillment"].includes(name) ? "WRITE_LIMIT" : "READ_LIMIT", name);
      await init(env.DB);
      return cb ? await callback(req, env, name === "return") : await routes[name](req, env);
    } catch (e) {
      return e instanceof HTTPError ? json({ error: e.message }, e.status) : json({ error: "No pudimos completar la solicitud. Intenta de nuevo." }, 503);
    }
  },
  async scheduled(_event, env) {
    if (!env.DB || !env.FILES && env.RESCUE_ONLY !== "true") return;
    await init(env.DB);
    const t = now();
    await env.DB.prepare("DELETE FROM checkout_rate_v2 WHERE expires_at<?").bind(t).run();
    await env.DB.prepare("DELETE FROM checkout_sessions_v2 WHERE expires_at<?").bind(t).run();
    const { results } = await env.DB.prepare("SELECT id FROM checkout_orders_v2 WHERE payload_enc IS NOT NULL AND ((status IN ('paid','revoked') AND expires_at<=?) OR (status IN ('rejected','canceled') AND created_at<?)) LIMIT 100").bind(t, t - 30 * DAY).all();
    for (const r of results) {
      await env.DB.prepare("DELETE FROM rompehielo_dispatch_v1 WHERE order_id=?").bind(r.id).run();
      if (env.FILES) await env.FILES.delete("orders/" + r.id + ".pdf");
      await env.DB.prepare("UPDATE checkout_orders_v2 SET payload_enc=NULL,gift_hash=NULL,gift_enc=NULL,receipt_enc='',flow_enc=NULL WHERE id=?").bind(r.id).run();
    }
  }
};
export {
  index_default as default,
  sign
};
