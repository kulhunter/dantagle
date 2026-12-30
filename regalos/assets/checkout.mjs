export const BASE='/api/regalos/v1';
export const STORE='dt-regalos-receipt-v1';
export const receiptOK=value=>/^[0-9a-f]{64}$/.test(value || '');
export const newReceipt=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)), b=>b.toString(16).padStart(2,'0')).join('');
export async function call(path, payload) {
  const res=await fetch(BASE+path, payload?{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{cache:'no-store'});
  if(!res.ok||!res.headers.get('content-type')?.includes('application/json')) throw Error('Servicio de compras no disponible.');
  return res.json();
}
export function safePayment(value) {
  try {const u=new URL(value);return u.protocol==='https:' && !u.port && !u.username&&!u.password&&['flow.cl','www.flow.cl','sandbox.flow.cl'].includes(u.hostname)&&u.pathname!=='/'?u.href:null;}
  catch{return null;}
}
export function recent(){
  try {
    const list=JSON.parse(localStorage.getItem(STORE)||'[]');
    return (Array.isArray(list)?list:[list]).filter(x=>x&&receiptOK(x.receipt)).slice(0,40);
  } catch{return [];}
}
export function readSaved(slug){
  return recent().find(entry=>!slug||entry.slug===slug)||null;
}
export function save(info){
  try {
    localStorage.setItem(STORE,JSON.stringify([info,...recent().filter(x=>x.receipt!==info.receipt)].slice(0,40)));
    return true;
  } catch{return false;}
}
export const engines = {
  eventos:()=>import('./eventos.mjs'), parejas:()=>import('./parejas.mjs'), juegos:()=>import('./juegos.mjs'),
  familia:()=>import('./familia.mjs'), herramientas:()=>import('./herramientas.mjs'),
  download:()=>import('./download.mjs')
};
