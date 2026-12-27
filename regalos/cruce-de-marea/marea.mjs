import { MAPS, prepare, start, move, shortest } from './core.mjs';

const $=id=>document.getElementById(id);
const maps=MAPS.map(prepare);
const briefs=['Carga la caja y cruza el primer canal. Si el paso exige marea alta, espera en el amarre anterior.','Recoge dos cajas al otro lado del banco de arena. Planifica el regreso: hay canales de alta y de baja.','Entrega tres cajas entre rompientes. Guarda los amarres para corregir el turno y busca una salida con toda la carga.'];
const endings=['El farero ya tiene los repuestos para encender la luz del canal.','El estuario quedó abastecido por ambos lados.','Las tres cartas están abiertas para volver a navegar. El último cargamento llegó antes de que se cerrara el canal.'];
const symbols={'.':'',':':'','#':'','S':'⚓','D':'⚓','H':'▲','L':'▼','*':'▣','E':'✦'};
const descriptions={'.':'agua libre',':':'agua libre','#':'roca','S':'amarre de salida','D':'amarre','H':'canal de marea alta','L':'canal de marea baja','*':'caja por recoger','E':'faro de destino'};
const reasons={roca:'Hay una roca. Esa maniobra no cambia la marea.','requiere-alta':'Ese canal se abre con marea alta.','requiere-baja':'Ese canal se abre con marea baja.','solo-en-amarre':'Solo puedes esperar en una casilla con ancla.','falta-carga':'Todavía quedan cajas por recoger.','fuera-de-carta':'No puedes salir de la carta.',entregado:'La entrega ya está registrada.'};
const order={Norte:'up',Este:'right',Sur:'down',Oeste:'left',Esperar:'wait'};
const names=Object.fromEntries(Object.entries(order).map(([k,v])=>[v,k]));
const navKeys={ArrowUp:'up',ArrowRight:'right',ArrowDown:'down',ArrowLeft:'left',' ':'wait'};
const store='cruce-marea-marca-v1';
const best=Object.create(null);
try{
 const saved=JSON.parse(localStorage.getItem(store)||'{}');
 for(const {id} of maps)if(Number.isInteger(saved?.[id])&&saved[id]>0&&saved[id]<5000)best[id]=saved[id];
}catch{}
const rounds=maps.map(map=>({state:start(map),history:[]}));
let active=0, advisory=null;
const chart=$('chart'), bridge=$('bridge'), chapters=$('chapters');
const buttons=[...bridge.querySelectorAll('[data-command]')];
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
function status(message,type=''){
 const s=$('radio');s.textContent=message;s.dataset.type=type;
}
function current(){return {map:maps[active],round:rounds[active]};}
function dirFor(next,{cell},map){
 const dx=next%map.width-cell%map.width,dy=Math.floor(next/map.width)-Math.floor(cell/map.width);
 if(!dy&&dx===1)return 'right';
 if(!dy&&dx===-1)return 'left';
 if(!dx&&dy===1)return 'down';
 if(!dx&&dy===-1)return 'up';
 return null;
}
function render(){
 const {map,round:{state,history}}=current();
 $('map-no').textContent='Carta '+String(active+1).padStart(2,'0')+' / 03';
 $('map-title').textContent=map.name;
 $('brief').textContent=briefs[active];
 $('tide').textContent=state.tide==='alta'?'▲ Marea alta':'▼ Marea baja';
 $('tide').dataset.tide=state.tide;
 const count=map.cargo.filter((_,i)=>state.load&(1<<i)).length;
 $('cargo').textContent='▣ '+count+'/'+map.cargo.length+' cajas';
 $('moves').textContent=state.moves+' '+(state.moves===1?'maniobra':'maniobras');
 $('best').textContent=best[map.id]?'Récord: '+best[map.id]:'Sin récord';
 for(const [i,b] of [...chapters.children].entries()){
  b.setAttribute('aria-pressed',String(i===active));
  b.querySelector('small').textContent=best[maps[i].id]?'Entregada':'Carta '+(i+1);
 }
 chart.style.setProperty('--cols',map.width);
 chart.dataset.tide=state.tide;
 const grid=document.createDocumentFragment();
 for(const [i,s] of [...map.grid].entries()){
  const here=i===state.cell, dir=dirFor(i,state,map);
  const cargoIndex=map.cargo.indexOf(i),collected=s==='*'&&Boolean(state.load&(1<<cargoIndex));
  const tile=el(dir&&!state.done&&s!=='#'?'button':'span','tile');
  tile.dataset.type=s==='.'||s===':'?'water':s;
  tile.dataset.cell=i;
  const desc=(Math.floor(i/map.width)+1)+' fila, '+(i%map.width+1)+' columna: ';
  tile.setAttribute('aria-label',desc+(here?'lancha en ':'')+(collected?'caja a bordo':descriptions[s]));
  if(tile.tagName==='BUTTON'){
   tile.type='button';
   tile.addEventListener('click',()=>{chart.focus({preventScroll:true});command(dir);});
  }else tile.setAttribute('role','img');
  if(s==='H'||s==='L')tile.dataset.closed=String((s==='H')!==(state.tide==='alta'));
  if(here)tile.classList.add('boat');
  const mark=el('span','sign',here?'':collected?'✓':symbols[s]);mark.setAttribute('aria-hidden','true');
  tile.append(mark);
  if(dir&&dir===advisory)tile.classList.add('suggested');
  grid.append(tile);
 }
 chart.replaceChildren(grid);
 for(const b of buttons){b.disabled=state.done;b.classList.toggle('suggested',b.dataset.command===advisory);}
 $('undo').disabled=!history.length;
 $('hint').disabled=state.done;
 $('arrival').hidden=!state.done;
 if(state.done){
  $('ending').textContent=endings[active];
  const optimum=shortest(map).length;
  $('score').textContent=state.moves+' maniobras. '+(state.moves===optimum?'Igualaste la ruta de referencia.':'La ruta de referencia usa '+optimum+' maniobras.');
  $('advance').textContent=active===maps.length-1?'Volver a la primera carta ↑':'Siguiente carta →';
 }
}
function command(cmd){
 const {map,round}=current(), next=move(map,round.state,cmd);
 if(!next.ok){status(reasons[next.reason]??'Esa maniobra no está disponible.','blocked');return;}
 const picked=next.state.load!==round.state.load;
 round.history.push(round.state);round.state=next.state;advisory=null;
 if(next.state.done){
  if(!best[map.id]||next.state.moves<best[map.id]){
   best[map.id]=next.state.moves;
   try{localStorage.setItem(store,JSON.stringify(best));}catch{}
  }
  status('Llegaste con toda la carga al faro.','done');
 }else status((picked?'Caja a bordo. ':'')+'Ahora hay marea '+next.state.tide+'.');
 render();
 if(next.state.done)$('arrival-title').focus();
}
function select(i,focus=false){
 active=i;advisory=null;render();status('Carta '+(i+1)+': '+maps[i].name+'.');
 if(focus)$('map-title').focus();
}
maps.forEach((m,i)=>{
 const b=el('button','button chapter');b.type='button';b.append(el('small',''),el('strong','',m.name));
 b.addEventListener('click',()=>select(i,true));chapters.append(b);
});
$('advance').addEventListener('click',()=>{
 const i=(active+1)%maps.length;rounds[i]={state:start(maps[i]),history:[]};select(i,true);
});
$('undo').addEventListener('click',()=>{
 const {round}=current();
 if(!round.history.length)return;
 round.state=round.history.pop();advisory=null;render();status('Maniobra deshecha. Marea '+round.state.tide+'.');
 if(!round.history.length)chart.focus();
});
$('restart').addEventListener('click',()=>{
 rounds[active]={state:start(maps[active]),history:[]};advisory=null;render();status('Carta reiniciada.');
});
$('hint').addEventListener('click',()=>{
 const {map,round}=current();const route=shortest(map,round.state);
 advisory=route?.[0]??null;
 status(advisory?(advisory==='wait'?'Pista: espera en el amarre.':'Pista: la siguiente maniobra puede ser hacia el '+names[advisory].toLowerCase()+'.'):'Esta posición no tiene salida. Deshaz una maniobra o reinicia la carta.','hint');
 render();
});
buttons.forEach(b=>b.addEventListener('click',()=>command(b.dataset.command)));
chart.addEventListener('keydown',event=>{
 if(event.altKey||event.metaKey||event.ctrlKey||!Object.hasOwn(navKeys,event.key))return;
 if(event.key===' '&&event.target!==chart)return; // native button Space activation
 event.preventDefault();if(!event.repeat)command(navKeys[event.key]);
});
$('juego').hidden=false;
select(0);
