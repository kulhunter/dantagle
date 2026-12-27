import {call,readSaved,recent,save,receiptOK,engines,safePayment} from './checkout.mjs';
const form=document.querySelector('#recuperar'), field=form.elements.recibo, status=document.querySelector('#estado'),
  stage=document.querySelector('#producto-comprado'), pay=document.querySelector('#continuar-pago'), b=form.querySelector('button');
let saved=readSaved();
if(receiptOK(saved?.receipt))field.value=saved.receipt;
const select=document.querySelector('#compras-locales');
for(const x of recent()){
  const opt=document.createElement('option');
  opt.value=x.receipt; opt.textContent=x.slug.replaceAll('-',' ');
  select.append(opt);
}
select.parentElement.hidden=select.options.length<2;
select.addEventListener('change',()=>{if(receiptOK(select.value)){field.value=select.value;void check();}});

let current=null;
async function check() {
  const receipt=field.value.trim().toLowerCase();
  if(!receiptOK(receipt)){status.textContent='El código tiene 64 caracteres. Cópialo tal como lo guardaste.';return;}
  b.disabled=true; pay.hidden=true;status.textContent='Consultando estado…';
  try{
    const payload={receipt,...(saved?.id&&saved.receipt===receipt?{id:saved.id}:{})};
    const order=await call('/status',payload);
    if(order.id)save(saved={receipt,id:order.id,slug:order.slug});
    if(order.status!=='paid'){
      stage.hidden=true;stage.replaceChildren();current=null;
      status.textContent=order.status==='pending'?'El pago todavía no está confirmado. Puedes consultar otra vez.':order.status==='rejected'||order.status==='canceled'?'El pago no se confirmó. No se ha habilitado la entrega.':'No se encontró una compra habilitada con ese código.';
      const url=order.status==='pending'&&safePayment(order.url);if(url){pay.href=url;pay.hidden=false;}
      return;
    }
    if(current!==receipt) {
      const data=await call('/product',payload);
      if(!data.data||!Object.hasOwn(engines,data.engine)) throw Error();
      const {mount}=await engines[data.engine]();
      stage.replaceChildren();stage.hidden=false;
      await mount(stage,data.data,{demo:false});
      current=receipt;
    }
    status.textContent='Pago confirmado. Tu producto está disponible abajo.';
    stage.focus({preventScroll:true});
  }catch{status.textContent='No se pudo verificar la compra o cargar la entrega. Conserva tu código y vuelve a consultar. No pagues de nuevo por este mensaje.';}
  finally{b.disabled=false;}
}
form.addEventListener('submit',event=>{event.preventDefault();void check();});
if (receiptOK(field.value))void check();
