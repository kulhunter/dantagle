const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const button = (label, fn, cls) => {
  const n = el('button', label, cls);
  n.type = 'button';
  n.addEventListener('click', fn);
  return n;
};
const labeled = (name, input) => {
  const l = el('label', name + ' ');
  l.append(input);
  return l;
};
const combo = (options) => {
  const n = el('select');
  for (const s of options) n.append(el('option', s));
  return n;
};
const choiceRow = (names) => {
  const n = el('div', null, 'play-actions');
  const fields = names.map((name) => {
    const i = el('input'); i.type = 'checkbox';
    n.append(labeled(name, i));
    return i;
  });
  return { n, fields };
};
const textInput = (value, maxLength = 48) => {
  const n = el('input');
  n.value = value;
  n.maxLength = maxLength;
  return n;
};
const permute = (items) => {
  const out = [...items];
  for (let i=out.length-1; i>0; --i) {
    const j = Math.floor(Math.random()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
};
function exportText(title, rows) {
  const bytes = new Blob([[title, ...rows].join('\n') + '\n'], {type:'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(bytes);
  const a = el('a');
  a.download = 'plan-familiar.txt';
  a.href = url;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function checklist(target, items, checked = new Set()) {
  target.replaceChildren();
  for (const title of items) {
    const input = el('input'); input.type = 'checkbox'; input.checked = checked.has(title);
    input.addEventListener('change', () => input.checked ? checked.add(title) : checked.delete(title));
    const lbl = labeled(title,input);
    lbl.className = 'play-card';
    target.append(lbl);
  }
}
const mins = (s) => {
  const [h,m]=s.split(':').map(Number);
  return Number.isFinite(h+m) ? h*60+m : null;
};
const showClock = (n) => (n < 0 ? 'día anterior · ' : n >= 1440 ? 'día siguiente · ' : '') +
  new Intl.NumberFormat('es-CL', {minimumIntegerDigits:2}).format(Math.floor(((n%1440+1440)%1440)/60)) +
  ':' + String((n%60+60)%60).padStart(2,'0');
export function mount(container, data, {demo=false}={}) {
  const root=el('section',null,'play-panel');
  const form=el('div',null,'play-actions');
  const output=el('div',null,'play-grid');
  const status=el('p'); status.setAttribute('role','status');
  const footer=el('div',null,'play-actions');
  root.append(el('h2',data.title),el('p',data.intro),form,status,output,footer);
  container.replaceChildren(root);
  let items=[];
  const rows=(values)=>{
    items=values;
    output.replaceChildren(...values.map(s=>el('p',s,'play-card')));
  };
  const download=(get=()=>items)=>footer.append(button('Descargar resultado',()=> {
    const selected=get();
    if (!selected.length) {status.textContent='Genera un resultado primero.';return;}
    exportText(data.title,selected);
  }));
  const refresh = (label, fn) => {
    form.append(button(label,fn,'primary'));
    fn();
  };
  if(data.kind==='morning') {
    const deadline=el('input');deadline.type='time'; deadline.value='07:45';
    const profile=combo(Object.keys(data.routines));
    const margin=combo(data.buffers.map(String));
    form.append(labeled('Hora de salida',deadline),labeled('Tipo de mañana',profile),labeled('Colchón en minutos',margin));
    refresh('Calcular horario',()=>{
      const until=mins(deadline.value);
      if(until===null){status.textContent='Escribe una hora de salida válida.';return;}
      const steps=data.routines[profile.value];
      let at=until-Number(margin.value);
      const list=steps.map(([n,d])=>[n,d]).reverse().map(([label,d])=>{
        at-=d; return showClock(at)+' · '+label+' ('+d+' min)';
      }).reverse();
      rows([...list,showClock(until-Number(margin.value))+' · margen y revisión final',showClock(until)+' · salir']);
      status.textContent='Empiecen a las '+showClock(at)+'.';
    });
    download();
  } else if(data.kind==='packing') {
    const profile=combo(Object.keys(data.lists));
    const {n,fields}=choiceRow(Object.keys(data.extras));
    const checked=new Set();
    form.append(labeled('Destino',profile),n);
    refresh('Armar mochila',()=>{
      items=[...new Set([...data.base,...data.lists[profile.value],...Object.values(data.extras).flatMap((v,i)=>fields[i].checked?v:[])])];
      checklist(output,items,checked);
      status.textContent=items.length+' cosas para revisar. Las marcas coincidentes se mantienen al cambiar opciones.';
    });
    download(()=>items.map(t=>(checked.has(t)?'[✓] ':'[ ] ')+t));
  } else if(data.kind==='bingo') {
    const profile=combo(Object.keys(data.boards));
    const marked=new Set();
    let board=[];
    form.append(labeled('Tablero',profile));
    const victory=()=> {
      const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      const count=lines.filter(line=>line.every(i=>marked.has(i))).length;
      status.textContent=count?count+' '+(count===1?'línea lograda':'líneas logradas')+' de 8.':marked.size+' de 9 hallazgos.';
    };
    refresh('Nuevo tablero',()=>{
      marked.clear();
      board=permute(data.boards[profile.value]).slice(0,9);
      output.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
      output.replaceChildren(...board.map((s,i)=>{
        const n=button(s,()=>{
          if(marked.has(i)) marked.delete(i); else marked.add(i);
          n.setAttribute('aria-pressed',String(marked.has(i)));
          n.classList.toggle('primary',marked.has(i));
          victory();
        },'play-card');
        n.setAttribute('aria-pressed','false');
        n.style.gridColumn='auto';
        n.style.minWidth='0'; n.style.overflowWrap='anywhere';
        return n;
      }));
      victory();
    });
    download(()=>board.map((x,i)=>(marked.has(i)?'[✓] ':'[ ] ')+x));
  } else if(data.kind==='lunch') {
    const need=combo(Object.keys(data.options));
    form.append(labeled('Preferencia',need));
    let selection=[];
    const used = new Set();
    const draw=()=>{
      const all=data.options[need.value];
      if(all.every(x=>used.has(x))) used.clear();
      const available=all.filter(x=>!used.has(x) && !selection.includes(x));
      if(!available.length) return null;
      const pick=permute(available)[0];
      used.add(pick);
      return pick;
    };
    const list=()=>{
      const labels=['Lunes','Martes','Miércoles','Jueves','Viernes'];
      items=selection.map((x,i)=>labels[i]+' · '+x);
      output.replaceChildren(...items.map((s,i)=>{
        const card=el('article',null,'play-card');
        card.append(el('p',s),button('Cambiar '+labels[i],()=>{
          if(!data.options[need.value].includes(selection[i])) {status.textContent='Aplica primero la nueva preferencia.';return;}
          const next=draw();
          if(!next){used.clear();status.textContent='No quedan otras opciones inéditas; prueba cambiar el día de nuevo.';return;}
          selection[i]=next; list();
          output.children[i]?.querySelector('button')?.focus();
          status.textContent=labels[i]+' actualizado.';
        }));
        return card;
      }));
    };
    refresh('Armar semana',()=>{
      used.clear();
      selection=permute(data.options[need.value]).slice(0,5);
      selection.forEach(s=>used.add(s));
      list();
      status.textContent='Cinco ideas distintas. Ajusta cada día antes de descargar.';
    });
    download();
  } else if(data.kind==='rota') {
    const people=combo(['2','3','4']);
    const week=combo(Object.keys(data.weeks));
    const offset=combo(['1','2','3','4','5','6','7','8','9','10','11','12']);
    const labels=Array.from({length:4},(_,i)=>textInput('Persona '+(i+1),24));
    const labelsRow=el('div',null,'play-actions');
    const labelNodes=labels.map((field,i)=>labeled('Turno '+(i+1),field));
    labelsRow.append(...labelNodes);
    const sync=()=>labelNodes.forEach((label,i)=>label.hidden=i>=Number(people.value));
    sync(); people.addEventListener('change',sync);
    form.append(labeled('Personas',people),labeled('Modo',week),labeled('Semana del ciclo',offset),labelsRow);
    refresh('Repartir tareas',()=>{
      const num=Number(people.value);
      const shift=Number(offset.value)-1;
      const names=labels.slice(0,num).map((i,j)=>i.value.trim()||'Persona '+(j+1));
      rows(data.weeks[week.value].map((s,i)=>names[(i+shift)%num]+' · '+s));
      status.textContent='Semana '+offset.value+'. La próxima semana rota una posición.';
    });
    download();
  } else if(data.kind==='weekend') {
    const weather=combo(['Cualquiera','Interior','Exterior']);
    const budget=combo(['Gratis','Bajo costo','Cualquiera']);
    const time=combo(['45','90','150']);
    form.append(labeled('Tipo de espacio',weather),labeled('Presupuesto',budget),labeled('Minutos disponibles',time));
    refresh('Encontrar un panorama',()=>{
      const found=data.plans.filter(([name,w,b,t])=>
        (weather.value==='Cualquiera'||weather.value===w) &&
        (budget.value==='Cualquiera'||budget.value==='Bajo costo'||budget.value===b) &&
        Number(time.value)>=t
      );
      if(!found.length){rows([]);status.textContent='No hay coincidencias. Amplía un filtro.';return;}
      rows(permute(found).slice(0,3).map(([title,w,b,t,first])=>title+' · '+w+' · '+b+' · '+t+' min. Primer paso: '+first));
      status.textContent=found.length+' opciones candidatas; mostramos hasta tres.';
    });
    download();
  } else if(data.kind==='homework') {
    const plan=combo(Object.keys(data.tasks));
    const block=combo(['15','25','40']);
    const subject=textInput('Trabajo para mañana');
    const checked=new Set();
    form.append(labeled('Mi objetivo',subject),labeled('Tipo de tarea',plan),labeled('Minutos para enfocarse',block));
    refresh('Dividir la tarea',()=>{
      const x=Number(block.value);
      const phase=data.tasks[plan.value];
      const each=Math.floor(x/phase.length);
      checked.clear();
      items=phase.map((item,i)=>item+' · '+(i===phase.length-1 ? x-each*i:each)+' min');
      checklist(output,items,checked);
      status.textContent=(subject.value.trim()||'Tu objetivo')+' · '+x+' minutos, más una pausa al final.';
    });
    download(()=>[status.textContent,...items.map(t=>(checked.has(t)?'[✓] ':'[ ] ')+t)]);
  } else if(data.kind==='ride') {
    const profile=combo(Object.keys(data.decks));
    form.append(labeled('Ronda',profile));
    let cards=[], cursor=0, score=0;
    const draw=()=>{
      if(!cards.length){status.textContent='Elige una ronda primero.';return;}
      if(cursor>=cards.length){rows(['Ronda terminada · '+score+' de '+cards.length+' desafíos logrados.']);return;}
      rows([cards[cursor]]);
      status.textContent='Desafío '+(cursor+1)+' de '+cards.length+' · '+score+' logrados.';
    };
    refresh('Nueva ronda',()=>{
      cards=permute(data.decks[profile.value]);cursor=0;score=0;draw();
    });
    footer.append(button('Lo logramos',()=>{
      if(cursor>=cards.length)return;
      score++;cursor++;draw();
    },'primary'),button('Pasar',()=>{
      if(cursor>=cards.length)return;
      cursor++;draw();
    }));
  }
  if(demo) root.append(el('p','Muestra gratuita: la versión completa incluye más escenarios y opciones.'));
  return ()=>root.remove();
}
