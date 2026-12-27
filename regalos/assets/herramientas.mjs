const fmt = new Intl.NumberFormat('es-CL');
const currency = n => '$' + fmt.format(n);
const $ = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const words = s => String(s).split(/[;,\n]+/).map(x => x.trim()).filter(Boolean);
const bounded = (input, min, max, fallback) => Math.min(max, Math.max(min, Math.round(Number(input.value) || fallback)));
const input = (value='', type='text', max=160) => {
  const node = $('input'); node.type=type; node.value=value; node.maxLength=max; return node;
};
const area = (value='', max=300) => {
  const node=$('textarea'); node.value=value; node.maxLength=max; node.rows=3; return node;
};
function pick(options, selected) {
  const node=$('select');
  for (const option of options) { const item=$('option', option); item.value=option; node.append(item); }
  if (selected && options.includes(selected)) node.value=selected;
  return node;
}
function action(label, run, primary=false) {
  const node=$('button', label, primary?'primary':undefined);
  node.type='button'; node.addEventListener('click',run); return node;
}
function field(label, node) {
  const f=$('label', undefined, 'ht-field');
  f.append($('span',label),node); return f;
}
function num(value,min,max,step=1) {
  const n=input(value,'number'); n.min=min; n.max=max; n.step=step; return n;
}
const grp = (...children) => { const node=$('div',undefined,'ht-group'); node.append(...children); return node; };
const panel = (title, intro) => {
  const section=$('section',undefined,'play-panel ht-panel');
  section.append($('h3', title));
  if (intro) section.append($('p',intro)); return section;
};
const empty = (node, message) => node.replaceChildren($('p',message,'ht-muted'));
const safeHtml=x=>String(x).replace(/[&<>"']/g, a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[a]);
function save(name,type,text) {
  const url=URL.createObjectURL(new Blob([text],{type}));
  const link=$('a'); link.href=url; link.download=name; document.body.append(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function printFile(filename,title,sub,cards,demo) {
  const markup=cards.map(({title,lines})=>'<article><h2>'+safeHtml(title)+'</h2>'+lines.map(x=>'<p>'+safeHtml(x)+'</p>').join('')+'</article>').join('');
  save(filename+'.html','text/html;charset=utf-8',`<!doctype html><html lang="es-CL"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${safeHtml(title)}</title><style>body{margin:28px auto;padding:0 18px;max-width:830px;font:16px/1.45 system-ui;color:#1b2422;background:#fff}header{border-bottom:2px solid #283633;margin-bottom:24px}h1{letter-spacing:-.04em}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:12px}article{border:1px solid #4f645f;border-radius:10px;padding:14px 16px;break-inside:avoid}h2{font-size:1.15rem;margin:0 0 8px}p{margin:.45em 0;white-space:pre-wrap;word-break:break-word}.print-note{font-size:.85rem} @media print{body{padding:0;margin:0}.print-note{display:none}main{display:block}article{margin-bottom:8px}}</style><header><p class="print-note">Abre el menú Imprimir de tu navegador para guardar en PDF o imprimir.</p><h1>${safeHtml(title)}</h1><p>${safeHtml(sub)}</p>${demo?'<p>Muestra interactiva</p>':''}</header><main>${markup}</main></html>`);
}
const linesFile=(filename, title, lines, demo)=>save(filename+'.txt','text/plain;charset=utf-8',[title,demo?'Muestra interactiva':'', '',...lines].join('\n'));
const bar=(...actions)=>{ const b=$('div',undefined,'play-actions ht-actions'); b.append(...actions); return b; };
const notice=()=>{ const n=$('p',undefined,'ht-status'); n.setAttribute('role','status'); return n; };
const local=(el, title)=>el.append($('p',title,'ht-muted'));

function pantry(root,data,demo) {
  const p=panel('Arma tu primera compra','Base referencial para una compra, no un plan nutricional. Redondea al formato de venta cuando compres.');
  const people=num(2,1,8), days=num(3,1,14);
  const rows=$('div',undefined,'ht-stack');
  const done=new Set(), quantities=new Map();
  const all=data.items;
  const list=()=>all.filter(([name])=>!done.has(name)).map(([name,group,unit])=>group+' · '+name+': '+quantities.get(name)+' '+unit);
  for (const group of new Set(all.map(item=>item[1]))) {
    const block=$('fieldset'); block.append($('legend',group));
    for (const item of all.filter(row=>row[1]===group)) {
      const [name,,unit]=item, c=input('','checkbox'), qty=$('span',undefined,'ht-qty');
      const line=$('label',undefined,'ht-check'); line.append(c,$('span','Ya tengo '+name),qty);
      const recalc=()=>{
        const suggested=item[3]*bounded(people,1,8,2)*bounded(days,1,14,3)/3;
        const amount=Math.max(1,Math.ceil(suggested/(unit==='g'||unit==='ml'?25:1))*(unit==='g'||unit==='ml'?25:1));
        quantities.set(name,amount); qty.textContent=fmt.format(amount)+' '+unit;
      };
      people.addEventListener('input',recalc);days.addEventListener('input',recalc);recalc();
      c.addEventListener('change',()=>{ if(c.checked) done.add(name); else done.delete(name); });
      block.append(line);
    }
    rows.append(block);
  }
  p.append(grp(field('Personas',people),field('Días que quieres cubrir',days)),rows,
    bar(action('Descargar faltantes',()=>linesFile('primera-compra',data.title,
      list().length?list():['Ya tienes todo lo marcado en esta lista.'],demo),true)));
  root.append(p);
}

function move(root,data,demo) {
  const p=panel('Rotula tus cajas',data.intro||'Prueba con una caja de ejemplo.');
  const items=data.starter.map(x=>[...x]); const max=demo?3:60;
  const dest=pick(data.rooms), what=input('','text',90), flag=pick(['Normal','Frágil','Primera noche']);
  const out=$('ol',undefined,'ht-stack'); const info=notice();
  const render=()=>{
    out.replaceChildren(...items.map(([room,content,status],i)=>{
      const row=$('li',undefined,'ht-row');
      row.append($('span',room+' · '+content+' / '+status),
        action('Quitar caja '+String(i+1),()=>{items.splice(i,1);render();what.focus();})); return row;
    }));
  };
  const form=$('form');
  const add=$('button','Agregar caja','primary'); add.type='submit';
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(items.length>=max) {info.textContent='Llegaste al máximo de '+max+' cajas.'; return;}
    if(!what.value.trim()) {info.textContent='Escribe lo que contiene la caja.';what.focus();return;}
    items.push([dest.value,what.value.trim(),flag.value]);what.value='';render();
    info.textContent='Caja '+items.length+' agregada.';what.focus();
  });
  form.append(grp(field('Pieza de destino',dest),field('Qué lleva',what),field('Prioridad',flag)),bar(add));
  p.append(form,info,out,bar(
    action('Descargar etiquetas',()=>items.length?printFile('etiquetas-mudanza','Etiquetas de mudanza','Recorta por el borde y pégalas en el costado de cada caja.',
      items.map(([room,text,status],i)=>({title:'Caja '+String(i+1).padStart(2,'0')+' · '+room,lines:[status,text]})),demo):info.textContent='Agrega una caja primero.',true),
    action('Descargar inventario',()=>linesFile('inventario-mudanza',data.title,items.map((x,i)=>'Caja '+(i+1)+' | '+x.join(' | ')),demo))));
  render();root.append(p);
}

// Integer CLP: assign leftover pesos by largest fractional remainder, then input order.
export function allocateClp(amount, shares) {
  if (!Number.isSafeInteger(amount) || amount < 0 || !shares.length ||
      shares.some(n=>!Number.isInteger(n) || n<1 || n>100)) throw new RangeError('Reparto inválido');
  const total=shares.reduce((a,b)=>a+b,0);
  const floors=shares.map(weight=>Math.floor(amount*weight/total));
  const left=amount-floors.reduce((a,b)=>a+b,0);
  const ranking=shares.map((weight,index)=>[index,amount*weight%total]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
  for(let i=0;i<left;i++)floors[ranking[i][0]]++;
  return floors;
}

function split(root,data,demo) {
  const p=panel('Cuadren las compras','No mueve dinero. Ingresa pesos enteros y solo los nombres o apodos necesarios.');
  const people=input(data.people.join(', '),'text',120), description=input('','text',90);
  const amount=num(10000,1,100000000), payer=pick([...data.people]);
  const who=input('','text',120), rows=data.items.map(row=>[...row]);
  const info=notice(), form=$('form'), history=$('ol',undefined,'ht-stack'), out=$('div',undefined,'ht-stack');
  const max=demo?4:50;
  const peers=()=>[...new Set(words(people.value))].slice(0,8);
  const allocations=(raw,names)=>{
    if(!raw.trim())return names.map(name=>[name,1]);
    const entries=words(raw).map(text=>{
      const [label,weight='1',extra]=text.split(':');
      return [label.trim(),extra===undefined?Number(weight.trim()):NaN];
    });
    if (!entries.length || new Set(entries.map(([name])=>name)).size!==entries.length ||
        entries.some(([name,weight])=>!names.includes(name)||!Number.isInteger(weight)||weight<1||weight>100)) {
      throw Error('Usa nombres exactos, uno por persona. Las partes deben ser enteras de 1 a 100.');
    }
    return entries;
  };
  const calc=()=>{
    const names=peers(), balances=new Map(names.map(n=>[n,0]));
    if(names.length<2)throw Error('Escribe al menos dos personas distintas.');
    let total=0;
    for(const [label, pesos, paidBy, raw] of rows){
      if(!balances.has(paidBy))throw Error('El pagador de «'+label+'» debe estar en la lista de personas.');
      const weights=allocations(raw,names), apportions=allocateClp(pesos,weights.map(([,w])=>w));
      balances.set(paidBy,balances.get(paidBy)+pesos);total+=pesos;
      for(const [i,[name]] of weights.entries())balances.set(name,balances.get(name)-apportions[i]);
    }
    const creditors=[...balances].filter(([,value])=>value>0).sort((a,b)=>b[1]-a[1]);
    const debtors=[...balances].filter(([,value])=>value<0).map(([name,value])=>[name,-value]).sort((a,b)=>b[1]-a[1]);
    const transfers=[];
    for(let i=0,j=0;i<creditors.length&&j<debtors.length;){
      const credit=creditors[i],debt=debtors[j],value=Math.min(credit[1],debt[1]);
      transfers.push(debt[0]+' → '+credit[0]+': '+currency(value));
      credit[1]-=value;debt[1]-=value;
      if(!credit[1])i++;if(!debt[1])j++;
    }
    return {total, balances:[...balances].map(([name, net])=>name+': '+(net>0?'recibe ':net<0?'pone ':'sin diferencia ')+currency(Math.abs(net))),transfers};
  };
  const refreshPayers=()=>{
    const previous=payer.value;
    payer.replaceChildren(...peers().map(name=>{const o=$('option',name);o.value=name;return o;}));
    if(peers().includes(previous))payer.value=previous;
  };
  const render=()=>{
    history.replaceChildren(...rows.map((row,i)=>{
      const [d,total,from,to]=row,line=$('li',undefined,'ht-row');
      line.append($('span',d+' · '+currency(total)+' · pagó '+from+' · '+(to||'todos')),
        action('Quitar gasto '+(i+1),()=>{rows.splice(i,1);render();description.focus();}));return line;
    }));
    try {
      const result=calc();
      out.replaceChildren($('h4','Total: '+currency(result.total)),...result.balances.map(x=>$('div',x)),
        $('h4','Propuesta para quedar a mano'),...result.transfers.map(x=>$('div',x)));
      if(!result.transfers.length)out.append($('p','No hay montos por compensar.'));
      info.textContent='';
    }catch(e){out.replaceChildren();info.textContent=e.message;}
  };
  people.addEventListener('change',()=>{refreshPayers();render();});
  const add=$('button','Agregar gasto','primary');add.type='submit';
  form.addEventListener('submit',e=>{
    e.preventDefault();
    refreshPayers();const names=peers();
    if(names.length<2){info.textContent='Escribe al menos dos personas distintas.';return;}
    if(!description.value.trim()||!amount.checkValidity()||!Number.isInteger(Number(amount.value))||Number(amount.value)<1) {info.textContent='Escribe un concepto y un monto entero mayor a cero.';return;}
    if(rows.length>=max){info.textContent='Llegaste al máximo de '+max+' gastos.';return;}
    try{allocations(who.value,names);}catch(e){info.textContent=e.message;return;}
    rows.push([description.value.trim(),Number(amount.value),payer.value,who.value.trim()]);
    description.value='';who.value='';render();description.focus();
  });
  form.append(grp(field('Compra',description),field('Monto (CLP)',amount),field('Quién pagó',payer)),
    field('Reparto: deja vacío para todos, o escribe “Vale:2, Nico:1”',who),bar(add));
  p.append(field('Personas (separadas por coma, máx. 8)',people),form,info,history,out,bar(action('Descargar cierre',()=>{
    try{
      const result=calc();
      linesFile('cierre-gastos-casa',data.title,['Total: '+currency(result.total),'',...rows.map(([label,pesos,from,to])=>label+' | '+currency(pesos)+' | pagó '+from+' | '+(to||'todos')),'','Saldos:',...result.balances,'','Propuesta:',...(result.transfers.length?result.transfers:['No hay montos por compensar.'])],demo);
    }catch(e){info.textContent=e.message;}
  })));
  render();root.append(p);
}

function pet(root,data,demo) {
  const p=panel('La hoja de traspaso','Turnos domésticos y observaciones, no recomendaciones veterinarias.');
  const items=data.starter.map(x=>[...x]); const name=input('','text',45); const time=input('08:00','time'), task=input('','text',120), person=input('','text',40);
  const out=$('ul',undefined,'ht-stack'), suggestions=pick(['Elige una sugerencia',...data.items.map(([moment,task])=>moment+' · '+task)]), info=notice();
  const sorted=()=>[...items].sort((a,b)=>a[0].localeCompare(b[0]));
  const render=()=>{
    out.replaceChildren(...sorted().map(item=>{
      const row=$('li',undefined,'ht-row');row.append($('span',item[0]+' · '+item[1]+' · '+(item[2]||'Por asignar')),
        action('Quitar '+item[1],()=>{items.splice(items.indexOf(item),1);render();task.focus();}));return row;
    }));
  };
  suggestions.addEventListener('change',()=>{ if(suggestions.selectedIndex>0)task.value=data.items[suggestions.selectedIndex-1][1]; });
  p.append(field('Nombre o apodo de la mascota (opcional)',name),field('Traer idea al turno',suggestions),
    grp(field('Hora',time),field('Tarea',task),field('Responsable',person)),
    bar(action('Agregar turno',()=>{
      if(!time.value||!task.value.trim()){info.textContent='Agrega una hora y un recordatorio.';return;}
      if(items.length>=(demo?3:25)){info.textContent='Llegaste al máximo de turnos.';return;}
      items.push([time.value,task.value.trim(),person.value.trim()]);task.value='';render();info.textContent='Turno agregado.';task.focus();
    },true),action('Descargar hoja',()=>linesFile('hoja-de-traspaso', data.title,
      ['Mascota: '+(name.value.trim()||'sin nombre'),'','Horario | Tarea | Responsable',...sorted().map(x=>x.join(' | '))],demo))),info,out);
  render();root.append(p);
}

function farewell(root,data,demo) {
  const p=panel('Construyan el recuerdo','Pasen el teléfono para responder. Cada persona puede firmar con un apodo o dejarlo sin firma.');
  const to=input('','text',60), signed=input('','text',45), memory=area('',350), prompt=$('p'), cue=$('strong');
  const out=$('ol',undefined,'ht-stack'), info=notice(), cards=[];
  let index=0;
  const next=()=>{const [title,text]=data.items[index];cue.textContent=title;prompt.textContent=text;};
  const render=()=>{
    out.replaceChildren(...cards.map(({title,lines},i)=>{
      const row=$('li',undefined,'ht-row');const quote=$('span',title+': '+lines[0]);
      const tools=bar(action('Subir dedicatoria '+(i+1),()=>{
        [cards[i-1],cards[i]]=[cards[i],cards[i-1]];render();
        out.children[i-1]?.querySelector('button')?.focus();
      }),action('Quitar dedicatoria '+(i+1),()=>{cards.splice(i,1);render();memory.focus();}));
      tools.firstChild.disabled=i===0;row.append(quote,tools);return row;
    }));
  };
  p.append(field('Para quién es',to),cue,prompt,grp(field('Firma (opcional)',signed),field('Recuerdo o dedicatoria',memory)),
    bar(action('Guardar dedicatoria',()=>{
      if(!memory.value.trim()) {info.textContent='Escribe un recuerdo antes de guardarlo.';return;}
      if(cards.length>=(demo?3:30)){info.textContent='Llegaste al máximo de dedicatorias.';return;}
      cards.push({title:signed.value.trim()||'El grupo',lines:[memory.value.trim(),data.items[index][0]]});
      memory.value='';signed.value='';index=(index+1)%data.items.length;next();render();info.textContent='Guardada. Pásale el teléfono a la siguiente persona.';signed.focus();
    },true),action('Cambiar pregunta',()=>{index=(index+1)%data.items.length;next();})),info,out,
    bar(action('Descargar tarjeta',()=>{
      if(!cards.length){info.textContent='Guarda al menos una dedicatoria.';return;}
      printFile('brindis-de-despedida',to.value.trim()?'Para '+to.value.trim():data.title,'Un recuerdo del grupo',cards,demo);
    })));
  next();render();root.append(p);
}

function vote(root,data,demo) {
  const p=panel('Voten el plan','Cada votante usa un nombre o apodo. Si vuelve a votar con el mismo apodo, reemplaza su voto.');
  const budget=num(10000,0,50000,500), duration=num(100,30,240,5), mode=pick(['Cualquiera','A pie','Interior']);
  const who=input('','text',40), meet=input('','text',110), fallback=input('','text',110);
  const out=$('div',undefined,'ht-stack'), status=notice(), votes=new Map();
  const available=()=>data.items.filter(([_, where, cost, minutes])=>(mode.value==='Cualquiera'||where===mode.value)&&
    cost<=Number(budget.value)&&minutes<=Number(duration.value));
  const count = choice => [...votes.values()].filter(x=>x===choice).length;
  const sort = () => available().sort((a,b)=>count(b[0])-count(a[0]));
  const render=(focusTitle='')=>{
    const rows=sort();
    if(!rows.length){empty(out,'Ningún plan coincide. Aumenta el tiempo o presupuesto, o cambia el ambiente.');return;}
    out.replaceChildren(...rows.map(([title,where,cost,min])=>{
      const row=$('article',undefined,'play-card ht-card');
      const button=action('Votar por '+title,()=>{
        const voter=who.value.trim().toLocaleLowerCase('es-CL');
        if(!voter){status.textContent='Escribe el apodo de quien vota.';who.focus();return;}
        votes.set(voter,title);who.value='';render();status.textContent='Voto guardado por '+title+'.';who.focus();
      });
      row.append($('h4',title),$('p',where+' · '+min+' min · aprox. '+currency(cost)+' por persona'),
        $('p',String(count(title))+' voto(s)'),button);
      return row;
    }));
    if(focusTitle)out.querySelector('button')?.focus();
  };
  for(const c of [budget,duration,mode]) c.addEventListener('change',()=>render());
  p.append(grp(field('Presupuesto por persona (CLP)',budget),field('Máximo de minutos',duration),field('Tipo de salida',mode)),
    field('Apodo de quien vota',who),status,out,grp(field('Hora y punto de encuentro',meet),field('Plan B si algo cambia',fallback)),
    bar(action('Descargar resultado',()=>{
      const sorted=sort(); const top=sorted[0]&&count(sorted[0][0]);
      if(!top){status.textContent='No hay votación para los planes filtrados.';return;}
      const winners=sorted.filter(([t])=>count(t)===top).map(([t])=>t);
      linesFile('salida-en-comun', data.title,[
        winners.length>1?'Empate: '+winners.join(' / '):'Plan ganador: '+winners[0],
        'Votos para cada ganador: '+top,
        'Encuentro: '+(meet.value.trim()||'por acordar'),
        'Plan B: '+(fallback.value.trim()||'por acordar'),
        '',
        ...sorted.map(([title,where,cost,min])=>title+' · '+count(title)+' voto(s) · '+where+' · '+min+' min · aprox. '+currency(cost))
      ],demo);
    },true)));
  render();root.append(p);
}

function coupons(root,data,demo) {
  const p=panel('Arma una cuponera', 'Regala solo lo que de verdad puedes cumplir. Prueba primero con algo fácil de calendarizar.');
  const recipient=input('','text',65), giver=input('','text',65), deadline=input('','date'), options=pick(data.items.map(([name])=>name));
  const title=input('','text',90), note=area('',240);
  const out=$('ol',undefined,'ht-stack'), info=notice(), picked=[];
  const load=()=>{ title.value=data.items[options.selectedIndex][0];note.value=data.items[options.selectedIndex][1]; };
  const render=()=>{
    out.replaceChildren(...picked.map((val,i)=>{
      const line=$('li',undefined,'ht-row');
      line.append($('span',val.title+' · '+val.lines[0]),action('Quitar vale '+(i+1),()=>{picked.splice(i,1);render();title.focus();}));return line;
    }));
  };
  options.addEventListener('change',load);load();
  p.append(grp(field('Para',recipient),field('De',giver),field('Coordinar antes de (opcional)',deadline)),
    field('Modelo de vale',options),field('Título',title),field('Cómo se usa',note),
    bar(action('Agregar a la cuponera',()=>{
      if(!title.value.trim()||!note.value.trim()){info.textContent='El vale necesita nombre y condiciones.';return;}
      if(picked.length>=(demo?3:16)){info.textContent='Ya tienes el máximo de vales.';return;}
      picked.push({title:title.value.trim(),lines:[note.value.trim()]});render();info.textContent='Vale guardado.';
    },true)),info,out,bar(action('Descargar cuponera',()=>{
      if(!picked.length){info.textContent='Guarda al menos un vale.';return;}
      const to=recipient.value.trim(), from=giver.value.trim(), when=deadline.value;
      const date=when?when.split('-').reverse().join('/'):'';
      const pieces=[to?'Para '+to:'',from?'De '+from:'',date?'Coordinar antes de '+date:''].filter(Boolean);
      printFile('vales-personalizados','Vales que sí se usan',pieces.join(' · ')||'Regalos sin letra chica',picked,demo);
    })));
  root.append(p);
}

function menu(root,data,demo) {
  const p=panel('Elige cinco comidas','Selecciona recetas según el tiempo real que tienes. Se listan ingredientes, no cantidades ni valores nutricionales.');
  const diet=pick(['Todas','Vegetariano']), time=num(30,10,90,5);
  const out=$('div',undefined,'ht-stack'), status=notice();
  const list=data.items, names=['Lunes','Martes','Miércoles','Jueves','Viernes'];
  const current=new Map();
  const dishes=()=>list.filter(row=>(diet.value==='Todas'||row[1]===diet.value)&&row[2]<=bounded(time,10,90,30));
  const notes=$('ol',undefined,'ht-stack');
  const ingredients=()=>{
    const index=new Map();
    for(const meal of current.values()) for(const ingredient of words(meal[3])){
      const key=ingredient.toLocaleLowerCase('es-CL').trim();
      index.set(key,(index.get(key)||0)+1);
    }
    return [...index].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es-CL'));
  };
  const describe=()=>{
    notes.replaceChildren(...ingredients().map(([item,count])=>$('li',item+(count>1?' · '+count+' comidas':''))));
    status.textContent=current.size+' de 5 días listos.';
  };
  const render=()=>{
    const filtered=dishes();
    out.replaceChildren(...names.map(name=>{
      const chosen=current.get(name), available=chosen&&!filtered.includes(chosen)?[chosen,...filtered]:filtered;
      const options=pick(['Sin elegir',...available.map(([t])=>t)],chosen?.[0]);
      const note=$('p', chosen?chosen[2]+' min · '+chosen[4]:'Sin plan aún.','ht-muted');
      options.addEventListener('change',()=>{
        if(options.selectedIndex>0){
          const item=available[options.selectedIndex-1];current.set(name,item);note.textContent=item[2]+' min · '+item[4];
        } else {current.delete(name);note.textContent='Sin plan aún.';} describe();
      });
      return grp(field(name,options),note);
    }));
    describe();
    if(!filtered.length) status.textContent='No hay ideas con esos filtros. Tus elecciones se mantienen.';
  };
  for(const c of [time,diet]) c.addEventListener('change',render);
  p.append(grp(field('Tipo de menú',diet),field('Minutos máximos por comida',time)),
    bar(action('Rellenar días vacíos',()=>{
      const fixtures=dishes();
      if(!fixtures.length){status.textContent='No hay ideas con esos filtros.';return;}
      let i=0;
      for(const day of names)if(!current.has(day)){
        const offset=fixtures.findIndex(row=>![...current.values()].includes(row));
        current.set(day,offset>=0?fixtures[offset]:fixtures[i++%fixtures.length]);
      }
      render();
    },true),action('Descargar plan',()=>{
      if(!current.size){status.textContent='Elige al menos una comida.';return;}
      linesFile('menu-y-compras',data.title,[
        ...names.map(name=>{const meal=current.get(name);return meal?name+' · '+meal[0]+' · '+meal[2]+' min. '+meal[4]:name+' · sin asignar';}),
        '', 'LISTA DE INGREDIENTES',
        ...ingredients().map(([item,count])=>item+' · '+count+' comida(s)')
      ],demo);
    })),status,out,$('h4','Ingredientes para la compra'),notes);
  render();root.append(p);
}

const MODES={pantry,move,split,pet,farewell,vote,coupons,menu};
const STYLE=`
.hg-tools{display:grid;gap:1rem;min-width:0}
.hg-tools .ht-panel{padding:clamp(.8rem,2vw,1.35rem);border:1px solid currentColor;border-radius:1rem}
.hg-tools h3,.hg-tools h4{margin:.1em 0 .5em}
.hg-tools .ht-group{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,168px),1fr));gap:.65rem;align-items:end}
.hg-tools .ht-field{display:grid;gap:.22rem;margin:.45rem 0;font-weight:600;min-width:0}
.hg-tools .ht-field input,.hg-tools .ht-field textarea,.hg-tools .ht-field select{min-height:44px;font:inherit;color:inherit;background:var(--input-bg,#fff);color:var(--input-fg,#172620);border:1px solid #788d80;border-radius:.45rem;box-sizing:border-box;padding:.42rem .5rem;width:100%;min-width:0}
.hg-tools .ht-field textarea{resize:vertical}
.hg-tools button{min-height:44px;min-width:44px;font:inherit;cursor:pointer}
.hg-tools button:not(.primary){padding:.4rem .65rem;color:#14271f;background:#f5f7ee;border:1px solid #73887e;border-radius:.5rem}
.hg-tools button:disabled{opacity:.6;cursor:auto}
.hg-tools :focus-visible{outline:3px solid #a75a00;outline-offset:2px}
.hg-tools .ht-actions{display:flex;flex-wrap:wrap;gap:.45rem;margin:.7rem 0}
.hg-tools .ht-stack{overflow-wrap:anywhere;display:grid;gap:.45rem}
.hg-tools .ht-row{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}
.hg-tools .ht-row>span{flex:1 1 13rem}
.hg-tools .ht-status{font-weight:650;min-height:1.3em}
.hg-tools .ht-muted{font-size:.9em}
.hg-tools fieldset{min-width:0;border:1px solid #859c8f;border-radius:.6rem;padding:.5rem;margin:.5rem 0}
.hg-tools .ht-check{display:grid;grid-template-columns:1.4rem minmax(0,1fr) auto;align-items:center;gap:.4rem;min-height:44px;padding:.2rem}
.hg-tools .ht-check input{width:1.2rem;height:1.2rem}
.hg-tools .ht-qty{white-space:nowrap;font-variant-numeric:tabular-nums}
.hg-tools .ht-card{border:1px solid #859c8f;border-radius:.7rem;padding:.7rem}
.hg-tools .ht-card p{margin:.3em 0}
`;
export function mount(container,data,{demo=false}={}) {
  if(!container || typeof container.replaceChildren!=='function')throw new TypeError('El producto necesita un contenedor.');
  const root=$('div',undefined,'hg-tools');
  const style=$('style',STYLE);
  root.append(style);
  const mode=Object.hasOwn(MODES,data?.kind)?MODES[data.kind]:null;
  if(!mode) root.append($('p','No pudimos abrir este producto. Recarga la página.'));
  else {
    local(root,demo?'Muestra con contenido acotado. No guardamos lo que escribes.':'No enviamos ni guardamos lo que escribes. Descárgalo antes de cerrar esta página.');
    mode(root,data,demo);
  }
  container.replaceChildren(root);
}
