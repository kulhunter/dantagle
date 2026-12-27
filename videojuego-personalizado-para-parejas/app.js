import {play,cover} from './game.js';
const product='videojuego-personalizado-para-parejas',P={title:'Rescate en las nubes',price:9990,delivery:'Tu juego con tres niveles, dos recuerdos y una carta.'};
const API='/api/checkout/v1',root=document.querySelector('#app'),landing=root.innerHTML,$=q=>root.querySelector(q);
const money=n=>'$'+n.toLocaleString('es-CL'),esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const saleReady=c=>c?.enabled===true&&c.product===product&&c.currency==='CLP'&&c.amount===P.price&&c.delivery==='experience'&&['production','sandbox'].includes(c.mode);
const example={version:1,from:'Alex',to:'Dani',hero:{skin:1,hair:0,style:3,coat:1,crown:false},love:{skin:2,hair:2,style:2,coat:0,crown:true},
 memories:['En nuestra primera cita nos equivocamos de micro. Terminamos en el cerro con las mejores vistas de Santiago.','El día de la lluvia cantamos bajo el techo del kiosco. Desde entonces siempre llevo dos paraguas.'],
 message:'Dani, este viernes quiero perderme contigo otra vez. Te espero a las siete en el paradero de siempre. Feliz aniversario.'};
