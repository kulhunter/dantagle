import { launchAdventure, adventureDemo } from './play.js';
import { mark } from './funnel.js';
import { openOrder } from './pedido.js';

const KEY = 'dt.aventura.creator.v1';
const steps = ['Personas', 'Avatares', 'Recuerdos', 'Quiz', 'Final'];
const skins = ['Clara', 'Trigueña', 'Morena', 'Oscura'];
const hair = ['Corto', 'Largo', 'Rizado', 'Rapado'];
const colors = ['Coral', 'Menta', 'Lila', 'Dorado', 'Azul'];
const swatches = ['#ee776b','#75cdb4','#b5a0f2','#eeb25d','#83a8ed'];
const tones = ['#f0c3a4','#d49b78','#a97152','#714631'];
const occasions = ['Aniversario','Cumpleaños','Una sorpresa','Porque sí'];
const memoryStarts = [
  ['Cómo empezó','Aquel primer día en que una conversación cambió todo.'],
  ['Un día inolvidable','Ese día nos reímos tanto que perdimos la noción de la hora.'],
  ['La próxima parada','Un lugar nuevo, dos cafés y tiempo para seguir inventando recuerdos.']
];
const quizStarts = [
  ['¿Cuál sería nuestro panorama perfecto?','Un paseo sin apuro','Llegar tarde a todo','Ordenar el clóset'],
  ['¿Qué no falta en una aventura juntos?','Las risas','Una alarma a las cinco','Un manual de instrucciones'],
  ['¿Qué viene después de esta misión?','Otro recuerdo juntos','Una prueba de matemáticas','La reunión del edificio']
];
const letterStart = 'Gracias por convertir los días comunes en recuerdos que quiero guardar. Me gusta todo lo que ya vivimos y todo lo que aún nos queda por recorrer.';
const questionStart = '¿Hacemos otra aventura juntos?';
const fresh = () => ({
  from:'', to:'', occasion:'Porque sí', avatars:[{color:0,hair:0,skin:1},{color:1,hair:1,skin:2}],
  memories:memoryStarts.map(([title,text])=>({title,text})),
  quiz:quizStarts.map(([q,answer,wrong1,wrong2])=>({q,answer,wrong1,wrong2})),
  letter:letterStart,question:questionStart
});
const demoData = () => ({...adventureDemo,occasion:'Una sorpresa'});
const string = (x,n) => typeof x==='string' ? x.slice(0,n) : '';
const integer = (x,max,fallback) => Number.isInteger(x)&&x>=0&&x<max ? x : fallback;
const isPhoto = x => typeof x==='string'&&x.length<=165000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x);
export function normalizeDraft(input) {
  const d=fresh(),s=input&&typeof input==='object'?input:{};
  d.from=string(s.from,35); d.to=string(s.to,35);
  if(occasions.includes(s.occasion))d.occasion=s.occasion;
  d.avatars=d.avatars.map((v,i)=>{const a=s.avatars?.[i]??{};return {
    color:integer(a.color,colors.length,v.color),hair:integer(a.hair,hair.length,v.hair),skin:integer(a.skin,skins.length,v.skin)};});
  d.memories=d.memories.map((v,i)=>{const m=s.memories?.[i]??{};const ret={
    title:typeof m.title==='string'?string(m.title,50):v.title,
    text:typeof m.text==='string'?string(m.text,250):v.text
  };if(isPhoto(m.photo))ret.photo=m.photo;return ret;});
  d.quiz=d.quiz.map((v,i)=>{const q=s.quiz?.[i]??{};return Object.fromEntries(
    Object.keys(v).map(k=>[k,typeof q[k]==='string'?string(q[k],k==='q'?100:65):v[k]]));});
  if(typeof s.letter==='string')d.letter=string(s.letter,900);
  if(typeof s.question==='string')d.question=string(s.question,100);
  return d;
}

