// Dantagle checkout | compilado para Editar código de Cloudflare. No contiene claves. Fuente: workers/dantagle-checkout/index.mjs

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
var PRINT_PRICE = 2e4;
var MAX_COUNT = COUNT * 2;
var priceFor = (count, physical = false) => {
  if (![COUNT, MAX_COUNT].includes(count)) throw Error("Cantidad de cartas inválida.");
  return PRICE + (count === MAX_COUNT ? EXTENSION_PRICE : 0) + (physical ? PRINT_PRICE : 0);
};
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


// negocios/model.mjs (contained module)
const businessModel=(()=>{
// Original data models for eight independently purchasable business tools.
const t=(name,label,placeholder,max=90)=>({name,label,placeholder,max});
const l=(name,label,placeholder,max=450)=>({...t(name,label,placeholder,max),long:true});
const o=(name,label,options)=>({name,label,options});
const r=(name,label,columns,min=2,max=18)=>({name,label,columns,min,max});
const styles=['Botánico','Editorial','Noche','Terracota','Minimalista'];
const identity=[t('name','Nombre del negocio o profesional','Taller del Sur',65),t('tagline','Una frase que te describe','Hecho con cariño',100),o('style','Estilo visual',styles)];
const contact=[t('contact','Contacto público (WhatsApp, correo o web)','+56 9 1234 5678',90),t('location','Ciudad o dato público','Santiago, Chile',80)];
const BUSINESS={
 carta:{title:'Carta digital',price:19990,tag:'Gastronomía',headline:'Tu menú, en el bolsillo de tus clientes.',desc:'Una carta digital ordenada por categorías, lista para compartir por QR. Incluye menú imprimible y enlace online.',steps:[['Tu local',...identity],['Tu carta',r('items','Platos y bebidas',[t('category','Categoría','Cafés',45),t('title','Nombre','Capuccino',70),t('price','Precio CLP','2900',10),t('desc','Descripción','Con leche espumada',145)],2,30)],['Contacto',...contact,l('note','Información importante','Consulta por alérgenos',180)]],features:['Menú por categorías','QR del menú publicado','PDF para mesas']},
 catalogo:{title:'Catálogo digital',price:14990,tag:'Venta por WhatsApp',headline:'Que comprar no sea una conversación eterna.',desc:'Crea una vitrina para tus productos, con precios, categorías y mensajes de pedido por WhatsApp.',steps:[['Tu marca',...identity],['Tus productos',r('items','Productos',[t('category','Categoría','Bolsos',45),t('title','Producto','Bolso de lino',70),t('price','Precio CLP','12990',10),t('desc','Detalles','Lino natural, entrega inmediata',160)],2,30)],['Cómo pedir',...contact,l('note','Entrega, pagos o condiciones','Retiro coordinado',180)]],features:['Vitrina compartible','Consulta por producto','PDF con precios']},
 fidelizacion:{title:'Tarjeta de fidelización',price:19990,tag:'Clientes frecuentes',headline:'Que una buena compra se convierta en una costumbre.',desc:'Diseña tu tarjeta de sellos y lleva un registro de clientes y canjes desde un dispositivo. Exporta tus datos cuando quieras.',steps:[['Tu marca',...identity],['La recompensa',t('reward','Premio al completar','Un café de regalo',90),o('goal','Sellos para canjear',['5','6','8','10','12']),l('rules','Reglas de participación','Un sello por compra. No acumulable con otras promociones.',250)],['Contacto',...contact]],features:['Tarjetas con identificador','Sellos y canjes locales','Exportación CSV']},
 portafolio:{title:'Portafolio profesional',price:19990,tag:'Profesionales independientes',headline:'Muestra lo que sabes hacer.',desc:'Un portafolio editorial con tus proyectos, servicios y trayectoria, listo para compartir y descargar.',steps:[['Tu presentación',...identity,t('role','Especialidad','Diseñador independiente',70),l('bio','Acerca de ti','Ayudo a marcas a encontrar su identidad.',500)],['Proyectos',r('items','Proyectos',[t('title','Proyecto','Identidad visual',70),t('category','Especialidad','Branding',50),t('desc','Qué hiciste y resultado','Diseño y entrega a medida.',250)],2,10)],['Contacto',...contact,t('services','Servicios principales','Diseño, dirección de arte',180)]],features:['Casos y servicios','Enlace de presentación','PDF editorial']},
 cv:{title:'Currículum digital',price:12990,tag:'Carrera profesional',headline:'Tu próxima oportunidad empieza aquí.',desc:'Currículum web y PDF con información clara, experiencia, educación y habilidades; sin diseños que dificulten su lectura.',steps:[['Tus datos',t('name','Nombre','Camila Soto',65),t('tagline','Cargo o profesión','Analista de marketing',90),o('style','Estilo visual',styles),...contact,l('summary','Resumen profesional','Experiencia en campañas y análisis.',460)],['Experiencia',r('items','Experiencia',[t('title','Cargo','Analista',70),t('category','Organización y período','Empresa · 2023–2026',100),t('desc','Responsabilidades y logros','Lideré informes y proyectos.',300)],1,10)],['Formación',t('education','Formación','Publicidad · 2021',160),t('skills','Habilidades separadas por comas','Excel, SEO, GA4',220),t('languages','Idiomas','Español, inglés intermedio',130)]],features:['CV legible y seleccionable','Versión web','PDF sin columnas confusas']},
 identidad:{title:'Kit de identidad visual',price:24990,tag:'Marca emprendedora',headline:'Dale una cara coherente a tu negocio.',desc:'Crea una identidad tipográfica original con paleta, estilos de uso y piezas listas para redes. No incluye registro de marca.',steps:[['Tu marca',...identity,t('audience','¿Para quién es?','Personas que aman lo hecho a mano',100)],['Dirección creativa',o('font','Carácter tipográfico',['Serif editorial','Sans moderno','Monoespaciado']),o('palette','Paleta',['Verde bosque','Azul profundo','Coral cálido','Carbón y crema','Violeta']),l('voice','Tono de marca','Honesto, cercano y sencillo',200)],['Contacto',...contact]],features:['Logo tipográfico PNG','Paleta y guía PDF','Post y story descargables']},
 acreditacion:{title:'Invitaciones y acreditación QR',price:19990,tag:'Organización de eventos',headline:'Recibe a tus invitados sin planillas eternas.',desc:'Una invitación digital con agenda y lugar, más un gestor local que emite entradas QR y registra ingresos en el dispositivo del organizador.',steps:[['Tu evento',...identity,t('date','Fecha y hora','15 de enero · 19:00',65),t('venue','Lugar público','Salón principal',90)],['Detalles',r('items','Programa',[t('title','Actividad','Bienvenida',90),t('category','Hora','19:00',20),t('desc','Descripción','Recepción y credenciales',150)],1,12)],['Invitados',...contact,l('note','Información para asistentes','Trae tu código QR.',200)]],features:['Invitación y programa','Entradas QR locales','Registro de ingresos CSV']},
 ruleta:{title:'Ruleta de premios',price:14990,tag:'Activaciones de marca',headline:'Que tu próxima actividad tenga un giro.',desc:'Diseña una ruleta interactiva para una feria, celebración o activación. Define premios, probabilidades y reglas transparentes.',steps:[['Tu marca',...identity],['Premios',r('items','Premios y peso de selección (1–100)',[t('title','Premio','Una sorpresa',65),t('weight','Peso','10',3)],2,12)],['Reglas',l('rules','Reglas de participación','Una tirada por persona; premios sujetos a disponibilidad.',300),...contact]],features:['Ruleta animada','Probabilidades configurables','Registro local de resultados']}
};
const businessKeys=Object.keys(BUSINESS);
const control=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u;
function value(f,x){if(typeof x!=='string'||!x.trim()||x.length>(f.max||100)||control.test(x))throw Error('Completa '+f.label+'.');const y=x.normalize('NFC').trim();if(f.options&&!f.options.includes(y))throw Error('Opción inválida.');if(f.name==='price'&&(!/^\d{1,9}$/.test(y)||Number(y)>999999999))throw Error('Precio CLP inválido.');if(f.name==='weight'&&(!/^\d{1,3}$/.test(y)||Number(y)<1||Number(y)>100))throw Error('Peso entre 1 y 100.');return y}
function validateBusiness(p,v){const s=BUSINESS[p];if(!s||!v||typeof v!=='object'||v.version!==1)throw Error('Personalización inválida.');const d={version:1};for(const f of s.steps.flatMap(s=>s.slice(1))){if(f.columns){if(!Array.isArray(v[f.name])||v[f.name].length<f.min||v[f.name].length>f.max)throw Error('Añade entre '+f.min+' y '+f.max+' registros.');d[f.name]=v[f.name].map(x=>{if(!x||typeof x!=='object')throw Error('Registro inválido.');return Object.fromEntries(f.columns.map(c=>[c.name,value(c,x[c.name])]))});if(new Set(d[f.name].map(x=>x.title.toLowerCase()+'|'+(x.category||''))).size!==d[f.name].length)throw Error('Evita nombres duplicados.')}else d[f.name]=value(f,v[f.name])}return d}
const base={version:1,name:'Casa Magnolia',tagline:'Pequeños momentos, grandes recuerdos.',style:'Botánico',contact:'+56 9 1234 5678',location:'Santiago, Chile'};
const item=(category,title,price,desc)=>({category,title,price,desc});
const businessExamples={
 carta:{...base,note:'Consulta ingredientes y alérgenos con el equipo.',items:[item('Café de especialidad','Flat white','3400','Doble espresso y leche sedosa.'),item('Café de especialidad','Espresso','2200','Tueste medio.'),item('Desayunos','Tostada de palta','6900','Pan de masa madre, palta y semillas.'),item('Panadería','Croissant','2800','Mantequilla y masa laminada.'),item('Bebidas','Limonada de la casa','3800','Limón y menta fresca.')]},
 catalogo:{...base,name:'Estudio Arcilla',tagline:'Piezas para usar todos los días.',style:'Terracota',note:'Retiro coordinado en Santiago.',items:[item('Tazas','Taza Amanecer','13900','Cerámica esmaltada, 350 ml.'),item('Tazas','Taza Niebla','13900','Acabado satinado.'),item('Mesa','Plato Tierra','17900','Diámetro 23 cm.'),item('Mesa','Bowl Bosque','19900','Pieza de gres artesanal.')]},
 fidelizacion:{...base,reward:'Un café de especialidad de regalo',goal:'8',rules:'Un sello por compra. Los sellos se registran al momento de pagar.'},
 portafolio:{...base,name:'Camila Soto',tagline:'Estrategia y diseño editorial',role:'Diseñadora independiente',style:'Editorial',bio:'Trabajo con equipos pequeños para crear identidades y experiencias claras, humanas y útiles.',services:'Branding, diseño web, dirección de arte',items:[{title:'Casa Magnolia',category:'Identidad',desc:'Creación de un sistema visual para una cafetería de barrio.'},{title:'Estudio Arcilla',category:'Editorial',desc:'Diseño de catálogo digital para piezas artesanales.'},{title:'Habitar',category:'Digital',desc:'Prototipo web y contenidos para un estudio de arquitectura.'}]},
 cv:{...base,name:'Camila Soto',tagline:'Analista de marketing',style:'Minimalista',summary:'Profesional de marketing con experiencia en gestión de campañas, investigación y análisis de resultados.',items:[{title:'Analista de cuentas',category:'Agencia Ejemplo · 2023–2026',desc:'Coordiné campañas y construí informes mensuales de desempeño.'},{title:'Asistente de marketing',category:'Empresa Ejemplo · 2021–2023',desc:'Gestioné calendarios de contenido y seguimiento de proyectos.'}],education:'Publicidad · 2021',skills:'GA4, Excel, SEO, campañas digitales',languages:'Español nativo · inglés intermedio'},
 identidad:{...base,name:'Estudio Arcilla',style:'Terracota',audience:'Personas que valoran el diseño local',font:'Serif editorial',palette:'Coral cálido',voice:'Cálido, honesto, artesanal. Hablamos de lo simple y lo bien hecho.'},
 acreditacion:{...base,name:'Encuentro Magnolia',tagline:'Una noche de ideas y conexiones',style:'Noche',date:'15 de enero · 19:00',venue:'Salón Magnolia · Santiago',note:'Trae tu entrada QR. La invitación no acredita acceso por sí sola.',items:[{title:'Recepción',category:'19:00',desc:'Entrega de credenciales.'},{title:'Bienvenida',category:'19:30',desc:'Presentación de la jornada.'},{title:'Networking',category:'20:15',desc:'Conversación y encuentro.'}]},
 ruleta:{...base,rules:'Una tirada por participante. Retiro de premio en el evento.',items:[{title:'Café gratis',weight:'20'},{title:'Descuento 10%',weight:'35'},{title:'Sticker',weight:'30'},{title:'Inténtalo otra vez',weight:'15'}]}
};
const money=n=>'$'+Number(n).toLocaleString('es-CL');
const palettes={ 'Verde bosque':['#244739','#d4e1ca','#f4f4e7','#a66b40'],'Azul profundo':['#163a58','#9bbcca','#f5f0e5','#ba9361'],'Coral cálido':['#a74734','#eec6b6','#fbf1e4','#3b4c43'],'Carbón y crema':['#26282b','#bab8ae','#f3eee2','#866b4e'],'Violeta':['#593b79','#d4c1df','#f4edf4','#7e8b67']};
function pickPrize(d,rng=Math.random){const total=d.items.reduce((s,x)=>s+Number(x.weight),0);let n=Math.min(0.999999,Math.max(0,rng()))*total;for(let i=0;i<d.items.length;i++){n-=Number(d.items[i].weight);if(n<0)return i}return d.items.length-1}
function makeCode(randomBytes){return [...randomBytes].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()}
function registerTicket(rows,id){id=String(id).trim().toUpperCase();const item=rows.find(x=>x.id===id);if(!item)return {ok:false,message:'Código desconocido.'};if(item.used)return {ok:false,message:'Entrada ya registrada.'};item.used=true;return {ok:true,message:'Ingreso registrado: '+item.name}}
function stamp(rows,id,goal,action){const item=rows.find(x=>x.id===id);if(!item)return false;if(action==='stamp'&&item.stamps<goal){item.stamps++;return true}if(action==='redeem'&&item.stamps>=goal){item.stamps-=goal;item.redeemed++;return true}return false}

return {BUSINESS,businessKeys,validateBusiness};
})();
const {BUSINESS,businessKeys,validateBusiness}=businessModel;
// party/model.mjs (contained module)
const partyModel=(()=>{
/* Original party experiences. Pure model; usable from the checkout Worker. */
const f=(name,label,max,hint,more={})=>({name,label,max,hint,...more});
const option=(name,label,opts)=>({name,label,opts});
const PRODUCTS={
 cumplequiz:{title:'¿Quién conoce mejor al cumpleañero?',price:7990,tag:'Un cumpleaños con historia',headline:'¿Quién lo conoce de verdad?',intro:'Transforma sus gustos, recuerdos y mañas simpáticas en un concurso de 10 preguntas. Que empiece la celebración: jueguen juntos y descubran quién sabe más.',action:'Crear el concurso',benefits:['10 preguntas a medida','Ranking por turnos','Juego online + PDF'],steps:['El protagonista','Sus favoritos','Su mundo','Las últimas pistas'],fields:[
 [f('name','Nombre del cumpleañero o cumpleañera',38,'Vale'),f('from','De parte de',45,'La banda del colegio'),f('note','Un mensaje para celebrar',180,'¡Gracias por otra vuelta al sol!',{long:true})],
 [f('food','Su comida favorita',50,'Empanadas de pino'),f('drink','Su bebida favorita',45,'Té con limón'),f('song','Artista o banda que más escucha',55,'Los Prisioneros'),f('movie','Película o serie favorita',55,'El gran pez')],
 [f('place','Su lugar favorito para descansar',55,'Pucón'),f('hobby','Su pasatiempo favorito',50,'Hacer cerámica'),f('snack','Dulce o snack favorito',45,'Chocolate amargo')],
 [f('animal','Su animal favorito',45,'Zorro'),f('color','Su color favorito',35,'Lavanda'),f('dream','Una actividad que sueña probar',55,'Volar en globo'),option('style','El estilo del concurso',['Fiesta','Pastel','Noche'])]
 ]},
 bingoboda:{title:'Bingo de matrimonio',price:9990,tag:'Para una celebración que se recuerde',headline:'Que las mesas no se queden en silencio.',intro:'Crea el bingo de la celebración con pistas de la pareja, momentos de la fiesta y cartones distintos para tus invitados. Jueguen con el anunciador online o con las tarjetas impresas.',action:'Crear mi bingo',benefits:['Hasta 60 cartones únicos','Anunciador de pistas','Pack imprimible'],steps:['La pareja','Su historia','La celebración'],fields:[
 [f('a','Nombre de una persona',30,'Cata'),f('b','Nombre de la otra persona',30,'Nico'),f('date','Fecha de la celebración',10,'2027-02-13',{type:'date'})],
 [f('meet','Dónde se conocieron',35,'Una biblioteca'),f('place','Lugar que aman',35,'Valdivia'),f('food','Comida que comparten',35,'Pizza margarita'),f('song','Su canción o artista',35,'Violeta Parra')],
 [f('joke','Una frase de la pareja',35,'Una y nos vamos'),f('count','Cantidad de cartones (2 a 60)',2,'30',{type:'number',min:2,limit:60}),f('prize','Premio del bingo',60,'Un brindis dedicado a los novios'),option('style','Estilo de cartones',['Botánico','Terracota','Nocturno'])]
 ]},
 evento:{title:'Invitación interactiva',price:6990,tag:'Una invitación que se vive',headline:'Tu próxima fiesta empieza con un enlace.',intro:'Diseña una invitación con cuenta regresiva, saludo, ubicación, agenda y opción de confirmar asistencia directamente con el organizador. También podrás imprimirla.',action:'Crear mi invitación',benefits:['Enlace personalizado','Confirmación por WhatsApp','Invitación + calendario'],steps:['Tu evento','Cuándo y dónde','Tu invitación'],fields:[
 [option('kind','Tipo de celebración',['Matrimonio','Cumpleaños','Aniversario','Bautizo','Junta','Otra celebración']),f('title','Título o nombres de protagonistas',60,'Fran cumple 30'),f('host','De parte de',50,'Fran y familia')],
 [f('date','Fecha del evento',10,'2027-02-13',{type:'date'}),f('time','Hora local de Chile continental',5,'19:30',{type:'time'}),f('place','Lugar del evento (visible a tus invitados)',90,'Terraza de Los Olivos, Ñuñoa'),f('dress','Vestuario o dato importante',70,'Trae una prenda de color')],
 [f('message','Mensaje de bienvenida',220,'¡Celebremos esta vuelta al sol juntos!',{long:true}),f('phone','WhatsApp del anfitrión (opcional; visible en el enlace)',15,'+56912345678',{optional:true,type:'tel'}),option('style','Estilo de invitación',['Botánico','Terracota','Nocturno'])]
 ]},
 tesoro:{title:'Búsqueda del tesoro',price:9990,tag:'Una aventura en casa',headline:'Convierte tu casa en territorio de aventura.',intro:'Diseña una misión original con seis escondites seguros, acertijos y códigos secretos. Elige entre una aventura en pantalla o una búsqueda real con tarjetas para esconder.',action:'Crear nuestra aventura',benefits:['6 pistas personalizadas','Ayudas y códigos','Modo digital y físico'],steps:['El equipo','Los seis escondites','El gran final'],fields:[
 [f('team','Nombre del equipo',42,'Exploradores de la casa'),option('age','Edad de los participantes',['4–6 años','7–10 años','11+ años']),option('theme','Mundo de aventura',['Isla pirata','Estación espacial','Bosque encantado'])],
 [...Array.from({length:6},(_,i)=>option('loc'+(i+1),'Escondite '+(i+1),['Sofá','Mesa','Almohada','Mochila','Estantería baja','Escritorio','Silla','Foto familiar','Caja vacía','Cajón seguro','Zapatero','Cama']))],
 [f('prize','Tesoro especial del final',120,'Una tarde de juegos con toda la familia'),f('from','Quién preparó la misión',45,'Mamá y papá'),f('note','Mensaje al descubrir el tesoro',180,'¡Lo lograron en equipo! La aventura recién comienza.',{long:true})]
 ]}
};
const examples={
 cumplequiz:{version:1,name:'Vale',from:'La banda de siempre',note:'¡Qué alegría celebrar otro año de historias juntos!',food:'Empanadas de pino',drink:'Limonada con menta',song:'Los Bunkers',movie:'El gran pez',place:'Valdivia',hobby:'Fotografía',snack:'Chocolate amargo',animal:'Zorro',color:'Lavanda',dream:'Volar en globo',style:'Fiesta'},
 bingoboda:{version:1,a:'Cata',b:'Nico',date:'2027-02-13',meet:'Una biblioteca',place:'Valdivia',food:'Pizza margarita',song:'Violeta Parra',joke:'Una y nos vamos',count:'30',prize:'Un brindis por los novios',style:'Botánico'},
 evento:{version:1,kind:'Cumpleaños',title:'Fran cumple 30',host:'Fran y familia',date:'2027-02-13',time:'19:30',place:'Terraza de Los Olivos · Santiago',dress:'Trae una prenda de color',message:'¡Celebremos esta vuelta al sol juntos! Una tarde de risas, comida rica y nuestros recuerdos favoritos.',phone:'',style:'Terracota'},
 tesoro:{version:1,team:'Exploradores de la casa',age:'7–10 años',theme:'Isla pirata',loc1:'Sofá',loc2:'Mesa',loc3:'Almohada',loc4:'Mochila',loc5:'Estantería baja',loc6:'Caja vacía',prize:'Una tarde de juegos y un picnic en casa',from:'Mamá y papá',note:'¡Lo lograron en equipo! La aventura recién comienza.'}
};
const keys=Object.keys(PRODUCTS);
function validateParty(product,v){
 const p=PRODUCTS[product];if(!p||!v||typeof v!=='object'||v.version!==1)throw Error('Personalización inválida.');
 const d={version:1}; for(const x of p.fields.flat()){
  let raw=v[x.name];if(x.optional&&(raw===undefined||raw==='')){d[x.name]='';continue}
  if(typeof raw!=='string'||raw.length>(x.max||50)||!raw.trim()||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(raw))throw Error('Revisa: '+x.label+'.');
  let value=raw.normalize('NFC').trim().replace(/\s+/g,' ');
  if(x.opts&&!x.opts.includes(value))throw Error('Opción inválida: '+x.label+'.');
  if(x.type==='date'&&(!/^20\d{2}-\d{2}-\d{2}$/.test(value)||isNaN(Date.parse(value+'T00:00:00Z'))||new Date(value+'T00:00:00Z').toISOString().slice(0,10)!==value))throw Error('Fecha inválida.');
  if(x.type==='time'&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))throw Error('Hora inválida.');
  if(x.type==='number'&&(!/^\d+$/.test(value)||Number(value)<x.min||Number(value)>x.limit))throw Error('Cantidad de cartones inválida.');
  if(x.type==='tel'){value=value.replace(/[ -]/g,'');if(!/^\+?569\d{8}$/.test(value))throw Error('Usa el formato +56912345678.');if(!value.startsWith('+'))value='+'+value}
  d[x.name]=value;
 }
 if(product==='tesoro'&&new Set(locations(d)).size!==6)throw Error('Elige seis escondites distintos.');
 return d;
}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let x=seed>>>0;return()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function shuffle(a,seed){a=[...a];const next=rng(seed);for(let i=a.length-1;i>0;i--){let j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const seed=d=>hash(JSON.stringify(d));
const norm=v=>String(v??'').trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const quizBank=[
 ['food','¿Qué plato pediría sin pensarlo dos veces?',['Sushi','Pasta fresca','Tacos','Cazuela','Pizza','Humitas']],
 ['drink','¿Con qué bebida se queda?',['Café helado','Té verde','Jugo de frutilla','Agua con gas','Chocolate caliente','Té chai']],
 ['song','¿A quién pondría en su lista de reproducción?',['Mon Laferte','Jorge Drexler','Shakira','Los Jaivas','Bad Bunny','Queen']],
 ['movie','¿Qué elegiría para una noche de pantalla?',['Amélie','Coco','El viaje de Chihiro','Interestelar','La vida es bella','Los otros']],
 ['place','¿A qué lugar se arranca para desconectarse?',['Cajón del Maipo','Chiloé','Pichilemu','La Serena','Puerto Varas','San Pedro de Atacama']],
 ['hobby','¿Qué hobby elegiría para perder la noción del tiempo?',['Jardinería','Cocinar','Bailar','Leer','Pintar','Senderismo']],
 ['snack','¿Qué picoteo no dejaría pasar?',['Palomitas','Galletas','Frutos secos','Gomitas','Papas fritas','Cuchuflí']],
 ['animal','¿Qué animal le encanta?',['Gato','Perro','Lobo','Delfín','Capibara','Pingüino']],
 ['color','¿Cuál es su color favorito?',['Azul marino','Verde menta','Rojo','Negro','Amarillo','Coral']],
 ['dream','¿Qué experiencia sueña probar?',['Aprender a surfear','Viajar en tren','Hacer un curso de cocina','Conocer un glaciar','Tomar una clase de baile','Dormir bajo las estrellas']]
];
function quiz(d){return quizBank.map(([field,question,alts],i)=>{let correct=d[field],wrong=shuffle(alts.filter(a=>norm(a)!==norm(correct)),seed(d)+i).slice(0,3),choices=shuffle([correct,...wrong],seed(d)+31*i);return {id:i+1,question,choices,answer:choices.indexOf(correct)}})}
function gradeQuiz(d,answers){const q=quiz(d);return q.reduce((n,x,i)=>n+(Number.isInteger(answers[i])&&answers[i]===x.answer?1:0),0)}
const bingoBase=['Primer brindis','Una mesa aplaude','Alguien canta','Foto grupal','Un abrazo','Anécdota de infancia','Un discurso','Un arreglo floral','Un baile espontáneo','Una sonrisa nerviosa','Saludo a distancia','Un pequeño regalo','Alguien dice ¡salud!','Alguien usa zapatillas','Una corbata original','Una foto borrosa','Amigos que se reencuentran','Una risa contagiosa','Un recuerdo de viaje','Una entrada triunfal','Un ramo','Anillos','Votos','Un beso','Música en vivo o grabada','Una historia divertida','Un baile de la pareja','Una servilleta doblada','Un detalle hecho a mano','Una conversación larga','Un brindis familiar','Un recuerdo del colegio','Una foto antigua','Un consejo para la pareja','Una canción para bailar'];
function bingoPool(d){return [...bingoBase.map((text,i)=>({id:i+1,text})),{id:36,text:'Se conocieron: '+d.meet},{id:37,text:'Lugar favorito: '+d.place},{id:38,text:'Comida favorita: '+d.food},{id:39,text:'Su música: '+d.song},{id:40,text:'Su frase: '+d.joke}]}
function bingoBoards(d){const base=bingoPool(d).map(x=>x.id),seen=new Set(),out=[];for(let i=0;i<Number(d.count);i++){for(let attempt=0;;attempt++){const cells=shuffle(base,hash(seed(d)+':'+i+':'+attempt)).slice(0,24);cells.splice(12,0,0);const k=cells.join(',');if(!seen.has(k)){seen.add(k);out.push(cells);break}}}return out}
function bingoCalls(d){return shuffle(bingoPool(d),seed(d)^0x4329)}
const winLines=[...Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>i*5+j)),...Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>j*5+i)),[0,6,12,18,24],[4,8,12,16,20]];
function bingoWon(board,marked){return winLines.some(line=>line.every(i=>board[i]===0||marked.includes(board[i])))}
const locations=d=>Array.from({length:6},(_,i)=>d['loc'+(i+1)]);
const locationInfo={
 'Sofá':['Tengo cojines y a veces una manta. Cuando es hora de descansar, suelo ser el favorito.','Donde nos sentamos a conversar o ver una película.'],
 'Mesa':['Tengo patas, pero no salgo a pasear. Aquí se juntan los platos y las historias.','Superficie donde pueden comer o dibujar.'],
 'Almohada':['Soy suave y espero cada noche. En mí descansan los sueños.','Está debajo de tu cabeza cuando duermes.'],
 'Mochila':['Tengo bolsillos y llevo tus cosas; salgo de paseo sobre dos hombros.','Busca donde guardas materiales para salir.'],
 'Estantería baja':['Soy casa de cuentos y pequeñas cosas. Busca en un nivel al que llegues sin subir.','Está a tu altura; no escales ni muevas objetos pesados.'],
 'Escritorio':['Aquí nacen los dibujos, las tareas y grandes ideas. Tengo una superficie de trabajo.','El lugar donde se escribe o estudia.'],
 'Silla':['Cuatro patas me sostienen y te invito a descansar cuando estás de pie.','Busca un asiento individual seguro.'],
 'Foto familiar':['Guardo sonrisas de un instante; el tiempo pasa pero mi escena nunca cambia.','Busca una foto a tu altura, sin desmontar el marco.'],
 'Caja vacía':['Puedo guardar un tesoro, regalos o cartas. Hoy no tengo nada dentro, excepto la sorpresa.','Una caja preparada por el anfitrión.'],
 'Cajón seguro':['Me abres y me cierras para guardar cosas. Hoy solo tengo materiales livianos.','Busca en el cajón seguro preparado por el anfitrión.'],
 'Zapatero':['Soy el descanso de quienes caminan todo el día. Esperan en pares para salir.','Lugar donde guardamos los zapatos, sin mover muebles.'],
 'Cama':['Espero cada noche y cada mañana me despides; tengo sábanas y un sitio para tus sueños.','Lugar donde te acuestas a dormir.']
};
const themes={'Isla pirata':{title:'El mapa de la isla perdida',intro:'El mapa de una isla increíble quedó dividido en seis señales. El equipo debe reunirlas antes de que la marea esconda el tesoro.',chapters:['La bahía tranquila','La brújula dorada','El mensaje del capitán','La cueva de los mapas','El faro secreto','El cofre final']},'Estación espacial':{title:'Rescate de la cápsula estelar',intro:'Una estación espacial perdió seis fragmentos de su mensaje. Reúne las señales y completa la misión antes de volver a la Tierra.',chapters:['Módulo de descanso','Panel de señales','Cámara de sueños','Hangar de equipaje','Archivo galáctico','Cápsula final']},'Bosque encantado':{title:'El secreto del árbol luminoso',intro:'Un árbol de luz escondió seis mensajes para el equipo que se atreva a resolver sus misterios. Encuéntralos y descubrirán su tesoro.',chapters:['El sendero de musgo','La piedra de los cuentos','La luna dormida','El saco mágico','La biblioteca de las hadas','El refugio final']}};
function hunt(d){const t=themes[d.theme],locs=locations(d),used=new Set(),next=rng(seed(d));const clues=locs.map((place,i)=>{let code;do{code=String(1000+Math.floor(next()*9000))}while(used.has(code));used.add(code);const [riddle,hint]=locationInfo[place],alternatives=shuffle([...Object.keys(locationInfo)].filter(k=>k!==place),seed(d)+i).slice(0,2);let question=d.age==='4–6 años'?hint:riddle;if(d.age==='11+ años'&&i%2===1)question+=' Pista cifrada: '+place.split(' ').map(x=>Array.from(x).reverse().join('')).join(' ')+'.';return {id:i+1,title:t.chapters[i],text:question,hint,place,code,choices:shuffle([place,...alternatives],seed(d)+i+67)}});return {title:t.title,intro:t.intro,clues}}
function checkClue(d,i,answer,mode){const c=hunt(d).clues[i];return !!c&&(mode==='physical'?String(answer).trim()===c.code:norm(answer)===norm(c.place))}
function titleFor(product,d){return product==='cumplequiz'?d.name:product==='bingoboda'?d.a+' & '+d.b:product==='evento'?d.title:d.team}
function rsvpMessage(d,name,reply){return 'Hola '+d.host+'! Soy '+name+'. '+(reply==='yes'?'Confirmo que asistiré a':'No podré asistir a')+' '+d.title+'. ¡Gracias por invitarme!'}
function whatsapp(d,message){return d.phone?'https://wa.me/'+d.phone.replace(/^\+/,'')+'?text='+encodeURIComponent(message):null}
function calendarText(d){const q=v=>String(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dan Tagle//Invitaciones//ES','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+seed(d)+'@dantagle.cl','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;TZID=America/Santiago:'+d.date.replace(/-/g,'')+'T'+d.time.replace(':','')+'00','SUMMARY:'+q(d.title),'LOCATION:'+q(d.place),'DESCRIPTION:'+q(d.message),'END:VEVENT','END:VCALENDAR',''].join('\r\n')}

return {PRODUCTS,keys,validateParty};
})();
const {PRODUCTS: PARTY,keys: partyKeys,validateParty}=partyModel;
// memorias/model.mjs (contained module)
const memoryModel=(()=>{
// Original user-personalized editorial, gallery, anthology, ceremony, lyrics and cards.
const f=(name,label,max,hint='',extra={})=>({name,label,max,hint,...extra});
const opt=(name,label,opts)=>({name,label,opts});
const long=(name,label,max,hint)=>f(name,label,max,hint,{long:true});
const photo=(name,label)=>({name,label,photo:true,optional:true,max:120000});
const date=(name,label)=>({name,label,type:'date',max:10});
const colors=['Clásico','Terracota','Nocturno','Bosque'];
const moment=(n)=>[date('date'+n,'Fecha del recuerdo'),f('title'+n,'Titular de la noticia',55,'El día en que todo empezó'),long('story'+n,'¿Qué ocurrió?',320,'Cuéntalo como si fuera una pequeña noticia.')];
const exhibit=(n)=>[f('title'+n,'Nombre de la pieza',60,'Ese pequeño gran momento'),long('story'+n,'Historia detrás de esta pieza',270,'¿Por qué merece un espacio en este museo?'),photo('photo'+n,'Foto de la pieza (opcional)')];
const MEMORIES={
 diario:{title:'La edición de nuestras vidas',price:9990,tag:'El diario de nuestra historia',headline:'Sus recuerdos merecen una portada.',intro:'Conviértanlos en una edición de periódico que solo podría existir una vez. Cuatro noticias reales, vuestra cronología y una carta al futuro.',benefits:['Diario digital interactivo','4 noticias en orden cronológico','PDF periódico imprimible'],action:'Crear nuestra edición',symbol:'◈',color:'#73442e',paper:'#fbf4e7',steps:[
  {title:'Dale nombre a la edición',fields:[f('heading','Nombre del diario',42,'El Diario de los Dos'),f('people','Protagonistas',55,'Dani & Alex'),f('city','Ciudad o lugar que los identifica',40,'Santiago de Chile')]},
  {title:'La primera gran noticia',fields:moment(1)},{title:'Un día que cambió todo',fields:moment(2)},{title:'Otra portada inolvidable',fields:moment(3)},{title:'El capítulo más reciente',fields:moment(4)},
  {title:'La carta que queda para el futuro',fields:[long('note','Editorial o dedicatoria',380,'Que siempre haya otra noticia por escribir.'),opt('style','Estética',colors)]}]},
 museo:{title:'Museo de mi vida',price:12990,tag:'Una exposición personal',headline:'La vida también merece un museo.',intro:'Cuatro piezas, cuatro momentos que cuentan una vida. Construye una galería privada, recórrela como una exposición y conserva su catálogo en papel.',benefits:['Recorrido guiado interactivo','4 salas con fotos opcionales','Catálogo PDF imprimible'],action:'Curar mi exposición',symbol:'◉',color:'#63546b',paper:'#f3eeed',steps:[
  {title:'La exposición',fields:[f('heading','Título de la exposición',55,'La vida en pequeños instantes'),f('person','Protagonista',45,'Teresa'),long('intro','Texto de bienvenida del curador',240,'La vida no cabe en un museo, pero sí en estos recuerdos.')]},
  ...[1,2,3,4].map(n=>({title:'Pieza '+n+' de la exposición',fields:exhibit(n)})),
  {title:'Las últimas palabras',fields:[long('note','Dedicatoria final',320,'Gracias por llenar el mundo de estos pequeños instantes.'),opt('style','Ambiente de la galería',colors)]}]},
 anuario:{title:'Anuario de los nuestros',price:12990,tag:'Anuario de amigos personalizado',headline:'Hay amistades que no caben en un grupo de WhatsApp.',intro:'Una edición con las personas, las tallas internas, perfiles y recuerdos que hacen único a su grupo. Un anuario de verdad, no otra foto olvidada.',benefits:['Perfiles de 2 a 10 amigos','Premios y recuerdos','Anuario PDF imprimible'],action:'Crear nuestro anuario',symbol:'✶',color:'#276255',paper:'#f2f5eb',steps:[
  {title:'Identidad del grupo',fields:[f('heading','Nombre del grupo',50,'Los de siempre'),f('year','Año o época de la edición',25,'2026'),f('place','Lugar que los reúne',55,'La terraza de la casa')]},
  {title:'La lista de los que importan',fields:[long('members','Un amigo por línea: nombre | apodo o premio | detalle que lo define',1900,'Dani | El que organiza | Siempre tiene un plan\nAlex | El optimista | Se ríe hasta de sus tallas')]},
  {title:'Los mejores momentos',fields:[long('memory1','Recuerdo imprescindible',300,'La noche en que se cortó la luz y seguimos cantando.'),long('memory2','La anécdota que siempre se repite',300,'El viaje en que nos perdimos antes de salir de la ciudad.'),long('memory3','Una tradición del grupo',300,'El desayuno de los domingos.')]},
  {title:'Firma el anuario',fields:[long('note','Mensaje para todos',340,'Por otras mil historias juntos.'),opt('style','Estética',colors)]}]},
 premios:{title:'Premios de la familia',price:9990,tag:'Ceremonia personalizada',headline:'Este año todos merecen su minuto de gloria.',intro:'Inventa premios entrañables, dedica palabras honestas y organiza una ceremonia que se puede jugar en pantalla o imprimir como diplomas.',benefits:['2 a 12 premios','Ceremonia interactiva','Diplomas PDF individuales'],action:'Preparar la ceremonia',symbol:'★',color:'#905b20',paper:'#fbf3df',steps:[
  {title:'La gala familiar',fields:[f('heading','Nombre de la ceremonia',50,'Premios Familia Pérez'),f('year','Año o edición',25,'2026'),f('host','Anfitrión o responsable',45,'La abuela Teresa')]},
  {title:'Premios y personas',fields:[long('members','Un premio por línea: ganador | premio | motivo',2200,'Teresa | Reina de la sobremesa | Nadie se va de su casa sin conversar\nPablo | Chef del año | Sus empanadas reúnen a todos')]},
  {title:'Un gran cierre',fields:[long('note','Mensaje de bienvenida o cierre',320,'Celebramos lo que hace especial a cada uno.'),opt('style','Estilo de la gala',colors)]}]},
 karaoke:{title:'Karaoke de recuerdos',price:7990,tag:'Una letra para cantar o leer juntos',headline:'Si su historia fuera una canción, ¿cómo sonaría su letra?',intro:'Escribe una letra propia desde recuerdos compartidos y presenta una sesión de lectura rítmica con palabras en pantalla. Sin pista musical incluida.',benefits:['Letra original personalizada','Teleprompter con ritmo ajustable','Letra PDF imprimible'],action:'Crear nuestra letra',symbol:'♫',color:'#593c91',paper:'#f1eefb',steps:[
  {title:'El grupo y la canción',fields:[f('heading','Título de la letra',55,'Nunca nos faltó una historia'),f('people','A quién va dedicada',60,'Los de siempre'),opt('tone','Estilo de letra',['Emotivo','Alegre','Nostálgico'])]},
  {title:'Los recuerdos de los versos',fields:[long('memory1','Un recuerdo que los representa',150,'Nos quedamos conversando hasta el amanecer.'),long('memory2','Una historia que no olvidan',150,'Cuando perseguimos el sol en la playa.'),f('phrase','Frase corta de ustedes (el estribillo)',90,'Siempre quedará otra noche')]},
  {title:'El remate',fields:[long('note','Mensaje final',180,'Y que nunca dejemos de celebrar lo simple.'),opt('style','Ambiente',colors)]}]},
 mascotas:{title:'Mascotas legendarias',price:7990,tag:'Edición de cartas coleccionables',headline:'Tu compañero no es cualquier mascota. Es una leyenda.',intro:'Conviértelo en protagonista de un mazo de 12 cartas originales, con poderes, atributos, habilidades y anécdotas. Colección digital y lista para recortar.',benefits:['12 cartas coleccionables','Desafío de entrenamiento','PDF de cartas recortables'],action:'Crear sus cartas',symbol:'✦',color:'#2a666d',paper:'#ecf5f2',steps:[
  {title:'Tu héroe',fields:[f('name','Nombre de la mascota',32,'Miau'),opt('species','Tipo de mascota',['Gato','Perro','Conejo','Ave','Otra']),f('appearance','Rasgo o apariencia',75,'Pelaje negro y ojos verdes'),photo('photo','Foto de la mascota (opcional)')]},
  {title:'Poderes verdaderos',fields:[f('ability','Su mayor talento',80,'Dormir donde nadie imagina'),f('favorite','Lo que más adora',75,'Las cajas de cartón'),f('quirk','Su manía más divertida',90,'Mira fijamente cuando quiere atención'),long('memory','La historia que lo convirtió en leyenda',190,'Nos acompañó cuando cambiamos de casa.')]},
  {title:'Edición de coleccionista',fields:[opt('power','Su elemento legendario',['Sol','Luna','Bosque','Océano']),long('note','Dedicatoria de su persona',210,'Para Miau, el guardián de mi hogar.'),opt('style','Estética',colors)]}]}
};
const memoryKeys=Object.keys(MEMORIES);
function cleanText(v,max,optional=false){if(typeof v!=='string')throw Error('Completa todos los campos.');const s=v.normalize('NFC').trim();if((!s&&!optional)||s.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(s))throw Error('Un campo contiene caracteres no permitidos o supera su longitud.');return s;}
function memberRows(s,min,max){const rows=s.split(/\r?\n/).filter(x=>x.trim()).map(x=>x.split('|').map(y=>y.trim()));if(rows.length<min||rows.length>max||rows.some(x=>x.length!==3||!x[0]||!x[1]||!x[2]||x[0].length>35||x[1].length>65||x[2].length>160))throw Error('Escribe entre '+min+' y '+max+' líneas, cada una con nombre | título | detalle. Máximos: 35, 65 y 160 caracteres.');return rows.map(([name,title,detail])=>({name,title,detail}));}
function validateMemory(p,v){
 const spec=MEMORIES[p];if(!spec||!v||typeof v!=='object'||Array.isArray(v)||v.version!==1)throw Error('Personalización inválida.');
 const out={version:1};
 for(const q of spec.steps.flatMap(s=>s.fields)){if(q.photo){const value=v[q.name]??'';if(typeof value!=='string'||value.length>q.max||(value&&!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value)))throw Error('Foto JPG inválida o demasiado grande.');out[q.name]=value;continue;}
  const s=cleanText(v[q.name],q.max||100,!!q.optional);if(q.opts&&!q.opts.includes(s))throw Error('Opción inválida.');if(q.type==='date'&&(!/^\d{4}-\d{2}-\d{2}$/.test(s)||Number.isNaN(Date.parse(s+'T00:00:00Z'))||new Date(s+'T00:00:00Z').toISOString().slice(0,10)!==s))throw Error('Fecha inválida.');out[q.name]=s;
 }
 if(p==='diario'&&[2,3,4].some(n=>out['date'+n]<out['date'+(n-1)]))throw Error('Los recuerdos deben estar ordenados del más antiguo al más reciente.');
 if(p==='anuario'){const rows=memberRows(out.members,2,10);if(new Set(rows.map(r=>r.name.toLocaleLowerCase('es'))).size!==rows.length)throw Error('Los nombres de amigos deben ser distintos.');}
 if(p==='premios')memberRows(out.members,2,12);
 return out;
}
const examples={
 diario:{version:1,heading:'El Diario de los Dos',people:'Dani & Alex',city:'Santiago de Chile',date1:'2022-02-14',title1:'Una cita que cambió nuestros planes',story1:'Nos quedamos conversando hasta que cerraron el café. Sin planearlo, comenzó nuestra historia.',date2:'2023-01-21',title2:'La playa nos vio reír',story2:'Perdimos las llaves del auto y encontramos la mejor excusa para ver el atardecer.',date3:'2024-07-08',title3:'El refugio de los días grises',story3:'Aprendimos a hacer pan en una tarde de lluvia. A partir de entonces, cada invierno tuvo olor a hogar.',date4:'2026-12-22',title4:'Seguimos escribiendo nuevas páginas',story4:'Volvimos al café donde nos conocimos y recordamos todas las aventuras que todavía nos esperan.',note:'Que siempre haya una nueva noticia por escribir. Por cada café, cada abrazo y cada aventura.',style:'Clásico'},
 museo:{version:1,heading:'La vida en pequeños instantes',person:'Teresa',intro:'Bienvenidos a una exposición de los objetos y momentos que no caben en ninguna vitrina.',title1:'La primera bicicleta',story1:'El recuerdo de la libertad de recorrer el barrio por primera vez.',photo1:'',title2:'La receta que nunca falla',story2:'Un cuaderno de cocina gastado, que guarda el secreto de nuestras reuniones familiares.',photo2:'',title3:'El viaje al sur',story3:'El momento en que comprendimos que lo importante era viajar juntos.',photo3:'',title4:'Una mesa siempre abierta',story4:'Una silla extra, una taza más, la certeza de que siempre hay espacio para alguien nuevo.',photo4:'',note:'Gracias por llenar el mundo de pequeños grandes instantes.',style:'Clásico'},
 anuario:{version:1,heading:'Los de siempre',year:'Edición 2026',place:'La terraza de la casa',members:'Dani | La mente maestra | Siempre encuentra una idea para la próxima junta.\nAlex | El optimista | Se ríe antes de terminar de contar la talla.\nFran | La cronista | Tiene fotos de todos los momentos importantes.\nNico | El que salva todo | Nunca se olvida de llevar lo que necesitamos.',memory1:'La noche en que se cortó la luz y seguimos cantando.',memory2:'El viaje en que nos perdimos antes de salir de la ciudad.',memory3:'El desayuno de los domingos que termina a la hora de almuerzo.',note:'Por otras mil historias juntos. Nunca perdamos esta forma de celebrar.',style:'Clásico'},
 premios:{version:1,heading:'Premios Familia Pérez',year:'Gala 2026',host:'La abuela Teresa',members:'Teresa | Reina de la sobremesa | Nadie se va de su casa sin una buena conversación.\nPablo | Chef del año | Sus empanadas reúnen a todos.\nSofía | Guardiana de las fotos | Gracias a ella nunca falta un recuerdo.\nBenja | Embajador de las risas | Le pone alegría hasta a las reuniones más largas.',note:'Hoy celebramos lo que hace especial a cada uno. ¡Que comience la ceremonia!',style:'Clásico'},
 karaoke:{version:1,heading:'Nunca nos faltó una historia',people:'Los de siempre',tone:'Alegre',memory1:'Nos quedamos conversando hasta el amanecer.',memory2:'Perdimos el camino y nos quedamos mirando el mar.',phrase:'Siempre quedará otra noche',note:'Y que nunca dejemos de celebrar lo simple.',style:'Nocturno'},
 mascotas:{version:1,name:'Miau',species:'Gato',appearance:'Pelaje oscuro y ojos dorados',photo:'',ability:'Encontrar el rincón más calentito',favorite:'Las cajas de cartón',quirk:'Mira fijamente cuando quiere atención',memory:'Nos acompañó durante una mudanza y convirtió un lugar nuevo en hogar.',power:'Luna',note:'Para Miau, guardián de cada pequeño momento.',style:'Clásico'}
};
const fmtDate=s=>s.split('-').reverse().join('/');
function diaryNews(d){return Array.from({length:4},(_,i)=>({title:d['title'+(i+1)],story:d['story'+(i+1)],date:fmtDate(d['date'+(i+1)]),n:i+1}));}
function museumExhibits(d){return Array.from({length:4},(_,i)=>({title:d['title'+(i+1)],story:d['story'+(i+1)],photo:d['photo'+(i+1)]||'',n:i+1}));}
const names=d=>memberRows(d.members,2,12);
function lyricSections(d){
 const lead=d.tone==='Emotivo'?['En cada abrazo se guarda una parte de lo vivido.','Lo que vale de verdad está en estar aquí.']:d.tone==='Nostálgico'?['El tiempo pasó y dejó señales en el camino.','Algo de aquel día sigue brillando aquí.']:['Hoy levantamos la voz por todo lo compartido.','La alegría encontró un lugar para quedarse aquí.'];
 return [{kind:'VERSO 1',lines:[lead[0],d.memory1]},{kind:'ESTRIBILLO',lines:[d.phrase,'Que nos queden historias para repetir.']},{kind:'VERSO 2',lines:[d.memory2,lead[1]]},{kind:'ESTRIBILLO',lines:[d.phrase,'Que nos queden historias para repetir.']},{kind:'PUENTE',lines:[d.note,'Una historia que aún no llega a su fin.']},{kind:'FINAL',lines:[d.phrase,d.people+' · Gracias por cantar la vida.']}];
}
function petCards(d){const strengths=[
 ['El origen de la leyenda','Historia',d.memory,82,60],['Talento supremo','Habilidad',d.ability,95,45],['El tesoro favorito','Reliquia',d.favorite,62,66],['Manía misteriosa','Truco',d.quirk,77,65],['El sello distintivo','Identidad',d.appearance,63,81],['Guardian del hogar','Protección','Su presencia convierte cualquier lugar en refugio.',52,97],['Aura de '+d.power,'Elemento','El elemento '+d.power+' potencia su intuición.',87,70],['Alianza eterna','Vínculo','Recupera energía cuando comparte tiempo con quien lo cuida.',71,91],['Descanso magistral','Recarga','Una pausa bien merecida devuelve toda la energía.',48,100],['Movimiento impredecible','Agilidad','Encuentra una manera inesperada de hacerse notar.',90,57],['Vínculo inquebrantable','Legendaria',d.note,100,95],['La aventura continúa','Historia','Cada día juntos abre una nueva misión.',84,82]];
 return strengths.map(([title,kind,text,attack,defense],i)=>({id:i+1,title,kind,text,attack,defense,rarity:i===10?'Legendaria':i===0||i===6||i===11?'Especial':'Colección'}));}
function petChallenge(card,other){return {win:card.attack>=other.defense,score:card.attack>=other.defense?2:1};}

return {MEMORIES,memoryKeys,validateMemory};
})();
const {MEMORIES,memoryKeys,validateMemory}=memoryModel;
// escape/model.mjs (contained module)
const escapeModel=(()=>{
// Original procedural mystery/escape engine. No network, LLM or external assets.
// Seed and settings are the complete immutable edition; server must reserve a
// unique semantic signature before publishing a paid edition.
const PRICE=14990, PRODUCT='escape', VERSION=1;
const THEMES=['Sorpréndeme','Museo después del cierre','Estación polar','Gran Hotel','Tren nocturno','Teatro de medianoche','Observatorio'];
const LEVELS=['Iniciación','Investigación','Experto'];
const THEMATIC={
 'Museo después del cierre': {
  short:'MUSEO',setting:'el museo, minutos después del cierre',deadline:'la inspección nocturna',
  artifacts:['la brújula de cobre','el reloj de arena azul','la miniatura de marfil sintético','el astrolabio de plata'],
  rooms:['Archivo','Restauración','Galería','Depósito','Taller','Biblioteca'],
  agents:[['Elena Vidal','Curaduría'],['Mauro Funes','Restauración'],['Rita Sáez','Vigilancia'],['Bruno Ríos','Archivo'],['Inés Lara','Montaje']],
  endings:['La exposición abre intacta.','El inventario coincide con todas las piezas.','La colección vuelve a su lugar antes de tiempo.']
 },
 'Estación polar': {
  short:'POLAR',setting:'una estación científica aislada por la nieve',deadline:'el siguiente enlace con el continente',
  artifacts:['el módulo de navegación','la bobina de datos','el mapa de ruta cifrado','la cápsula de calibración'],
  rooms:['Comunicaciones','Taller','Laboratorio','Antena','Enfermería','Hangar'],
  agents:[['Vera Costa','Meteorología'],['Nicolás Lago','Mantenimiento'],['Paula Cruz','Comunicaciones'],['Darío Soto','Logística'],['Irene Mar','Laboratorio']],
  endings:['La estación recupera sus comunicaciones.','El equipo transmite el informe completo.','La siguiente misión puede comenzar.']
 },
 'Gran Hotel': {
  short:'HOTEL',setting:'un hotel antiguo, durante una noche de gala',deadline:'la apertura del salón principal',
  artifacts:['el libro de huéspedes históricos','el medallón conmemorativo','la llave ceremonial','la caja musical de la suite'],
  rooms:['Recepción','Lavandería','Salón','Bodega','Oficina','Biblioteca'],
  agents:[['Silvia Mena','Recepción'],['Joel Palma','Eventos'],['Amalia Vera','Administración'],['Samuel Paz','Mantenimiento'],['Omar León','Conserjería']],
  endings:['El hotel abre sus puertas a la gala.','Los huéspedes recuperan su legado.','La celebración continúa a tiempo.']
 },
 'Tren nocturno': {
  short:'TREN',setting:'un tren de lujo en una parada no programada',deadline:'la llegada a la terminal',
  artifacts:['el cuaderno de rutas','la caja del vagón de gala','el mapa original del recorrido','la medalla de la compañía'],
  rooms:['Coche comedor','Equipajes','Coche correo','Cabina auxiliar','Sala de reserva','Salón'],
  agents:[['Teresa Ibarra','Tripulación'],['Hugo Mora','Equipajes'],['Alicia Fuentes','Cocina'],['Rafael Nieves','Administración'],['Noelia Sol','Servicio']],
  endings:['El viaje concluye sin perder su pieza histórica.','El equipo entrega el objeto recuperado.','El tren completa la ruta con su inventario verificado.']
 },
 'Teatro de medianoche': {
  short:'TEATRO',setting:'un teatro vacío, horas antes del estreno',deadline:'el tercer llamado al público',
  artifacts:['la partitura original','el cuaderno de dirección','el broche del vestuario principal','la caja con cartas del dramaturgo'],
  rooms:['Camerino','Utilería','Foso','Vestuario','Archivo','Cabina'],
  agents:[['Luz Vega','Escenografía'],['Javier Ruiz','Sonido'],['Mila Prado','Vestuario'],['Felipe León','Producción'],['Sonia Rivas','Archivo']],
  endings:['Se levanta el telón a la hora prevista.','El estreno recupera su pieza emblemática.','El equipo celebra el estreno sin misterios pendientes.']
 },
 'Observatorio': {
  short:'ASTRO',setting:'un observatorio de montaña, bajo un cielo despejado',deadline:'la ventana de observación',
  artifacts:['la lente de calibración','el catálogo de estrellas','la brújula de alineación','el disco de observaciones'],
  rooms:['Cúpula','Taller','Sala de cálculo','Archivo','Sala técnica','Biblioteca'],
  agents:[['Ana Soler','Investigación'],['Marco Luna','Instrumentación'],['Clara Días','Archivo'],['Benjamín Cid','Operaciones'],['Noemí Vega','Fotografía']],
  endings:['La observación comienza con todos los instrumentos.','La noche termina con el descubrimiento registrado.','El equipo recupera su oportunidad de observar el cielo.']
 }
};
const MOTIVES=[
 {key:'RETO',text:'poner a prueba el nuevo protocolo de custodia y demostrar sus fallas'},
 {key:'PRUEBA',text:'ocultar temporalmente una prueba de inventario hecha sin autorización'},
 {key:'CREDITO',text:'obligar al equipo a reconocer su trabajo en la recuperación de la pieza'},
 {key:'CAMBIO',text:'forzar un cambio de turno después de un desacuerdo con la coordinación'},
 {key:'ENSAYO',text:'ensayar, sin avisar a nadie, una simulación de emergencia'},
 {key:'ERROR',text:'ganar tiempo para admitir un error durante una revisión de inventario'}
];
const INCIDENTS=[
 {key:'etiqueta',intro:'Apareció una etiqueta duplicada donde debía estar la pieza.',detail:'Dejó pistas para identificar la etiqueta auténtica.'},
 {key:'registro',intro:'El registro de custodia muestra una corrección no autorizada.',detail:'Alteró una anotación del registro, pero no el testigo independiente.'},
 {key:'cambio',intro:'Una caja de traslado vacía volvió con una marca que no le corresponde.',detail:'Preparó una caja de traslado distinta para distraer al equipo.'},
 {key:'aviso',intro:'Un aviso de revisión extraordinaria llegó desde un puesto que no lo solicitó.',detail:'Dejó un aviso ambiguo para que el equipo investigara.'},
 {key:'sobre',intro:'Un sobre con instrucciones apareció en el casillero equivocado.',detail:'Organizó los documentos como un desafío no autorizado.'}
];
const METHODS=['esconderla en un compartimento de archivo','guardarla dentro de una caja de revisión','dejarla detrás de un panel de custodia','trasladarla a un gabinete temporal'];
const NAMES=Object.keys(THEMATIC);
const DURATION={'Iniciación':25,'Investigación':40,'Experto':55};
const STAGE_COUNT={'Iniciación':4,'Investigación':5,'Experto':6}; // + final
const CODE_WORDS=['NORTE','FARO','LUNAR','SELLO','CAUCE','CENIT','ARENA','NEXO','BRISA','RUMBO','PISTA','VIGIA','PUENTE','TRAZA','CIFRA','RAMAL','ALERO','CEDRO'];
const SYMBOLS=['SOL','MAR','LUNA','AVE','HOJA','OJO','NUBE','PICO','ROSA','RAYO','RIO','FLOR'];
const TAGS=['A','B','C','D','E','F','G','H','J','K','L','M','N','P','R','S','T','V','X','Z'];
const pick=(rng,a)=>a[Math.floor(rng()*a.length)];
const int=(rng,lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
function shuffled(rng,input){let a=[...input];for(let i=a.length-1;i>0;i--){let j=int(rng,0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
function rngOf(s){
 let a=2166136261,b=0x9e3779b9,c=0x85ebca6b,d=0xc2b2ae35;
 for(const ch of s){const n=ch.charCodeAt(0);a=Math.imul(a^n,16777619);b=Math.imul(b^n,2246822519);c=Math.imul(c^n,3266489917);d=Math.imul(d^n,1597334677);}
 const next=()=>{a|=0;b|=0;c|=0;d|=0;const t=((a+b|0)+d|0);d=d+1|0;a=b^b>>>9;b=c+(c<<3)|0;c=c<<21|c>>>11;c=c+t|0;return(t>>>0)/4294967296;};
 for(let i=0;i<15;i++)next();return next;
}
const validSeed=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
function validateEscapeGift(v,{requireSeed=false}={}){
 if(!v||typeof v!=='object'||Array.isArray(v)||v.version!==VERSION)throw Error('Personalización inválida.');
 const team=typeof v.team==='string'?v.team.normalize('NFC').trim():'';
 if(!team||team.length>42||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(team))throw Error('Escribe un nombre de equipo de hasta 42 caracteres.');
 if(!THEMES.includes(v.theme)||!LEVELS.includes(v.difficulty))throw Error('Elige un escenario y una dificultad válidos.');
 if(requireSeed&&!validSeed(v.seed))throw Error('Código de caso inválido.');
 return {version:VERSION,team,theme:v.theme,difficulty:v.difficulty,...(validSeed(v.seed)?{seed:v.seed}:{})};
}
function normalizeAnswer(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
function checkAnswer(stage,input){if(typeof input!=='string'||input.length>120)return false;return [stage.answer,...(stage.accept||[])].some(a=>normalizeAnswer(a)===normalizeAnswer(input))}
const EXAMPLE={version:1,team:'Agencia Medianoche',theme:'Museo después del cierre',difficulty:'Investigación',seed:'1f68b89e1464a68f62ac4ff4c6b2fb5a'};
const escapeCase=d=>validateEscapeGift(d,{requireSeed:true});
const textDoc=(kind,title,paragraphs)=>({kind,title,paragraphs});
const tableDoc=(title,headers,rows,paragraphs=[])=>({kind:'table',title,headers,rows,paragraphs});
function fragment(rng,used){const tag=pick(rng,TAGS.filter(x=>!used.includes(x)));used.push(tag);return {tag,digit:int(rng,0,9)}}
const stamp=(rng)=>String(int(rng,10,99))+'-'+String(int(rng,100,999));
const wordCode=(rng)=>pick(rng,CODE_WORDS);
function accessPuzzle(rng,c,level){
 const names=c.rooms.slice(),target=c.room;let codes=shuffled(rng,TAGS).slice(0,names.length).map(x=>x+int(rng,10,99));
 const routeCode=String(pick(rng,['M','N','T']))+'-'+int(rng,10,99);
 const rows=names.map((r,i)=>[r,codes[i],r===target?'Válido':'Observado',r===target?routeCode:(level==='Iniciación'?'X-'+int(rng,10,99):routeCode)]);
 return {key:'acceso',chapter:'La custodia',title:'Registro de tránsito',intro:'La oficina de custodia guardó una copia de las entradas. Solo un registro cumple las dos condiciones del mensaje de recuperación.',artifact:tableDoc('Registro independiente de custodia',['Sala','Etiqueta','Estado','Ruta'],shuffled(rng,rows),['Mensaje: seguir la entrada con estado VÁLIDO y ruta '+routeCode+'.']),prompt:'¿Cuál es la etiqueta del registro que conduce a la pieza?',answer:codes[names.indexOf(target)],hint:['Busca la columna Estado. Solo una fila está marcada como Válido.','Cruza esa fila con la ruta '+routeCode+'. Copia la etiqueta.'],solution:'La fila de '+target+' coincide con Válido y '+routeCode+'. Su etiqueta es '+codes[names.indexOf(target)]+'.',reward:'Ruta de recuperación confirmada: '+target+'.'};
}
function alibiPuzzle(rng,c,level){
 const agents=c.agents,target=c.culprit;
 const rows=agents.map((a,i)=>{let place=a===target?c.room:pick(rng,c.rooms.filter(x=>x!==c.room));let said=a===target?pick(rng,c.rooms.filter(x=>x!==place)):place;return [a[0],a[1],said,place]});
 return {key:'coartada',chapter:'Las declaraciones',title:'Dos versiones de la historia',intro:'Los cuatro testimonios se tomaron por separado. El registro de presencia es independiente e inalterado. Solo una persona declaró un lugar distinto al que figura en su credencial.',artifact:tableDoc('Entrevistas y control de presencia',['Persona','Función','Declaró estar en','Registro de presencia'],shuffled(rng,rows)),prompt:'Escribe nombre y apellido de la persona que declaró una sala distinta.',answer:target[0],hint:['Compara las últimas dos columnas de cada fila.','Solo hay una discrepancia. El apellido pertenece a '+target[1]+'.'],solution:target[0]+' declaró una sala distinta al registro. Su presencia real coincide con '+c.room+'.',reward:'Responsable identificado: '+target[0]+'. La causa todavía está por comprobarse.'};
}
function cipherPuzzle(rng,c,level){
 const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ',n=int(rng,level==='Iniciación'?1:3,level==='Experto'?12:7);
 const key=c.motive.key,cipher=[...key].map(x=>alpha[(alpha.indexOf(x)+n)%26]).join('');
 const shifted=[...alpha].map((_,i)=>alpha[(i+n)%26]).join('');
 return {key:'cifrado',chapter:'La nota cifrada',title:'Una palabra escondida',intro:'En una nota quedó una palabra clave sobre el motivo de la desaparición. La persona autora empleó un desplazamiento de letras.',artifact:textDoc('cipher','Nota de clasificación',[
 'MENSAJE: '+cipher, 'ALFABETO REAL: '+alpha,'ALFABETO CIFRADO: '+shifted,'Busca cada letra del mensaje en el alfabeto cifrado y toma la letra que está encima en el alfabeto real. Lee de izquierda a derecha.'
 ]),prompt:'¿Cuál es la palabra original?',answer:key,hint:['El mensaje no se lee directamente. Hay que reemplazar cada letra con la fila del alfabeto real.','La primera letra '+cipher[0]+' se traduce a '+key[0]+'. Sigue la misma regla.'],solution:'Aplicando el alfabeto de sustitución a '+cipher+' se obtiene '+key+'.',reward:'Motivo registrado: '+c.motive.text+'.'};
}
function ledgerPuzzle(rng,c,level){
 const a=int(rng,12,69),b=int(rng,11,48),d=int(rng,3,10),e=int(rng,1,9);
 const value=level==='Iniciación'?a*b+d:level==='Investigación'?(a+b)*d+e:(a-b)*d+e+700;
 const safeValue=Math.max(0,value),code=String(safeValue).padStart(4,'0');
 const rule=level==='Iniciación'?'Multiplica CAJAS × CONTENIDO y suma DEVOLUCIONES.':level==='Investigación'?'Suma CAJAS y CONTENIDO, multiplica por DEVOLUCIONES y suma SELLOS.':'Resta CONTENIDO a CAJAS, multiplica por DEVOLUCIONES, agrega SELLOS y luego 700, según el protocolo especial.';
 return {key:'inventario',chapter:'El cierre de la caja',title:'Balance de inventario',intro:'La combinación temporal se generó desde las cuatro cifras del inventario. El protocolo explica exactamente cómo calcularla.',artifact:tableDoc('Acta de inventario',['Concepto','Cantidad'],[['CAJAS',a],['CONTENIDO',b],['DEVOLUCIONES',d],['SELLOS',e]],[rule,'Usa 4 cifras. Si el resultado tiene menos de cuatro, añade ceros a la izquierda.']),prompt:'Introduce los cuatro dígitos de la caja.',answer:code,hint:['La regla está escrita bajo la tabla. Respeta el orden indicado.','El cálculo completo da '+safeValue+'. Escribe cuatro dígitos.'],solution:rule+' Resultado: '+safeValue+'. Código: '+code+'.',reward:'Cálculo de custodia validado. El acta autoriza la siguiente apertura.'};
}
function orderPuzzle(rng,c,level){
 let count=level==='Experto'?5:4;
 let items=shuffled(rng,SYMBOLS).slice(0,count);
 let letters=shuffled(rng,TAGS).slice(0,count);
 let pairs=items.map((x,i)=>[x,letters[i]]);
 const clues=['El símbolo '+items[0]+' va primero.',...items.slice(1).map((x,i)=>x+' va inmediatamente después de '+items[i]+'.')];
 return {key:'orden',chapter:'El panel de prioridad',title:'Una fila de símbolos',intro:'Las fichas del panel están mezcladas. Reconstruye la única configuración aceptada según el acta de montaje.',artifact:tableDoc('Fichas de orden',['Símbolo','Letra'],shuffled(rng,pairs),shuffled(rng,clues)),prompt:'Ordena los símbolos y escribe sus letras juntas, en ese orden.',answer:letters.join(''),hint:['Encuentra el símbolo que se indica como primero.','Empieza por '+items[0]+' y sigue cada instrucción «inmediatamente después».'],solution:'El orden único es '+items.join(' → ')+'. Las letras forman '+letters.join('')+'.',reward:'Orden del panel aceptado.'};
}
function coordinatePuzzle(rng,c,level){
 const rowKeys=shuffled(rng,['A','C','D','F','H','M']).slice(0,level==='Experto'?5:4);
 const colKeys=shuffled(rng,SYMBOLS).slice(0,level==='Experto'?5:4);
 const ri=int(rng,0,rowKeys.length-1),ci=int(rng,0,colKeys.length-1);
 const codes=shuffled(rng,Array.from({length:90},(_,i)=>String(10+i))).slice(0,rowKeys.length*colKeys.length);
 const rows=rowKeys.map((r,i)=>[r,...codes.slice(i*colKeys.length,(i+1)*colKeys.length)]);
 const code=rows[ri][ci+1];
 return {key:'coordenadas',chapter:'La cuadrícula',title:'Coordenadas del compartimento',intro:'La oficina usa filas con letras y columnas con símbolos para localizar compartimentos. El documento de custodia señala una intersección específica.',artifact:tableDoc('Cuadrícula de custodia',['Fila',...colKeys],rows,['Nota del registro: fila '+rowKeys[ri]+' · columna '+colKeys[ci]+'.']),prompt:'¿Qué número hay en la intersección indicada?',answer:code,hint:['Localiza la fila '+rowKeys[ri]+'.','Lee la celda debajo de '+colKeys[ci]+' en esa fila.'],solution:'La intersección '+rowKeys[ri]+' / '+colKeys[ci]+' contiene '+code+'.',reward:'Compartimento identificado en la matriz.'};
}
function sequencePuzzle(rng,c,level){
 const start=int(rng,11,35),a=int(rng,3,9),b=int(rng,2,8),alternates=level!=='Iniciación',seq=[start];
 while(seq.length<6)seq.push(seq.at(-1)+(!alternates||seq.length%2?a:b));
 const rule=alternates?'Suma alternativamente '+a+' y '+b+'. Empieza sumando '+a+'.':'Suma siempre '+a+'.';
 return {key:'secuencia',chapter:'El marcador interrumpido',title:'El último número',intro:'Un contador quedó interrumpido. La etiqueta técnica conserva la regla de su secuencia.',artifact:textDoc('sequence','Contador incompleto',[seq.slice(0,5).join('  ·  ')+'  ·  ?',rule]),prompt:'¿Cuál es el número siguiente?',answer:String(seq[5]),hint:['Calcula la diferencia entre los números de la lista.','La siguiente diferencia es '+(!alternates||5%2?a:b)+'. Súmala al último número visible.'],solution:seq[4]+' + '+(seq[5]-seq[4])+' = '+seq[5]+'.',reward:'Contador reactivado.'};
}
function switchPuzzle(rng,c,level){
 const n=level==='Experto'?6:4;
 const letters=shuffled(rng,TAGS).slice(0,n);let values=Array.from({length:n},()=>int(rng,10,89));
 const even=!!int(rng,0,1),bits=values.map(v=>((v%2===0)===even)?1:0);
 const flags=letters.map((l,i)=>[l,values[i]]);
 return {key:'interruptores',chapter:'El control de señales',title:'Interruptores de verificación',intro:'El sistema perdió su estado temporal. La ficha de prueba indica qué interruptores deben estar encendidos.',artifact:tableDoc('Panel lógico',['Orden','Lectura'],flags,['Escribe 1 si la lectura es '+(even?'par':'impar')+' y 0 si no lo es. Lee las filas de arriba abajo.']),prompt:'Introduce la secuencia de '+n+' ceros y unos.',answer:bits.join(''),hint:['Un número par termina en 0, 2, 4, 6 u 8. Las otras terminaciones son impares.','Revisa fila por fila. El primer interruptor vale '+bits[0]+'.'],solution:'Las lecturas que son '+(even?'pares':'impares')+' producen 1. La configuración es '+bits.join('')+'.',reward:'Panel de verificación estabilizado.'};
}
function acrosticPuzzle(rng,c,level){
 const key=wordCode(rng),starts={
 A:'Antes de cerrar, comprueba la última anotación.',B:'Busca la ficha autorizada en el archivador.',C:'Comprueba los sellos de la carpeta.',E:'Examina la tarjeta antes de continuar.',F:'Firma solo después de verificar el documento.',G:'Guarda una copia del registro.',I:'Identifica el registro vigente.',L:'Lee todas las instrucciones con calma.',M:'Mantén los documentos en su orden.',N:'No cambies el estado del registro.',O:'Observa las anotaciones marginales.',P:'Prepara el registro para la revisión.',R:'Revisa la etiqueta en la primera columna.',S:'Separa los registros antiguos de los vigentes.',T:'Toma nota de las coincidencias.',U:'Usa la ficha de control.',V:'Verifica el número antes de anotarlo.',X:'X señala el expediente reservado.',Z:'Zanja las dudas con el registro independiente.'
 };
 const lines=[...key].map((l,i)=>starts[l]||l+' — revisa la ficha '+(i+1)+'.');
 return {key:'mensaje',chapter:'La circular interna',title:'Lo que dice al comienzo',intro:'La circular habitual tiene una clave ajena a su contenido. Al pie de la hoja quedó una instrucción.',artifact:textDoc('letter','Circular reservada',[...lines,'Anotación: lee la primera letra de cada línea, de arriba abajo; no incluyas esta anotación.']),prompt:'¿Qué palabra forman esas letras?',answer:key,hint:['La información está en las letras iniciales, no en las frases completas.','La palabra comienza por '+key[0]+'.'],solution:'Las primeras letras forman '+key+'.',reward:'Palabra de autenticación confirmada.'};
}
const OPTIONAL=[ledgerPuzzle,orderPuzzle,coordinatePuzzle,sequencePuzzle,switchPuzzle,acrosticPuzzle,accessPuzzle];
function generateCase(input){
 const d=escapeCase(input),rng=rngOf(d.seed+'|'+d.theme+'|'+d.difficulty);
 const theme=d.theme==='Sorpréndeme'?pick(rng,NAMES):d.theme,t=THEMATIC[theme];
 const c={
  theme,setting:t.setting,deadline:t.deadline,artifact:pick(rng,t.artifacts),
  rooms:shuffled(rng,t.rooms).slice(0,5),agents:shuffled(rng,t.agents).slice(0,4),
  motive:pick(rng,MOTIVES),incident:pick(rng,INCIDENTS),method:pick(rng,METHODS),ending:pick(rng,t.endings)
 };
 c.culprit=pick(rng,c.agents);c.room=pick(rng,c.rooms);
 const optional=shuffled(rng,OPTIONAL).slice(0,STAGE_COUNT[d.difficulty]-2);
 const factories=shuffled(rng,[alibiPuzzle,cipherPuzzle,...optional]);
 const used=[],fragments=[];
 const stages=factories.map((fn,i)=>{
  const p=fn(rng,c,d.difficulty),f=fragment(rng,used);fragments.push(f);
  return {...p,id:i+1,fragment:f,reward:p.reward+' Fragmento '+f.tag+' = '+f.digit+'.'}
 });
 const order=shuffled(rng,fragments);
 const finalCode=order.map(f=>String(f.digit)).join('');
 stages.push({id:stages.length+1,key:'final',chapter:'La cámara de custodia',title:'Apertura del expediente',intro:'Cada prueba validada entregó un fragmento con una letra y un dígito. Usa solo los fragmentos ya obtenidos. Este documento indica en qué orden se combinan.',artifact:textDoc('final','Instrucción de apertura',[order.map(f=>f.tag).join('  →  '),'Sustituye cada letra por el dígito de su fragmento. Lee de izquierda a derecha. Conserva los ceros iniciales.']),prompt:'Escribe los '+fragments.length+' dígitos de apertura.',answer:finalCode,hint:['Abre tu registro de fragmentos. Cada letra identifica un único dígito.','Sigue el orden del documento, comenzando por '+order[0].tag+'. El primer dígito es '+order[0].digit+'.'],solution:'El orden '+order.map(f=>f.tag).join(' → ')+' forma '+finalCode+'.',reward:'Apertura confirmada. Pieza recuperada.'});
 // A semantic signature omits player names, record number and seed. It records
 // the actual mystery and fully generated evidence/rules, not just visual noise.
 const semantic=[theme,c.artifact,c.incident.key,c.room,c.culprit[1],c.motive.key,c.method,...stages.map(s=>[s.key,s.artifact,s.answer,s.fragment||null])];
 const signature=JSON.stringify(semantic);
 const caseNumber=t.short+'-'+stamp(rng)+'-'+d.seed.slice(0,4).toUpperCase();
 return {version:VERSION,caseNumber,signature,team:d.team,theme,level:d.difficulty,duration:DURATION[d.difficulty],setting:t.setting,
  title:'El caso '+(c.artifact.startsWith('el ')?'del '+c.artifact.slice(3):'de '+c.artifact),briefing:'La pieza bajo custodia, '+c.artifact+', ha desaparecido en '+t.setting+'. '+c.incident.intro+' El plazo es '+t.deadline+'. Deben descubrir qué ocurrió, validar las pruebas y recuperar la pieza. Nadie corre peligro: se trata de un incidente de custodia.',
  mission:'Identifiquen el motivo, contrasten las declaraciones y reúnan los fragmentos que permiten abrir el expediente final.',
  suspects:c.agents.map(x=>({name:x[0],role:x[1]})),stages,
  resolution:c.culprit[0]+' ('+c.culprit[1]+') había decidido '+c.motive.text+'. '+c.incident.detail+' Su acción fue '+c.method+'; el registro situaba la pieza en '+c.room+'. Las declaraciones y la nota cifrada permiten confirmar la explicación. '+c.ending,
  culprit:c.culprit[0],motive:c.motive.text,room:c.room,artifact:c.artifact
 };
}
function caseSignature(d){return generateCase(d).signature}
function makeProgress(game){return {version:VERSION,caseNumber:game.caseNumber,stage:0,solved:[],hints:{},attempts:{},started:0,ended:0}}
function validateProgress(game,p){
 const s=makeProgress(game);if(!p||p.version!==VERSION||p.caseNumber!==game.caseNumber||!Number.isInteger(p.stage)||p.stage<0||p.stage>game.stages.length)return s;
 s.stage=p.stage;s.solved=Array.from({length:p.stage},(_,i)=>game.stages[i].id);
 for(let i=0;i<game.stages.length;i++){let k=String(i+1);if(Number.isInteger(p.hints?.[k])&&p.hints[k]>=0&&p.hints[k]<=2)s.hints[k]=p.hints[k];if(Number.isInteger(p.attempts?.[k])&&p.attempts[k]>=0&&p.attempts[k]<=100000)s.attempts[k]=p.attempts[k]}
 if(Number.isFinite(p.started)&&p.started>0&&p.started<=Date.now())s.started=p.started;
 if(s.stage===game.stages.length&&Number.isFinite(p.ended)&&p.ended>=s.started&&p.ended<=Date.now())s.ended=p.ended;
 return s;
}
function attempt(game,p,input,at=Date.now()){
 if(p.stage>=game.stages.length)return {ok:false,reason:'finished',state:p};
 const q=game.stages[p.stage],next={...p,hints:{...p.hints},attempts:{...p.attempts},solved:[...p.solved]};
 if(!next.started)next.started=at;
 next.attempts[q.id]=(next.attempts[q.id]||0)+1;
 if(!checkAnswer(q,input))return {ok:false,reason:'incorrect',state:next};
 next.solved.push(q.id);next.stage++;
 if(next.stage===game.stages.length)next.ended=at;
 return {ok:true,state:next,reward:q.reward};
}
function getHint(game,p){
 if(p.stage>=game.stages.length)return {state:p};
 const q=game.stages[p.stage],count=Math.min(2,(p.hints[q.id]||0)+1);
 return {text:q.hint[count-1],state:{...p,hints:{...p.hints,[q.id]:count}}};
}
function fragmentsOf(game,p){return game.stages.slice(0,p.stage).filter(x=>x.fragment).map(x=>x.fragment)}

const DOSSIER_PRICE=14990, DOSSIER_PRODUCT='expediente';
const DOSSIER_EXAMPLE={...EXAMPLE,team:'Equipo de investigación',seed:'e715d290c6458a7e012eafc5d9043b72'};
// A separate investigative game: all documents available at once. No linear
// locks, code fragments or compulsory timer. Solve a four-part hypothesis.
function generateDossier(input){
 const d=escapeCase(input),rng=rngOf('EXPEDIENTE|'+d.seed+'|'+d.theme+'|'+d.difficulty);
 const theme=d.theme==='Sorpréndeme'?pick(rng,NAMES):d.theme,t=THEMATIC[theme];
 const agents=shuffled(rng,t.agents).slice(0,4),rooms=shuffled(rng,t.rooms).slice(0,4),culprit=pick(rng,agents),
  room=pick(rng,rooms),motive=pick(rng,MOTIVES),method=pick(rng,METHODS),artifact=pick(rng,t.artifacts),incident=pick(rng,INCIDENTS);
 const easy=d.difficulty==='Iniciación',expert=d.difficulty==='Experto';
 const badges=shuffled(rng,TAGS).slice(0,4).map(x=>x+int(rng,20,89));
 const refs=shuffled(rng,['V','Q','N','S','C','D','L']).slice(0,4).map(x=>x+'-'+int(rng,10,99));
 const people=agents.map((x,i)=>{
  let realRoom=x===culprit?room:pick(rng,rooms.filter(r=>r!==room));
  let reported=x===culprit?pick(rng,rooms.filter(r=>r!==realRoom)):realRoom;
  const hour=int(rng,19,22),min=String(int(rng,0,5)*10).padStart(2,'0');
  return {name:x[0],role:x[1],badge:badges[i],reference:refs[i],realRoom,reported,hour:hour+':'+min};
 });
 const active=people.find(p=>p.name===culprit[0]);
 const roomLabels=shuffled(rng,TAGS).slice(0,rooms.length).map((r,i)=>r+'-'+String(40+int(rng,0,9)+i));
 const roomTag=roomLabels[rooms.indexOf(room)];
 const traces=shuffled(rng,['Lectura RX','Marcador Cobre','Muestra Delta','Registro Azul']);
 const trace=traces[METHODS.indexOf(method)];
 const motiveOptions=shuffled(rng,MOTIVES);
 const motiveCode=expert?cipherPuzzle(rng,{motive},'Experto'):cipherPuzzle(rng,{motive},'Investigación');
 const docs=[
  {id:'personas',label:'Personal autorizado',intro:'La oficina entregó los nombres y referencias oficiales. En los anexos, una referencia identifica siempre a una misma persona.',artifact:tableDoc('Nómina de custodia',['Persona','Función','Credencial','Referencia'],shuffled(rng,people.map(p=>[p.name,p.role,p.badge,p.reference])))},
  {id:'versiones',label:'Declaraciones',intro:'Tras notificar la desaparición, cuatro personas entregaron su versión de la revisión. Las horas declaradas son correctas: contrasten únicamente las salas.',artifact:tableDoc('Registro de entrevistas',[easy?'Persona':'Referencia','Hora','Sala declarada'],shuffled(rng,people.map(p=>[easy?p.name:p.reference,p.hour,p.reported])),expert?['La información se transcribió usando referencias; ningún nombre aparece en este documento.']:[])},
  {id:'control',label:'Registros independientes',intro:'Las entradas validadas por el registro independiente permiten verificar la sala en que realmente estuvo cada persona. Las salidas posteriores no intervienen en la hipótesis.',artifact:tableDoc('Control de presencia',[easy?'Persona':'Credencial','Hora','Sala registrada','Observación'],shuffled(rng,people.map(p=>[easy?p.name:p.badge,p.hour,p.realRoom,'Validado'])),expert?['Comprueben credencial y persona contra la nómina. No supongan que referencias y credenciales son el mismo identificador.']:[])},
  {id:'rastreo',label:'Rastreo de custodia',intro:'La referencia de custodia recuperada coincide con una única ubicación. Una segunda marca, hallada en la misma ficha, permite deducir la forma en que se ocultó el objeto.',artifact:tableDoc('Compartimentos de custodia',['Sala','Etiqueta de rastreo'],shuffled(rng,rooms.map((x,i)=>[x,roomLabels[i]])),['Ficha recuperada: '+roomTag+'.','Marca observada: '+trace+'.'])},
  {id:'tecnica',label:'Informe de rastros',intro:'El laboratorio clasificó cuatro posibles formas de traslado. Cada una deja una marca exclusiva. Ninguna conclusión depende de interpretaciones de color o letra.',artifact:tableDoc('Guía de clasificación',['Marca','Procedimiento'],shuffled(rng,METHODS.map((x,i)=>[traces[i],x])))},
  {id:'motivo',label:'Nota reservada',intro:'El contenido de la nota identifica explícitamente la intención de quien escondió el objeto. Las palabras clave corresponden al catálogo anexo y no son nombres de personas.',artifact:easy?textDoc('letter','Nota sin cifrar',['PALABRA CLAVE: '+motive.key,'Compara la palabra con las interpretaciones registradas.']):motiveCode.artifact,extra:tableDoc('Catálogo de motivos',['Clave','Intención'],motiveOptions.map(m=>[m.key,m.text]))}
 ];
 const answers={culprit:culprit[0],motive:motive.key,room,method};
 const solution=[
  'La referencia '+active.reference+' y la credencial '+active.badge+' pertenecen a '+active.name+'. Declaró '+active.reported+', pero su presencia quedó registrada en '+active.realRoom+'. Es la única discrepancia.',
  'La palabra clave '+motive.key+' corresponde a la intención de '+motive.text+'.'+(easy?'':' '+motiveCode.solution),
  'La etiqueta '+roomTag+' corresponde a '+room+'. La ubicación coincide además con el registro de la persona identificada.',
  'La marca '+trace+' indica que el procedimiento fue '+method+'.'
 ];
 const signature=JSON.stringify([theme,artifact,incident.key,culprit[1],motive.key,room,method,docs.map(x=>[x.id,x.artifact,x.extra||null])]);
 return {version:VERSION,caseNumber:'EXP-'+t.short+'-'+stamp(rng)+'-'+d.seed.slice(0,4).toUpperCase(),signature,team:d.team,theme,level:d.difficulty,setting:t.setting,
  title:'El expediente '+(artifact.startsWith('el ')?'del '+artifact.slice(3):'de '+artifact),briefing:'La pieza bajo custodia, '+artifact+', ha desaparecido en '+t.setting+'. '+incident.intro+' El equipo tiene seis documentos independientes para reconstruir lo ocurrido, sin cerrar ninguna hipótesis antes de contrastarla.',
  mission:'Determinen quién ocultó la pieza, por qué, dónde está y cómo fue trasladada. Las cuatro respuestas tienen una única combinación respaldada por las pruebas.',
  docs,answers,suspects:agents.map(x=>({name:x[0],role:x[1]})),motiveOptions:shuffled(rng,MOTIVES).map(x=>({value:x.key,label:x.text})),rooms:shuffled(rng,rooms),methods:shuffled(rng,METHODS),solution,resolution:active.name+' ('+active.role+') había decidido '+motive.text+'. '+incident.detail+' La pieza fue recuperada en '+room+'. '+pick(rng,t.endings),
  hints:['Empiecen por vincular la nómina con las dos versiones de cada presencia. Una declaración no coincide con el registro independiente.','La discrepancia corresponde a la credencial '+active.badge+'. La habitación, el procedimiento y el motivo deben corroborarse por separado con los anexos.','La etiqueta de rastreo es '+roomTag+', la marca '+trace+' y la palabra clave de la nota es '+motive.key+'. Consulten sus tablas respectivas.']
 };
}
function dossierSignature(d){return generateDossier(d).signature}
function checkHypothesis(game,v){
 const fields=['culprit','motive','room','method'];
 return {ok:fields.every(k=>v?.[k]===game.answers[k]),matched:fields.filter(k=>v?.[k]===game.answers[k]).length};
}

return {PRICE,DOSSIER_PRICE,validateEscapeGift,caseSignature,dossierSignature,EXAMPLE,DOSSIER_EXAMPLE};
})();
const {PRICE: ESCAPE_PRICE,DOSSIER_PRICE,validateEscapeGift,caseSignature,dossierSignature,EXAMPLE: ESCAPE_EXAMPLE,DOSSIER_EXAMPLE}=escapeModel;
var RESCUE = "videojuego-personalizado-para-parejas";
const NEW_PRODUCTS={...Object.fromEntries(Object.entries({...BUSINESS,...PARTY,...MEMORIES}).map(([k,v])=>[k,{title:v.title,amount:v.price,digital:true}])),escape:{title:"Escape room personalizado",amount:ESCAPE_PRICE,digital:true},expediente:{title:"El Expediente",amount:DOSSIER_PRICE,digital:true}};
const mysteryKeys=["escape","expediente"],newExperienceKeys=[...businessKeys,...partyKeys,...memoryKeys,...mysteryKeys];
const printExperienceKeys=[...collectionKeys,...newExperienceKeys];
var PRODUCTS = {
 ...NEW_PRODUCTS,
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
 if(businessKeys.includes(p)){try{return validateBusiness(p,v)}catch(e){fail(400,e.message)}}
 if(partyKeys.includes(p)){try{return validateParty(p,v)}catch(e){fail(400,e.message)}}
 if(memoryKeys.includes(p)){try{return validateMemory(p,v)}catch(e){fail(400,e.message)}}
 if(mysteryKeys.includes(p)){try{const {seed,...safe}=validateEscapeGift(v);return safe}catch(e){fail(400,e.message)}}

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
var sellable = (env, p) => p === "rompehielo" ? env.ROMPEHIELO_ENABLED === "true" : p === RESCUE || printExperienceKeys.includes(p) || env.RESCUE_ONLY !== "true" && mode(env) === "sandbox" && env.TEST_LEGACY === "true";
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
 "CREATE TABLE IF NOT EXISTS mystery_signatures_v1 (mode TEXT NOT NULL, product TEXT NOT NULL, signature_hash TEXT NOT NULL, order_id TEXT NOT NULL, PRIMARY KEY(mode,product,signature_hash))",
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
  if (!REGIONS.includes(out.region) || !/^\+?[0-9 ()-]{8,25}$/.test(out.phone) || out.phone.replace(/\D/g, "").length < 8 || v.continental !== true) fail(400, "Verifica teléfono, región y dirección de despacho en Chile continental.");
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
async function reserveMystery(env,p,d,orderId,seedSource=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("")){
 const signature=p==="escape"?caseSignature:dossierSignature;
 const demoSignature=signature(p==="escape"?ESCAPE_EXAMPLE:DOSSIER_EXAMPLE);
 for(let attempt=0;attempt<48;attempt++){
  const candidate={...d,seed:seedSource()};
  const semantic=signature(candidate);
  if(semantic===demoSignature)continue;
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO mystery_signatures_v1(mode,product,signature_hash,order_id) VALUES(?,?,?,?)").bind(mode(env),p,await hash(semantic),orderId).run();
  if(inserted.meta?.changes)return candidate;
 }
 fail(503,"No se pudo reservar un caso distinto. Intenta de nuevo.");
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
  if(printExperienceKeys.includes(p)&&v.expectedAmount!==undefined&&v.expectedAmount!==amount)fail(409,"El importe cambió. Revisa el total.");
  const id = "DAN-" + crypto.randomUUID(), g = token(), created = now();
  if(mysteryKeys.includes(p))gift2=await reserveMystery(env,p,gift2,id);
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
        return json({ enabled: enabled(env) && sellable(env, p), mode: mode(env), amount: PRODUCTS[p].amount, currency: "CLP", expiresDays, product: p, delivery: p === "rompehielo" || printExperienceKeys.includes(p) ? "experience+pdf" : PRODUCTS[p].digital ? "experience" : "pdf", ...p === "rompehielo" ? { options: { designVersion: 1, extension: { cards: COUNT, amount: EXTENSION_PRICE }, physical: { enabled: printEnabled(env) && enabled(env) && sellable(env, p), amount: PRINT_PRICE } } } : {} });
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
