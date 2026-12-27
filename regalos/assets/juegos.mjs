const norm = s => String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
export function mount(container,data,{demo=false}={}) {
  const mk=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
  const button=(text,fn,cls)=>{const n=mk('button',text,cls);n.type='button';n.addEventListener('click',fn);return n};
  const stages=data.stages;
  let index=0, hints=0, misses=0, hintOpen=false, ordered=[], chosen=-1, answer='', message='', solved=false;
  const clean=()=>{hintOpen=false;ordered=[];chosen=-1;answer='';message='';solved=false};
  const render=(focus=false)=>{
    const root=mk('section',null,'play-panel'), sectionTitle=mk('h2');sectionTitle.tabIndex=-1;
    root.dataset.game='juegos';
    const bar=mk('p',demo?'Muestra interactiva':index>=stages.length?'Expediente completado':`Etapa ${index+1} de ${stages.length}`);
    if(index>=stages.length){
      sectionTitle.textContent=demo?'Muestra completada':data.finishTitle;
      root.append(bar,sectionTitle,mk('p',data.ending));
      if(!demo){
        root.append(mk('p',`${stages.length} etapas resueltas · ${hints} pistas consultadas · ${misses} intentos fallidos`));
        const summary=mk('details'), list=mk('ol');
        summary.append(mk('summary','Repasar cómo se resolvió el caso'));
        for(const s of stages) list.append(mk('li',s.solution));
        summary.append(list);root.append(summary);
      }
      root.append(button('Volver a jugar',()=>{index=0;hints=0;misses=0;clean();render(true)},'primary'));
      container.replaceChildren(root);if(focus)sectionTitle.focus();return;
    }
    const s=stages[index];
    sectionTitle.textContent=s.title;
    root.append(bar,sectionTitle);
    if(index===0&&data.intro)root.append(mk('p',data.intro));
    root.append(mk('p',s.prompt));
    if(s.clues?.length){
      const cards=mk('div',null,'play-grid');
      for(const [tag,clue] of s.clues){const item=mk('article',null,'play-card');item.append(mk('h3',tag),mk('p',clue));cards.append(item)}
      root.append(cards);
    }
    const status=mk('p',message,'play-card');status.setAttribute('role','status');
    const actions=mk('div',null,'play-actions');
    const complete=()=>{
      let right=false;
      if(s.mode==='choice'&&chosen>=0)right=chosen===s.answer;
      if(s.mode==='word'&&answer.trim())right=s.answer.some(a=>norm(a)===norm(answer));
      if(s.mode==='order'&&ordered.length===s.options.length)right=ordered.every((e,i)=>e===s.answer[i]);
      if(right){solved=true;message=s.solution;render(true)}
      else{misses++;message='No calza con todas las evidencias. Revisa las fichas o prueba la pista.';status.textContent=message}
    };
    if(!solved){
      const form=mk('form');form.addEventListener('submit',e=>{e.preventDefault();complete()});
      if(s.mode==='choice'){
        const group=mk('fieldset');group.append(mk('legend','Elige una opción'));
        s.options.forEach((v,i)=>{const row=mk('label'), input=mk('input');input.type='radio';input.name='game-answer';input.required=true;input.checked=i===chosen;input.value=i;input.addEventListener('change',()=>chosen=i);row.append(input,document.createTextNode(' '+v));group.append(row,mk('br'))});form.append(group);
      }else if(s.mode==='word'){
        const lab=mk('label','Tu respuesta '),input=mk('input');input.type='text';input.maxLength=60;input.autocomplete='off';input.required=true;input.value=answer;input.addEventListener('input',()=>answer=input.value);lab.append(input);form.append(lab);
      }else{
        const rows=mk('div',null,'play-actions'), list=mk('ol');list.setAttribute('aria-label','Orden seleccionado');
        s.options.forEach((v,i)=>{
          const choose=button(v,()=>{
            ordered.push(i);list.append(mk('li',v));choose.disabled=true;confirm.disabled=ordered.length!==s.options.length;reset.disabled=false;
            (Array.from(rows.children).find(n=>!n.disabled)||confirm).focus();
          });
          choose.disabled=ordered.includes(i);rows.append(choose);
        });
        ordered.forEach(i=>list.append(mk('li',s.options[i])));
        const reset=button('Borrar orden',()=>{ordered=[];list.replaceChildren();Array.from(rows.children).forEach(n=>n.disabled=false);confirm.disabled=true;reset.disabled=true;rows.firstElementChild.focus()});reset.disabled=!ordered.length;
        form.append(mk('p','Toca las fichas en orden, desde la primera hasta la última.'),rows,list,reset);
      }
      const confirm=mk('button','Comprobar','primary');confirm.type='submit';if(s.mode==='order')confirm.disabled=ordered.length!==s.options.length;
      actions.append(confirm);
      const hint=mk('p',s.hint);hint.hidden=!hintOpen;hint.setAttribute('role','status');
      const reveal=button(hintOpen?'Ocultar pista':'Ver una pista',()=>{hintOpen=!hintOpen;if(hintOpen&&!hint.dataset.counted){hints++;hint.dataset.counted='1'}hint.hidden=!hintOpen;reveal.textContent=hintOpen?'Ocultar pista':'Ver una pista';reveal.setAttribute('aria-expanded',String(hintOpen))});
      if(hintOpen)hint.dataset.counted='1';reveal.setAttribute('aria-expanded',String(hintOpen));
      actions.append(reveal);form.append(actions,hint);root.append(form);
    }else{
      status.textContent=s.solution;
      actions.append(button(index===stages.length-1?'Ver el desenlace':'Siguiente etapa',()=>{index++;clean();render(true)},'primary'));
    }
    root.append(status);if(solved)root.append(actions);
    container.replaceChildren(root);if(focus)sectionTitle.focus();
  };
  render();
}