const make = (tag,cls='',text='') => {
  const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;
};
const btn = (txt,kind,fn) => {
  const b=make('button','btn '+kind,txt);b.type='button';if(fn)b.onclick=fn;return b;
};
const smart = (type) => make(type);
const clean = str=>str.trim().replace(/\s+/g,' ').toLocaleLowerCase('es-CL');
function formField(label, value, update, {limit=35, area=false, required=false, hint='', placeholder=''}={}) {
  const out=make('label','field');out.append(make('span','',label));
  const input=make(area?'textarea':'input');if(!area)input.type='text';else input.rows=3;
  input.value=value;input.maxLength=limit;input.required=required;
  if(placeholder)input.placeholder=placeholder;
  input.oninput=()=>update(input.value);
  out.append(input);if(hint)out.append(make('small','',hint));
  return out;
}
function pick(label,options,current,onChange) {
  const field=make('label','field');field.append(make('span','',label));
  const list=make('select');options.forEach((text,i)=>{const option=make('option','',text);option.value=i;list.append(option);});
  list.value=current;list.onchange=()=>onChange(Number(list.value));field.append(list);return field;
}
function info(level,title,text) {
  const wrap=make('div','wizard-head');wrap.append(make('p','kicker',level),make('h2','',title),make('p','',text));return wrap;
}
function focusHeader(parent) {
  const h=parent.querySelector('h2');if(h){h.tabIndex=-1;h.focus();}
}
function putDraft(data, step) {
  try {
    localStorage.setItem(KEY,JSON.stringify({v:1,step,data}));
    return true;
  } catch { return false; }
}
function readDraft() {
  try {
    const raw=localStorage.getItem(KEY);if(!raw||raw.length>600000)return null;
    const saved=JSON.parse(raw);
    if(saved?.v!==1||!saved.data||typeof saved.data!=='object')return null;
    return {data:normalizeDraft(saved.data),step:integer(saved.step,steps.length,0)};
  } catch { return null; }
}
function dropDraft() {
  try { localStorage.removeItem(KEY);return true; } catch { return false; }
}
function convertPhoto(file) {
  return new Promise((resolve,reject)=>{
    if(!file||!/^image\/(?:jpeg|png|webp)$/.test(file.type)||file.size>9000000){
      reject(new Error('Elige una foto JPG, PNG o WebP de hasta 9 MB.'));return;
    }
    const object=URL.createObjectURL(file);
    const img=new Image();
    const fail=()=>{URL.revokeObjectURL(object);reject(new Error('No pudimos leer esta foto. Prueba con otra.'));};
    img.onerror=fail;
    img.onload=()=>{
      try {
        const ratio=Math.min(1,560/Math.max(img.naturalWidth,img.naturalHeight));
        const cv=make('canvas');cv.width=Math.max(1,Math.round(img.naturalWidth*ratio));cv.height=Math.max(1,Math.round(img.naturalHeight*ratio));
        const ctx=cv.getContext('2d');
        if(!ctx)throw new Error('No se pudo preparar la foto.');
        ctx.fillStyle='#ffffff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);
        const pic=cv.toDataURL('image/jpeg',.72);
        URL.revokeObjectURL(object);
        if(isPhoto(pic))resolve(pic);else reject(new Error('Foto demasiado grande. Elige otra.'));
      } catch { fail(); }
    };
    img.src=object;
  });
}

