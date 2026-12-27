import { CASES, deal, verdict } from './core.mjs';

const app = document.querySelector('#app');
const landing = [...app.children];
const letters = 'ABCD';
const MAX = 3;
let seats = 3;
let selected = CASES[0];
let round = null;

function el(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}
function button(label, onClick, className = '', pressed) {
  const node = el('button', 'button ' + className, label);
  node.type = 'button';
  if (pressed !== undefined) node.setAttribute('aria-pressed', String(pressed));
  node.addEventListener('click', onClick);
  return node;
}
function focus(node, scroll = true) {
  if (!node) return;
  if (scroll) node.scrollIntoView({ block:'start' });
  node.focus({ preventScroll:true });
}
function field(label, nodes) {
  const f = el('fieldset');
  const c = el('div','choices');
  c.append(...nodes);
  f.append(el('legend','',label),c);
  return f;
}
function setup(focusKey) {
  const ctr = document.querySelector('#controls');
  const setup = el('div','selectors');
  function option(label, key, picked, cb) {
    const b = button(label,cb,'',picked);
    b.dataset.option = key;
    return b;
  }
  setup.append(
    field('¿Cuántas personas juegan?', [3,4,5,6].map(n=>option(String(n),'seat'+n,n===seats,()=>{seats=n;draw('seat'+n);}))),
    field('Elijan el expediente', CASES.map(s=>option(s.name,s.id,s===selected,()=>{selected=s;draw(s.id);})))
  );
  const about = el('p','metadata',selected.edition);
  const start = button('Repartir sobres',() => {
    const keys = Object.keys(selected.values);
    const versions = [...keys];
    for (let i=versions.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [versions[i],versions[j]]=[versions[j],versions[i]];
    }
    round = { story:selected, hands:deal(selected,seats), seat:0, stage:'pass', proof:[], pick:null, result:null, versions };
    draw();
  },'solid');
  ctr.replaceChildren(setup,about,start);
  if (focusKey) focus(ctr.querySelector('[data-option="'+focusKey+'"]'),false);
}
function retire() {
  round = null;
  draw();
}
function ask(title, copy, confirm, callback) {
  const dialog=el('dialog');
  dialog.setAttribute('aria-labelledby','confirm-title');
  const h=el('h2','',title); h.id='confirm-title';
  const actions=el('div','actions');
  const back=button('Volver',()=>dialog.close());
  actions.append(back,button(confirm,()=>{dialog.close();callback();},'solid'));
  dialog.append(h,el('p','',copy),actions);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  app.append(dialog);
  dialog.showModal();
  back.focus();
}
function header() {
  const head=el('div','play-head');
  const copy=el('div');
  copy.append(el('p','eyebrow',round.story.edition),el('p','label','Mesa de Redacción · Expediente en curso'));
  head.append(copy,button('Salir de la partida',()=>ask('¿Cerrar el expediente?','Se perderán los sobres y lo que hayan avanzado en esta partida.','Salir de la partida',retire)));
  return head;
}
function headline(stage,text) {
  stage.append(el('h2','',text));
}
function pass(stage) {
  stage.classList.add('sealed');
  stage.append(el('div','stamp-icon',String(round.seat+1).padStart(2,'0')),el('p','eyebrow','Sobre cerrado · '+(round.seat+1)+' de '+seats));
  headline(stage, 'Turno de la persona '+(round.seat+1));
  stage.append(el('p','','Pásenle el celular. Que solo esta persona mire la pantalla.'),
    button('Abrir mi sobre',()=>{round.stage='private';draw();},'solid'));
}
function privateHand(stage) {
  stage.classList.add('private');
  headline(stage,'Tu sobre de redacción');
  stage.append(el('p','brief','Solo la persona '+(round.seat+1)+' lee esto. Después podrás contárselo a la mesa.'));
  const sourceBox=el('div','sources');
  for (const f of round.hands[round.seat]) {
    const source=round.story.facts.find(x=>x.id===f.id);
    const c=el('article','source');
    c.append(el('span','label',f.id.toUpperCase()),el('h3','',source.title),el('p','',source.text));
    sourceBox.append(c);
  }
  stage.append(sourceBox,button(round.seat===seats-1?'Sellar y abrir la mesa':'Sellar y pasar',()=>{
    round.seat++;
    round.stage=round.seat===seats?'table':'pass';
    if(round.stage==='table') round.hands=[];
    draw();
  },'solid'));
}
function table(stage) {
  headline(stage,round.story.name);
  stage.append(el('p','',round.story.intro));
  const desk=el('div','desk');
  const versions=el('section','column'); versions.id='versiones'; versions.tabIndex=-1;
  const vh=el('header'); vh.append(el('h3','','Versiones en disputa'),el('p','','Elijan el titular que van a defender.'));
  const drafts=el('ul','drafts');
  round.versions.forEach((key,i)=>{
    const li=el('li');
    const b=button('',()=>{round.pick=key;draw('draft-'+i);},'wide draft-button',round.pick===key);
    b.dataset.local='draft-'+i;
    b.append(el('b','',letters[i]),el('span','',round.story.routes[key]));
    li.append(b); drafts.append(li);
  });
  versions.append(vh,drafts);
  const sources=el('section','column'); sources.id='fuentes';
  const sh=el('header');
  sh.append(el('h3','','Fuentes de la mesa'),el('p','','Comenten lo que leyeron y elijan tres fuentes: cada sello es definitivo.'));
  const status=el('p','status','Sellos usados: '+round.proof.length+' de '+MAX);
  status.tabIndex=-1; status.dataset.local='proof-status';
  const stampStrip=el('div','stamp-strip'); stampStrip.setAttribute('aria-hidden','true');
  for(let i=0;i<MAX;i++) stampStrip.append(el('span',i<round.proof.length?'used':'',i<round.proof.length?'✓':String(i+1)));
  const jump=el('a','small-jump','Volver a las versiones ↑'); jump.href='#versiones';
  sources.append(sh,status,stampStrip);
  const clues=el('ul','clues');
  for(const f of round.story.facts) {
    const li=el('li');
    if(round.proof.includes(f.id)){
      const article=el('article','chosen-source');
      article.tabIndex=-1; article.dataset.local='used-'+f.id;
      article.append(el('strong','',f.title),el('p','',f.text));
      li.append(article);
    } else {
      const b=button('',()=>{if(round.proof.length<MAX){round.proof.push(f.id);draw('used-'+f.id);}},'wide evidence-button');
      b.disabled=round.proof.length>=MAX;
      b.append(el('span','',f.title),el('span','','Fijar'));
      b.setAttribute('aria-label','Fijar '+f.title);
      li.append(b);
    }
    clues.append(li);
  }
  sources.append(clues,jump); desk.append(versions,sources);stage.append(desk);
  const gate=el('div','gate');
  const ready=round.proof.length===MAX && round.pick!==null;
  gate.append(el('p','',ready?'Pueden cambiar de versión antes de enviar.':'Elijan una versión y fijen tres fuentes para cerrar la edición.'));
  const publish=button('Mandar a imprenta',()=>ask(
    '¿Sale a imprenta?', 'La portada se cierra con la versión elegida y los tres documentos de la mesa.',
    'Cerrar la edición', ()=>{
      round.result=verdict(round.story,round.proof,round.pick);
      round.stage='result';draw();
    }
  ),'solid');
  publish.disabled=!ready;gate.append(publish);stage.append(gate);
}
const copy = {
  verificada:['Edición verificada','Las tres fuentes dejan en pie una sola versión.'],
  'no-comprobada':['La edición no salió','La versión podría ser cierta, pero las fuentes elegidas también sostienen otra. Si no pueden descartar el otro relato, no lo publiquen.'],
  contradicha:['Corrección de última hora','Al menos una fuente contradice la versión que mandaron a imprimir.']
};
function result(stage) {
  const {story,pick,proof,result:{state,possible}}=round;
  const valid=state==='verificada';
  const art=el('article','result '+(valid?'verified':''));
  art.append(el('p','byline','El Arrayán · '+story.edition),el('p','tag',copy[state][0]),el('h3','',valid?story.headline:'La portada quedó en espera'),
    el('p','',copy[state][1]),el('p','label','Versión de la mesa: '+story.routes[pick]));
  if(valid) art.append(el('p','',story.close));
  if(!valid) {
    const actual=verdict(story,story.facts.map(f=>f.id),pick).possible[0];
    const p=el('p','','Con el expediente completo: ');p.append(el('strong','',story.routes[actual]));
    art.append(p);
    if(possible.length>1) art.append(el('p','','Sus tres fuentes no descartaban: '+possible.map(k=>story.routes[k]).join(' / ')+'.'));
    const missing=story.keys.filter(k=>!proof.some(id=>story.facts.find(f=>f.id===id).rule[0]===k));
    if(missing.length) art.append(el('p','','Faltó respaldar: '+missing.join(', ')+'.'));
  }
  const audit=el('ul','audit');
  for(const f of story.facts.filter(f=>proof.includes(f.id))){
    const line=el('li');
    line.append(el('strong','',f.title+': '),el('span','',f.text));
    audit.append(line);
  }
  art.append(el('h4','','Lo que quedó en la mesa'),audit);
  const actions=el('div','actions');
  if(valid) actions.append(button('Imprimir portada',()=>window.print(),'solid'));
  actions.append(button('Elegir otro expediente',()=>{selected=CASES.find(s=>s!==story)||story;retire();}));
  stage.append(art,actions);
}
function draw(localFocus) {
  if(!round) {
    const hadPlay=app.firstElementChild?.classList.contains('play');
    if(hadPlay) app.replaceChildren(...landing);
    setup(localFocus);
    if(hadPlay) {
      const h=app.querySelector('#setup h2'); h.tabIndex=-1;focus(h);
    }
    return;
  }
  const scrollAt=window.scrollY;
  const play=el('article','sheet play');
  const stage=el('section','stage');
  play.append(header(),stage);
  ({pass, private:privateHand, table,result})[round.stage](stage);
  const h=stage.querySelector('h2') || stage.querySelector('h3');
  if(h) h.tabIndex=-1;
  app.replaceChildren(play);
  if(localFocus) {
    window.scrollTo(0,scrollAt);
    focus(stage.querySelector('[data-local="'+localFocus+'"]'),false);
  } else focus(h);
}
displayPrivacy();
draw();

function displayPrivacy() {
  function seal(){
    if(round?.stage==='private'){round.stage='pass';draw();}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden) seal();});
  window.addEventListener('pagehide',seal);
}
