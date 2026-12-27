import {planBatch} from './core.mjs?v=2';

const $=id=>document.getElementById(id);
const form=$('inputs'), out=$('output'), result=$('result');
const STORE='dt-cierre-taller-v1';
const ints=['units','minutes','daily','approvals','transit','cushion'];
const scalars=['today','target','mode',...ints];
const calendars=['productionDays','carrierDays'];
const closures=['productionClosed','carrierClosed'];
const days=[['Lun',1],['Mar',2],['Mié',3],['Jue',4],['Vie',5],['Sáb',6],['Dom',0]];
const weekdays=[1,2,3,4,5];
const now=new Date();
const tzfmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'});
const local=Object.fromEntries(tzfmt.formatToParts(now).map(x=>[x.type,x.value]));
const today=local.year+'-'+local.month+'-'+local.day;
let dirty=false, isExample=false;
const dateLabel=new Intl.DateTimeFormat('es-CL',{weekday:'short',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const dateView=s=>dateLabel.format(new Date(s+'T00:00:00Z'));
const minutesLabel=n=>n+' min';
function el(tag,text,cls){
  const x=document.createElement(tag);
  if(text!=null)x.textContent=text;
  if(cls)x.className=cls;
  return x;
}
function btn(text,cb,cls='action'){
  const b=el('button',text,cls);b.type='button';b.addEventListener('click',cb);return b;
}
function field(label,input){const l=el('label',label);l.append(input);return l;}
function addRow({date='',minutes=''}={}){
  const row=el('div',null,'reservation');
  const d=el('input');d.type='date';d.required=true;d.value=date;d.dataset.date='';
  const m=el('input');m.type='number';m.inputMode='numeric';m.min='0';m.max='720';m.step='1';m.required=true;m.value=String(minutes);m.dataset.minutes='';
  row.append(field('Fecha ocupada',d),field('Minutos ya reservados',m),btn('Quitar',()=>{
    row.remove();invalidate();sync();
    $('add-row').focus();
  }));
  $('occupied').append(row);
  sync();
  return d;
}
function rows(){return [...$('occupied').querySelectorAll('.reservation')];}
function sync(){
  $('reservation-count').textContent=rows().length?'('+rows().length+')':'';
  $('add-row').disabled=rows().length>=120;
  const pickup=$('mode').value==='retiro';
  $('shipping').hidden=$('carrier-set').hidden=$('carrier-closed-label').hidden=pickup;
  for(const k of ['transit','cushion'])$(k).disabled=pickup;
}
for(const key of calendars)for(const [name,val] of days){
  const box=el('input');box.type='checkbox';box.value=String(val);$(key).append(field(name,box));
}
function config(){
  const c={};
  for(const key of scalars)c[key]=$(key).value;
  for(const key of calendars)c[key]=[...$(key).querySelectorAll('input:checked')].map(x=>Number(x.value));
  for(const key of closures)c[key]=$(key).value;
  c.splittable=$('splittable').checked;
  c.rows=rows().map(r=>({date:r.querySelector('[data-date]').value,minutes:r.querySelector('[data-minutes]').value}));
  return c;
}
function persist(){
  try{
    if($('remember').checked){localStorage.setItem(STORE,JSON.stringify({...config(),example:isExample}));$('save-note').textContent='Calendario guardado en este navegador.';}
    else {localStorage.removeItem(STORE);$('save-note').textContent='';}
  }catch{$('save-note').textContent='El navegador no permite guardar. Puedes imprimir el plan.';}
}
function load(data){
  for(const key of scalars)$(key).value=data[key]??'';
  for(const key of calendars)for(const b of $(key).querySelectorAll('input'))b.checked=(data[key]??weekdays).includes(Number(b.value));
  for(const key of closures)$(key).value=data[key]??'';
  $('splittable').checked=data.splittable===true;
  $('occupied').replaceChildren();
  for(const row of (data.rows??[]).slice(0,120))addRow(row);
  sync();
}
function saved(){
  try{
    const c=JSON.parse(localStorage.getItem(STORE));
    if(!c||!Array.isArray(c.rows)||!calendars.every(k=>Array.isArray(c[k]))||!scalars.every(k=>typeof c[k]==='string'))return null;
    return c;
  }catch{return null;}
}
const blank={today,mode:'envio',units:'1',minutes:'45',daily:'180',approvals:'0',transit:'2',cushion:'1'};
const example={...blank,today:'2027-02-01',target:'2027-02-14',units:'8',approvals:'1',rows:[{date:'2027-02-08',minutes:'180'}]};
function invalidate(){
  dirty=true;
  if(!result.hidden){
    out.classList.add('stale');
    result.hidden=true;
    $('status').textContent='Cambiaste el calendario. Vuelve a calcular antes de usar las fechas.';
  }
  persist();
}
form.addEventListener('input', e=>{
  if(e.target.id==='remember'){persist();return;}
  invalidate();sync();
});
$('add-row').addEventListener('click',()=>{const d=addRow();$('reservations').open=true;invalidate();d.focus();});
$('demo').addEventListener('click',()=>{
  if(dirty&&!window.confirm('¿Reemplazar el calendario que estás editando por el ejemplo?'))return;
  load(example);$('reservations').open=true;isExample=true;dirty=true;persist();calculate(true);
});
$('reset').addEventListener('click',()=>{
  if(dirty&&!window.confirm('¿Vaciar los datos ingresados en este calendario?'))return;
  $('remember').checked=false;isExample=false;dirty=false;load(blank);persist();result.hidden=true;
  out.classList.remove('stale','error');$('status').textContent='Completa el encargo o carga el ejemplo para ver las fechas.';$('today').focus();
});
function read(){
  const c=config(); const input={};
  for(const key of scalars)input[key]=ints.includes(key)?Number(c[key]):c[key];
  for(const key of calendars)input[key]=c[key];
  for(const key of closures)input[key]=c[key].split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
  if(input.mode==='retiro'){
    input.transit=0;input.cushion=0;input.carrierDays=weekdays;input.carrierClosed=[];
  }
  const occupancy=Object.create(null);
  for(const row of c.rows){
    if(Object.hasOwn(occupancy,row.date))throw new RangeError('Hay una fecha ocupada dos veces. Déjala en una sola fila con los minutos totales.');
    if(Number(row.minutes)>input.daily)throw new RangeError('Los minutos reservados de un día no pueden superar los minutos disponibles por jornada.');
    occupancy[row.date]=Number(row.minutes);
  }
  input.splittable=c.splittable;
  input.occupied=occupancy;return input;
}
function focusOutput(){
  out.scrollIntoView({block:'start'});out.focus({preventScroll:true});
}
function show(input,p){
  const success=p.state==='planificable';
  const pickupAlternative=p.pickupNeedsAgreement&&success;
  const ship=input.mode==='retiro'?(pickupAlternative?'Retiro alternativo, por acordar':'Retiro previsto'):'Despacho a más tardar';
  $('status').textContent=(isExample?'Ejemplo editable. ':'')+(pickupAlternative?'El taller no abre el día solicitado. Solo cabe si el cliente acepta retirar antes: '+dateView(p.handoff)+'.':success?'El encargo cabe con los plazos y la capacidad que indicaste.':
    p.state==='sin-capacidad'?'No queda producción suficiente para este encargo.':'La aprobación del diseño deja el encargo fuera de plazo.');
  out.classList.toggle('error',!success);
  const metrics=el('div',null,'facts');
  const values=[
    ['Último día para tomar este encargo',p.cutoff?dateView(p.cutoff):'No confirmes este encargo'],
    [ship,p.handoff?dateView(p.handoff):'No alcanza el plazo de entrega'],
    ['Entrega solicitada',dateView(input.target)],
    ['Cupo si tomas pedidos desde la fecha inicial',p.availableUnits+' '+(p.availableUnits===1?'unidad':'unidades')],
  ];
  for(const [label,value] of values){
    const x=el('div');x.append(el('span',label),el('b',value));metrics.append(x);
  }
  result.replaceChildren(metrics);
  if(success){
    result.append(el('h3','Distribución sugerida de producción'));
    const l=el('ul',null,'calendar');
    for(const slot of p.production){
      const li=el('li');li.append(el('strong',dateView(slot.date)),el('span',minutesLabel(slot.assigned)+' de '+minutesLabel(slot.freeBefore)+' libres'));l.append(li);
    }
    result.append(l,el('p','Este plan no reserva los cupos por sí solo. Si aceptas el pedido, anota sus minutos en producción comprometida para calcular el siguiente.','hint'));
  }
  const note=el('p',null,'hint status-note');note.setAttribute('role','status');
  const actions=el('div',null,'actions');
  actions.append(btn('Imprimir plan',()=>window.print(),'action main'));
  if(success){
    const label=input.mode==='retiro'?'retiro':'despacho';
    const message=pickupAlternative?'El taller no abre el '+dateView(input.target)+'. ¿Te acomoda retirar el '+dateView(p.handoff)+'? Si confirmamos esa alternativa, el último día para tomar el pedido es el '+dateView(p.cutoff)+'.':
      'Para este encargo de '+input.units+' '+(input.units===1?'unidad':'unidades')+
      ', necesito confirmar el pedido a más tardar el '+dateView(p.cutoff)+'. El '+label+
      ' previsto es el '+dateView(p.handoff)+'. La fecha queda sujeta a confirmar el diseño y la disponibilidad al tomar el pedido.';
    const preview=el('details');const summary=el('summary','Ver texto para WhatsApp');
    const copy=el('textarea');copy.rows=5;copy.readOnly=true;copy.value=message;copy.setAttribute('aria-label','Texto para copiar a WhatsApp');
    preview.append(summary,copy);result.append(preview);
    actions.append(btn('Copiar aviso',async()=>{
      try{await navigator.clipboard.writeText(message);note.textContent='Aviso copiado. No se envió ningún mensaje.';}
      catch{preview.open=true;copy.focus();copy.select();note.textContent='No se pudo usar el portapapeles. El texto está seleccionado para copiarlo.';}
    }));
  }
  result.append(actions,note);result.hidden=false;
}
function calculate(moveFocus){
  out.classList.remove('stale','error');
  if(!form.reportValidity())return;
  try{
    const input=read(),p=planBatch(input);
    show(input,p);persist();
  }catch(e){
    result.hidden=true;out.classList.add('error');
    $('status').textContent=e instanceof RangeError?e.message:'No se pudo calcular. Revisa los campos e inténtalo otra vez.';
  }
  if(moveFocus)focusOutput();
}
form.addEventListener('invalid',e=>{const group=e.target.closest('details');if(group)group.open=true;},true);
form.addEventListener('submit',e=>{e.preventDefault();calculate(true);});
const prior=saved();
$('remember').checked=Boolean(prior);
load(prior??blank);
$('workspace').hidden=$('demo').hidden=false;
if(prior){dirty=true;isExample=prior.example===true;calculate(false);}
