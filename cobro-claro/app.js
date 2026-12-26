import { maxAmount as max, maxBackupBytes, readBackup, writeBackup } from './backup.mjs';

const $ = id => document.getElementById(id);
const key = 'dantagle.cobro-claro.v1';
const money = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
const dateToday = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const dateLabel = text => text ? text.split('-').reverse().join('/') : 'Sin fecha';
const number = value => Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= max ? Number(value) : 0;
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
const clean = value => typeof value === 'string' ? value.slice(0,120) : '';
const row = (name = '', amount = 0, due = '', paid = 0) => ({ name, amount, due, paid });
const blank = () => ({ project:'', client:'', total:0, rows:[row('Anticipo'),row('Hito 1'),row('Saldo final')] });
let plan = blank();
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && Array.isArray(saved.rows) && saved.rows.length) {
    plan = { project:clean(saved.project), client:clean(saved.client), total:number(saved.total),
      rows:saved.rows.slice(0,30).map(r=>row(clean(r?.name), number(r?.amount), date(r?.due), number(r?.paid))) };
  }
} catch { /* storage may be unavailable */ }
const persist = () => {
  try { localStorage.setItem(key, JSON.stringify(plan)); }
  catch { $('status').textContent = 'El navegador no permitió guardar. Descarga un respaldo JSON para recuperar este plan.'; }
};
function badge(r, el) {
  const rest = r.amount - r.paid;
  const late = rest > 0 && r.due && r.due < dateToday();
  el.textContent = r.paid > r.amount ? 'Revisar abono' : !r.amount ? 'Sin monto' : !rest ? 'Pagado' : late ? 'Vencido' : r.paid > 0 ? 'Abono parcial' : 'Pendiente';
  el.dataset.kind = late ? 'late' : '';
}
function update() {
  const allocated = plan.rows.reduce((sum,r)=>sum+r.amount,0);
  const received = plan.rows.reduce((sum,r)=>sum+r.paid,0);
  const missing = plan.total - allocated;
  const excess = plan.rows.some(r=>r.paid > r.amount);
  $('unassigned').textContent = money.format(missing);
  $('received').textContent = money.format(received);
  $('pending').textContent = money.format(plan.total-received);
  $('validation').textContent = excess ? 'Hay un abono mayor que el monto de su cuota. Corrige ese abono para copiar el recordatorio.' : missing < 0 ? 'Tus cuotas suman más que el total del proyecto.' : '';
  $('milestones').querySelectorAll('fieldset').forEach((field,i)=>{
    const r = plan.rows[i];
    badge(r,field.querySelector('.badge'));
    field.querySelector('[data-remind]').disabled = r.amount <= r.paid;
  });
  $('add').disabled = plan.rows.length >= 30;
}
function labelInput(title, datatype, value, callback) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  label.append(title,input); input.type = datatype;
  input.value = value;
  if (datatype === 'text') input.maxLength = 120;
  if (datatype === 'number') {
    input.min = '0'; input.max = String(max); input.step = '1'; input.inputMode = 'numeric'; input.placeholder = '0';
  }
  input.addEventListener('input',()=>{
    if (datatype === 'number' && (input.validity.badInput || !input.validity.valid)) {
      input.reportValidity(); return;
    }
    callback(input.value); update(); persist();
  });
  return label;
}
function makeButton(title, action) {
  const btn = document.createElement('button');
  btn.type = 'button'; btn.textContent = title; btn.addEventListener('click',action);
  return btn;
}
function render() {
  $('project').value = plan.project;
  $('client').value = plan.client;
  $('total').value = plan.total || '';
  $('milestones').replaceChildren();
  plan.rows.forEach((r,i)=>{
    const field = document.createElement('fieldset'); field.className = 'milestone';
    const legend = document.createElement('legend'); legend.textContent = 'Cuota ' + (i+1);
    const state = document.createElement('span'); state.className = 'badge';
    const buttons = document.createElement('div'); buttons.className = 'row-buttons';
    const remind = makeButton('Preparar recordatorio',()=>prepare(r)); remind.dataset.remind = '';
    const remove = makeButton('Quitar cuota',()=>{
      plan.rows.splice(i,1); render(); persist(); ($('milestones').children[i]?.querySelector('input') || $('add')).focus();
      $('status').textContent = 'Cuota eliminada.';
    });
    remove.disabled = plan.rows.length <= 1;
    buttons.append(remind,remove);
    field.append(legend,labelInput('Concepto','text',r.name,v=>r.name=v),
      labelInput('Monto CLP','number',r.amount||'',v=>r.amount=number(v)),
      labelInput('Vencimiento','date',r.due,v=>r.due=date(v)),
      labelInput('Abonado CLP','number',r.paid||'',v=>r.paid=number(v)),state,buttons);
    $('milestones').append(field);
  });
  update();
}

