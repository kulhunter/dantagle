import {call,newReceipt,safePayment,readSaved,save,engines} from './checkout.mjs';
const main=document.querySelector('#dt-main');
const slug=main.dataset.slug;
const demoButton=document.querySelector('#demo-boton'), app=document.querySelector('#demo-app');
demoButton.addEventListener('click',async()=>{
  if (demoButton.disabled) return;
  demoButton.disabled=true;
  app.hidden=false;
  app.textContent='Cargando demo…';
  try {
    const response=await fetch('/regalos/muestras/'+slug+'.json');
    if(!response.ok) throw Error();
    const {engine,data}=await response.json();
    const {mount}=await engines[engine]();
    app.replaceChildren();
    await mount(app,data,{demo:true});
    app.focus({preventScroll:true});
    app.scrollIntoView({block:'nearest'});
  } catch { app.textContent='No se pudo abrir la demo. Puedes intentarlo de nuevo.'; demoButton.disabled=false; }
});
const form=document.querySelector('#comprar-form');
const mode=document.querySelector('#modo-pago');
const status=document.querySelector('#compra-estado');
const code=document.querySelector('#codigo-compra');
const pay=document.querySelector('#ir-flow');
const launch=document.querySelector('#comprar');
const saveCode=document.querySelector('#copiar-codigo');
let busy=false, checkout=false;
const previous=readSaved(slug);
let receipt=previous?.slug===slug?previous.receipt:null, id=previous?.slug===slug?previous.id:null;
if (!main.dataset.retired) call('/config').then(x=>{
  if(x.checkoutEnabled!==true||x.mode!=='production')return;
  checkout=true;form.hidden=false;mode.textContent='Pago seguro en Flow. Guarda el código privado antes de salir de esta página.';
}).catch(()=>{});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!checkout||busy)return;
  busy=true;launch.disabled=true;status.textContent='Preparando pedido…'; pay.hidden=true;
  try{
    receipt=receipt||newReceipt();
    save({slug,receipt,id});
    code.value=receipt;code.closest('div').hidden=false;
    const x=await call('/orders',{slug,email:form.email.value.trim(),receipt,consent:form.consent.checked});
    if(x.id) id=x.id;
    save({slug,receipt,id});
    if(x.status==='paid'){status.textContent='Este pedido ya está pagado. Abre tu compra.';pay.href='/regalos/compra/';pay.textContent='Abrir mi compra';pay.hidden=false;return;}
    const link=safePayment(x.url);
    if(!link)throw Error();
    status.textContent='Enlace de pago generado. Conserva tu código para recuperar esta compra en otro navegador.';
    pay.href=link;pay.textContent='Ir a Flow';pay.hidden=false;
  }catch{status.textContent='No se pudo generar el enlace. Conserva tu código. Si ya pagaste, recupera el pedido en «Abrir mi compra» antes de intentar de nuevo.';}
  finally{busy=false;launch.disabled=false;}
});
saveCode.addEventListener('click',async()=>{
  try {await navigator.clipboard.writeText(code.value);status.textContent='Código copiado. No lo compartas en público.';}
  catch {code.focus();code.select();status.textContent='Seleccioné el código. Puedes copiarlo manualmente.';}
});
