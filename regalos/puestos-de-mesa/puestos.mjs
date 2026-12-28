import { readGuests, planSheets } from './core.mjs';

const EDITION = 'demo'; // packaged offline edition switches this at build time
const LIMIT = EDITION==='taller'?180:8;
const $=id=>document.getElementById(id);
const form=$('form'),preview=$('preview'),zone=$('print-zone'),stage=$('preview-sheet');
const ctx=document.createElement('canvas').getContext('2d');
const style=document.createElement('style');document.head.append(style);
const mm=n=>n+'mm';
const collator=new Intl.Collator('es-CL',{numeric:true,sensitivity:'base'});
const sample='Mesa 1 | Maite Rojas\nMesa 1 | José Ignacio Pérez\nMesa 2 | Tomás Silva\nMesa 2 | María José de la Fuente\nMesa 3 | Antonia Díaz\nMesa 3 | Matías Salazar';
let data=null,page=0,dirty=false;
function el(t,cls,text){const a=document.createElement(t);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a;}
function status(text,problems=[]){
 const s=$('status'),list=$('problems');
 s.textContent=text;s.dataset.bad=String(Boolean(problems.length));list.hidden=!problems.length;
 list.replaceChildren(...problems.slice(0,12).map(x=>el('li','',(x.line?'Línea '+x.line+': ':'')+x.reason)));
}
function invalidate(){
 if(!data)return;
 data=null;preview.hidden=true;zone.replaceChildren();stage.replaceChildren();
 status('Cambiaste el listado o el formato. Vuelve a generar antes de imprimir.');
}
function findName(text,width){
 const max=(width-8)*96/25.4;
 for(let pt=13;pt>=8;pt-=.25){
  ctx.font='700 '+pt+'pt Georgia';
  let lines=[''];
  for(const word of text.split(/\s+/u)){
   const i=lines.length-1;const candidate=lines[i]?lines[i]+' '+word:word;
   if(ctx.measureText(candidate).width<=max)lines[i]=candidate;
   else if(!lines[i]||lines.length>=2){lines=null;break;}
   else lines.push(word);
  }
  if(lines&&lines.every(l=>ctx.measureText(l).width<=max))return {lines,pt};
 }
 return null;
}
function fitsDetail(text,width,pt,uppercase=false){
 if(!text)return true;
 ctx.font='700 '+pt+'pt Arial';
 const v=uppercase?text.toLocaleUpperCase('es-CL'):text;
 return ctx.measureText(v).width+(uppercase? v.length*.4:0)<(width-8)*96/25.4;
}
function renderSheet(plan,index) {
 const sheet=el('section','print-sheet');sheet.style.width=mm(plan.width);sheet.style.height=mm(plan.height);
 const theme=data.theme;
 for(const slot of plan.pages[index]){
  const {name,table,line}=slot.guest;
  const card=el('article','place-card');
  card.dataset.theme=theme;card.dataset.line=line;
  card.style.left=mm(slot.x);card.style.top=mm(slot.y);card.style.width=mm(plan.cardW);card.style.height=mm(plan.cardH);
  for(const side of ['back','front']){
   const face=el('div','face '+side);if(table)face.append(el('span','face-table',table));
   const label=el('strong','face-name');const fit=data.nameFits.get(line);label.style.fontSize=fit.pt+'pt';
   fit.lines.forEach((str,i)=>{if(i)label.append(el('br'));label.append(document.createTextNode(str));});
   face.append(label);if(data.occasion)face.append(el('span','face-occasion',data.occasion));
   card.append(face);
  }
  card.append(el('div','fold'));sheet.append(card);
 }
 const bar=el('div','calibration','50 mm · revisar escala');
 bar.style.cssText='left:'+mm(plan.calibration.x)+';top:'+mm(plan.calibration.y)+';width:'+mm(plan.calibration.length);
 sheet.append(bar,el('div','print-index','Hoja '+(index+1)+' / '+plan.pages.length));
 return sheet;
}
function fitPreview(){
 if(!data||preview.hidden||!stage.clientWidth)return;
 const wrap=stage.firstElementChild;if(!wrap)return;
 const f=Math.min(1,(stage.clientWidth-2)/(data.plan.width*96/25.4));
 wrap.style.setProperty('--preview-scale',String(f));
 wrap.style.height=(data.plan.height*96/25.4*f+2)+'px';
}
function paint(){
 if(!data)return;
 const wrap=el('div','preview-paper');
 wrap.append(renderSheet(data.plan,page));stage.replaceChildren(wrap);
 $('page-count').textContent='Hoja '+(page+1)+' de '+data.plan.pages.length;
 $('prev').disabled=page===0;$('next').disabled=page+1===data.plan.pages.length;
 fitPreview();
}
function grouping(){
 const out=el('div','assembly-paper');
 out.append(el('p','kicker','Puestos de mesa / Montaje'),el('h2','','Lista para montar'));
 const groups=new Map();
 for(const {table,name} of data.guests){
  const key=table||'Sin mesa indicada';
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(name);
 }
 for(const [name,people] of [...groups].sort(([a],[b])=>collator.compare(a,b))){
  out.append(el('h3','',name+' · '+people.length));
  const list=el('ul');for(const person of people)list.append(el('li','',person));out.append(list);
 }
 return out;
}
function prepare(moveFocus=true){
 const {guests,problems}=readGuests($('guests').value);
 if(!guests.length&&!problems.length)problems.push({reason:'Agrega al menos un nombre.'});
 if(guests.length>LIMIT)problems.push({reason:'La muestra admite hasta '+LIMIT+' tarjetas. Quita nombres para ensayar; Taller admite hasta 180.'});
 const occasion=$('occasion').value.trim().normalize('NFC');
 const paper=$('paper').value,theme=$('theme').value;
 const ordered=$('sort').checked?[...guests].sort((a,b)=>collator.compare(a.table,b.table)):guests;
 const plan=planSheets(ordered,paper,$('format').value);
 const nameFits=new Map();
 if(!fitsDetail(occasion,plan.cardW,7))problems.push({reason:'El texto bajo el nombre es demasiado largo para este tamaño.'});
 for(const guest of guests){
  const fit=findName(guest.name,plan.cardW);
  if(!fit||!fitsDetail(guest.table,plan.cardW,6.5,true))problems.push({line:guest.line,reason:'Este nombre o mesa no cabe. Abrevia el texto o elige la tarjeta ancha.'});
  else nameFits.set(guest.line,fit);
 }
 if(problems.length){
  data=null;preview.hidden=true;stage.replaceChildren();zone.replaceChildren();status('Revisa la lista antes de imprimir.',problems);
 }else{
  data={plan,theme,occasion,nameFits,guests:ordered};page=0;preview.hidden=false;
  $('groups').replaceChildren(grouping());
  status(guests.length+' '+(guests.length===1?'tarjeta':'tarjetas')+' · '+plan.pages.length+' '+(plan.pages.length===1?'hoja':'hojas')+' '+paper);
  paint();
 }
 if(moveFocus){$('proof').scrollIntoView({block:'start'});$('proof').focus({preventScroll:true});}
}
$('prev').onclick=()=>{if(page>0){page--;paint();if(page===0)$('next').focus();}};
$('next').onclick=()=>{if(data&&page+1<data.plan.pages.length){page++;paint();if(page+1===data.plan.pages.length)$('prev').focus();}};
$('print').onclick=()=>{
 if(!data)return;
 style.textContent='@page { size: '+data.plan.width+'mm '+data.plan.height+'mm; margin:0; }';
 zone.replaceChildren(...data.plan.pages.map((_,i)=>renderSheet(data.plan,i)));
 window.print();
};
$('assembly-print').onclick=()=>{
 if(!data)return;
 style.textContent='@page { size: '+data.plan.width+'mm '+data.plan.height+'mm; margin:0; }';
 zone.replaceChildren(grouping());window.print();
};
$('example').onclick=()=>{
 if(dirty&&$('guests').value.trim()&&!confirm('¿Reemplazar la lista actual por seis nombres ficticios?'))return;
 $('guests').value=sample;$('occasion').value='Encuentro de verano';dirty=true;prepare();
};
$('clear').onclick=()=>{
 if($('guests').value.trim()&&!confirm('¿Vaciar esta lista? No se guarda una copia.'))return;
 $('guests').value=$('occasion').value='';dirty=false;invalidate();status('Pega una lista o carga el ejemplo para ver la primera hoja.');$('guests').focus();
};
form.addEventListener('input',()=>{dirty=true;invalidate();});
form.addEventListener('submit',event=>{event.preventDefault();prepare();});
if(typeof ResizeObserver==='function')new ResizeObserver(fitPreview).observe(stage);
else window.addEventListener('resize',fitPreview);
if(EDITION==='taller'){
 $('edition').textContent='Papelería · Edición Taller';
 $('offer').hidden=true;
 $('editor-title').textContent='Arma la tirada';
 $('limit').textContent='Hasta 180 tarjetas, sin conexión. El listado vive solo en esta pestaña; no se guarda ni se envía.';
}
form.hidden=false;
