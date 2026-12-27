const E=(tag,label,klass)=>{const n=document.createElement(tag);if(label!==undefined)n.textContent=label;if(klass)n.className=klass;return n};
const button=(label,fn,klass)=>{const b=E('button',label,klass);b.type='button';b.addEventListener('click',fn);return b};
const cards=()=>E('div',undefined,'play-grid');
const row=()=>E('div',undefined,'play-actions');
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a}
function timeStr(s){s=Math.max(0,Math.ceil(s));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')}
function showTime(t){return t?new Intl.DateTimeFormat('es-CL',{dateStyle:'short',timeStyle:'short'}).format(t):'Ensayo'}
function card(name,copy){const n=E('article',undefined,'play-card');n.append(E('h3',name));if(copy)n.append(E('p',copy));return n}
function status(){const n=E('p');n.setAttribute('role','status');return n}
function select(label,options){const box=E('label',label+' ');const el=E('select');for(const [value,name] of options){const o=E('option',name);o.value=value;el.append(o)}box.append(el);return [box,el]}
function printSheet(title,lines){
  const doc=E('section',undefined,'evento-impresion');
  const style=E('style');
  style.textContent='body>.evento-impresion{display:none}@media print{body>*:not(.evento-impresion){display:none!important}body>.evento-impresion{display:block!important;color:#111;background:#fff;padding:8mm;font:13pt/1.45 system-ui}.evento-impresion article{border:1px solid #ddd;padding:12px;margin:0 0 10px;break-inside:avoid}.evento-impresion h2,.evento-impresion h3{color:#111!important}}';
  doc.append(E('h2',title),...lines.map(([h,p])=>card(h,p)));
  document.head.append(style);document.body.append(doc);
  const cleanup=()=>{doc.remove();style.remove()};
  window.addEventListener('afterprint',cleanup,{once:true});
  try{window.print()}catch{cleanup()}
}
function saveText(title,copy){
  const url=URL.createObjectURL(new Blob([copy],{type:'text/plain;charset=utf-8'}));
  const a=E('a');a.download=title;a.href=url;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function countdown(root,data) {
  const controls=row();const label=E('label','Medianoche local ');
  const date=E('input');date.type='datetime-local';date.required=true;
  const today=new Date();const jan=new Date(today.getMonth()===0&&today.getDate()===1?today.getFullYear():today.getFullYear()+1,0,1);
  date.value=jan.getFullYear()+'-01-01T00:00';label.append(date);
  const clock=E('div',undefined,'play-card');const digits=E('strong','00:00:00');digits.style.fontSize='clamp(2rem,10vw,4.5rem)';digits.style.fontVariantNumeric='tabular-nums';
  const cue=status();clock.append(digits,cue);
  const list=cards();let marks=new Set(),quick=null,display=[],current='';
  const target=()=>date.value?new Date(date.value).getTime():NaN;
  function draw(){
    list.replaceChildren();
    display=data.items.map(([minute,title,copy],i)=>{
      const t=target();
      const when=Number.isFinite(t)?showTime(new Date(t+minute*60000)):(minute+' min');
      const n=card((minute<0?'−'+Math.abs(minute):'+'+minute)+' min · '+title,copy);
      const op=E('label');const check=E('input');check.type='checkbox';check.checked=marks.has(i);
      check.addEventListener('change',()=>{if(check.checked)marks.add(i);else marks.delete(i);tick()});
      op.append(check,document.createTextNode(' Hecho'));n.append(E('p',when),op);list.append(n);
      return [when+' · '+title,copy];
    });
    tick();
  }
  function tick(){
    const t=quick||target(), now=Date.now();
    if(!Number.isFinite(t)){digits.textContent='—';cue.textContent='Elige la fecha y hora de tu brindis.';return}
    const remaining=(t-now)/1000;
    digits.textContent=timeStr(remaining);
    let next;
    if(quick){next=remaining>0?'Ensayo de 25 segundos. El reloj de la fiesta no cambia.':'Ensayo terminado. Ya puedes volver al horario real.'}
    else{const due=data.items.findIndex(([minutes],i)=>!marks.has(i)&&now<t+minutes*60000);
      const underway=data.items.map(([minutes],i)=>now>=t+minutes*60000&&!marks.has(i)?i:-1).filter(i=>i>=0).at(-1);
      next=underway!==undefined?'Ahora: '+data.items[underway][1]:due>=0?'Sigue: '+data.items[due][1]:'Pauta completada.';
    }
    if(current!==next){cue.textContent=next;current=next}
  }
  date.addEventListener('change',()=>{quick=null;marks=new Set();draw()});
  controls.append(label,button('Ensayar reloj',()=>{quick=Date.now()+25000;tick()}),button('Volver al horario real',()=>{quick=null;tick()}),button('Imprimir pauta',()=>printSheet('La última hora',display)));
  root.append(clock,controls,list);draw();
  const timer=setInterval(()=>{if(root.isConnected)tick();else clearInterval(timer)},250);
}
function route(root,data){
  const [amb,where]=select('Ambiente',[['','Cualquiera'],['sombra','A cubierto / a la sombra'],['aire','Al aire libre']]);
  const [pres,money]=select('Presupuesto',[['','Cualquiera'],['cero','Sin compra'],['moderado','Con compra acotada']]);
  const ctrl=row();const out=cards();const verdict=status();const shortlist=new Set();let queue=[],key='',chosen=null;
  function options(){return data.items.filter(([a,b])=>(!where.value||where.value===a)&&(!money.value||money.value===b))}
  function counter(){const n=options().length;verdict.textContent=n?n+' '+(n===1?'plan disponible':'planes disponibles')+' con estos filtros.':'No hay planes con esos filtros; prueba Cualquiera.'}
  for(const input of [where,money])input.addEventListener('change',()=>{counter();out.replaceChildren();chosen=null;save.disabled=true});
  const save=button('Guardar este plan',()=>{
    if(!chosen)return;shortlist.add(chosen);selected.textContent='Lista: '+[...shortlist].map(item=>item[2]).join(' · ');
  });save.disabled=true;
  const selected=status();
  function pick(){
    const next=where.value+'|'+money.value;if(key!==next){key=next;queue=[]}
    if(!queue.length){queue=shuffle(options());if(queue.length>1&&queue[0]===chosen){queue.push(queue.shift())}}
    chosen=queue.shift();out.replaceChildren();save.disabled=!chosen;
    if(!chosen){counter();return}
    const [a,b,title,copy,prep,fallback]=chosen;
    const n=card(title,copy);
    n.prepend(E('small',(a==='sombra'?'Con sombra / interior':'Al aire libre')+' · '+(b==='cero'?'Sin compra':'Con compra acotada')));
    if(prep)n.append(E('p','Antes de salir: '+prep));
    if(fallback)n.append(E('p','Plan B: '+fallback));
    out.append(n);verdict.textContent=title+' listo. No repite hasta agotar este grupo.';
  }
  ctrl.append(amb,pres,button('Sacar un plan',pick,'primary'),save,button('Imprimir guardados',()=>{
    if(shortlist.size)printSheet('Verano sin pantallas',[...shortlist].map(item=>[item[2],item.slice(3).join(' ')]));
    else{verdict.textContent='Primero guarda al menos un plan.'}
  }));
  root.append(ctrl,verdict,out,selected);counter();
}
function hunt(root,data){
  const picker=cards(),out=cards(),ctrl=row(),msg=status(), fields=[];
  for(const [i,[name]] of data.items.entries()){
    const n=E('label',undefined,'play-card');const check=E('input');check.type='checkbox';check.value=String(i);
    n.append(check,document.createTextNode(' '+name));fields.push(check);picker.append(n)
  }
  let seq=[],host=false;
  function render(){
    out.replaceChildren();
    if(!seq.length)return;
    if(host){out.append(...seq.map(([name],i)=>card('Pista '+(i+1)+' → '+name,i===0?'Dale esta pista al grupo en la partida.':('Deja esta tarjeta en «'+seq[i-1][0]+'».'))),card('Llegada final','Deja el premio o una nota en «'+seq.at(-1)[0]+'».'))}
    else{out.append(...seq.map(([,clue],i)=>card('Pista '+(i+1),clue)))}
  }
  ctrl.append(button('Mezclar recorrido',()=>{const chosen=fields.filter(x=>x.checked).map(x=>data.items[Number(x.value)]);if(chosen.length<2){msg.textContent='Marca al menos dos lugares para armar la ruta.';return}seq=shuffle(chosen);host=false;msg.textContent=seq.length+' pistas preparadas en orden. Se muestra solo lo que lee el grupo.';render()},'primary'),
    button('Ver pistas',()=>{host=false;render()}),button('Clave anfitrión',()=>{host=true;render()}),
    button('Imprimir pistas',()=>{if(seq.length)printSheet('Caza de sobremesa',seq.map((item,i)=>['Pista '+(i+1),item[1]]));else msg.textContent='Primero arma un recorrido.'}));
  root.append(picker,ctrl,msg,out);
}
function quiz(root,data){
  const board=E('div',undefined,'play-card'),msg=status();root.append(msg,board);let order=shuffle(data.items),index=0,team=0,points=[0,0],locked=false;
  function draw(){
    locked=false;msg.textContent='Equipo A: '+points[0]+' · Equipo B: '+points[1];
    board.replaceChildren();
    if(index>=order.length){
      board.append(E('h3',points[0]===points[1]?'¡Empate!':('Ganó el equipo '+(points[0]>points[1]?'A':'B'))),
        button('Revancha',()=>{index=0;team=0;points=[0,0];order=shuffle(data.items);draw()},'primary'));
      return
    }
    const [question,choices,right,explanation]=order[index];
    board.append(E('p','Turno del equipo '+['A','B'][team]+' · Pregunta '+(index+1)+' de '+order.length),E('h3',question));
    const group=cards(),explain=status();
    for(const idx of shuffle(choices.map((_,i)=>i))){
      group.append(button(choices[idx],()=>{
        if(locked)return;locked=true;if(idx===right)points[team]++;msg.textContent='Equipo A: '+points[0]+' · Equipo B: '+points[1];
        for(const b of group.querySelectorAll('button'))b.disabled=true;
        explain.textContent=((idx===right)?'¡Correcto! ':'Respuesta: '+choices[right]+'. ')+explanation;
        const go=button('Siguiente turno',()=>{index++;team=1-team;draw()},'primary');board.append(go);go.focus();
      }))
    }
    board.append(group,explain);
  }draw()
}
export function hasBingo(n,marks){
  const lines=[];
  for(let i=0;i<n;i++){lines.push(Array.from({length:n},(_,j)=>i*n+j),Array.from({length:n},(_,j)=>j*n+i))}
  lines.push(Array.from({length:n},(_,i)=>i*(n+1)),Array.from({length:n},(_,i)=>i*(n-1)+n-1));
  return lines.some(line=>line.every(i=>marks.has(i)))
}
function bingo(root,data){
  const size=data.size||4, grid=cards(),msg=status(),ctrl=row();let current=[],active=new Set();
  // Keep cards readable at 320px: one accessible toggle per phrase, enumerated by row and column.
  grid.style.display='grid';grid.style.gridTemplateColumns='repeat('+size+',minmax(0,1fr))';grid.style.gap='.25rem';
  function build(){
    current=shuffle(data.items).slice(0,size*size);active=new Set();grid.replaceChildren();msg.textContent='Cartón nuevo. Marca una línea.';
    current.forEach((phrase,i)=>{
      const b=button(phrase,()=>{if(active.has(i))active.delete(i);else active.add(i);b.setAttribute('aria-pressed',String(active.has(i)));b.style.opacity=active.has(i)?'.7':'1';b.style.textDecoration=active.has(i)?'line-through':'none';msg.textContent=hasBingo(size,active)?'¡Bingo! Hay una línea completa.':active.size+' de '+current.length+' casillas marcadas.'});
      b.style.cssText='min-width:0;padding:.45rem .2rem;overflow-wrap:anywhere;font-size:clamp(.67rem,2.2vw,.9rem);line-height:1.3';
      b.setAttribute('aria-label','Fila '+(Math.floor(i/size)+1)+', columna '+(i%size+1)+': '+phrase);b.setAttribute('aria-pressed','false');grid.append(b)
    });
  }
  ctrl.append(button('Otro cartón',build,'primary'),button('Imprimir cartón',()=>printSheet('Bingo de juntada',Array.from({length:size},(_,i)=>['Fila '+(i+1),current.slice(i*size,(i+1)*size).map((text,j)=>'□ '+(j+1)+'. '+text).join(' · ')]))));
  root.append(msg,grid,ctrl);build()
}
function bracket(root,data){
  const table=E('div',undefined,'play-card'),edit=E('textarea');edit.rows=data.items.length;
  edit.setAttribute('aria-label','Competidores: uno por línea');edit.value=data.items.join('\n');
  const ctrl=row(),msg=status(),log=E('ol');let round=[],next=[],index=0,stage=1;
  function begin(){
    const c=edit.value.split(/\n/).map(x=>x.trim()).filter(Boolean);if(c.length!==data.items.length||new Set(c.map(x=>x.toLocaleLowerCase('es-CL'))).size!==c.length||c.some(x=>x.length>80)){msg.textContent='Escribe '+data.items.length+' nombres distintos, uno por línea, de hasta 80 caracteres.';return}
    round=shuffle(c);next=[];index=0;stage=1;log.replaceChildren();draw();
  }
  function draw(){
    table.replaceChildren();
    if(round.length===1){msg.textContent='Ganador: '+round[0];table.append(E('h3','Campeón: '+round[0]));return}
    msg.textContent=(round.length===2?'Final':('Ronda '+stage))+' · duelo '+(Math.floor(index/2)+1)+' de '+round.length/2;
    table.append(E('h3',round[index]+' o '+round[index+1]+'?'));
    for(const option of round.slice(index,index+2)){
      table.append(button('Votar '+option,()=>{log.append(E('li',(round.length===2?'Final':'Ronda '+stage)+': gana '+option+' frente a '+round[index+(round[index]===option?1:0)]));next.push(option);index+=2;if(index>=round.length){round=next;next=[];index=0;stage++}draw();table.querySelector('button')?.focus()}))
    }
  }
  ctrl.append(button('Mezclar e iniciar',begin,'primary'));root.append(edit,ctrl,msg,table,E('h3','Resultados de duelos'),log);begin()
}
function charades(root,data){
  const cap=data.seconds||45;let deck=shuffle(data.items),current='',score=[0,0],team=0,until=0,remain=cap,expired=false;
  const clock=E('strong',String(cap)+' s');clock.style.fontSize='clamp(1.8rem,7vw,3rem)';
  const scene=E('h3','Pulsa Iniciar para ver la primera escena.');const msg=status();const ctrl=row();
  const yes=button('Adivinaron',()=>resolve(true));const skip=button('Pasar',()=>resolve(false));const pause=button('Pausa',()=>{
    if(until){remain=Math.max(0,(until-Date.now())/1000);until=0;scene.textContent='Turno en pausa';refresh()}
    else if(!expired&&current&&remain>0){until=Date.now()+remain*1000;scene.textContent=current;refresh()}
  });const next=button('Iniciar turno',()=>{
    if(!deck.length){msg.textContent='Se acabó la baraja. Puedes iniciar una revancha.';return}
    drawCard();remain=cap;expired=false;until=Date.now()+cap*1000;refresh()
  },'primary');
  function drawCard(){current=deck.shift()||'';scene.textContent=current||'No quedan cartas.'}
  function refresh(){
    const t=until?Math.max(0,(until-Date.now())/1000):remain;
    if(until&&t<=0){until=0;remain=0;expired=true;scene.textContent='Tiempo. Pasa el dispositivo al otro equipo.';team=1-team}
    clock.textContent=Math.ceil(t)+' s';
    yes.disabled=!until||!current;skip.disabled=yes.disabled;pause.disabled=(!until&&(!current||expired));next.disabled=Boolean(until)||Boolean(current&&!expired&&remain<cap&&remain>0)||!deck.length;
    pause.textContent=until?'Pausa':'Reanudar';
    const scoreText='Turno '+['A','B'][team]+' · A: '+score[0]+' · B: '+score[1]+' · '+deck.length+' cartas por sacar.';
    if(msg.textContent!==scoreText)msg.textContent=scoreText;
  }
  function resolve(win){
    if(!until||!current||Date.now()>=until){refresh();return}
    if(win)score[team]++;
    drawCard();
    if(!current){until=0;remain=0;expired=true;scene.textContent='Se acabó la baraja. Revisa el marcador.'}
    refresh();
  }
  ctrl.append(next,pause,yes,skip,button('Revancha',()=>{deck=shuffle(data.items);score=[0,0];team=0;current='';until=0;remain=cap;expired=false;scene.textContent='Pulsa Iniciar para ver la primera escena.';refresh()}));
  root.append(clock,msg,scene,ctrl);refresh();
  const timer=setInterval(()=>{if(root.isConnected)refresh();else clearInterval(timer)},250);
}
function relato(root,data,demo){
  const board=E('article',undefined,'play-card'),msg=status();root.append(msg,board);const text=data.items.map(()=>'');let idx=0;
  function draw(){
    const [title,write]=data.items[idx];board.replaceChildren();msg.textContent='Escena '+(idx+1)+' de '+data.items.length;
    const editor=E('textarea');editor.rows=5;editor.maxLength=850;editor.value=text[idx];editor.setAttribute('aria-label','Texto de la escena '+title);
    editor.addEventListener('input',()=>{text[idx]=editor.value});
    const ctrl=row();const prev=button('Escena anterior',()=>{idx--;draw()});prev.disabled=idx===0;
    const next=button('Siguiente escena',()=>{idx++;draw()},'primary');next.disabled=idx===data.items.length-1;
    const exportStory=button('Descargar cuento',()=>{
      const chapters=data.items.map(([name],n)=>[name,text[n].trim()]).filter(([,t])=>t);
      if(!chapters.length){msg.textContent='Escribe algo antes de descargar.';return}
      saveText('historia-a-ocho-manos.txt',chapters.map(([name,t])=>name+'\n'+t).join('\n\n'))
    });
    ctrl.append(prev,next);
    if(!demo)ctrl.append(exportStory);
    board.append(E('h3',title),E('p',write),editor,ctrl)
  }draw()
}
const types={countdown,route,hunt,quiz,bingo,bracket,charades,relato};
export function mount(container,data,{demo=false}={}){
  if(!data||!Object.hasOwn(types,data.kind)||!Array.isArray(data.items)||!data.items.length)throw new Error('Producto sin contenido jugable.');
  const root=E('section',undefined,'play-panel');root.setAttribute('aria-label',demo?'Demostración del producto':'Tu experiencia');root.append(E('p',data.prompt||''));
  container.replaceChildren(root);types[data.kind](root,data,demo);
}
