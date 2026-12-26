(() => {
"use strict";
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s,root=document) => [...root.querySelectorAll(s)];
const MAX_PHOTO = 700_000;
const STORAGE = "dantagle.mision.draft.v1";
const blank = () => ({
  version:1, to:"", from:"", occasion:"Porque sí", theme:"valley", symbol:"✦",
  place:"", memory:"", photo:"", question:"", answer:"", wrong1:"", wrong2:"",
  letter:"", wish:"", step:0
});
const example = {
  ...blank(), to:"Alex", from:"Sam", occasion:"Aniversario", theme:"valley", symbol:"✦",
  place:"La primera escapada juntos", memory:"Llegamos sin un plan y acabamos viendo el atardecer junto al río. Ese día entendí que cualquier lugar se vuelve mi favorito cuando lo comparto contigo.",
  question:"¿Qué hicimos cuando nos sorprendió la lluvia por primera vez?", answer:"Bailamos bajo la lluvia",
  wrong1:"Volvimos corriendo a casa", wrong2:"Entramos a tomar café",
  letter:"Gracias por convertir los días más simples en pequeñas aventuras. No sé exactamente qué nos espera, pero sé que quiero seguir descubriéndolo contigo.",
  wish:"Que sigamos encontrando magia en lo cotidiano."
};
const fields = { to:50, from:50, place:80, memory:500, question:120, answer:80, wrong1:80, wrong2:80, letter:900, wish:120 };
const themes = ["valley","night","dawn"], symbols = ["✦","◇","☾"], occasions = ["Porque sí","Aniversario","Cumpleaños","Una cita","Amistad","Celebración"];
function sanitize(value) {
  const next = blank();
  if (!value || typeof value !== "object") return next;
  for (const [key,max] of Object.entries(fields)) if (typeof value[key] === "string") next[key] = value[key].slice(0,max);
  if (occasions.includes(value.occasion)) next.occasion = value.occasion;
  if (themes.includes(value.theme)) next.theme = value.theme;
  if (symbols.includes(value.symbol)) next.symbol = value.symbol;
  if (typeof value.photo === "string" && value.photo.length<=MAX_PHOTO && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value.photo)) next.photo = value.photo;
  next.step = Math.max(0,Math.min(4, Math.floor(Number(value.step)||0)));
  return next;
}
const stored = () => { try { return sanitize(JSON.parse(localStorage.getItem(STORAGE)||"null")); } catch { return blank(); } };
let draft = stored(), step = draft.step, currentView="landing", gameData=null, gameMode="demo", stage="intro", collected=0, constellation=0, gameAnswers=[], starOrder=[], foundLights=[], timers=[], toastTimer;
const labels = ["Los protagonistas","El universo","El recuerdo","La pista secreta","La sorpresa"];
const themeNames = {valley:"El valle encantado",night:"Bajo las estrellas",dawn:"El horizonte dorado"};
const esc = v => String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const track = (event,extra={}) => {
  // Solo metadatos de interacción, nunca nombres, fotos ni texto personal.
  // No se carga ningún rastreador de terceros en este producto.
  const detail={event,product:"mision",...extra};
  window.dispatchEvent(new CustomEvent("mision:analytics",{detail}));
};
const hasDraft = () => Boolean(draft.to || draft.from || draft.place || draft.memory || draft.question || draft.letter);
function save() {
  draft.step=step;
  try { localStorage.setItem(STORAGE, JSON.stringify(draft)); $("#save-status").textContent="Guardado en este dispositivo"; }
  catch { $("#save-status").textContent="No se pudo guardar; conserva esta pestaña"; }
  $("#resume").hidden = !hasDraft();
}
function toast(msg) {
  clearTimeout(toastTimer); $("#toast").textContent=msg; $("#toast").hidden=false;
  toastTimer=setTimeout(()=>{$("#toast").hidden=true},3000);
}
function clearTimers() { timers.forEach(clearTimeout); timers=[]; }
function later(fn,ms) { timers.push(setTimeout(fn,ms)); }
function show(view) {
  clearTimers(); currentView=view;
  for (const id of ["landing","builder","game","activation"]) $("#"+id).hidden=id!==view;
  $("#resume").hidden=view!=="landing"||!hasDraft();
  $(".top-products").hidden=view!=="landing";
  window.scrollTo({top:0,behavior:"instant"});
}
function startEditor(reset=false) {
  if (reset) {draft=blank();step=0}
  else step=draft.step;
  show("builder"); renderStep(); track("mision_editor_start",{resumed:!reset&&hasDraft()});
}
function valuesProgress(d) {
  return [!!(d.to.trim()&&d.from.trim()),!!d.theme,!!(d.place.trim()&&d.memory.trim()),!!(d.question.trim()&&d.answer.trim()&&d.wrong1.trim()&&d.wrong2.trim()),!!d.letter.trim()];
}
function updateLive() {
  $("#live-visual").dataset.theme=draft.theme;
  $(".live-content .seal").textContent=draft.symbol;
  $("#live-title").textContent=draft.to?"Una misión para "+draft.to:"Una aventura para alguien especial";
  $("#live-occasion").textContent=draft.from?("De "+draft.from+" · "+draft.occasion):draft.occasion;
  $("#live-summary").textContent=draft.place?draft.place:themeNames[draft.theme];
  const progress=valuesProgress(draft);
  $("#live-count").textContent=progress.filter(Boolean).length+"/5";
  $("#live-steps").innerHTML=progress.map(v=>'<i class="'+(v?"complete":"")+'"></i>').join("");
}
function input(name,label,placeholder,optional=false){
  return '<div class="field"><label for="'+name+'">'+label+(optional?' <span class="optional">(opcional)</span>':'')+'</label><input type="text" id="'+name+'" data-field="'+name+'" value="'+esc(draft[name])+'" maxlength="'+fields[name]+'" placeholder="'+esc(placeholder)+'" '+(optional?"":"required")+' autocomplete="off"></div>';
}
function textarea(name,label,placeholder,optional=false){
  return '<div class="field"><label for="'+name+'">'+label+(optional?' <span class="optional">(opcional)</span>':'')+'</label><textarea id="'+name+'" data-field="'+name+'" maxlength="'+fields[name]+'" placeholder="'+esc(placeholder)+'" '+(optional?"":"required")+'>'+esc(draft[name])+'</textarea><div class="field-help"><span>'+(name==="letter"?"Se revelará al final de la aventura.":"")+'</span><span data-counter="'+name+'">'+draft[name].length+'/'+fields[name]+'</span></div></div>';
}
function options(key,items,clazz="option-grid") {
  return '<div class="'+clazz+'">'+items.map(([value,icon,title])=>'<button type="button" class="choice" data-choice="'+key+'" data-value="'+esc(value)+'" aria-pressed="'+(draft[key]===value)+'"><span aria-hidden="true" class="choice-icon">'+icon+'</span>'+esc(title||value)+'</button>').join("")+'</div>';
}
function suggestion(name,text,label) {
 return '<button class="suggestion" type="button" data-suggest="'+name+'" data-text="'+esc(text)+'">'+esc(label||text)+'</button>';
}
const headings=[
  ["Todo comienza con dos nombres.","¿Quién recibirá esta aventura? Cada detalle será parte de su historia."],
  ["Un mundo que les pertenece.","Elige la atmósfera y el símbolo que acompañarán la misión."],
  ["Un recuerdo que no quieres olvidar.","Piensa en un momento que haya significado algo para ustedes. Será el tesoro del primer capítulo."],
  ["Una pista que solo esa persona sabría.","Esconde una pregunta personal en el puente. La respuesta correcta permitirá avanzar."],
  ["Lo que hay al final del camino.","Cuando llegue al observatorio, descubrirá las palabras que elegiste especialmente para esa persona."]
];
function renderStep(){
  $("#step-label").textContent=labels[step];
  $("#step-count").textContent="Paso "+(step+1)+" de 5";
  $("#progress").setAttribute("aria-valuenow",step+1);
  $("#progress-fill").style.width=((step+1)*20)+"%";
  $("#prev").disabled=step===0;
  $("#next").innerHTML=step===4?"Jugar mi vista previa <span>→</span>":"Continuar <span>→</span>";
  $("#wizard-feedback").textContent="";
  let html='<h2 id="step-title" tabindex="-1">'+headings[step][0]+'</h2><p class="step-description">'+headings[step][1]+'</p>';
  if(step===0) {
    html+= '<div class="two-col">'+input("to","Su nombre","Ej. Alex")+input("from","Tu nombre","Ej. Sam")+'</div>';
    html+='<div class="field"><span class="label" id="occasion-label">¿Cuál es la ocasión?</span>'+options("occasion",occasions.map((x,i)=>[x,["✦","♡","☀","◇","✧","✷"][i]]))+'</div>';
    html+='<p class="tiny">Tus datos y fotos se guardan solo en este navegador durante la prueba.</p>';
  } else if(step===1) {
    html+='<div class="field"><span class="label">Escenario de tu aventura</span><div class="worlds">'+[
      ["valley","El valle encantado","Un sendero dorado entre luces, montañas y recuerdos."],
      ["night","Bajo las estrellas","Una noche de descubrimientos en el observatorio."],
      ["dawn","El horizonte dorado","Una travesía cálida, llena de nuevos comienzos."]
    ].map(([id,title,desc])=>'<button type="button" class="world-choice" data-choice="theme" data-value="'+id+'" data-theme="'+id+'" aria-pressed="'+(draft.theme===id)+'"><span><strong>'+title+'</strong><small>'+desc+'</small></span></button>').join("")+'</div></div>';
    html+='<div class="field"><span class="label">Su amuleto</span>'+options("symbol",[["✦","✦","Estrella"],["◇","◇","Cristal"],["☾","☾","Luna"]])+'</div>';
  }else if(step===2) {
    html+=input("place","Nombre del recuerdo","Ej. Nuestra primera escapada");
    html+=textarea("memory","¿Qué pasó ese día?","Ej. Nos perdimos buscando un lugar para comer y terminamos encontrando nuestro lugar favorito.");
    html+='<div class="suggestions">'+suggestion("place","El día que todo empezó")+suggestion("place","Nuestro lugar favorito")+suggestion("place","Una anécdota inolvidable")+'</div>';
    html+='<div class="field photo-field"><span class="label">Fotografía <span class="optional">(opcional)</span></span><input type="file" id="photo" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" aria-label="Subir fotografía"><label for="photo" class="upload">'+(draft.photo?'<img src="'+esc(draft.photo)+'" class="photo-thumb" alt="Fotografía seleccionada"><div><strong>Cambiar fotografía</strong><small>Se revelará al encontrar el recuerdo</small></div>':'<span class="upload-icon">＋</span><div><strong>Añadir una fotografía</strong><small>JPG, PNG, WebP · Puedes seguir sin ella</small></div>')+'</label>'+(draft.photo?'<button class="remove-photo" id="remove-photo" type="button">Quitar foto</button>':'')+'<div class="field-help" id="photo-status">La imagen permanece en este dispositivo.</div></div>';
  }else if(step===3) {
    html+=input("question","Tu pregunta","Ej. ¿Dónde fue nuestra primera cita?");
    html+='<div class="suggestions">'+suggestion("question","¿Dónde nos conocimos?")+suggestion("question","¿Cuál es nuestra comida favorita?")+suggestion("question","¿Qué palabra nos hace reír?")+'</div>';
    html+='<div style="height:8px"></div>'+input("answer","Respuesta correcta","Ej. En una plaza")+ '<div class="two-col">'+input("wrong1","Otra respuesta","Ej. En el cine")+input("wrong2","Otra respuesta","Ej. En un concierto")+'</div>';
    html+='<p class="tiny">El orden de las respuestas cambiará al jugar.</p>';
  }else {
    html+=textarea("letter","Tu dedicatoria","Ej. Gracias por hacer extraordinarias las cosas pequeñas. Esta aventura es solo otra de las muchas que nos quedan por vivir.");
    html+='<div class="suggestions">'+suggestion("letter","Gracias por estar en los días simples, por las risas inesperadas y por todos los recuerdos que todavía nos faltan vivir.","Una idea para empezar")+'</div><div style="height:8px"></div>';
    html+=input("wish","Un deseo para lo que viene","Ej. Que nunca dejemos de explorar.",true);
    html+='<div class="finish-card"><span class="seal">'+esc(draft.symbol)+'</span><div><strong>Tu historia está lista para cobrar vida</strong><p>Prueba el juego y vuelve a editar cualquier detalle antes de terminar.</p></div></div>';
  }
  $("#step-body").innerHTML=html;
  bindStep();updateLive();save();
}
function bindStep(){
  $$("[data-field]",$("#step-body")).forEach(el=>el.addEventListener("input",()=>{
    draft[el.dataset.field]=el.value.slice(0,fields[el.dataset.field]);
    el.removeAttribute("aria-invalid");
    const counter=$('[data-counter="'+el.dataset.field+'"]');if(counter)counter.textContent=el.value.length+"/"+fields[el.dataset.field];
    $("#wizard-feedback").textContent="";updateLive();save();
  }));
  $$("[data-choice]",$("#step-body")).forEach(el=>el.addEventListener("click",()=>{
    draft[el.dataset.choice]=el.dataset.value;
    $$('[data-choice="'+el.dataset.choice+'"]',$("#step-body")).forEach(other=>other.setAttribute("aria-pressed",String(other===el)));
    updateLive();save();
  }));
  $$("[data-suggest]",$("#step-body")).forEach(el=>el.addEventListener("click",()=>{
    const target=$("#"+el.dataset.suggest);
    if(target.value.trim() && !confirm("¿Reemplazar el texto actual por esta idea?"))return;
    target.value=el.dataset.text;target.dispatchEvent(new Event("input"));target.focus();
  }));
  if($("#photo")) $("#photo").addEventListener("change",loadPhoto);
  if($("#remove-photo")) $("#remove-photo").addEventListener("click",()=>{draft.photo="";renderStep();toast("Fotografía eliminada")});
}
async function loadPhoto(e){
  const file=e.target.files?.[0]; if(!file)return;
  const status=$("#photo-status");status.textContent="Preparando tu fotografía…";
  if(file.size>20*1024*1024){status.textContent="Utiliza una fotografía de menos de 20 MB.";e.target.value="";return;}
  let objectUrl;
  try{
    objectUrl=URL.createObjectURL(file);
    const img=new Image();
    await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=objectUrl});
    const scale=Math.min(1,1000/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
    let data=canvas.toDataURL("image/jpeg",.78);
    if(data.length>MAX_PHOTO)data=canvas.toDataURL("image/jpeg",.5);
    if(data.length>MAX_PHOTO)throw Error("Tamaño");
    draft.photo=data;save();renderStep();toast("Fotografía lista");
  }catch{status.textContent="No pudimos abrir esta foto. Prueba con JPG, PNG o WebP.";e.target.value="";}
  finally{if(objectUrl)URL.revokeObjectURL(objectUrl)}
}
const required=[["to","from"],[],["place","memory"],["question","answer","wrong1","wrong2"],["letter"]];
function validate(){
  for(const key of required[step])if(!draft[key].trim()){
    const el=$("#"+key);el.setAttribute("aria-invalid","true");el.focus();$("#wizard-feedback").textContent="Completa este detalle para continuar.";return false;
  }
  if(step===3&&new Set([draft.answer,draft.wrong1,draft.wrong2].map(s=>s.trim().toLocaleLowerCase())).size!==3){
    $("#wrong1").focus();$("#wizard-feedback").textContent="Las tres respuestas deben ser distintas.";return false;
  }
  return true;
}
function nextStep(){
  if(!validate())return;
  track("mision_step_completed",{step:step+1});
  if(step===4){save();startGame(draft,"preview");return}
  step++;renderStep();window.scrollTo({top:0,behavior:"instant"});$("#step-title").focus({preventScroll:true});
}
function previousStep(){if(step>0){step--;renderStep();window.scrollTo({top:0,behavior:"instant"});$("#step-title").focus({preventScroll:true})}}
function startGame(data,mode){
  gameData=sanitize(data);gameMode=mode;
  stage="intro";collected=0;constellation=0;foundLights=[];starOrder=[0,1,2];
  for(let i=starOrder.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[starOrder[i],starOrder[j]]=[starOrder[j],starOrder[i]];}
  gameAnswers=[{text:gameData.answer,correct:true},{text:gameData.wrong1,correct:false},{text:gameData.wrong2,correct:false}];
  for(let i=gameAnswers.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[gameAnswers[i],gameAnswers[j]]=[gameAnswers[j],gameAnswers[i]]}
  show("game");track("mision_preview_started",{mode});renderGame();
}
function panel(kicker,title,body,button,action,extra=""){
  return '<div class="game-panel"><span class="seal">'+esc(gameData.symbol)+'</span><div class="eyebrow">'+esc(kicker)+'</div><h2 tabindex="-1" id="game-title">'+esc(title)+'</h2><p>'+esc(body)+'</p>'+extra+(button?'<button type="button" class="primary" data-action="'+action+'">'+esc(button)+' <span>→</span></button>':'')+'</div>';
}
function setMap(current){
  const parts=[["✦","Valle"],["◇","Puente"],["☾","Observatorio"]];
  $("#map-progress").innerHTML=parts.map(([symbol,label],i)=>(i?'<span class="map-divider" aria-hidden="true"></span>':'')+'<span class="map-step '+(i<=current?"active":"")+'"><span class="map-dot">'+(i<current?"✓":symbol)+'</span>'+label+'</span>').join("");
}
function syncGameProgress() {
  $("#game-mode").textContent=gameMode==="demo"?"Ejemplo jugable":"Tu vista previa";
  $("#game-progress").textContent=stage==="stars"?"✧ "+constellation+"/3":(stage==="intro"||stage==="collect"?"✦ "+collected+"/3":stage==="reward"?"✓ Misión completada":"✦ 3/3");
}
function renderGame(){
  clearTimers();
  const d=gameData, content=$("#game-content"), background=$("#game-background"), bottom=$("#game-bottom"), hotspots=$("#hotspots"),feedback=$("#game-feedback");
  content.className="game-content";background.className="game-background";hotspots.innerHTML="";bottom.innerHTML="";feedback.textContent="";syncGameProgress();
  const scenery=(d.theme==="night"?" night":d.theme==="dawn"?" dawn":"");
  if(stage==="intro"){
    background.className="game-background"+scenery;
    setMap(0);
    content.innerHTML=panel("El valle de los recuerdos",d.to+" y una misión secreta","Alguien ha escondido tres luces en este mundo. Cada una guarda un pedacito de su historia. ¿Las encontramos?","Comenzar aventura","collect",
    '<p class="mini">Una misión preparada por '+esc(d.from)+'</p>');
    bottom.innerHTML='<p>Explora a tu ritmo. Puedes tocar las luces directamente.</p>';
  }else if(stage==="collect"){
    background.className="game-background"+scenery;
    setMap(0);
    content.className+=" top";content.innerHTML='<h2 id="game-title">Encuentra las tres luces</h2><p>Un recuerdo espera detrás de cada destello.</p>';
    let coords=[[22,59],[57,46],[81,67]];
    hotspots.innerHTML='<div class="traveler" id="traveler" aria-hidden="true" style="left:11%;top:82%"><span>'+esc(d.symbol)+'</span></div>'+coords.map(([x,y],i)=>'<button class="hotspot" data-light="'+i+'" style="left:'+x+'%;top:'+y+'%" aria-label="Descubrir luz '+(i+1)+'">'+esc(d.symbol)+'</button>').join("");
    bottom.innerHTML='<p id="collect-instruction">Toca una luz para descubrir una parte del recuerdo.</p>';
  }else if(stage==="memory"){
    setMap(0);
    const photo=d.photo?'<img class="memory-photo" alt="Fotografía del recuerdo" src="'+esc(d.photo)+'">':"";
    content.innerHTML='<div class="game-panel"><span class="seal">'+esc(d.symbol)+'</span><div class="eyebrow">Recuerdo encontrado</div><h2 id="game-title" class="memory-title">'+esc(d.place)+'</h2><p class="memory-note">'+esc(d.memory)+'</p>'+photo+'<button class="primary" data-action="quiz">Cruzar el puente <span>→</span></button></div>';
    bottom.innerHTML='<p>Encontraste un recuerdo que solo ustedes conocen.</p>';
  }else if(stage==="quiz"){
    background.className="game-background bridge";
    setMap(1);
    content.innerHTML='<div class="game-panel"><div class="eyebrow">El puente secreto</div><h2 id="game-title" style="font-size:clamp(27px,3.8vw,43px)">'+esc(d.question)+'</h2><div class="quiz-grid">'+gameAnswers.map((a,i)=>'<button class="quiz-choice" data-answer="'+i+'">'+esc(a.text)+'</button>').join("")+'</div><p class="quiz-feedback" id="quiz-feedback" aria-live="polite">Elige la respuesta correcta.</p></div>';
    bottom.innerHTML='<p>La respuesta está en su historia. Puedes volver a intentarlo.</p>';
  }else if(stage==="stars"){
    background.className="game-background final";
    setMap(2);
    content.className+=" top";content.innerHTML='<h2 id="game-title">Enciende la constelación</h2><p>Conecta los amuletos siguiendo este orden.</p><div class="constellation-code" aria-label="Orden de los amuletos">'+starOrder.map(i=>'<span>'+["✦","◇","☾"][i]+'</span>').join('<b>→</b>')+'</div>';
    let coords=[[22,69],[50,43],[78,64]];
    hotspots.innerHTML=coords.map(([x,y],i)=>'<button class="hotspot" data-star="'+i+'" style="left:'+x+'%;top:'+y+'%" aria-label="Amuleto '+["estrella","cristal","luna"][i]+'">'+["✦","◇","☾"][i]+'</button>').join("");
    bottom.innerHTML='<p>Sigue la secuencia luminosa. El cielo conectará sus recuerdos.</p>';
  }else if(stage==="reward"){
    background.className="game-background final";
    setMap(2);
    content.innerHTML='<div class="game-panel"><span class="seal">'+esc(d.symbol)+'</span><div class="eyebrow">Mensaje de '+esc(d.from)+'</div><h2 id="game-title">Para '+esc(d.to)+'</h2><p class="memory-note">'+esc(d.letter)+'</p>'+(d.wish?'<p class="mini" style="color:#f3d99d">✦ '+esc(d.wish)+'</p>':"")+'</div>';
    bottom.innerHTML='<p>'+ (gameMode==="demo"?"Esta era una historia de ejemplo. La tuya puede ser completamente diferente.":"Así verá el final quien juegue tu misión. Puedes volver a modificarlo.")+'</p><button class="primary" data-action="finish">'+(gameMode==="demo"?"Crear mi propia misión":"Continuar a la activación")+' <span>→</span></button>';
    track("mision_preview_completed",{mode:gameMode});
  }
}
function moveTo(stageName){stage=stageName;renderGame();const h=$("#game-title");if(h){h.setAttribute("tabindex","-1");h.focus({preventScroll:true})}}
function showActivation(){
  show("activation");
  track("mision_activation_view");
  const d=gameData;
  $("#activation").innerHTML='<div class="activation-grid"><div class="activation-cover"><div class="live-visual" data-theme="'+esc(d.theme)+'"><div class="live-shade"></div><div class="live-content"><span class="seal">'+esc(d.symbol)+'</span><div>Una misión para '+esc(d.to)+'</div><small>De '+esc(d.from)+' · '+esc(d.occasion)+'</small></div></div><div class="activation-summary"><h3>Tu aventura ya existe.</h3><p>La diseñaste tú, y la acabas de jugar. Puedes guardarla en este dispositivo y volver a editarla cuando quieras.</p></div></div><div class="activation-card"><div class="eyebrow">Tu misión personalizada</div><h1>Un regalo que nadie más podría crear.</h1><p>La edición completa está diseñada para compartir tu aventura sin que quien la recibe tenga que crear una cuenta.</p><div class="big-price">US$19,90 <small>precio propuesto</small></div><ul class="benefits"><li>Una aventura de tres capítulos con sus recuerdos</li><li>Tu pista secreta, fotografía y dedicatoria</li><li>Enlace y código QR para entregar la misión (por habilitar)</li><li>Pago único, sin suscripciones</li></ul><div class="honest"><strong>La activación de pago aún no está disponible.</strong><br>No se ha realizado ningún cobro. Puedes guardar el borrador o jugarlo otra vez de forma gratuita.</div><div class="activation-actions"><button id="save-activation" class="primary">Guardar mi misión <span>↓</span></button><button id="edit-activation" class="secondary">Volver a editar</button><button id="replay-activation" class="secondary">Jugar otra vez</button></div></div></div>';
  $("#save-activation").addEventListener("click",()=>{save();exportDraft();track("mision_draft_export");});
  $("#edit-activation").addEventListener("click",()=>{step=4;draft.step=step;startEditor(false)});
  $("#replay-activation").addEventListener("click",()=>startGame(draft,"preview"));
}
function exportDraft(){
  const blob=new Blob([JSON.stringify(draft,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download="mi-mision-borrador.json";document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast("Borrador descargado. Guárdalo de forma privada.");
}
function gameClick(e){
  const target=e.target.closest("button");if(!target||target.disabled)return;
  const action=target.dataset.action;
  if(action==="collect"||action==="quiz")return moveTo(action);
  if(action==="finish"){if(gameMode==="demo"){startEditor(!hasDraft());return}showActivation();return}
  if(target.hasAttribute("data-light")&&stage==="collect"){
    const traveler=$("#traveler");
    if(traveler){traveler.style.left=target.style.left;traveler.style.top=target.style.top}
    const x=target.style.left,y=target.style.top;
    const flash=document.createElement("span");flash.className="light-flash";flash.style.left=x;flash.style.top=y;$("#hotspots").append(flash);later(()=>flash.remove(),1100);
    target.classList.add("collected");target.disabled=true;foundLights.push(Number(target.dataset.light));collected++;syncGameProgress();
    const words=gameData.memory.trim().split(/\s+/), n=Math.max(1,Math.ceil(words.length/3));
    const fragment=words.slice((collected-1)*n,collected*n).join(" ");
    $("#game-feedback").textContent=fragment?"“"+fragment+(collected<3?"…":"")+"”":"Un fragmento de "+gameData.place;
    track("mision_light_found",{mode:gameMode,count:collected});
    if(collected===3)later(()=>moveTo("memory"),800);
    else {const next=$(".hotspot:not(.collected)",$("#hotspots"));if(next&&e.detail===0)next.focus()}
    return;
  }
  if(target.hasAttribute("data-answer")&&stage==="quiz"){
    const value=gameAnswers[Number(target.dataset.answer)];
    if(!value)return;
    if(value.correct){
      target.classList.add("good");$("#quiz-feedback").textContent="¡Exacto! El camino se abre.";
      $$(".quiz-choice",$("#game-content")).forEach(x=>x.disabled=true);track("mision_quiz_solved",{mode:gameMode});
      later(()=>moveTo("stars"),950);
    }else{
      target.classList.add("wrong");target.disabled=true;$("#quiz-feedback").textContent="Casi. Prueba con otra respuesta.";
      const next=$(".quiz-choice:not([disabled])",$("#game-content"));if(next&&e.detail===0)next.focus();
    }
    return;
  }
  if(target.hasAttribute("data-star")&&stage==="stars"){
    const id=Number(target.dataset.star), expected=starOrder[constellation];
    if(id!==expected){$("#game-feedback").textContent="Busca el amuleto "+["✦","◇","☾"][expected]+" que sigue en la secuencia.";return}
    if(constellation>0){
      const previous=$('[data-star="'+starOrder[constellation-1]+'"]');
      const area=$("#hotspots"), bounds=area.getBoundingClientRect();
      const number=v=>parseFloat(v)/100;
      const x1=number(previous.style.left)*bounds.width,y1=number(previous.style.top)*bounds.height;
      const x2=number(target.style.left)*bounds.width,y2=number(target.style.top)*bounds.height;
      const line=document.createElement("span");line.className="constellation-line";
      line.style.left=x1+"px";line.style.top=y1+"px";line.style.width=Math.hypot(x2-x1,y2-y1)+"px";line.style.transform="rotate("+Math.atan2(y2-y1,x2-x1)+"rad)";area.prepend(line);
    }
    target.classList.add("lit");target.disabled=true;constellation++;syncGameProgress();
    const code=$$(".constellation-code span");for(let i=0;i<constellation;i++)code[i].classList.add("lit");
    $("#game-feedback").textContent=constellation===3?"La constelación está completa.":"Amuleto "+constellation+" encendido.";
    if(constellation===3)later(()=>moveTo("reward"),1050);else if(e.detail===0){const next=$('[data-star="'+starOrder[constellation]+'"]');if(next)next.focus()}
  }
}
$("#start").addEventListener("click",()=>startEditor(!hasDraft()));
$("#start-bottom").addEventListener("click",()=>startEditor(!hasDraft()));
$("#resume").addEventListener("click",()=>startEditor(false));
$("#demo").addEventListener("click",()=>startGame(example,"demo"));
$("#leave-editor").addEventListener("click",()=>{save();show("landing")});
$("#next").addEventListener("click",nextStep);
$("#prev").addEventListener("click",previousStep);
$("#game-exit").addEventListener("click",()=>{if(gameMode==="demo")show("landing");else startEditor(false)});
$("#game").addEventListener("click",gameClick);
if(hasDraft())$("#resume").hidden=false;
const footer=$(".site-footer");
const deleteDraft=document.createElement("button");deleteDraft.type="button";deleteDraft.className="quiet";deleteDraft.textContent="Borrar borrador";
deleteDraft.addEventListener("click",()=>{if(!hasDraft()){toast("No tienes un borrador guardado.");return}if(!confirm("¿Eliminar tu misión guardada de este dispositivo? Esta acción no se puede deshacer."))return;try{localStorage.removeItem(STORAGE)}catch{}draft=blank();step=0;$("#resume").hidden=true;toast("Borrador eliminado.")});footer.append(deleteDraft);
const restore=document.createElement("button");restore.type="button";restore.className="quiet";restore.textContent="Importar borrador";
const restoreInput=document.createElement("input");restoreInput.type="file";restoreInput.accept=".json,application/json";restoreInput.hidden=true;footer.append(restore,restoreInput);
restore.addEventListener("click",()=>restoreInput.click());
restoreInput.addEventListener("change",async()=>{
  const f=restoreInput.files?.[0];if(!f)return;
  try{if(f.size>2*1024*1024)throw Error();const raw=JSON.parse(await f.text());if(raw.version!==1||typeof raw.to!=="string")throw Error();if(hasDraft()&&!confirm("¿Reemplazar el borrador guardado en este dispositivo?"))return;draft=sanitize(raw);step=draft.step;startEditor(false);toast("Borrador recuperado");}
  catch{toast("Este archivo no es un borrador válido de MISIÓN.")}
  finally{restoreInput.value=""}
});
const launch=new URLSearchParams(location.search);
if(launch.get("crear")==="1")startEditor(!hasDraft());
else if(launch.get("demo")==="1")startGame(example,"demo");
})();