function prepare(r) {
  const balance = r.amount-r.paid;
  const greeting = plan.client.trim() ? 'Hola, '+plan.client.trim() : 'Hola';
  const project = plan.project.trim() ? ' del proyecto “'+plan.project.trim()+'”' : ' del proyecto';
  const concept = r.name.trim() || 'la cuota';
  const due = !r.due ? '' : r.due < dateToday() ? ' La fecha acordada era el '+dateLabel(r.due)+'.' : ' La fecha acordada es el '+dateLabel(r.due)+'.';
  $('reminder').hidden = false;
  $('copy-status').textContent = '';
  $('draft').value = greeting + '. Te escribo por el pago pendiente' + project + ' (' + concept + '). Quedan ' + money.format(balance) + ' por pagar.' + due + ' ¿Me puedes confirmar cuándo lo tendrás listo? Gracias.';
  $('draft').focus();
}
$('copy').addEventListener('click',async()=>{
  try { await navigator.clipboard.writeText($('draft').value); $('copy-status').textContent = 'Recordatorio copiado.'; }
  catch { $('draft').focus(); $('draft').select(); $('copy-status').textContent = 'No se pudo copiar automáticamente. El texto quedó seleccionado para que lo copies.'; }
});
function saveCsv() {
  const escape = (text) => {
    const s = String(text);
    const safe = /^[\t\r\n]|^\s*[=+\-@＝＋－＠]/u.test(s) ? "'"+s : s;
    return '"'+safe.replaceAll('"','""')+'"';
  };
  const list = [['Proyecto','Cliente','Total proyecto CLP','Concepto','Monto de cuota CLP','Abonado CLP','Pendiente CLP','Vencimiento (AAAA-MM-DD)']];
  for(const r of plan.rows)list.push([plan.project,plan.client,plan.total,r.name,r.amount,r.paid,r.amount-r.paid,r.due]);
  const csv = '\ufeff'+list.map(entry=>entry.map(escape).join(';')).join('\r\n')+'\r\n';
  download(csv, 'text/csv;charset=utf-8', 'cobro-claro.csv');
}
function download(content, type, filename) {
  const url = URL.createObjectURL(new Blob([content], {type}));
  const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
for(const name of ['project','client','total']) $(''+name).addEventListener('input',()=>{
  const el=$(name);
  if(name==='total' && (el.validity.badInput || !el.validity.valid)) {el.reportValidity();return;}
  plan[name]=name==='total'?number(el.value):clean(el.value); update(); persist();
});
$('add').addEventListener('click',()=>{
  if (plan.rows.length >= 30) return;
  plan.rows.splice(Math.max(1,plan.rows.length-1),0,row(''));
  const i = Math.max(1,plan.rows.length-2);
  render(); persist(); $('milestones').children[i]?.querySelector('input')?.focus();
});
const hasData=()=>!!(plan.project || plan.client || plan.total || JSON.stringify(plan.rows)!==JSON.stringify(blank().rows));
const replace = (next, status) => {
  plan = next; $('reminder').hidden = true; $('draft').value = ''; $('status').textContent = status; render(); persist();
};
$('example').addEventListener('click',()=>{
  if (hasData() && !confirm('¿Reemplazar tu plan por el ejemplo? Descarga una copia primero si quieres conservarlo.')) return;
  const relative = delta => {const d=new Date(); d.setDate(d.getDate()+delta); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
  replace({project:'Diseño de sitio web',client:'Tienda Norte',total:600000,
    rows:[row('Anticipo',180000,relative(-10),180000),row('Primera maqueta',240000,relative(-3),100000),row('Publicación',180000,relative(14))]},'Ejemplo ficticio cargado.');
});
$('reset').addEventListener('click',()=>{
  if (hasData() && !confirm('¿Borrar el plan guardado en este navegador?')) return;
  replace(blank(),'Plan borrado.');
});
$('backup-export').addEventListener('click', () => {
  try {
    download(writeBackup(plan), 'application/json', 'cobro-claro-respaldo.json');
    $('backup-status').textContent = 'Respaldo JSON preparado. Guárdalo en un lugar privado.';
  } catch { $('backup-status').textContent = 'No pudimos crear el respaldo. Revisa los campos del plan.'; }
});
$('backup-import').addEventListener('click', () => $('backup-file').click());
$('backup-file').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  const status = $('backup-status');
  if (file.size > maxBackupBytes) {
    status.textContent = 'El respaldo es demasiado grande. No se cambió tu plan.';
    return;
  }
  let next;
  try { next = readBackup(await file.text()); }
  catch { status.textContent = 'Este archivo no es un respaldo JSON válido de Cobro Claro. No se cambió tu plan.'; return; }
  if (!confirm('¿Reemplazar el plan actual por este respaldo? No se combinarán los datos. Puedes cancelar para guardar primero una copia del plan actual.')) {
    status.textContent = 'Restauración cancelada. No se cambió tu plan.';
    return;
  }
  try { localStorage.setItem(key, JSON.stringify(next)); }
  catch { status.textContent = 'El navegador no permitió guardar. No se cambió tu plan.'; return; }
  plan = next;
  $('reminder').hidden = true;
  $('draft').value = '';
  $('status').textContent = '';
  render();
  status.textContent = 'Respaldo restaurado. Ya puedes editar tu plan.';
});
$('csv').addEventListener('click',saveCsv);
$('print').addEventListener('click',()=>window.print());
render();
