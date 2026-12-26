const KEY = 'dt-aventura-piloto-v1';
const ZERO = () => Object.create(null);
const permitted = new Set(['demo_started','creator_started','step_completed','preview_started','stage_started','stage_completed','game_finished','activation_viewed','draft_saved','draft_downloaded','demo_shared']);
const VALID = /^(demo_started|creator_started|step_completed|preview_started|stage_started|stage_completed|game_finished|activation_viewed|draft_saved|draft_downloaded|demo_shared)(?:_[1-5])?$/;
const STEP = new Set(['step_completed','stage_started','stage_completed']);
const limit = 10000;
export const pilotEnabled = url => {try{return new URL(url).searchParams.get('medir')==='1';}catch{return false;}};
export function cleanCounters(value) {
  const safe=ZERO();
  if (!value || typeof value!=='object' || Array.isArray(value)) return safe;
  for (const [k,v] of Object.entries(value)) {
    if (!VALID.test(k) || !Number.isInteger(v) || v<1 || v>limit) continue;
    safe[k]=v;
  }
  return safe;
}
export function eventKey(name,step) {
  if (!permitted.has(name)) return null;
  return STEP.has(name)&&Number.isInteger(step)&&step>0&&step<=5 ? name+'_'+step : name;
}
let counts=ZERO();
let panel;
const allowed=typeof window!=='undefined'&&pilotEnabled(window.location.href);
if(allowed) {try{counts=cleanCounters(JSON.parse(window.localStorage.getItem(KEY)||'null'));}catch{/* usable with blocked storage */}}
export function mark(name,step) {
  if (!allowed) return;
  const k=eventKey(name,step);if(!k)return;
  counts[k]=Math.min(limit,(counts[k]??0)+1);
  try {window.localStorage.setItem(KEY,JSON.stringify(counts));}catch{/* counts still available in this tab */}
  if(panel?.open)refreshPanel();
}
const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
let pre,notice;
function summary() {return JSON.stringify({version:1,scope:'este-navegador',counts:cleanCounters(counts)},null,2);}
function refreshPanel(){if(pre)pre.textContent=summary();}
function mountPanel(){
  const wrap=el('aside');wrap.setAttribute('aria-label','Control de medición del piloto');
  wrap.className='pilot-panel';panel=el('details');const title=el('summary','Medición privada de piloto');
  const hint=el('p','Solo cuenta eventos en este navegador. No guarda nombres, fotos, respuestas, fechas ni identificadores. No envía nada.');
  pre=el('pre');notice=el('p');notice.setAttribute('role','status');
  const download=el('button','Descargar conteo');download.type='button';download.className='btn btn-ghost';
  download.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([summary()],{type:'application/json'}));const a=el('a');a.href=url;a.download='piloto-nuestra-aventura.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);notice.textContent='Conteo preparado para descargar.';});
  const reset=el('button','Borrar conteo');reset.type='button';reset.className='btn btn-ghost';
  reset.addEventListener('click',()=>{counts=ZERO();try{window.localStorage.removeItem(KEY);}catch{}refreshPanel();notice.textContent='Conteo borrado.';});
  panel.addEventListener('toggle',refreshPanel);panel.append(title,hint,pre,download,reset,notice);wrap.append(panel);document.body.append(wrap);refreshPanel();
}
if(allowed) {
  document.addEventListener('click',e=>{if(e.target instanceof Element&&e.target.closest('#try-demo'))mark('demo_started');},true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountPanel,{once:true});else mountPanel();
}
