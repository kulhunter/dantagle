(() => {
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],{esc,render,presets,generic}=PrintStudio;
const slug=document.body.dataset.product,product=TALLER[slug];if(!product)return;
document.body.dataset.accent=product.color;
const API="/api/checkout/v1",DRAFT_KEY="dantagle.print.v1."+slug,ORDER_KEY="dantagle.order.v1."+slug;
const validToken=s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
// Drafts are scoped to this tab; never persist authentication or recovery codes.
let legacyCode="";
try{legacyCode=localStorage.getItem(ORDER_KEY)||"";localStorage.removeItem(ORDER_KEY);
 const previous=localStorage.getItem(DRAFT_KEY);if(previous&&!sessionStorage.getItem(DRAFT_KEY))sessionStorage.setItem(DRAFT_KEY,previous);localStorage.removeItem(DRAFT_KEY)}catch{}
const storage=(key,value)=>{try{if(value!==undefined)sessionStorage.setItem(key,value);return sessionStorage.getItem(key)||""}catch{return ""}};
let currentOrder="";
let d=Object.fromEntries(product.fields.map(([k,_,val])=>[k,val]));d.theme="classic";d.places=[...(presets[d.comuna]||generic)];d.version=1;
try{const saved=JSON.parse(storage(DRAFT_KEY));if(saved?.version===1){for(const [k,_,val,type,max] of product.fields){if(typeof saved[k]==="string"&&saved[k].length<=(typeof max==="number"?max:150)&&(type!=="select"||max.includes(saved[k])))d[k]=saved[k]}if(["classic","midnight","modern"].includes(saved.theme))d.theme=saved.theme;if(Array.isArray(saved.places)&&saved.places.length===12&&saved.places.every(p=>typeof p==="string"&&p.length<=50))d.places=saved.places;}}catch{}
if(product.kind==="board"){
 const chosen=document.body.dataset.comuna||new URLSearchParams(location.search).get("comuna");
 if(chosen&&chosen.length<=45){const matching=(window.CHILE_COMUNAS||[]).find(x=>x.toLocaleLowerCase()===chosen.toLocaleLowerCase())||chosen;if(d.comuna!==matching){d.comuna=matching;d.places=[...(presets[matching]||generic)];}}
}
let pages=[],current=0,paid=false,rendering=false,config=null,statusSerial=0;
function save(){if(!paid)storage(DRAFT_KEY,JSON.stringify(d))}
function formatPrice(n){return "$"+Number(n).toLocaleString("es-CL")}
function view(mode){$("#app").hidden=mode!=="app";$("#status-view").hidden=mode!=="status";window.scrollTo({top:0,behavior:"smooth"})}
function updateSize(el){if(!el)return;el.style.setProperty("--scale",el.clientWidth/(215.9*96/25.4))}
function preview(el,html,watermark=true){if(!el)return;el.innerHTML=html;el.classList.toggle("locked",watermark);updateSize(el);}
const ro=new ResizeObserver(es=>es.forEach(e=>updateSize(e.target)));document.querySelectorAll(".preview-page").forEach(el=>ro.observe(el));
function assembled(target,pages,watermark=true){
 const tpl=document.createElement("template");tpl.innerHTML=pages.slice(0,4).join("");
 const quadrants=[...tpl.content.querySelectorAll(".board-part")];
 const cells=quadrants.map(q=>[...q.children].map(c=>c.outerHTML));
 const all=[...cells[0].slice(0,3),...cells[1].slice(0,3),...cells[0].slice(3),...cells[1].slice(3),...cells[2].slice(0,3),...cells[3].slice(0,3),...cells[2].slice(3),...cells[3].slice(3)];
 target.classList.add("assembled-preview");target.classList.toggle("locked",watermark);
 target.innerHTML='<div class="board-display-title"><span>'+esc(product.title)+'</span><strong>'+esc(d.comuna)+'</strong><small>'+esc(d.edition)+'</small></div><div class="full-board">'+all.join("")+'</div><div class="board-display-foot"><span>24 CASILLAS · 12 LUGARES</span><span>✦ 2–4 JUGADORES</span></div>';
 }
 function refresh(){
 pages=render(product.kind,d);current=Math.min(current,pages.length-1);
 if(product.kind.startsWith("board"))assembled($("#hero-sample"),pages,!paid);else preview($("#hero-sample"),pages[0],!paid);preview($("#live-sample"),pages[current],!paid);
 $("#page-count").textContent="Hoja "+(current+1)+" de "+pages.length;
 $("#page-caption").textContent=paid?"Archivo activado: listo para imprimir.":"Vista previa personalizada · No se ha realizado ningún cobro.";
 $("#thumbs").innerHTML=pages.map((_,i)=>'<button type="button" data-page="'+i+'" aria-current="'+(i===current)+'">'+(i+1)+'</button>').join("");
 $("#prev-page").disabled=current===0;$("#next-page").disabled=current===pages.length-1;
 if(paid)$("#print-area").innerHTML=pages.join("");
}
function schedule(){save();if(!rendering){rendering=true;requestAnimationFrame(()=>{rendering=false;refresh()})}}
function fields(){
 $("#fields").innerHTML=product.fields.map(([k,label,val,type,max])=>{
 const common='id="field-'+k+'" data-key="'+k+'" '+(k==='rsvp'?'':'required');
 if(type==="select")return '<div class="field"><label for="field-'+k+'">'+esc(label)+'</label><select '+common+'>'+max.map(x=>'<option '+(x===d[k]?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select></div>';
 if(type==="commune")return '<div class="field"><label for="field-'+k+'">'+esc(label)+'</label><input '+common+' type="text" maxlength="'+max+'" list="comunas-list" value="'+esc(d[k])+'" autocomplete="off"><small>Elige una de las 346 comunas o escribe el nombre que quieras.</small><datalist id="comunas-list">'+(window.CHILE_COMUNAS||[]).map(x=>'<option value="'+esc(x)+'">').join("")+'</datalist></div>';
 return '<div class="field"><label for="field-'+k+'">'+esc(label)+'</label>'+(type==="textarea"?'<textarea '+common+' maxlength="'+max+'">'+esc(d[k])+'</textarea>':'<input '+common+' type="text" maxlength="'+max+'" value="'+esc(d[k])+'">')+'</div>';
 }).join("");
 if(product.kind.startsWith("board")){
 $("#board-fields").innerHTML='<div class="section-label">Tus 12 lugares</div><div class="place-note" id="place-note"></div><div class="places" id="places"></div><button type="button" class="outline" id="reset-places" style="width:100%;margin-top:9px">Usar lugares sugeridos</button>';
 placeFields();$("#reset-places").onclick=()=>{if(!confirm("¿Reemplazar los nombres personalizados con las sugerencias?"))return;d.places=[...(presets[d.comuna]||generic)];placeFields();schedule()};
 }
 $("#fields").addEventListener("input",e=>{const k=e.target.dataset.key;if(k){d[k]=e.target.value;schedule()}});
 $("#fields").addEventListener("change",e=>{if(e.target.dataset.key==="comuna"){if(presets[d.comuna]){d.places=[...presets[d.comuna]];placeFields();schedule()}else{d.places=[...generic];placeFields();schedule()}}});
 $("#places")?.addEventListener("input",e=>{if(e.target.dataset.place!==undefined){d.places[+e.target.dataset.place]=e.target.value;schedule()}});
 $("#styles").hidden=product.kind.startsWith("board");
 $("#styles").innerHTML='<div class="section-label">Estilo</div><div class="styles">'+[["classic","Clásico"],["midnight","Nocturno"],["modern","Botánico"]].map(([k,t])=>'<button type="button" class="style-button" data-theme="'+k+'" aria-pressed="'+(d.theme===k)+'"><span class="swatch '+k+'"></span>'+t+'</button>').join("")+'</div>';
 $("#styles").onclick=e=>{const b=e.target.closest("[data-theme]");if(!b)return;d.theme=b.dataset.theme;$$("[data-theme]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));schedule()};
}
function placeFields(){
 $("#place-note").textContent=product.kind==="board-personal"?"Reemplaza las sugerencias por lugares de su historia: su casa, su mesa favorita, un recuerdo o un sitio imaginario.":presets[d.comuna]?"La edición incluye lugares conocidos de "+d.comuna+". Puedes reemplazar todos por tus favoritos.":"Personaliza lugares de tu barrio. Estas son categorías sugeridas, no lugares verificados.";
 $("#places").innerHTML=d.places.map((x,i)=>'<div class="place-row"><b>'+String(i+1).padStart(2,"0")+'</b><input required maxlength="50" data-place="'+i+'" aria-label="Lugar '+(i+1)+'" value="'+esc(x)+'"></div>').join("");
}
function fillPage(){
 $("#prod-title").textContent=product.title;$("#hero-h1").textContent=document.body.dataset.comuna?"Tu comuna de "+document.body.dataset.comuna+", hecha juego.":product.subtitle;$("#hero-desc").textContent=product.desc;$("#hero-price").textContent=formatPrice(product.price);$("#hero-action").textContent=product.action+" →";$("#hero-size").textContent=product.pages+" · Tamaño carta";$("#features").innerHTML=product.features.map(x=>'<div><i>✦</i>'+esc(x)+'</div>').join("");
 $("#editor-heading").textContent=product.kind.startsWith("board")?product.kind==="board-personal"?"Su propio mundo de juego":"Tu barrio, tus reglas":product.kind==="invite"?"Los detalles de tu celebración":product.kind==="story"?"Su propia aventura":"Que sea solo de ustedes";
 $("#checkout-title").textContent="Activa tu "+(product.kind.startsWith("board")?"tablero":product.kind==="invite"?"invitación":product.kind==="story"?"cuento":"baraja");
 $("#checkout-info").textContent=formatPrice(product.price)+" CLP · Pago único · "+product.pages+" · Archivo imprimible.";
 fields();refresh();
 $("#hero-action").onclick=()=>$("#editor").scrollIntoView({behavior:"smooth",block:"start"});
 $("#thumbs").onclick=e=>{const b=e.target.closest("[data-page]");if(b){current=+b.dataset.page;refresh()}};
 $("#prev-page").onclick=()=>{current=Math.max(0,current-1);refresh()};
 $("#next-page").onclick=()=>{current=Math.min(pages.length-1,current+1);refresh()};
 $("#sample-print").onclick=async()=>{
  $("#print-area").innerHTML=pages[current];
  document.body.classList.add("sample-print-authorized");
  await document.fonts.ready;await Promise.all([...$("#print-area").querySelectorAll("img")].map(i=>i.decode().catch(()=>{})));
  window.print();
 };
 window.addEventListener("afterprint",()=>{document.body.classList.remove("sample-print-authorized");if(!paid)$("#print-area").innerHTML=""});

 $("#review").onclick=()=>{if(!$("#edit-form").reportValidity())return;if(product.kind.startsWith("board")&&new Set(d.places.map(x=>x.trim().toLowerCase())).size!==12){$("#editor-error").textContent="Los 12 lugares deben ser distintos.";return}$("#editor-error").textContent="";$("#checkout").hidden=false;$("#checkout").scrollIntoView({behavior:"smooth",block:"start"});setupCheckout()};
 $("#recover").onclick=()=>showPayment();
}
async function call(path,data){const r=await fetch(API+path,{method:data?"POST":"GET",cache:"no-store",credentials:"same-origin",...(data?{headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}:{})});let v;try{v=await r.json()}catch{throw Error("La pasarela no está disponible todavía.")}if(!r.ok)throw Error(v.error||"No pudimos completar la solicitud.");return v}

const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
function openFlow(url){let u=new URL(url);if(u.protocol!=="https:"||!(u.hostname==="flow.cl"||u.hostname.endsWith(".flow.cl")))throw Error("Enlace de pago inválido");location.assign(u.href)}
async function setupCheckout(){
 const el=$("#payment-form");el.innerHTML='<p class="status">Comprobando la disponibilidad de Flow…</p>';
 try{config=await call("/config?product="+slug)}catch{config=null}
 if(!config?.enabled||config.amount!==product.price){el.innerHTML='<p class="status"><b>La venta todavía no está habilitada.</b> La vista previa y la personalización son gratuitas. No se realiza ningún cobro.</p>'+(true?'<button id="check-old" class="outline" type="button">Recuperar mi pedido</button>':"");$("#check-old")?.addEventListener("click",()=>showPayment());return;}
 let old;try{old=await call("/status",{product:slug})}catch{}
 if(!old||["pending","creating","create_uncertain","environment_mismatch"].includes(old.status)){el.innerHTML='<p class="status">Revisa el estado del pedido antes de continuar.</p><button id="check-old" class="outline" type="button">Revisar pedido</button>';$("#check-old").onclick=()=>showPayment();return}
 el.innerHTML=(config.mode==="sandbox"?'<p class="status">Modo de prueba: no se realizará un cobro real.</p>':"")+'<form class="checkout-form" id="pay-form"><div class="field"><label for="email">Correo electrónico</label><input id="email" type="email" required maxlength="254" autocomplete="email" placeholder="tu@correo.cl"></div><label class="checkout-consent"><input type="checkbox" id="consent" required><span>Tengo derecho a usar este contenido y autorizo guardar mi personalización para recuperar el producto durante 12 meses. Acepto las <a href="/taller/condiciones.html" target="_blank" rel="noopener">condiciones de entrega</a>.</span></label><button class="primary" id="pay" type="submit">'+(config.mode==="sandbox"?"Probar pago en Flow":"Pagar "+formatPrice(product.price)+" y obtener mi archivo")+' →</button><p class="micro">Pago protegido por Flow. No guardamos datos de tarjetas.</p><p id="pay-error" role="status"></p></form>';
 $("#pay-form").onsubmit=async e=>{
  e.preventDefault();if(!$("#edit-form").reportValidity())return;
  if(old?.status==="paid"&&!confirm("Guarda el enlace o código de tu compra anterior antes de crear otra. ¿Continuar?"))return;
  const r=token();
  $("#pay").disabled=true;$("#pay").textContent="Preparando tu pedido…";
  try{await call("/session",{});const v=await call("/orders",{product:slug,receipt:r,email:$("#email").value,consent:$("#consent").checked,gift:d});currentOrder=v.orderId||"";if(v.status==="pending"&&v.checkoutUrl){openFlow(v.checkoutUrl);return}showPayment()}catch{showPayment()}
 };
}
function statusPanel(title,body){view("status");$("#status-view").innerHTML='<div class="status-panel"><div class="eyebrow">'+esc(product.title)+'</div><h1>'+esc(title)+'</h1>'+body+'</div>'}
function recovery(r){return validToken(r)?'<details><summary>Código de recuperación privado</summary><p class="micro">Guárdalo para recuperar tu archivo desde cualquier dispositivo.</p><input readonly id="receipt-code" value="'+esc(r)+'"><button class="outline" id="copy-receipt">Copiar código</button></details>':""}
function copy(btn,v){$(btn)?.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(v);$(btn).textContent="Copiado ✓"}catch{const input=$(btn).previousElementSibling;if(input?.select)input.select()}})}
function recoveryForm(message=""){
 statusPanel("Recupera tu archivo",'<p>'+esc(message||"Escribe el código privado de recuperación de tu pedido.")+'</p><form id="recovery-form" class="checkout-form"><input id="recover-input" required autocomplete="off" pattern="[a-f0-9]{64}" maxlength="64" placeholder="Código de recuperación"><button class="primary">Consultar pedido →</button><p role="status" id="recovery-error"></p></form><a class="outline" href="./">Volver al editor</a>');
 if(validToken(legacyCode))$("#recover-input").value=legacyCode;
 $("#recovery-form").onsubmit=async e=>{e.preventDefault();const code=$("#recover-input").value.trim();const button=e.target.querySelector("button");button.disabled=true;try{await call("/session",{});const v=await call("/recover",{receipt:code,product:slug});currentOrder=v.orderId||"";legacyCode="";showPayment()}catch(err){$("#recovery-error").textContent=err.message;button.disabled=false}};
}
function showPayment(){
 history.replaceState(null,"",location.pathname+"#pago");const serial=++statusSerial;
 statusPanel("Verificando el pago",'<p>Consultando el estado de tu pedido…</p>');
 let count=0;
 const check=async()=>{
 let v;try{v=await call("/status",{product:slug,...(currentOrder?{orderId:currentOrder}:{})})}catch{}
 if(serial!==statusSerial)return;
 if(v?.status==="not_found"){recoveryForm();return}
 const r=v?.recoveryCode||"";
 if(v?.orderId)currentOrder=v.orderId;
 if(v?.status==="paid"){
 statusPanel("¡Tu archivo está listo!",(v.mode==="sandbox"?'<p class="status">Pedido de prueba; no es una compra real.</p>':"")+'<p>El pago fue confirmado. Descarga tu PDF desde tu enlace privado.</p>'+(v.url?'<input readonly id="gift-url" value="'+esc(v.url)+'"><button class="outline" id="copy-link">Copiar enlace</button><a class="primary" href="'+esc(v.url)+'">Abrir mi PDF →</a><button class="outline" id="revoke">Desactivar enlace</button>':'<p>El enlace está desactivado.</p>')+'<button class="outline" id="rotate">Generar un nuevo enlace</button><button class="outline" id="other-code">Consultar otro pedido</button>'+recovery(r));copy("#copy-link",v.url);copy("#copy-receipt",r);$("#other-code").onclick=()=>{++statusSerial;currentOrder="";recoveryForm()};
 for(const [id,action] of [["#rotate","rotate"],["#revoke","revoke"]])$(id)?.addEventListener("click",async()=>{if(!confirm("El enlace anterior dejará de funcionar. ¿Continuar?"))return;try{await call("/share",{orderId:v.orderId,action});showPayment()}catch(err){alert(err.message)}});return;
 }
 if(v&&["pending","creating"].includes(v.status)){statusPanel("Esperando confirmación",'<p>Flow todavía no confirma el pago. Si ya pagaste, no vuelvas a pagar.</p>'+(v.checkoutUrl?'<button class="outline" id="resume-pay">Regresar a Flow</button>':"")+'<button class="primary" id="refresh-status">Actualizar estado</button>'+recovery(r));$("#resume-pay")?.addEventListener("click",()=>openFlow(v.checkoutUrl));$("#refresh-status").onclick=()=>showPayment();copy("#copy-receipt",r);if(count++<20)setTimeout(check,15000);return}
 const messages={rejected:"Pago rechazado",canceled:"Pago cancelado",expired:"Este archivo ha vencido",create_uncertain:"Tu pedido requiere revisión",environment_mismatch:"El pedido pertenece a otro entorno",revoked:"El pedido fue desactivado"};
 statusPanel(messages[v?.status]||"No pudimos comprobar el pago",'<p>No se ha habilitado la entrega. No repitas un pago sin verificar el pedido.</p><button class="primary" id="refresh-status">Consultar de nuevo</button><button class="outline" id="other-code">Consultar otro código</button><a class="outline" href="./">Volver al editor</a>'+recovery(r));$("#refresh-status").onclick=()=>showPayment();$("#other-code").onclick=()=>{++statusSerial;currentOrder="";recoveryForm()};copy("#copy-receipt",r);
 };check();
}
async function openGift(id){
 const serial=++statusSerial;statusPanel("Preparando tu archivo",'<p>Verificando tu enlace privado…</p>');
 try{if(!validToken(id))throw Error();const v=await call("/gift",{giftId:id});if(serial!==statusSerial)return;if(v.product!==slug)throw Error();
 statusPanel("Hecho especialmente para ti.",'<p>'+esc(product.title)+' · '+esc(product.pages)+' · tamaño carta.</p>'+(v.mode==="sandbox"?'<p class="status">Archivo de prueba de Flow.</p>':"")+'<button class="primary" id="download">Descargar PDF completo →</button><p id="download-status" role="status" class="micro">El archivo se genera de forma privada. En la primera descarga puede tardar unos segundos.</p><a class="outline" href="./">Crear otro producto</a>');
 $("#download").onclick=async()=>{const b=$("#download"),note=$("#download-status");b.disabled=true;note.textContent="Preparando tu PDF…";try{
 const r=await fetch(API+"/download",{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify({giftId:id})});
 if(!r.ok||!r.headers.get("content-type")?.includes("application/pdf"))throw Error((await r.json().catch(()=>({}))).error||"No pudimos preparar el archivo.");
 const url=URL.createObjectURL(await r.blob()),a=document.createElement("a");a.href=url;a.download="dantagle-"+slug+".pdf";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);note.textContent="PDF listo. Imprime en hojas carta al 100%.";
 }catch(e){note.textContent=e.message}finally{b.disabled=false}};
 }catch{statusPanel("No pudimos abrir el archivo",'<p>Comprueba que el enlace sea correcto o que la compra esté confirmada.</p><a class="outline" href="./">Volver al editor</a>')}
}
fillPage();
const route=()=>{if(location.hash==="#pago")showPayment();else if(location.hash.startsWith("#regalo="))openGift(location.hash.slice(8))};window.addEventListener("hashchange",route);route();
})();
