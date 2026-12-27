const copy = (items) => Array.from(items);
const shuffle = (items) => {
  const a = copy(items);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const peso = new Intl.NumberFormat('es-CL', { style:'currency', currency:'CLP' });
const clean = (s) => String(s ?? '').trim().replace(/\r/g, '');
const escaped = (s) => String(s).replace(/[&<>"']/g, x => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[x]);
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const htmlLetter = (title, items) => '<!doctype html><html lang="es-CL"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>' + escaped(title) + '</title><style>body{font-family:system-ui;background:#f9efe5;color:#382023;max-width:38rem;padding:1.5rem;margin:0 auto}h1{font:700 clamp(2rem,8vw,3.8rem)/1 Georgia,serif}p{white-space:pre-wrap;overflow-wrap:anywhere}details{padding:1rem;margin:.8rem 0;border:1px solid #b4887b;border-radius:12px;background:#fffdf8}summary{font-weight:750;cursor:pointer;padding:.35rem 0}summary:focus-visible{outline:3px solid #534039}</style><main><h1>' + escaped(title) + '</h1><p>Un regalo. Ábrelo a tu ritmo.</p>' + items.map(([name, answer]) => '<details><summary>' + escaped(name) + '</summary><p>' + escaped(answer) + '</p></details>').join('') + '</main></html>';

export function mount(container, data, { demo = false } = {}) {
  const doc = container.ownerDocument;
  const view = doc.defaultView;
  let interval;
  const panel = doc.createElement('section');
  panel.className = 'play-panel dt-couples';
  container.replaceChildren(panel);
  const el = (tag, text, cls) => {
    const o = doc.createElement(tag);
    if (text !== undefined) o.textContent = text;
    if (cls) o.className = cls;
    return o;
  };
  const add = (tag, text, cls) => {
    const o = el(tag,text,cls);
    panel.append(o);
    return o;
  };
  const tx = (text) => add('p',text);
  const block = () => add('div',undefined,'play-actions');
  const grid = () => add('div',undefined,'play-grid');
  const button = (where,text,fn,primary = false) => {
    const o = el('button',text,primary ? 'primary' : undefined);
    o.type = 'button';
    o.addEventListener('click',fn);
    where.append(o);
    return o;
  };
  const title = (text) => add('h3',text);
  const reset = () => panel.replaceChildren();
  const feedback = (message, where = panel) => {
    const result = el('p',message);
    result.setAttribute('role','status');
    where.append(result);
    return result;
  };
  const focusHeading = () => {
    const h = panel.querySelector('h3');
    if (h) { h.tabIndex = -1; h.focus(); }
  };
  const clear = () => {
    if (interval !== undefined) view.clearInterval(interval);
    interval = undefined;
  };
  const deliver = (section, name, body, ext = 'txt') => {
    if (!demo) button(section, 'Descargar ' + name.replace(/-/g,' '), () => {
      const content = typeof body === 'function' ? body() : body;
      const href = view.URL.createObjectURL(new view.Blob([content], { type: ext === 'html' ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8' }));
      const a = el('a');
      a.href = href;
      a.download = name + '.' + ext;
      doc.body.append(a);
      a.click();
      a.remove();
      view.setTimeout(() => view.URL.revokeObjectURL(href), 30000);
    },true);
    else tx('La descarga está disponible en la edición completa.');
  };
  const card = (where, heading, desc) => {
    const node = el('article',undefined,'play-card');
    node.append(el('h4',heading));
    if (desc) node.append(el('p',desc));
    where.append(node);
    return node;
  };
  const select = (where, text, values, fn) => {
    const label = el('label',text);
    label.style.display = 'grid';
    const sel = el('select');
    for (const [id,name] of values) {
      const o = el('option',name);
      o.value = id;
      sel.append(o);
    }
    label.append(sel);
    where.append(label);
    if (fn) sel.addEventListener('change',fn);
    return sel;
  };

  const render = {
    blind() {
      let at = 0, votes = [], rows = [];
      function draw(focus) {
        reset();
        if (at >= data.rounds.length) {
          const agreed = rows.filter(x => x[1] === x[2]).length;
          title(agreed + (agreed === 1 ? ' coincidencia en ' : ' coincidencias en ') + rows.length + ' rondas');
          tx('Esto no es una nota. Elijan una de las diferencias para convertirla en su próximo plan.');
          const wrap = grid();
          rows.forEach(([r,v1,v2]) => card(wrap,r[0],r[v1 + 1] + ' / ' + r[v2 + 1]));
          button(block(),'Volver a jugar',() => { at=0; votes=[]; rows=[]; draw(true); });
        } else {
          const r = data.rounds[at];
          title('Ronda ' + (at+1) + ' de ' + data.rounds.length);
          if (votes.length === 0 || votes.length === 1) {
            tx('Persona ' + (votes.length + 1) + ' · elige sin que la otra vea tu pantalla.');
            add('h4',r[0]);
            const controls = block();
            [0,1].forEach(i => button(controls,r[i+1],() => {
              votes.push(i);
              if (votes.length === 2) { draw(true); return; }
              reset();
              title('Primera elección guardada');
              tx('Pásale el teléfono a la otra persona. En la siguiente pantalla no se muestra lo que elegiste.');
              button(block(),'Soy la persona 2',() => draw(true),true).focus();
            }));
          } else {
            tx(votes[0] === votes[1] ? 'Coincidieron: ' + r[votes[0]+1] : 'Persona 1: ' + r[votes[0]+1] + ' · Persona 2: ' + r[votes[1]+1]);
            tx(r[3]);
            button(block(),'Siguiente ronda',() => { rows.push([r,...votes]); votes=[]; at++; draw(true); },true);
          }
        }
        if (focus) focusHeading();
      }
      draw(false);
    },
    escape() {
      let at = 0;
      function draw(focus) {
        reset();
        if (at === data.rounds.length) {
          title('La caja está abierta');
          tx(data.ending);
          button(block(),'Jugar de nuevo',() => { at=0; draw(true); });
        } else {
          const r = data.rounds[at];
          title((at+1) + ' / ' + data.rounds.length + ' · ' + r.title);
          tx(r.story);
          const d = add('details');
          d.append(el('summary','Pedir una pista'),el('p',r.clue));
          const f = add('form',undefined,'play-actions');
          const label = el('label','Código de tres dígitos ');
          const entry = el('input');
          entry.inputMode='numeric'; entry.maxLength=3; entry.required=true; entry.pattern='[0-9]{3}'; entry.autocomplete='off';
          label.append(entry);
          const submit = el('button','Abrir cerradura','primary');
          submit.type='submit';
          f.append(label,submit);
          const message = feedback('');
          f.addEventListener('submit', e => {
            e.preventDefault();
            if (!/^[0-9]{3}$/.test(clean(entry.value))) { message.textContent='Escribe tres dígitos.'; return; }
            if (clean(entry.value) !== r.digits) { message.textContent='Todavía no abre. Revisa la pista y el orden.'; return; }
            f.remove();
            message.textContent='¡Abierta! ' + r.why;
            button(block(),'Continuar',() => { at++; draw(true); },true).focus();
          });
        }
        if (focus) focusHeading();
      }
      draw(false);
    },
    planner() {
      title('Encuentren un plan que sí se pueda hacer');
      tx('Elige cuánto tiempo tienen y qué les acomoda. Los montos son topes orientativos, no cotizaciones.');
      const controls = grid();
      const matches = add('div');
      const st = feedback('',matches);
      const output = el('div',undefined,'play-grid');
      matches.append(output);
      const place=select(controls,'Dónde',[['','Da lo mismo'],['Casa','En casa'],['Fuera','Salir']],update);
      const time=select(controls,'Duración',[['','Cualquiera'],['Breve','Hasta una hora'],['Larga','Más de una hora']],update);
      const budget=select(controls,'Tope para dos',[['15000',peso.format(15000)],['10000',peso.format(10000)],['5000',peso.format(5000)],['0','Sin gastar']],update);
      function update() {
        output.replaceChildren();
        const filtered = data.items.filter(i => (!place.value || place.value===i[1]) && (!time.value || time.value===i[2]) && +budget.value>=i[3]);
        st.textContent = filtered.length ? filtered.length + ' ' + (filtered.length===1?'plan posible':'planes posibles') : 'No hay un plan con esa combinación. Cambia un filtro.';
        filtered.forEach(([name,loc,duration,cost,step,backup,last]) => {
          const c = card(output,name,loc + ' · ' + (duration==='Breve'?'Hasta 1 h':'Más de 1 h') + ' · ' + (cost ? 'tope ' + peso.format(cost) : 'sin costo previsto'));
          const d = el('details');
          d.append(el('summary','Ver itinerario'),el('p',step),el('p','Plan B: ' + backup),el('p','Al cierre: ' + last));
          c.append(d);
          if (!demo) deliver(c,'ficha-de-cita',name+'\n\n'+step+'\n\nPlan B: '+backup+'\n\nAl cierre: '+last);
        });
      }
      update();
    },
    menu() {
      title('Armen su menú para dos');
      tx('Úsenlo para escoger qué cocinar: no es un recetario de ingredientes ni un cálculo nutricional.');
      const wrap = grid();
      const list = data.items.map(([phase, items]) => select(wrap,phase,items.map(x => [x,x]),update));
      const preview = add('div',undefined,'play-card');
      preview.setAttribute('aria-live','polite');
      function menuText() {
        return 'MESA PARA DOS\n\n' + list.map((x,i)=>data.items[i][0]+': '+x.value).join('\n') + '\n\nEn equipo\nPersona 1: reúne ingredientes y cocina el principal.\nPersona 2: prepara la entrada, pone la mesa y sirve el cierre.\nDecidan juntos cómo reparten el orden de la cocina.';
      }
      function update() {
        preview.replaceChildren(el('h4','Menú de hoy'));
        list.forEach((o,i)=>preview.append(el('p',data.items[i][0] + ' · ' + o.value)));
      }
      button(block(),'Sorpréndannos',()=> { list.forEach((o,i)=> { o.selectedIndex = Math.floor(Math.random()*data.items[i][1].length); }); update(); });
      tx('Persona 1: organiza el principal. Persona 2: arma la entrada y el cierre. La mesa se monta entre ambos.');
      deliver(block(),'menu-para-dos',menuText);
      update();
    },
    coop() {
      let deck=shuffle(data.items), at=0, wins=0, passed=0;
      function draw(focus) {
        clear();
        reset();
        if (wins>=data.target || at===deck.length) {
          title(wins>=data.target?'¡Misión cumplida en equipo!':'Se acabó el mazo');
          tx('Misiones cumplidas: '+wins+' de '+data.target+' · Pasadas: '+passed+'.');
          tx('Elijan una misión para recordar después. No hay ganador individual.');
          button(block(),'Mezclar y empezar de nuevo',()=> { deck=shuffle(data.items); wins=0; at=0; passed=0; draw(true); },true);
        } else {
          const [name, instructions]=deck[at];
          title(name);
          tx('Carta '+(at+1)+' de '+deck.length+' · '+wins+'/'+data.target+' cumplidas');
          tx(instructions);
          const time=feedback('');
          const b = block();
          button(b,'Cumplida',()=>{wins++; at++; draw(true)},true);
          button(b,'Pasar carta',()=>{passed++; at++; draw(true)});
          const clock=button(b,'Iniciar reloj de '+data.seconds+' segundos',()=>{
            let deadline=Date.now()+data.seconds*1000;
            clock.disabled=true;
            clear();
            const current=el('span',String(data.seconds));
            time.textContent='';
            time.append('Segundos restantes: ',current);
            // Only announce start and end; don't announce every ticking number.
            time.removeAttribute('role');
            interval=view.setInterval(()=>{
              if (!panel.isConnected) { clear(); return; }
              const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));
              if (seconds) current.textContent=String(seconds);
              else { clear(); time.setAttribute('role','status'); time.textContent='Se acabó el tiempo. Terminen o pasen la carta.'; }
            },250);
          });
        }
        if(focus) focusHeading();
      }
      draw(false);
    },
    capsule() { writing(false); },
    envelopes() { writing(true); },
    fiction() {
      let at=0, choices=[];
      function draw(focus) {
        reset();
        if (at===data.items.length) {
          title('Este cuento lo hicieron entre dos');
          const box=grid();
          choices.forEach(([phase,choice,phrase])=>card(box,phase,choice+'. '+phrase));
          const controls=block();
          deliver(controls,'cuento-a-dos-firmas','DOS FIRMAS PARA UN CUENTO\n\n'+choices.map(([h,x,y])=>h+'\n'+x+'. '+y).join('\n\n'));
          button(controls,'Elegir otra historia',()=>{at=0; choices=[]; draw(true);});
        } else {
          const r=data.items[at];
          title(r.title+' · '+(at+1)+'/'+data.items.length);
          tx(r.prompt);
          tx('Elige la persona '+(at%2+1)+'.');
          const controls=block();
          r.options.forEach(([name,result])=>button(controls,name,()=>{
            choices.push([r.title,name,result]);
            reset();
            title('La decisión: '+name);
            tx(result);
            button(block(),'Pasar el turno',()=>{at++; draw(true);},true).focus();
          }));
        }
        if (focus) focusHeading();
      }
      draw(false);
    },
  };

  function writing(envelopes) {
    const answers = data.items.map(()=>'');
    let when = '';
    function draw(focus) {
      reset();
      title(envelopes ? 'Escribe tus sobres' : 'Preparar la cápsula');
      tx('Tus palabras se quedan en esta pestaña hasta que las descargues. Si recargas, se borrará el borrador.');
      if (!envelopes) {
        const label=add('label','Fecha para abrir (opcional) ');
        const date=el('input'); date.type='date'; date.value=when;
        date.addEventListener('change',()=>{when=date.value});
        label.append(date);
      }
      const wrap=grid();
      data.items.forEach(([name, hint],i)=>{
        const c=card(wrap,name);
        const label=el('label',hint);
        label.style.display='grid';
        const input=el('textarea');
        input.rows=3; input.maxLength=600; input.value=answers[i];
        input.addEventListener('input',()=>{answers[i]=input.value});
        label.append(input);
        c.append(label);
      });
      const st=feedback('');
      button(block(),'Ver cómo queda',()=>{
        const filled=answers.map(clean);
        if (!filled.some(Boolean)) { st.textContent='Escribe al menos una postal para ver el resultado.'; return; }
        const items=data.items.map(([name],i)=>[name,filled[i]]).filter(([,answer])=>answer);
        reset();
        title(envelopes?'Así se abren tus sobres':'Esta es su bitácora');
        if (when && !envelopes) tx('Fecha elegida: '+when.split('-').reverse().join('/'));
        items.forEach(([name,answer])=>{
          if (envelopes) {
            const d=add('details',undefined,'play-card');
            d.append(el('summary',name),el('p',answer));
          } else card(panel,name,answer);
        });
        const controls=block();
        if (envelopes) deliver(controls,slug(data.title),htmlLetter(data.title,items),'html');
        else deliver(controls,slug(data.title),data.title.toUpperCase()+(when?'\nPara abrir: '+when:'')+'\n\n'+items.map(([a,b])=>a+'\n'+b).join('\n\n'));
        button(controls,'Volver a editar',()=>draw(true));
        focusHeading();
      },true);
      if (focus) focusHeading();
    }
    draw(false);
  }
  if (!data || !Object.hasOwn(render,data.kind)) title('No se pudo abrir esta experiencia.');
  else render[data.kind]();
  return { destroy() { clear(); panel.remove(); } };
}