let draft={...structuredClone(example),from:'',to:'',memories:['',''],message:''},orderId='',serial=0,stop=()=>{},config=null;
const click=(q,fn)=>$(q)?.addEventListener('click',fn);
function mount(html){
 stop();stop=()=>{};root.innerHTML=html;window.scrollTo(0,0);
 const h=$('h1,h2');if(h&&!$("#cover")){h.tabIndex=-1;h.focus({preventScroll:true})}
}
function track(step){
 // No names, URLs, messages, order IDs or private links in these events.
 window.dispatchEvent(new CustomEvent('rescate:step',{detail:{step}}));
}
function homeURL(){history.replaceState(null,'',location.pathname+location.search)}
async function hero(){
 const rev=++serial;homeURL();mount(landing);cover($('#cover'),example);
 for(const id of ['#create','#start'])click(id,()=>editor());
 click('#demo',()=>{track('demo');experience(example,true)});
 try{config=await call('/config?product='+product)}catch{config=null}
 if(rev===serial&&$('#availability'))$('#availability').textContent=availability();
}
function availability(){
 return saleReady(config)?(config.mode==='sandbox'?'Prueba de Flow sin cobros reales.':'Demo gratis · Publicar por '+money(P.price)+' CLP · Pago único'):'Lanzamiento · $9.990 CLP. Demo gratis. La venta todavía no está habilitada.';
}
const options={skin:['Arena','Miel','Cobre','Cacao'],hair:['Negro','Castaño','Rubio','Azul noche'],style:['Corto','Largo','Rizos','Gorra'],coat:['Coral','Menta','Oro','Lila']};
function character(key,title){
 const a=draft[key],labels={skin:'Piel',hair:'Color de pelo',style:'Peinado',coat:'Ropa'};
 return '<fieldset><legend>'+title+'</legend>'+Object.entries(options).map(([k,values])=>'<label>'+labels[k]+'<select name="'+key+k+'">'+values.map((v,i)=>'<option value="'+i+'" '+(a[k]===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'<label><input type="checkbox" name="'+key+'crown" '+(a.crown?'checked':'')+'> Corona</label></fieldset>'
}
function editor(stage=0){
 ++serial;homeURL();track(stage?'story':'editor');
 const field=(name,title,value,hint,max=28)=>'<label>'+title+(max===28?'<input required maxlength="28" name="'+name+'" placeholder="'+hint+'" value="'+esc(value)+'">':'<textarea required name="'+name+'" maxlength="'+max+'" placeholder="'+hint+'">'+esc(value)+'</textarea>')+'</label>';
 mount('<section class="panel"><small>PASO '+(stage+1)+' DE 2</small><h1>'+(stage?'Tu historia en tres islas':'Elige a los protagonistas')+'</h1><form id="custom">'+
 (stage?field('a','Isla 1 · ¿Cómo se conocieron?',draft.memories[0],'Ese primer café que se alargó hasta la noche…',280)+field('b','Isla 2 · Un momento que solo ustedes entienden',draft.memories[1],'Todavía me río cuando recuerdo…',280)+field('message','Torre · Carta final',draft.message,'Cuando llegues aquí quiero que sepas…',900):
 '<div class="pair">'+field('to','Quién juega y rescata',draft.to,'Dani')+field('from','Quién espera en la torre',draft.from,'Alex')+'</div><canvas class="mini" width="640" height="360" aria-label="Vista previa de los personajes"></canvas><div class="pair">'+character('hero','Personaje que juega')+character('love','Persona rescatada')+'</div>')+
 '<p role="alert" id="error"></p><div class="row"><button class="primary">'+(stage?'Ver mi regalo':'Escribir la historia →')+'</button><button type="button" id="back">Volver</button></div></form><p class="note">Tus textos permanecen en esta pestaña hasta que envíes el pedido. Evita datos sensibles.</p></section>');
 const form=$('#custom');
 function update(){
  const f=new FormData(form);
  if(stage){draft.memories=[f.get('a'),f.get('b')];draft.message=f.get('message')}
  else{
   draft.from=f.get('from');draft.to=f.get('to');
   for(const key of ['hero','love']){
    for(const k of Object.keys(options))draft[key][k]=Number(f.get(key+k));
    draft[key].crown=f.has(key+'crown')
   }
   cover($('canvas'),draft);
  }
 }
 update();form.oninput=update;click('#back',()=>stage?editor():hero());
 form.onsubmit=e=>{e.preventDefault();update();if((stage?[...draft.memories,draft.message]:[draft.from,draft.to]).some(x=>!x.trim())){$('#error').textContent='Completa todos los campos.';return}if(stage){track('preview');review()}else editor(1)};
}
function review(){
 mount('<section class="panel"><small>VISTA PREVIA</small><h1>'+esc(draft.to)+' al rescate de '+esc(draft.from)+'</h1><canvas width="640" height="360"></canvas><div class="row"><button id="play">Jugar mi versión</button><button id="edit">Editar</button></div><details><summary>Leer los recuerdos y el final</summary>'+[...draft.memories,draft.message].map(s=>'<p class="story">'+esc(s)+'</p>').join('')+'</details><p>'+availability()+'</p><button class="primary" id="publish">'+(saleReady(config)?'Publicar por '+money(P.price)+' CLP':'Comprobar disponibilidad')+'</button></section>');
 cover($('canvas'),draft);click('#play',()=>experience(draft,true));click('#edit',()=>editor());click('#publish',()=>{track('checkout');checkout()})
}
function experience(d,preview,stage=0){
 ++serial;
 const demo=d===example;
 mount('<section class="play"><div class="row"><strong>'+['Bahía del alba','Cumbres de jade','Torre del ocaso'][stage]+'</strong><button id="quit">'+(demo?'Crear mi regalo':preview?'Volver a la vista previa':'Reiniciar')+'</button></div><canvas width="640" height="360" tabindex="0" aria-label="Juego de plataformas. Avanza con las flechas y salta con espacio."></canvas><p>'+esc(d.to)+', '+(stage===2?'llega a la torre para rescatar a '+esc(d.from):'busca la carta a la derecha')+'. Flechas y espacio o botones táctiles.</p><div class="controls"><button aria-label="Izquierda" data-key="left">←</button><button aria-label="Derecha" data-key="right">→</button><button data-key="jump">Saltar</button></div></section>');
 click('#quit',()=>demo?editor():preview?review():experience(d,false));
 stop=play($('canvas'),d,stage,$('.controls'),(points,total)=>{
  const final=stage===2;
  mount('<section class="panel"><small>♥ '+points+' / '+total+' · ISLA '+(stage+1)+'</small><h1>'+(!final?'Una carta para '+esc(d.to):'¡Encontraste a '+esc(d.from)+'!')+'</h1><p class="story">'+esc(final?d.message:d.memories[stage])+'</p><p>Con cariño, '+esc(d.from)+'</p><div class="row"><button class="primary" id="next">'+(final?(demo?'Crear el mío':preview?'Volver a mi regalo':'Jugar otra vez'):'Siguiente isla →')+'</button></div></section>');
  click('#next',()=>!final?experience(d,preview,stage+1):demo?editor():preview?review():experience(d,false))
 });
}
async function call(path,data){const r=await fetch(API+path,{signal:AbortSignal.timeout(12000),method:data===undefined?"GET":"POST",credentials:"same-origin",cache:"no-store",...(data===undefined?{}:{headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})});const v=await r.json().catch(()=>({}));if(!r.ok||!v||typeof v!=="object")throw Error(v.error||"El servicio no está disponible todavía.");return v}
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
const validToken=s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
function safeFlow(url){const u=new URL(url);if(u.protocol!=="https:"||u.username||u.password||!(u.hostname==="flow.cl"||u.hostname.endsWith(".flow.cl")))throw Error("Enlace de pago inválido.");location.assign(u.href)}
function payment(title,body){mount('<section class="panel payment"><div class="eyebrow">'+P.title+'</div><h1>'+esc(title)+'</h1>'+body+'</section>')}
async function checkout(){

 history.replaceState(null,"",location.pathname);const gen=++serial;payment("Tu regalo está listo para publicar.",'<p>Comprobando el pago seguro…</p>');
 let config;try{config=await call("/config?product="+product)}catch{}if(gen!==serial)return;
 if(!saleReady(config)){payment("Tu regalo está listo.",'<p>La vista previa ya funciona. La publicación de pago todavía no está habilitada. No realizaremos ningún cobro.</p><button class="primary" id="again">Volver a mi regalo</button><button class="secondary" id="edit">Editar mi regalo</button><button class="secondary" id="recover">Recuperar mi compra</button>');click("#again",()=>review());click("#edit",()=>{editor()});click("#recover",statusPage);return}
 let old;try{old=await call("/status",{product})}catch{payment("No pudimos verificar tu pedido.",'<button class="secondary" id="recover">Consultar pedido</button>');click("#recover",statusPage);return}
 if(old&&["pending","creating","create_uncertain"].includes(old.status)){orderId=old.orderId;statusPage();return}
 payment("Publica tu regalo.",'<p>'+esc(P.delivery)+' Enlace privado por 365 días desde la confirmación del pago.</p><div class="hero-price"><strong>'+money(P.price)+'</strong><span>CLP · pago único</span></div>'+(config.mode==="sandbox"?'<p class="status">Modo de prueba · sin cobro real</p>':"")+'<form id="pay"><div class="field"><label for="email">Correo electrónico</label><input id="email" type="email" required maxlength="254" autocomplete="email" placeholder="tu@correo.cl"></div><label class="consent"><input type="checkbox" id="consent" required> Autorizo almacenar mi personalización durante la vigencia del enlace y confirmo que tengo permiso para compartir su contenido. <a href="/politica-de-privacidad.html" target="_blank" rel="noopener">Privacidad</a></label><button class="primary" type="submit">Continuar a Flow →</button><p id="err" role="alert" class="error"></p></form><button class="secondary" id="edit">Volver al regalo</button>');
 click("#edit",()=>review());$("#pay").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;try{await call("/session",{});const v=await call("/orders",{product,receipt:token(),email:$("#email").value,consent:$("#consent").checked,gift:draft});orderId=v.orderId||"";if(v.status==="pending"&&v.checkoutUrl){
  track("flow");
  safeFlow(v.checkoutUrl);return
 }statusPage()}catch(err){if(!$("#err"))return;$("#err").textContent=err.message+" Consulta el estado antes de volver a pagar.";b.disabled=false}};
}
function recovery(){++serial;payment("Recupera tu regalo.",'<p>Escribe tu código privado de recuperación. Si cambias de navegador, recibirás un nuevo código.</p><form id="recover-form"><input class="code" id="recovery-code" required pattern="[a-f0-9]{64}" maxlength="64" autocomplete="off" placeholder="Código de recuperación"><button class="primary">Recuperar →</button><p class="error" id="err" role="alert"></p></form><button class="secondary" id="back">Volver</button>');click("#back",hero);$("#recover-form").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;try{await call("/session",{});const v=await call("/recover",{product,receipt:$("#recovery-code").value.trim()});orderId=v.orderId;statusPage()}catch(err){$("#err").textContent=err.message;b.disabled=false}}}
async function statusPage(attempt=0){
 if(!Number.isInteger(attempt))attempt=0;
 history.replaceState(null,"",location.pathname+"#pago");const gen=++serial;payment("Consultando tu pedido.",'<p>Verificando con Flow…</p>');let v;try{v=await call("/status",{product,...(orderId?{orderId}:{})})}catch{}if(gen!==serial)return;if(v?.status==="not_found"){recovery();return}
 const code=v?.recoveryCode?'<details><summary>Código de recuperación privado</summary><p>Consérvalo en un lugar seguro. No lo compartas con el destinatario.</p><input class="code" readonly value="'+esc(v.recoveryCode)+'" id="receipt"><button class="secondary" id="copy-receipt">Copiar código</button></details>':"";
 if(v?.status==="paid"){track("confirmed");payment("Tu regalo ya está publicado.",'<p>'+(v.mode==="sandbox"?"Pedido de prueba. ":"")+'Guarda el enlace. Puedes compartirlo por WhatsApp.</p>'+(v.url?'<input class="code" readonly id="link" value="'+esc(v.url)+'"><button class="primary" id="copy">Copiar enlace privado</button><a class="secondary" href="'+esc(v.url)+'">Abrir regalo →</a><a class="secondary" href="https://wa.me/?text='+encodeURIComponent(v.url)+'" target="_blank" rel="noopener">Compartir por WhatsApp</a><button class="secondary" id="revoke">Desactivar enlace</button>':'<p>Enlace desactivado.</p>')+'<button class="secondary" id="rotate">Generar nuevo enlace</button>'+code+'<button class="secondary" id="other">Recuperar otro pedido</button>');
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
 if(!location.hash.startsWith('#regalo='))return hero();
 const giftId=location.hash.slice(8);
 payment('Abriendo tu aventura…','');
 try{
  if(!validToken(giftId))throw Error();
  const result=await call('/gift',{giftId});
  if(rev!==serial)return;
  if(result.product!==product||!result.gift)throw Error();
  const d=result.gift;
  mount('<section class="panel"><small>UN REGALO DE '+esc(d.from)+'</small><h1>'+esc(d.to)+', te espero en la torre.</h1><canvas width="640" height="360"></canvas><div class="row"><button class="primary" id="begin">Empezar el rescate</button></div></section>');
  cover($('canvas'),d);click('#begin',()=>experience(d,false));
 }catch{if(rev===serial)payment('Este enlace no está disponible.','<p>Comprueba el enlace con quien te envió el regalo.</p><a href="./">Ir al inicio</a>')}
}
window.addEventListener('hashchange',route);route();
