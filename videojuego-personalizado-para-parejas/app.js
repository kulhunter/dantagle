import {play,cover,portrait,worlds} from './game.js?v=6';
const product='videojuego-personalizado-para-parejas',P={title:'Rescate en las nubes',price:9990,delivery:'Tu juego con tres niveles, dos recuerdos y una carta.'};
const API='/api/checkout/v1',root=document.querySelector('#app'),landing=root.innerHTML,$=q=>root.querySelector(q);
const money=n=>'$'+n.toLocaleString('es-CL'),esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const saleReady=c=>c?.enabled===true&&c.product===product&&c.currency==='CLP'&&c.amount===P.price&&c.delivery==='experience'&&['production','sandbox'].includes(c.mode);
const example={version:1,from:'Alex',to:'Dani',hero:{skin:1,hair:0,style:3,coat:1,crown:false},love:{skin:2,hair:2,style:2,coat:0,crown:true},
 memories:['En nuestra primera cita nos equivocamos de micro. Terminamos en el cerro con las mejores vistas de Santiago.','El día de la lluvia cantamos bajo el techo del kiosco. Desde entonces siempre llevo dos paraguas.'],
 message:'Dani, este viernes quiero perderme contigo otra vez. Te espero a las siete en el paradero de siempre. Feliz aniversario.'};