export function initCreator() {
  const root=document.querySelector('#journey'),intro=document.querySelector('#intro');
  const demo=document.querySelector('#try-demo'),start=document.querySelector('#start-creator');
  if(!root||!intro||!demo||!start)return;
  let state=fresh(),step=0,optIn=false,saved=readDraft(),gameEnd=null,entry=start,timer=0,view=0;
  const announce=(msg)=>{const status=root.querySelector('[data-editor-status]');if(status)status.textContent=msg;};
  const persist=()=>{
    if(!optIn)return;
    clearTimeout(timer);timer=setTimeout(()=>{
      if(!putDraft(state,step))announce('No se pudo guardar el borrador. Tu edición sigue abierta.');
    },150);
  };
  const mount=()=>{intro.hidden=true;root.hidden=false;view++;};
  const close=()=>{
    if(gameEnd){gameEnd();gameEnd=null;}
    view++;root.hidden=true;root.replaceChildren();intro.hidden=false;entry.focus();
  };
  function activate(finished=true) {
    if(gameEnd){gameEnd();gameEnd=null;}
    mount();mark('activation_viewed');persist();
    const panel=make('section','wizard');panel.append(info(finished?'FIN DE LA VISTA PREVIA':'ENVÍO Y ACTIVACIÓN','Tu historia ya se puede jugar','Puedes volver a editarla o conservar una copia del borrador.'));
    const body=make('div','wizard-body');
    body.append(make('p','notice','El envío mediante enlace privado y el pago aún no están habilitados. La vista previa no es un enlace para compartir y no transmite tu historia.'));
    const nav=make('div','wizard-nav');
    nav.append(btn('Volver a editar','btn-ghost',render),btn('Descargar borrador','btn-primary',()=>{
      const url=URL.createObjectURL(new Blob([JSON.stringify({v:1,step,data:state},null,2)],{type:'application/json'}));
      const link=make('a');link.href=url;link.download='nuestra-aventura-borrador.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),500);
      mark('draft_downloaded');announce('Borrador descargado. Contiene tu historia; guárdalo en un lugar privado.');
    }),btn('Consultar pago de prueba','btn-ghost',()=>openOrder(root,{draft:normalizeDraft(state),onBack:()=>activate(finished)})),
      btn('Salir','btn-ghost',close));
    const status=make('p','notice');status.dataset.editorStatus='';status.setAttribute('role','status');
    body.append(nav,status);panel.append(body);root.replaceChildren(panel);focusHeader(root);
  }
  function play(personal) {
    mount();const data=personal?normalizeDraft(state):demoData();
    if(personal)mark('preview_started');
    const stop=launchAdventure(root,data,{
      demo:!personal, onReview:personal?()=>activate(false):null, onExit:()=>{if(personal)render();else close();},
      onFinish:()=>{if(personal)activate();else {
        const wrap=make('section','wizard');wrap.append(info('DEMO COMPLETADA','Ahora hazla tuya','Usa sus recuerdos en lugar de esta historia de ejemplo.'));
        const nav=make('div','wizard-nav');
        const shareStatus=make('p','notice');shareStatus.setAttribute('role','status');
        const shareDemo=async()=>{
          const url='https://dantagle.cl/aventura/crear/?demo=1';
          if (navigator.share) {
            try {await navigator.share({title:'Nuestra aventura · Demo',url});mark('demo_shared');return;}
            catch(e){if(e?.name==='AbortError')return;}
          }
          try{await navigator.clipboard.writeText(url);mark('demo_shared');shareStatus.textContent='Copié el enlace de la demo, sin datos personales.';}
          catch{shareStatus.textContent='Selecciona y copia este enlace: '+url;}
        };
        nav.append(btn('Crear mi aventura','btn-primary',()=>begin(start)),btn('Compartir demo','btn-ghost',shareDemo),btn('Volver','btn-ghost',close));wrap.append(nav,shareStatus);
        root.replaceChildren(wrap);focusHeader(root);
      }},
      onEvent:(name,n)=>{if(['stage_started','stage_completed','game_finished'].includes(name))
        mark(name,Number.isInteger(n)?n:n?.stage);}
    });
    gameEnd=typeof stop==='function'?stop:null;
  }
  function fieldInto(where,label,obj,key,opts) {
    const f=formField(label,obj[key],v=>{obj[key]=v;persist();},opts);where.append(f);return f;
  }
  function render() {
    if(gameEnd){gameEnd();gameEnd=null;}
    mount();
    const form=make('form','wizard');form.noValidate=false;
    const details=[
      ['¿Quién recibe la aventura?','Incluye tu nombre y el de quien va a jugar. Puedes editarlo antes de probar.'],
      ['Elijan sus personajes','Combina ropa, tono y pelo. Tus cambios se ven de inmediato.'],
      ['Tres paradas de su historia','Edita los recuerdos de ejemplo o reemplázalos por los tuyos. Las fotos son opcionales.'],
      ['Preguntas para jugar','Tu persona tendrá que elegir la respuesta correcta. Haz que las tres opciones sean distintas.'],
      ['Prepara el final','La carta y la pregunta aparecen al final del juego. Puedes editar, saltar la pregunta o dejar el ejemplo.']
    ];
    const [title,desc]=details[step];
    form.append(info('PASO '+(step+1)+' DE '+steps.length,title,desc));
    const p=make('ol','stepper');p.setAttribute('aria-label','Progreso de creación');
    steps.forEach((title,i)=>{const li=make('li',i===step?'active':i<step?'done':'',title);if(i===step)li.setAttribute('aria-current','step');p.append(li);});form.append(p);
    const fields=make('div','wizard-body fields');form.append(fields);
    if(step===0) {
      fieldInto(fields,'Tu nombre',state,'from',{required:true,hint:'Así firmas la historia.',placeholder:'Ej.: Alex'});
      fieldInto(fields,'Su nombre',state,'to',{required:true,placeholder:'Ej.: Sofi'});
      fields.append(pick('Ocasión',occasions,occasions.indexOf(state.occasion),i=>{state.occasion=occasions[i];persist();}));
    }
    if(step===1) {
      state.avatars.forEach((avatar,i)=>{
        const box=make('fieldset','choice-grid');box.append(make('legend','',i?state.to:state.from));
        const art=make('div','avatar-preview');art.setAttribute('aria-hidden','true');
        art.append(make('span','avatar-hair'),make('span','avatar-face'),make('span','avatar-shirt'));
        const draw=()=>{
          art.style.setProperty('--avatar-color',swatches[avatar.color]);
          art.style.setProperty('--avatar-skin',tones[avatar.skin]);
          art.dataset.hair=String(avatar.hair);art.dataset.color=String(avatar.color);
        };
        const change=(k,v)=>{avatar[k]=v;draw();persist();};
        draw();box.append(art,pick('Ropa',colors,avatar.color,v=>change('color',v)),
          pick('Pelo',hair,avatar.hair,v=>change('hair',v)),pick('Tono',skins,avatar.skin,v=>change('skin',v)));
        fields.append(box);
      });
    }
    if(step===2) {
      state.memories.forEach((m,i)=>{
        const box=make('fieldset','choice-grid');box.append(make('legend','','Recuerdo '+(i+1)));
        fieldInto(box,'Título',m,'title',{limit:50,required:true});fieldInto(box,'Qué pasó',m,'text',{limit:250,area:true,required:true});
        const upload=make('label','field');upload.append(make('span','','Foto opcional'));
        const item=make('input');item.type='file';item.accept='image/jpeg,image/png,image/webp';upload.append(item);
        const preview=make('div','photo-preview');
        const draw=()=>{
          preview.replaceChildren();
          if(m.photo){const picture=make('img');picture.src=m.photo;picture.alt='Foto del recuerdo '+(i+1);picture.width=96;picture.loading='lazy';
            preview.append(picture,btn('Quitar foto','btn-ghost',()=>{delete m.photo;draw();persist();announce('Foto quitada.');}));}
        };
        item.onchange=async()=>{
          const token=view;const file=item.files?.[0];if(!file)return;
          announce('Preparando la foto…');item.disabled=true;
          try { const pic=await convertPhoto(file);if(token!==view)return;m.photo=pic;draw();persist();announce('Foto lista. No salió de este dispositivo.');}
          catch(e){if(token===view)announce(e.message);}
          finally{if(token===view){item.disabled=false;item.value='';}}
        };
        draw();box.append(upload,preview);fields.append(box);
      });
    }
    if(step===3) {
      state.quiz.forEach((q,i)=>{
        const box=make('fieldset','choice-grid');box.append(make('legend','','Pregunta '+(i+1)));
        fieldInto(box,'Pregunta',q,'q',{limit:100,required:true});
        fieldInto(box,'Respuesta correcta',q,'answer',{limit:65,required:true});
        fieldInto(box,'Otra opción 1',q,'wrong1',{limit:65,required:true});
        fieldInto(box,'Otra opción 2',q,'wrong2',{limit:65,required:true});
        fields.append(box);
      });
    }
    if(step===4){
      fieldInto(fields,'Carta final',state,'letter',{limit:900,area:true,required:true});
      fieldInto(fields,'Pregunta sorpresa',state,'question',{limit:100,hint:'Opcional. Si está vacía, la aventura termina con la carta.'});
    }
    const notice=make('p','notice');notice.setAttribute('role','status');notice.dataset.editorStatus='';form.append(notice);
    const nav=make('div','wizard-nav wizard-forward');
    nav.append(btn(step?'Atrás':'Volver al inicio','btn-ghost',()=>{
      if(step){step--;persist();render();}else close();}));
    const next=btn(step===4?'Jugar vista previa':'Continuar','btn-primary');next.type='submit';nav.append(next);form.append(nav);
    const tools=make('div','wizard-nav');
    tools.append(btn(optIn?'Borrador guardado en este dispositivo':'Guardar en este dispositivo','btn-ghost',()=>{
      if(putDraft(state,step)){optIn=true;saved=null;mark('draft_saved');announce('Borrador guardado. Solo está en este navegador.');}
      else announce('No se pudo guardar. Puedes mantener esta pestaña abierta.');
    }));
    const restore=make('label','field');restore.append(make('span','','Abrir borrador descargado'));
    const file=make('input');file.type='file';file.accept='.json,application/json';restore.append(file);
    file.onchange=async()=>{
      const selected=file.files?.[0];if(!selected)return;
      try {
        if(selected.size>600000)throw Error();
        const content=JSON.parse(await selected.text());
        if(content?.v!==1||!content.data||typeof content.data!=='object'||typeof content.data.from!=='string'||typeof content.data.to!=='string')throw Error();
        state=normalizeDraft(content.data);step=integer(content.step,steps.length,0);persist();render();announce('Borrador abierto.');
      } catch { file.value='';announce('Selecciona un borrador JSON descargado desde este editor.'); }
    };
    tools.append(restore);form.append(tools);
    if(saved&&step===0&&!optIn){
      const bar=make('div','notice');bar.append(make('p','','Hay un borrador guardado en este navegador.'));
      bar.append(btn('Retomar borrador','btn-primary',()=>{state=saved.data;step=saved.step;optIn=true;saved=null;render();}),
        btn('Borrar borrador guardado','btn-ghost',()=>{
          if(dropDraft()){saved=null;render();announce('Borrador eliminado.');}else announce('No se pudo eliminar el borrador.');}));
      form.insertBefore(bar,fields);
    }else if(optIn){
      tools.append(btn('Quitar el borrador del dispositivo','btn-ghost',()=>{
        if(dropDraft()){clearTimeout(timer);optIn=false;saved=null;render();announce('Borrador eliminado. La edición actual sigue abierta.');}
        else announce('No se pudo eliminar el borrador.');
      }));
    }
    form.onsubmit=(e)=>{
      e.preventDefault();
      const blank=[...fields.querySelectorAll('[required]')].find(x=>!x.value.trim());
      if(blank){announce('Completa este campo para continuar.');blank.focus();return;}
      if(step===3){
        const at=state.quiz.findIndex(q=>new Set([q.answer,q.wrong1,q.wrong2].map(clean)).size!==3);
        if(at>=0){announce('Usa tres opciones distintas en la pregunta '+(at+1)+'.');fields.children[at].querySelector('input').focus();return;}
      }
      mark('step_completed',step+1);
      if(step===4){persist();play(true);}
      else {step++;persist();render();}
    };
    root.replaceChildren(form);focusHeader(root);
  }
  function begin(initiator) {
    if(gameEnd){gameEnd();gameEnd=null;}
    entry=initiator;mark('creator_started');render();
  }
  demo.addEventListener('click',e=>{e.preventDefault();entry=demo;play(false);});
  start.addEventListener('click',e=>{e.preventDefault();begin(start);});
  function ownerFromReturn() {
    if(location.hash!=='#pago') return false;
    if(gameEnd){gameEnd();gameEnd=null;}
    mount();
    openOrder(root,{onBack:()=>{history.replaceState(null,'',location.pathname+location.search);close();}});
    return true;
  }
  window.addEventListener('hashchange',ownerFromReturn);
  if (!ownerFromReturn() && new URL(location.href).searchParams.get('demo')==='1') {entry=demo;mark('demo_started');play(false);}
}
if(typeof document!=='undefined')initCreator();
