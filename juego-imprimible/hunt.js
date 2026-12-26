'use strict';
const themes = {
 detectives: {title:'Caso secreto', icon:'✦', intro:'Un expediente sin resolver te espera. Sigue la evidencia hasta recuperar el tesoro.', rows:[
 ['Tengo páginas y no soy un árbol. Guardo historias sin decir una palabra.','Junto a un libro'],
 ['Cuando llegas cansado, yo te recibo. Tengo cojines, pero no soy tu cama.','En el sofá'],
 ['Te miro sin ojos y copio cada gesto. Si tú sonríes, yo también.','Junto a un espejo'],
 ['Aquí se juntan platos, cuentos y personas. Busca cerca de donde todos se sientan a comer.','Debajo de la mesa del comedor'],
 ['Dos compañeros salen contigo. No tienen pies, pero los tuyos viajan con ellos.','Junto a los zapatos de la entrada'],
 ['En este refugio descansa tu cabeza y empiezan los sueños. El tesoro debe estar cerca.','Debajo de tu almohada']
 ]},
 bosque: {title:'Bosque encantado', icon:'❉', intro:'El bosque confió su secreto a seis pequeños guardianes. Escucha sus palabras y busca el tesoro.', rows:[
 ['La primera guardiana bebe agua, pero nunca usa vaso. Sus brazos verdes buscan la luz.','Junto a una planta'],
 ['El viento trajo el siguiente mensaje al lugar desde donde miras las nubes.','En un alféizar interior'],
 ['Una criatura del bosque se acurrucó donde tu cabeza sueña.','Debajo de la almohada'],
 ['El caracol guardó su mapa donde se alinean las historias con lomo.','Junto a un libro'],
 ['El guardián del arroyo dejó su rastro junto a la tela que te seca las manos.','Junto a una toalla de manos'],
 ['El tesoro duerme donde descansan los pies después de recorrer todo el bosque.','Junto a los zapatos de la entrada']
 ]},
 espacio: {title:'Misión espacial', icon:'✧', intro:'Perdimos la señal de una cápsula. Recupera las coordenadas antes de que termine la misión.', rows:[
 ['Coordenada 01: localiza el puesto donde la tripulación se reúne a comer.','Debajo de la mesa'],
 ['Coordenada 02: busca el visor que muestra una copia exacta de tu rostro.','Junto a un espejo'],
 ['Coordenada 03: busca la zona de descanso con cojines para más de un tripulante.','En el sofá'],
 ['Coordenada 04: encuentra una bitácora que se abre y está llena de páginas.','Junto a un libro'],
 ['Coordenada 05: identifica las prendas que protegen tus pies en cada expedición.','Junto a los zapatos de la entrada'],
 ['Coordenada final: la cápsula espera en el sitio donde apoyas la cabeza para dormir.','Debajo de la almohada']
 ]}
};
const $ = id => document.getElementById(id);
const key = 'dantagle.hunt.v1';
const limit = 10;
const max = {title:65, recipient:42, clue:190, place:85};
const clean = (text,length) => typeof text === 'string' ? text.slice(0,length) : '';
const preset = theme => themes[theme].rows.map(([clue,place]) => ({clue,place}));
const defaults = () => ({theme:'detectives',title:'',recipient:'',guide:true,rows:preset('detectives')});
function read() {
  try {
    const input = JSON.parse(localStorage.getItem(key));
    if (!input || !Object.hasOwn(themes,input.theme) || !Array.isArray(input.rows) || !input.rows.length) return defaults();
    return {
      theme:input.theme,title:clean(input.title,max.title),recipient:clean(input.recipient,max.recipient),guide:input.guide !== false,
      rows:input.rows.slice(0,limit).map(row => ({clue:clean(row?.clue,max.clue),place:clean(row?.place,max.place)}))
    };
  } catch { return defaults(); }
}
const state = read();
const el = (tag, cls, value) => {
  const result = document.createElement(tag);
  if (cls) result.className = cls;
  if (value !== undefined) result.textContent = value;
  return result;
};
const two = n => String(n).padStart(2,'0');
const displayTitle = () => state.title.trim() || themes[state.theme].title;
const save = () => { try { localStorage.setItem(key,JSON.stringify(state)); } catch {} };
const showStatus = value => { $('status').textContent = value; };
function commit() {
  save();
  renderPreview();
}
function card(row,index) {
  const article = el('article','card');
  article.dataset.theme = state.theme;
  article.append(
    el('p','meta',themes[state.theme].icon+' · '+displayTitle()),
    el('h3',null,'Pista '+two(index+1)),
    el('p','riddle',row.clue.replace(/\s+/g,' ').trim() || 'Tu pista aparecerá aquí.'),
    el('p','mark',state.recipient.trim() ? 'Para '+state.recipient.trim() : 'Operación Tesoro')
  );
  return article;
}
function renderPreview() {
  const children = [card(state.rows[0],0)];
  const selected = el('select');
  selected.setAttribute('aria-label','Elegir pista para la vista previa');
  for (let i=0; i<state.rows.length; i++) {
    const option = el('option',null,'Ver pista '+two(i+1)); option.value = String(i);
    selected.append(option);
  }
  const old = $('preview-card').querySelector('select');
  const index = Math.min(old ? Number(old.value) : 0,state.rows.length-1);
  selected.value = String(index); children[0] = card(state.rows[index],index);
  selected.addEventListener('change',() => $('preview-card').firstElementChild.replaceWith(card(state.rows[Number(selected.value)],Number(selected.value))));
  $('preview-card').replaceChildren(...children,selected);
  const cards = state.rows.length;
  const pages = Math.ceil(cards/3)+(state.guide ? 1 : 0);
  $('count').textContent = cards+' '+(cards===1?'tarjeta':'tarjetas')+' · '+pages+' '+(pages===1?'hoja Carta':'hojas Carta');
}
function renderClues() {
  const fields = state.rows.map((row,index) => {
    const field = el('fieldset','clue');
    field.append(el('legend',null,'Pista '+two(index+1)));
    function input(name,label,tag) {
      const lab = el('label',null,label), field = el(tag);
      field.id = name+'-'+index;
      field.value = row[name]; field.maxLength = max[name]; field.required = true;
      if (tag==='textarea') field.rows = 2;
      field.addEventListener('input', () => {
        row[name] = field.value;
        showStatus('');
        commit();
      });
      lab.append(field); return lab;
    }
    field.append(input('clue','Texto para quien juega','textarea'),input('place',index===state.rows.length-1?'Escondite del tesoro':'Respuesta / escondite de la próxima pista','input'));
    const controls = el('div','clue-controls');
    const control = (label, description, disabled, action) => {
      const button = el('button',null,label); button.type = 'button'; button.disabled = disabled;
      button.setAttribute('aria-label',description+' '+(index+1));
      button.addEventListener('click',action); return button;
    };
    const move = change => {
      const next = index+change;
      [state.rows[index],state.rows[next]] = [state.rows[next],state.rows[index]];
      renderClues(); commit(); $('clue-'+next).focus();
    };
    controls.append(
      control('↑','Subir pista',index===0,()=>move(-1)),
      control('↓','Bajar pista',index===state.rows.length-1,()=>move(1)),
      control('Quitar','Quitar pista',state.rows.length===1,()=>{
        state.rows.splice(index,1); renderClues(); commit();
        $('clue-'+Math.min(index,state.rows.length-1)).focus();
      })
    );
    field.append(controls); return field;
  });
  $('clues').replaceChildren(...fields);
  $('add').disabled = state.rows.length>=limit;
}
function makeSheets() {
  const sheets = [];
  function sheet(which, heading, lead) {
    const page = el('article','sheet');
    const header = el('header','sheet-header');
    header.append(el('p','meta',which),el('h2',null,heading),el('p',null,lead));
    page.append(header); sheets.push(page); return page;
  }
  if (state.guide) {
    const guide = sheet('KIT / USO PRIVADO',displayTitle(),themes[state.theme].intro);
    if (state.recipient.trim()) guide.append(el('p',null,'Para: '+state.recipient.trim()));
    guide.append(el('p',null,'Recorta las tarjetas. Entrega la pista 01 en mano. Prepara la ruta así:'));
    const list = el('ol');
    for(const [i,row] of state.rows.entries()) {
      const lead = i+1===state.rows.length ? 'Esconde el tesoro aquí: ' : 'Esconde la pista '+two(i+2)+' aquí: ';
      list.append(el('li',null,lead+row.place.trim()));
    }
    guide.append(list,el('p','print-note','Esta guía tiene las respuestas. No se la entregues a quienes juegan.'));
  }
  for (let offset=0; offset<state.rows.length; offset+=3) {
    const page = sheet('KIT / TARJETAS · '+(offset/3+1)+' DE '+Math.ceil(state.rows.length/3),displayTitle(),'Recorta por los bordes punteados.');
    state.rows.slice(offset,offset+3).forEach((row,i)=>page.append(card(row,i+offset)));
  }
  $('print-pages').replaceChildren(...sheets);
}
function checkFields(){
  for (const [i,row] of state.rows.entries()) {
    const invalid = !row.clue.trim() ? 'clue' : !row.place.trim() ? 'place' : null;
    if (invalid) {
      const field = $(invalid+'-'+i);
      showStatus('Completa el texto y el escondite de la pista '+two(i+1)+'.');
      field.focus(); return false;
    }
  }
  return true;
}
for (const id of ['recipient','title','theme','guide']) {
  const field = $(id);
  if (id==='guide') field.checked = state.guide; else field.value = state[id];
  field.addEventListener(id==='theme'||id==='guide'?'change':'input',() => {
    state[id] = id==='guide'?field.checked:field.value;
    showStatus(''); commit();
  });
}
$('preset').addEventListener('click',() => {
  const isPreset = Object.keys(themes).some(theme => JSON.stringify(state.rows)===JSON.stringify(preset(theme)));
  if (!isPreset && !confirm('¿Reemplazar tus pistas por el ejemplo del tema elegido? Se mantendrá el nombre de la misión y del equipo.')) return;
  state.rows = preset(state.theme);
  renderClues(); commit(); showStatus('Ejemplo cargado. Puedes editar sus pistas.');
});
$('add').addEventListener('click',() => {
  if (state.rows.length>=limit) return;
  state.rows.push({clue:'',place:''}); renderClues(); commit();
  $('clue-'+(state.rows.length-1)).focus();
});
$('form').addEventListener('submit', event => {
  event.preventDefault();
  if (!checkFields()) return;
  makeSheets(); window.print();
});
window.addEventListener('beforeprint',makeSheets);
renderClues(); renderPreview(); makeSheets();