let draft={...structuredClone(example),from:'',to:'',memories:['',''],message:''},orderId='',serial=0,stop=()=>{},config=null;
const DRAFT_KEY='rescate-draft-v1', DRAFT_AGE=12*60*60*1000;
function savedDraft(){
 try{
  const raw=sessionStorage.getItem(DRAFT_KEY);if(!raw)return null;
  const doc=JSON.parse(raw), now=Date.now();
  if(doc?.schema===1&&Number.isFinite(doc.at)&&now-doc.at>=DRAFT_AGE){sessionStorage.removeItem(DRAFT_KEY);return null}
  if(doc?.schema!==1||!Number.isFinite(doc.at)||doc.at>now||
    !Number.isInteger(doc.stage)||doc.stage<0||doc.stage>4)return null;
  const d=doc.draft;
  const str=(v,n)=>typeof v==='string'&&v.length<=n;
  const avatar=a=>a&&Object.entries(options).every(([k,values])=>Number.isInteger(a[k])&&a[k]>=0&&a[k]<values.length)&&typeof a.crown==='boolean';
  if(!d||!str(d.to,28)||!str(d.from,28)||!Array.isArray(d.memories)||d.memories.length!==2||
    !d.memories.every(x=>str(x,280))||!str(d.message,900)||!avatar(d.hero)||!avatar(d.love))return null;
  if(doc.stage>0&&(!d.to.trim()||!d.from.trim())||doc.stage>3&&d.memories.some(x=>!x.trim()))return null;
  const clean=a=>({skin:a.skin,hair:a.hair,style:a.style,coat:a.coat,crown:a.crown});
  return {stage:doc.stage,draft:{version:1,to:d.to,from:d.from,memories:[...d.memories],message:d.message,hero:clean(d.hero),love:clean(d.love)}};
 }catch{return null}
}
function draftTools(){
 return '<aside class="draft-tools" aria-label="Borrador"><strong>Una pausa en la aventura</strong><p class="note">Si guardas, podrás retomar desde esta pestaña aunque recargues. Puedes retomarla durante 12 horas. No se envía y puedes borrarla aquí. Guardar de nuevo reemplaza la copia anterior. Si compartes el dispositivo, mejor no guardes.</p><div class="row"><button type="button" id="save-draft">Guardar este paso</button><button type="button" id="clear-draft" '+(savedDraft()?'':'hidden')+'>Borrar copia guardada</button></div><p class="note" id="draft-status" role="status"></p></aside>';
}
function clearDraft(done,failed){
 try{sessionStorage.removeItem(DRAFT_KEY);done()}catch{failed()}
}
const click=(q,fn)=>$(q)?.addEventListener('click',fn);
function mount(html){
 stop();stop=()=>{};root.innerHTML=html;window.scrollTo(0,0);
 const h=$('h1,h2');if(h&&!$("#cover")){h.tabIndex=-1;h.focus({preventScroll:true})}
}
function track(step){
 // No names, URLs, messages, order IDs or private links in these events.
 window.dispatchEvent(new CustomEvent('rescate:step',{detail:{step}}));
}
const SHORT='/parejas/';
function homeURL(){history.replaceState(null,'',SHORT+location.search)}
function startDemo(){track('demo');intro(example,true)}
async function loadSaleConfig(){try{config=await call('/config?product='+product)}catch{config=null}}
async function hero(){
 const rev=++serial;homeURL();mount(landing);cover($('#cover'),example);
 for(let k=0;k<3;k++)cover($('#world'+k),example,k);
 for(const id of ['#create','#start','#start2'])click(id,()=>editor());
 const saved=savedDraft();
 if(saved){
  $('#create').closest('.row').insertAdjacentHTML('afterend','<aside class="draft-tools" aria-label="Borrador"><strong>Tu aventura quedó en pausa</strong><p class="note">Guardaste el paso '+(saved.stage+1)+' de 5: '+steps[saved.stage]+'. Solo tú decides si retomas la copia.</p><div class="row"><button type="button" id="resume-draft">Retomar mi borrador</button><button type="button" id="delete-draft">Borrar copia guardada</button></div><p class="note" id="resume-status" role="status"></p></aside>');
  click('#resume-draft',()=>{const current=savedDraft();if(!current){$('#resume-status').textContent='La copia ya no está disponible.';return}draft=current.draft;editor(current.stage)});
  click('#delete-draft',()=>clearDraft(()=>{$('#resume-status').textContent='Copia borrada de esta pestaña.';$('#resume-draft').hidden=$('#delete-draft').hidden=true},()=>{$('#resume-status').textContent='No pudimos borrar la copia. Revisa los permisos del navegador.'}));
 }
 click('#demo',startDemo);
 await loadSaleConfig();
 if(rev===serial&&$('#availability'))$('#availability').textContent=availability();
}
function availability(){
 return saleReady(config)?(config.mode==='sandbox'?'Prueba de Flow sin cobros reales.':'Demo gratis · Publicar por '+money(P.price)+' CLP · Pago único'):'Lanzamiento · $9.990 CLP. Demo gratis. La venta todavía no está habilitada.';
}
const options={skin:['Arena','Miel','Cobre','Cacao'],hair:['Negro','Castaño','Rubio','Azul noche'],style:['Corto','Largo','Rizos','Gorra'],coat:['Coral','Menta','Oro','Lila']};
const optionLabels={skin:'Tono de piel',hair:'Color de pelo',style:'Peinado',coat:'Ropa'};
const steps=['Los protagonistas','Su primer personaje','Su segundo personaje','Dos recuerdos','La carta final'];
function progress(stage){return '<div class="wizard-title"><small>PASO '+(stage+1)+' DE 5</small><span class="wizard-label">'+steps[stage]+'</span></div><div class="wizard-progress" aria-label="Paso '+(stage+1)+' de 5">'+steps.map((_,i)=>'<div class="'+(i<=stage?'on':'')+'"></div>').join('')+'</div>'}
function field(name,title,value,hint,max=28){
 return '<label>'+title+'<span class="counter" data-counter="'+name+'">'+String(value||'').length+' / '+max+'</span>'+(max===28?'<input required maxlength="28" name="'+name+'" placeholder="'+hint+'" value="'+esc(value)+'">':'<textarea required name="'+name+'" maxlength="'+max+'" placeholder="'+hint+'">'+esc(value)+'</textarea>')+'</label>'
}
function character(key){const a=draft[key];return '<div class="avatar-layout"><div class="avatar-card"><canvas width="300" height="300" aria-label="Vista previa del personaje"></canvas><div><h3>'+esc(key==='hero'?draft.to:draft.from)+'</h3><p>'+(key==='hero'?'El personaje que hará la aventura.':'El personaje que te ayuda a abrir camino en el último capítulo.')+'</p></div></div><div class="avatar-options">'+Object.entries(options).map(([k,values])=>'<fieldset><legend>'+optionLabels[k]+'</legend><div class="swatches">'+values.map((v,i)=>'<button type="button" class="swatch '+k+'-'+i+(a[k]===i?' active':'')+'" data-option="'+k+'" data-value="'+i+'" aria-pressed="'+(a[k]===i)+'"><i></i><span>'+v+'</span></button>').join('')+'</div></fieldset>').join('')+'<label><input type="checkbox" id="crown" '+(a.crown?'checked':'')+'> Corona ✦</label></div></div>'}
function validDraft(){return [draft.from,draft.to,...draft.memories,draft.message].every(x=>typeof x==='string'&&x.trim())}
function editor(stage=0){
 if(location.hash==='#demo')homeURL();
 ++serial;homeURL();track('wizard_'+stage);
 const titles=['¿Quiénes son los protagonistas?','Diseña a '+draft.to,'Ahora crea a '+draft.from,'¿Qué los hace únicos?','La sorpresa del final'];
 let content=stage===0?'<p>Una persona juega la aventura. El otro personaje la acompaña en el último capítulo. Tú eliges quién hace cada papel.</p><div class="pair">'+field('to','¿Quién jugará la aventura?',draft.to,'Ej. Dani')+field('from','¿Quién le ayuda a cruzar al final?',draft.from,'Ej. Alex')+'</div><canvas class="mini" width="800" height="450" aria-label="Vista previa"></canvas>':
 stage===1||stage===2?character(stage===1?'hero':'love'):
 stage===3?'<p>Los recuerdos aparecerán como tesoros al terminar los dos primeros capítulos.</p>'+field('a','El encuentro · Cómo empezó todo',draft.memories[0],'Ej. Esa tarde en que nos quedamos hablando hasta que cerraron el local…',280)+'<p class="helper">Una primera cita, una anécdota o el instante en que se conocieron.</p>'+field('b','La confianza · Algo que solo ustedes entienden',draft.memories[1],'Ej. Ese viaje, ese chiste malo, esa noche inolvidable…',280):
 '<p>La carta se abre después de hacer equipo y llegar a la torre. Escríbele lo que te gustaría decirle en ese momento.</p>'+field('message','Carta final',draft.message,'Cuando llegues aquí quiero que sepas…',900)+'<p class="helper">No compartas contraseñas, direcciones privadas ni datos sensibles. Tu enlace podrá abrirlo quien lo reciba.</p>';
 mount('<section class="panel">'+progress(stage)+'<h1>'+esc(titles[stage])+'</h1><form id="custom">'+content+'<p role="alert" class="error" id="error"></p><div class="row"><button class="primary" type="submit">'+(stage===4?'Revelar mi videojuego ✦':'Continuar →')+'</button><button type="button" id="back">Volver</button></div></form>'+draftTools()+'</section>');
 const form=$('#custom'),key=stage===1?'hero':'love';
 function update(){const f=new FormData(form);
  if(stage===0){draft.to=String(f.get('to')||'');draft.from=String(f.get('from')||'');cover($('canvas'),draft)}
  else if(stage===1||stage===2){draft[key].crown=$('#crown').checked;portrait($('canvas'),draft[key])}
  else if(stage===3){draft.memories=[String(f.get('a')||''),String(f.get('b')||'')]}
  else draft.message=String(f.get('message')||'');
  form.querySelectorAll('[data-counter]').forEach(el=>{const input=form.elements[el.dataset.counter];if(input)el.textContent=input.value.length+' / '+input.maxLength});
 }
 if(stage===1||stage===2)form.querySelectorAll('[data-option]').forEach(b=>b.addEventListener('click',()=>{const prop=b.dataset.option;draft[key][prop]=Number(b.dataset.value);form.querySelectorAll('[data-option="'+prop+'"]').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});update()}));
 update();form.oninput=update;
 click('#save-draft',()=>{
  const status=$('#draft-status');
  try{update();sessionStorage.setItem(DRAFT_KEY,JSON.stringify({schema:1,at:Date.now(),stage,draft}));
   $('#clear-draft').hidden=false;status.textContent='Paso guardado. Si haces más cambios, vuelve a guardar.';
  }catch{status.textContent='No se pudo guardar en esta pestaña. Tu edición sigue abierta.'}
 });
 click('#clear-draft',()=>clearDraft(()=>{$('#clear-draft').hidden=true;$('#draft-status').textContent='Copia borrada. Tu edición sigue abierta.'},()=>{$('#draft-status').textContent='No pudimos borrar la copia. Revisa los permisos del navegador.'}));
 click('#back',()=>{update();stage?editor(stage-1):hero()});
 form.onsubmit=e=>{e.preventDefault();update();const need=stage===0?[draft.from,draft.to]:stage===3?draft.memories:stage===4?[draft.message]:[];
 if(need.some(x=>!x.trim())){$('#error').textContent='Completa los campos antes de continuar.';return}
 if(stage<4)editor(stage+1);else if(validDraft()){track('preview');review()}else editor(0)};
}
function review(){
 if(!validDraft())return editor(0);
 ++serial;mount('<section class="panel"><span class="pill">TU VIDEOJUEGO ESTÁ LISTO</span><h1>'+esc(draft.to)+' al rescate de '+esc(draft.from)+'</h1><p>Prueba cómo se revelan tus dos recuerdos y cómo se abre la carta en la torre. Puedes recorrer los tres capítulos antes de publicar.</p><canvas width="1280" height="720"></canvas><div class="row"><button class="primary" id="play">▷ Jugar mi videojuego</button><button id="edit">Editar personajes</button><button id="edit-story">Editar recuerdos y carta</button></div><div class="review-summary"><details><summary>Revisar primer recuerdo</summary><p>'+esc(draft.memories[0])+'</p></details><details><summary>Revisar segundo recuerdo</summary><p>'+esc(draft.memories[1])+'</p></details><details><summary>Revisar la carta final</summary><p>'+esc(draft.message)+'</p></details></div><div class="hero-price"><strong>'+money(P.price)+'</strong><span>CLP · pago único<br>Enlace privado, disponible por 365 días.</span></div><p id="review-availability" class="note">'+availability()+'</p><button class="primary" id="publish">Publicar mi regalo →</button></section>');
 cover($('canvas'),draft);click('#play',()=>intro(draft,true));click('#edit',()=>editor(0));click('#edit-story',()=>editor(3));click('#publish',()=>{track('checkout');checkout()});
}
const chapterStory=[
 {arc:'El encuentro',goal:'Mira por dónde pasa la nube y elige cuándo saltar.',reveal:'El día en que todo empezó',memory:'CÓMO EMPEZÓ TODO'},
 {arc:'La confianza',goal:'Espera que se acerque la isla móvil. Cruza cuando las nubes dejen espacio.',reveal:'Eso que solo ustedes entienden',memory:'UN RECUERDO DE LOS DOS'},
 {arc:'Hacer equipo',goal:'Suelta la dirección junto a tu pareja. Cuando los dos puntos se enciendan, se abre el puente.',memory:'LA CARTA QUE TE ESPERABA'}
];
let tally=0,possible=0,assist=false;
function howToPlay(preview,demo){
 return '<section class="start-guide" aria-labelledby="how-to-play"><h2 id="how-to-play">Cómo jugar</h2><div class="start-controls">'+
  '<div class="start-method"><h3>En celular</h3><p>En pantalla, mantén <kbd>←</kbd> o <kbd>→</kbd> para moverte. Sin soltar la flecha, toca <b>Saltar</b> con otro dedo.</p></div>'+
  '<div class="start-method"><h3>En computador</h3><p>Mantén <kbd>←</kbd> o <kbd>→</kbd> para moverte. Presiona <kbd>Espacio</kbd> para saltar.</p></div></div>'+
  '<p class="start-retry">Si caes, vuelves al último punto de regreso. No hay límite de tiempo. El <b>Modo fácil</b> ayuda a saltar al borde y te permite pasar las nubes.</p>'+
  '<div class="start-actions"><button class="primary" id="begin">Empezar la aventura →</button>'+(preview?'<button id="leave">'+(demo?'Crear mi regalo':'Volver a mi edición')+'</button>':'')+'</div></section>';
}
function intro(d,preview){++serial;tally=possible=0;assist=false;const demo=d===example;
 mount('<section class="panel reveal start-intro"><span class="pill">'+(demo?'DEMO GRATIS · EJEMPLO':preview?'VISTA PREVIA DE TU REGALO':'UN REGALO DE '+esc(d.from))+'</span><h1>'+esc(d.to)+', la aventura te espera.</h1>'+howToPlay(preview,demo)+'<p>'+esc(d.from)+' dejó dos recuerdos en el camino. Descúbrelos y, en el último tramo, ayúdense a cruzar hasta la torre.</p><canvas width="1280" height="720" aria-label="Vista de los protagonistas"></canvas></section>');
 cover($('canvas'),d);click('#begin',()=>experience(d,preview));click('#leave',()=>demo?editor():review());
}
function experience(d,preview,stage=0){
 ++serial;const demo=d===example,w=worlds[stage],story=chapterStory[stage];
 mount('<section class="play"><div class="playbar"><div><small>'+('0'+(stage+1)+' / '+story.arc.toUpperCase())+'</small><br><strong>'+w.name+'</strong></div><div class="row"><button id="pause">Pausa</button><button id="assist" aria-pressed="'+assist+'">Modo fácil '+(assist?'✓':'')+'</button><button id="quit">'+(demo?'Crear mi regalo':preview?'Volver a mi edición':'Reiniciar')+'</button></div></div><canvas width="1280" height="720" tabindex="0" aria-label="Juego de plataformas. Avanza con las flechas y salta con espacio."></canvas><div class="controls"><button aria-label="Izquierda" data-key="left">←</button><button aria-label="Derecha" data-key="right">→</button><button aria-label="Saltar" data-key="jump">Saltar ↑</button></div><div class="play-info"><span>'+story.goal+'</span><span>Corazones opcionales · Sin tiempo límite</span></div><p class="play-status" id="play-status" role="status" aria-live="polite" aria-atomic="true"></p></section>');
 click('#quit',()=>demo?editor():preview?review():intro(d,false));
 $('canvas').focus({preventScroll:true});
 stop=play($('canvas'),d,stage,$('.controls'),(points,total)=>{
  tally+=points;possible+=total;const final=stage===2;
  mount('<section class="panel reveal"><span class="pill">'+(final?'AVENTURA COMPLETADA':'RECUERDO DESBLOQUEADO · '+(stage+1)+'/2')+'</span><h1>'+(!final?story.reveal:esc(d.to)+' y '+esc(d.from)+': llegaron juntos')+'</h1><canvas width="1000" height="562" aria-label="Final del capítulo"></canvas><div class="letter-card"><small>'+story.memory+'</small><h2>'+esc(d.to)+',</h2><p class="story">'+esc(final?d.message:d.memories[stage])+'</p><p class="signature">Con cariño, '+esc(d.from)+' ♥</p></div><p>'+ (final?'Corazones encontrados: '+tally+' de '+possible:points+' de '+total+' corazones encontrados')+'</p><div class="row"><button class="primary" id="next">'+(final?(demo?'Crear nuestro videojuego →':preview?'Publicar mi regalo →':'Jugar otra vez'):'Seguir: '+chapterStory[stage+1].arc+' →')+'</button>'+(final&&preview&&!demo?'<button id="back-review">Volver a editar</button>':'')+'</div></section>');
  cover($('canvas'),d,stage,2);click('#next',()=>!final?experience(d,preview,stage+1):demo?editor():preview?checkout():intro(d,false));click('#back-review',review);
 },{assist,status:text=>{const status=$('#play-status');if(status&&status.textContent!==(text||''))status.textContent=text||''}});

 click('#pause',()=>{$('#pause').textContent=stop.pause()?'Continuar':'Pausa'});click('#assist',()=>{assist=stop.assist();$('#assist').textContent='Modo fácil '+(assist?'✓':'');$('#assist').setAttribute('aria-pressed',String(assist))});
}
async function call(path,data){const r=await fetch(API+path,{signal:AbortSignal.timeout(12000),method:data===undefined?"GET":"POST",credentials:"same-origin",cache:"no-store",...(data===undefined?{}:{headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})});const v=await r.json().catch(()=>({}));if(!r.ok||!v||typeof v!=="object")throw Error(v.error||"El servicio no está disponible todavía.");return v}
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
const validToken=s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
function shortGift(url){try{const u=new URL(url);if(u.origin===location.origin&&['/parejas/','/videojuego-personalizado-para-parejas/'].includes(u.pathname)&&u.hash.startsWith('#regalo=')&&validToken(u.hash.slice(8)))return u.origin+SHORT+u.hash}catch{}return null}
function safeFlow(url){const u=new URL(url);if(u.protocol!=="https:"||u.username||u.password||!(u.hostname==="flow.cl"||u.hostname.endsWith(".flow.cl")))throw Error("Enlace de pago inválido.");location.assign(u.href)}
function payment(title,body){mount('<section class="panel payment"><div class="eyebrow">'+P.title+'</div><h1>'+esc(title)+'</h1>'+body+'</section>')}
async function checkout(){

 if(!validDraft())return editor(0);history.replaceState(null,"",SHORT);const gen=++serial;payment("Tu regalo está listo para publicar.",'<p>Comprobando el pago seguro…</p>');
 let config;try{config=await call("/config?product="+product)}catch{}if(gen!==serial)return;
 if(!saleReady(config)){payment("Tu regalo está listo.",'<p>La vista previa ya funciona. La publicación de pago todavía no está habilitada. No realizaremos ningún cobro.</p><button class="primary" id="again">Volver a mi regalo</button><button class="secondary" id="edit">Editar mi regalo</button><button class="secondary" id="recover">Recuperar mi compra</button>');click("#again",()=>review());click("#edit",()=>{editor()});click("#recover",statusPage);return}
 let old;try{old=await call("/status",{product})}catch{payment("No pudimos verificar tu pedido.",'<button class="secondary" id="recover">Consultar pedido</button>');click("#recover",statusPage);return}
 if(old&&["pending","creating","create_uncertain"].includes(old.status)){orderId=old.orderId;statusPage();return}
 payment("Publica tu regalo.",'<p>'+esc(P.delivery)+' Enlace privado por 365 días desde la confirmación del pago.</p><div class="hero-price"><strong>'+money(P.price)+'</strong><span>CLP · pago único</span></div>'+(config.mode==="sandbox"?'<p class="status">Modo de prueba · sin cobro real</p>':"")+'<form id="pay"><div class="field"><label for="email">Correo electrónico</label><input id="email" type="email" required maxlength="254" autocomplete="email" placeholder="tu@correo.cl"></div><label class="consent"><input type="checkbox" id="consent" required> Autorizo almacenar mi personalización durante la vigencia del enlace y confirmo que tengo permiso para compartir su contenido. <a href="/politica-de-privacidad.html" target="_blank" rel="noopener">Privacidad</a></label><button class="primary" type="submit">Continuar a Flow →</button><p id="err" role="alert" class="error"></p></form><button class="secondary" id="edit">Volver al regalo</button>');
 click("#edit",()=>review());$("#pay").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;try{await call("/session",{});const v=await call("/orders",{product,receipt:token(),email:$("#email").value,consent:$("#consent").checked,gift:draft});orderId=v.orderId||"";if(v.status==="pending"&&v.checkoutUrl){
  history.replaceState(null,"",SHORT+"#pago");
  const rc=validToken(v.recoveryCode)?v.recoveryCode:"";
  payment("Antes de pagar, guarda tu código.",'<p>Lo necesitas si cambias de dispositivo o pierdes la sesión. Nadie más debería conocerlo.</p>'+(rc?'<input class="code" readonly id="receipt" value="'+esc(rc)+'"><button class="secondary" id="copy-receipt">Copiar código</button>':'')+'<div class="hero-price"><strong>'+money(P.price)+'</strong><span>CLP · pago único · Flow</span></div><button id="flow" class="primary">Pagar en Flow →</button><button class="secondary" id="check">Consultar pedido</button><p class="error" id="err"></p>');
  click("#copy-receipt",()=>copy($("#receipt").value,$("#copy-receipt")));click("#check",statusPage);click("#flow",()=>{try{track("flow");safeFlow(v.checkoutUrl)}catch(err){$("#err").textContent=err.message}});return
 }statusPage()}catch(err){if(!$("#err"))return;$("#err").textContent=err.message+" Consulta el estado antes de volver a pagar.";b.disabled=false}};
}
function recovery(){++serial;payment("Recupera tu regalo.",'<p>Escribe tu código privado de recuperación. Si cambias de navegador, recibirás un nuevo código.</p><form id="recover-form"><input class="code" id="recovery-code" required pattern="[a-f0-9]{64}" maxlength="64" autocomplete="off" placeholder="Código de recuperación"><button class="primary">Recuperar →</button><p class="error" id="err" role="alert"></p></form><button class="secondary" id="back">Volver</button>');click("#back",hero);$("#recover-form").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;try{await call("/session",{});const v=await call("/recover",{product,receipt:$("#recovery-code").value.trim()});orderId=v.orderId;statusPage()}catch(err){$("#err").textContent=err.message;b.disabled=false}}}
async function statusPage(attempt=0){
 if(!Number.isInteger(attempt))attempt=0;
 history.replaceState(null,"",SHORT+"#pago");const gen=++serial;payment("Consultando tu pedido.",'<p>Verificando con Flow…</p>');let v;try{v=await call("/status",{product,...(orderId?{orderId}:{})})}catch{}if(gen!==serial)return;if(v?.status==="not_found"){recovery();return}
 const code=v?.recoveryCode?'<details><summary>Código de recuperación privado</summary><p>Consérvalo en un lugar seguro. No lo compartas con el destinatario.</p><input class="code" readonly value="'+esc(v.recoveryCode)+'" id="receipt"><button class="secondary" id="copy-receipt">Copiar código</button></details>':"";
 if(v?.status==="paid"){v.url=shortGift(v.url);track("confirmed");payment("Tu regalo ya está publicado.",'<p>'+(v.mode==="sandbox"?"Pedido de prueba. ":"")+'Guarda el enlace. Puedes compartirlo por WhatsApp.</p>'+(v.url?'<input class="code" readonly id="link" value="'+esc(v.url)+'"><button class="primary" id="copy">Copiar enlace privado</button><a class="secondary" href="'+esc(v.url)+'">Abrir regalo →</a><a class="secondary" href="https://wa.me/?text='+encodeURIComponent(v.url)+'" target="_blank" rel="noopener">Compartir por WhatsApp</a><button class="secondary" id="revoke">Desactivar enlace</button>':'<p>Enlace desactivado.</p>')+'<button class="secondary" id="rotate">Generar nuevo enlace</button>'+code+'<button class="secondary" id="other">Recuperar otro pedido</button>');
 click("#copy",()=>copy($("#link").value,$("#copy")));click("#copy-receipt",()=>copy($("#receipt").value,$("#copy-receipt")));click("#other",()=>{orderId="";recovery()});
 for(const [id,action] of [["#rotate","rotate"],["#revoke","revoke"]])click(id,async()=>{if(!confirm("El enlace anterior dejará de funcionar. ¿Continuar?"))return;try{await call("/share",{orderId:v.orderId,action});statusPage()}catch(err){alert(err.message)}});return}
 const pending=v&&["pending","creating"].includes(v.status);
 if((pending||!v)&&attempt<36){
  setTimeout(()=>{if(gen===serial&&location.hash==="#pago")statusPage(attempt+1)},5000);
 }
 payment(pending?"Esperando confirmación.":"Todavía no podemos habilitar tu regalo.",'<p>Si ya pagaste, no vuelvas a pagar. '+(pending&&attempt<36?'Verificaremos el estado automáticamente.':'Puedes actualizar el estado o recuperar otro pedido.')+'</p>'+(v?.checkoutUrl?'<button id="flow" class="primary">Volver a Flow</button>':"")+'<button class="secondary" id="refresh">Actualizar estado</button>'+code+'<button class="secondary" id="other">Recuperar otro pedido</button><button class="secondary" id="back">Volver al inicio</button>');
 click("#flow",()=>{try{safeFlow(v.checkoutUrl)}catch(err){alert(err.message)}});click("#copy-receipt",()=>copy($("#receipt").value,$("#copy-receipt")));click("#refresh",statusPage);click("#other",()=>{orderId="";recovery()});click("#back",hero)
}
async function copy(value,btn){try{await navigator.clipboard.writeText(value);btn.textContent="Copiado ✓"}catch{const input=btn.previousElementSibling;if(input?.select)input.select()}}

async function route(){
 const rev=++serial;
 if(location.hash==='#pago')return statusPage();
 if(location.hash==='#demo'){
  if(location.pathname!==SHORT)history.replaceState(null,'',SHORT+location.search+'#demo');
  startDemo();void loadSaleConfig();return;
 }
 if(!location.hash.startsWith('#regalo='))return hero();
 const giftId=location.hash.slice(8);
 payment('Abriendo tu aventura…','');
 try{
  if(!validToken(giftId))throw Error();
  const result=await call('/gift',{giftId});
  if(rev!==serial)return;
  if(result.product!==product||!result.gift)throw Error();
  const d=result.gift;
  history.replaceState(null,'',SHORT+'#regalo='+giftId);
  intro(d,false);
 }catch{if(rev===serial)payment('Este enlace no está disponible.','<p>Comprueba el enlace con quien te envió el regalo.</p><a href="/parejas/">Ir al inicio</a>')}
}
window.addEventListener('hashchange',route);route();
