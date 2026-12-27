import {symbols,orders,circuits,settings,dialNames,fresh,restore,ends,readout,power} from './radio.mjs';
const find=id=>document.getElementById(id);
const intro=find('portada'), game=find('juego'), scene=find('scene'), status=find('mensaje');
const hint=find('pista-texto'), hintBtn=find('pista'), enter=find('entrar'), resume=find('reanudar');
const SAVE='dt.senal0000.1';
const eq=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
const pathWords=['Cabina','Relés','Sintonía'];
const escapeHTML=x=>String(x).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const messages=[
  ['Antes del último temporal, dejamos cuatro placas bajo la consola. La OLA abre la grabación. El ANCLA suena inmediatamente después de la ola. La ESTRELLA cierra. No repitas ninguna placa.',
    'Bitácora del turno de madrugada: la LUNA abre. La ESTRELLA va inmediatamente después de la luna. El ANCLA cierra. No repitas ninguna placa.'],
  ['La entrada de corriente está arriba a la izquierda. Sigue lo que se enciende y conecta la salida con «VIVO». Dos piezas vecinas solo se conectan si sus puntas se enfrentan.',
   'El nuevo cable baja por la columna izquierda antes de cruzar la fila inferior. La corriente solo pasa cuando las dos puntas se enfrentan.'],
  ['El ajuste está anotado en tres cintas del operador. El orden de lectura es BAJOS, MEDIOS, ALTOS. Los números fuera de los corchetes son marcas de inventario.',
   'La guardia de madrugada dejó las marcas nuevas. Cada cifra válida está entre corchetes; no importan los números de las etiquetas.'],
];
const tapes=[['09 · Bajos [5] / costa','14 · Medios [2] / plaza','02 · Altos [8] / cerro'],['06 · Bajos [3] / muelle','20 · Medios [7] / reloj','01 · Altos [4] / bahía']];
let state;
function stored(){try{return restore(JSON.parse(localStorage.getItem(SAVE)||'null'));}catch{return null;}}
function save(){try{localStorage.setItem(SAVE,JSON.stringify(state));}catch{}}
function say(s=''){status.textContent=s;}
function note(heading,text,more=''){return `<aside class="s-notes" id="claves" tabindex="-1"><p class="s-label">${heading}</p><blockquote>${text}</blockquote>${more}</aside>`;}
function room(num,name,description,board,notes){return `<div><p class="s-label">Sala 0${num} / 03</p><h2>${name}</h2><p class="s-intro">${description}</p><a class="s-clue-link" href="#claves" data-clue>Ver nota de la sala ↓</a><div class="s-room"><div class="s-board">${board}</div>${notes}</div></div>`;}
const options={
  0:()=>room(1,'La caja de la cabina','Sigue la última bitácora de la técnica Elena para abrir el equipo de emergencia. Pulsa las placas en el orden de la grabación.',
    `<h3>Selector de placas</h3><div class="s-strip">${symbols.map((s,i)=>`<button type="button" class="s-station" data-symbol="${i}" aria-pressed="false"><b aria-hidden="true">${s.mark}</b>${s.name}</button>`).join('')}</div><p class="s-label">Combinación</p><div class="s-lock" id="lock" aria-live="polite"></div><div class="s-actions"><button class="s-primary" data-act="unlock">Probar combinación</button><button class="s-secondary" data-act="clear">Borrar</button></div>`,
    note('Bitácora de Elena',messages[0][state.edition])),
  1:()=>room(2,'Tablero sin corriente','Cada pulso gira un relé un cuarto de vuelta. Pasa la corriente desde ENTRA hasta VIVO.',
    `<h3>Relés de la estación</h3><div class="s-wireboard" id="wireboard" aria-label="Cuadrícula de nueve relés">${circuits[state.edition].base.map((_,i)=>`<button type="button" class="s-wire" data-tile="${i}" data-terminal="${i===0||i===8}" data-tag="${i===0?'ENTRA':i===8?'VIVO':''}"></button>`).join('')}</div><p id="corriente"></p><div class="s-actions"><button class="s-primary" data-act="link">Encender transmisor</button><button class="s-secondary" data-act="reset-wire">Rearmar panel</button></div>`,
    note('Guía de mantenimiento',messages[1][state.edition],'<p><strong>Modo dos personas:</strong> una sigue los extremos del cable y la otra gira. No hay turnos obligatorios.</p>')),
  2:()=>room(3,'La última frecuencia','El transmisor ya enciende, pero una interferencia ahoga la señal. Ajusta los tres canales y sal al aire.',
    `<h3>Canales</h3><svg class="s-wave" id="wave" viewBox="0 0 420 80" role="img" aria-label="Monitor de señal"><path d="M0 41h420M35 0v80m70-80v80m70-80v80m70-80v80m70-80v80m70-80v80" stroke="#24454a"/><path id="onda" d="" stroke="currentColor" stroke-width="2" fill="none"/></svg><div class="s-radios">${dialNames.map((name,i)=>`<section><h3>${name}</h3><output class="s-signal" data-value="${i}">0</output><button class="s-dial" data-dial="${i}" data-step="-1" aria-label="Bajar ${name}">−</button><button class="s-dial" data-dial="${i}" data-step="1" aria-label="Subir ${name}">+</button></section>`).join('')}</div><div class="s-actions"><button class="s-primary" data-act="transmitir">Transmitir</button></div>`,
    note('Cajas de cinta',messages[2][state.edition],`<ul>${tapes[state.edition].map(x=>'<li>'+x+'</li>').join('')}</ul>`)),
  3:()=>`<section class="s-win"><p class="s-label">Señal recibida · 00:00</p><h2>El puerto volvió al aire.</h2><p>Elena habla desde la plaza: «Nos están escuchando. Alguien prendió las luces del muelle». La baliza devuelve un pulso de confirmación.</p><p id="win-note"></p><div class="s-actions"><button class="s-primary" data-act="postcard">Guardar postal de la estación</button><button class="s-secondary" data-act="next">Jugar el otro turno</button></div></section>`,
};
function showFront(){
 game.hidden=true;intro.hidden=false;resume.hidden=!stored();enter.focus({preventScroll:true});intro.scrollIntoView();
}
function play(s){
 state=s;save();intro.hidden=true;game.hidden=false;paint();
 game.scrollIntoView({block:'start'});
}
function paint(){
 scene.innerHTML=options[state.stage]();
 hint.hidden=true;hintBtn.hidden=state.stage===3;say();
 pathWords.forEach((_,i)=>{const li=find('p'+i);li.dataset.done=String(i<state.stage);if(i===state.stage)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');});
 update();
 scene.focus({preventScroll:true});
}
function update(){
 if(state.stage===0){
   for(const btn of scene.querySelectorAll('[data-symbol]'))btn.setAttribute('aria-pressed',String(state.selection.includes(+btn.dataset.symbol)));
   const parts=[0,1,2,3].map(i=>`<span>${symbols[state.selection[i]]?.mark||'·'}</span>`);
   find('lock').innerHTML=parts.join('');
   find('lock').setAttribute('aria-label','Combinación: '+state.selection.map(i=>symbols[i].name).join(', '));
 }
 if(state.stage===1){
   const p=circuits[state.edition], lit=power(p,state.turns);
   const points=[[50,0],[100,50],[50,100],[0,50]];
   for(const btn of scene.querySelectorAll('[data-tile]')){
     const i=+btn.dataset.tile; const ports=ends(p.base[i],state.turns[i]);const access=readout(p.base[i],state.turns[i]).replace(/N|E|S|O/g,x=>({N:'norte',E:'este',S:'sur',O:'oeste'})[x]);
     btn.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="9" y="9" width="82" height="82" rx="8" fill="none" stroke="#375460"/><path d="${ports.map(k=>'M50 50 L'+points[k].join(' ')).join(' ')}" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="50" r="7" fill="currentColor"/></svg><small aria-hidden="true">${readout(p.base[i],state.turns[i])}</small>`;
     btn.dataset.power=String(lit.has(i));btn.setAttribute('aria-label',(i===0?'Terminal entrada':i===8?'Terminal VIVO':'Relé '+(i+1))+', '+access+(lit.has(i)?', energizado':''));
     if(i===0||i===8)btn.setAttribute('aria-disabled','true');
   }
   find('corriente').textContent=lit.has(p.exit)?'VIVO conectado. Pulsa Encender transmisor.':'En espera de corriente en la salida.';
 }
 if(state.stage===2){
   for(const number of scene.querySelectorAll('[data-value]'))number.textContent=state.dials[+number.dataset.value];
   const correct=state.dials.filter((n,i)=>n===settings[state.edition][i]).length;
   const points=Array.from({length:61},(_,i)=>[i*7, (41+Math.sin(i*.75)*(17-correct*3)+Math.sin(i*2.8)*(12-correct*4)).toFixed(1)]);
   find('onda').setAttribute('d',points.map((x,i)=>(i?'L':'M')+x.join(' ')).join(' '));
   find('wave').setAttribute('aria-label','Monitor de señal: '+correct+' de 3 canales estables');
 }
 if(state.stage===3)find('win-note').textContent=state.hints.reduce((a,b)=>a+b,0)?'Recuperaste la señal con ayuda de las notas de Elena.':'Recuperaste la señal sin abrir pistas.';
}
function next(){state.stage++;save();paint();game.scrollIntoView({block:'start'});}
function hints(){
 const e=state.edition,s=state.stage,v=Math.min(2,state.hints[s]||0), p=circuits[e];
 if(s===0)return ['La primera y la última placa ya están escritas en la bitácora.','Justo después de la primera viene la placa que la nota menciona explícitamente.','Orden: '+orders[e].map(i=>symbols[i].name).join(' → ')][v];
 if(s===1)return ['Mira dónde termina la última línea iluminada. Gira la siguiente pieza para que una punta apunte hacia ella.',e?'Baja dos filas desde ENTRA y gira hacia la derecha.':'Desde ENTRA: derecha, abajo, derecha, abajo.','Relés de la ruta: '+(e?[3,6,7]:[1,4,5]).map(i=>(i+1)+': '+readout(p.base[i],p.solution[i])).join(' / ')][v];
 return ['Busca solo los números que están entre corchetes.','La cinta de cada canal indica un número distinto. Ajusta los tres antes de Transmitir.','Ajuste: '+settings[e].map((n,i)=>dialNames[i]+' '+n).join(' / ')][v];
}
function postcard(){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 520"><rect width="780" height="520" fill="#102a32"/><rect x="25" y="25" width="730" height="470" rx="18" fill="none" stroke="#ecc188" stroke-width="2"/><path d="M90 410h600M535 410l75-229 68 229m-121-65h101m-79-61h58m-88 126 89-126m-81 61 121 69" fill="none" stroke="#9cb3ac" stroke-width="3"/><circle cx="610" cy="155" r="8" fill="#ecc188"/><text x="78" y="108" fill="#ecc188" font-family="monospace" font-size="19">RADIO / PUERTO ARRAYÁN</text><text x="74" y="222" fill="#f9ecd4" font-family="sans-serif" font-weight="900" font-size="73">SEÑAL</text><text x="78" y="293" fill="#ecc188" font-family="monospace" font-weight="bold" font-size="64">00:00</text><text x="80" y="459" fill="#c0d7cc" font-family="sans-serif" font-size="21">${escapeHTML(state.edition?'Guardia de madrugada':'Turno de medianoche')} · Transmisión restaurada</text></svg>`;
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
 const a=document.createElement('a');a.href=url;a.download='senal-0000-postal.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
enter.addEventListener('click',()=>play(fresh(0)));
resume.hidden=!stored();
resume.addEventListener('click',()=>play(stored()||fresh(0)));
find('volver').addEventListener('click',e=>{e.preventDefault();showFront();});
hintBtn.addEventListener('click',()=>{
 hint.textContent=hints();hint.hidden=false;state.hints[state.stage]=Math.min(3,state.hints[state.stage]+1);save();
});
scene.addEventListener('click',e=>{
 const clue=e.target.closest('[data-clue]');
 if(clue){e.preventDefault();const target=find('claves');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});return;}
 const b=e.target.closest('button');if(!b||b.getAttribute('aria-disabled')==='true')return;
 if(b.dataset.symbol!==undefined){
   const n=+b.dataset.symbol;
   if(state.selection.includes(n)){say('Ya elegiste esa placa. Usa Borrar para volver a empezar.');return;}
   if(state.selection.length===4){say('Prueba la combinación o borra para corregirla.');return;}
   state.selection.push(n);say();update();save();return;
 }
 if(b.dataset.tile!==undefined){
   const i=+b.dataset.tile;state.turns[i]=(state.turns[i]+1)%4;say();update();save();return;
 }
 if(b.dataset.dial!==undefined){
   const i=+b.dataset.dial;state.dials[i]=(state.dials[i]+Number(b.dataset.step)+10)%10;say();update();save();return;
 }
 switch(b.dataset.act){
   case 'unlock': if(eq(state.selection,orders[state.edition]))next();else say(state.selection.length<4?'Faltan placas en el selector.':'La caja no abrió. Revisa el orden y usa Borrar para intentarlo de nuevo.');break;
   case 'clear':state.selection=[];say('Selector vacío.');update();save();break;
   case 'reset-wire':state.turns=[...circuits[state.edition].start];say('Panel rearmado.');update();save();break;
   case 'link':if(power(circuits[state.edition],state.turns).has(8))next();else say('No le llegó corriente a VIVO. Vuelve a mirar la última pieza encendida.');break;
   case 'transmitir':if(eq(state.dials,settings[state.edition]))next();else say('Queda interferencia. Mira las marcas entre corchetes y prueba otra vez.');break;
   case 'postcard':postcard();say('Postal preparada en SVG.');break;
   case 'next':play(fresh(1-state.edition));break;
 }
});
