const api='/api/checkout/v1', product='aventura-jugable';
const idPattern=/^[a-f0-9]{64}$/;
const renderPrice=amount=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(amount);
async function call(path,body){
  const r=await fetch(api+path,{
    cache:'no-store',credentials:'same-origin',redirect:'error',
    ...(body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),
  });
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Error();
  return r.json();
}
function flowLink(value){
  try{
    const u=new URL(value);
    if(u.origin==='https://sandbox.flow.cl'&&!u.username&&!u.password&&u.searchParams.has('token'))return u.href;
  }catch{}
  return null;
}
function recipientLink(value){
  try{
    const u=new URL(value);
    if(u.origin==='https://dantagle.cl'&&!u.username&&!u.password&&!u.search&&u.pathname==='/aventura/regalo/'&&/^#regalo=[a-f0-9]{64}$/.test(u.hash))return u.href;
  }catch{}
  return null;
}

export function openOrder(root,{draft=null,onBack=()=>{}}={}){
  const panel=document.createElement('section');panel.className='wizard';
  root.replaceChildren(panel);
  let busy=false, receipt=null;
  function node(tag,text,cls,parent=panel){
    const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;parent.append(n);return n;
  }
  function btn(text,action,parent=panel,style='btn-ghost'){
    const n=node('button',text,'btn '+style,parent);n.type='button';n.onclick=action;return n;
  }
  function link(name,url,parent){
    const a=node('a',name,'btn btn-primary',parent);a.href=url;a.referrerPolicy='no-referrer';return a;
  }
  function screen(title,copy){
    panel.replaceChildren();
    node('p','ESTACIÓN DE REGALOS','kicker');
    const h=node('h2',title,'');h.tabIndex=-1;h.focus();
    if(copy)node('p',copy,'lead');
  }
  const back=()=>btn('Volver a mi aventura',onBack);
  const toolbar=()=>node('div','','wizard-nav');
  function message(parent=panel){
    const m=node('p','','notice',parent);m.setAttribute('role','status');return m;
  }
  function fail(){
    screen('No pudimos consultar el pedido.','Tu borrador no se ha perdido. Si ya pagaste, no vuelvas a pagar.');
    btn('Consultar pedido',check);back();
  }
  async function check(){
    if(busy)return;
    screen('Consultando tu pedido.','Estamos esperando la respuesta del servicio.');
    try{const v=await call('/status',{product});if(panel.isConnected)state(v);}catch{if(panel.isConnected)fail();}
  }
  function copy(text,notice){
    if(!navigator.clipboard?.writeText){notice.textContent='Selecciona y copia el enlace o código.';return;}
    navigator.clipboard.writeText(text).then(()=>{notice.textContent='Copiado.';},()=>{notice.textContent='Selecciona y copia el enlace o código.';});
  }
  function state(v){
    if(v?.status==='not_found'){recovery();return;}
    if(v?.mode!=='sandbox'||v.product!==product){fail();return;}
    const share=v.status==='paid'&&recipientLink(v.url);
    const waiting=['pending','creating','create_uncertain'].includes(v.status);
    screen(share?'Tu regalo está listo.':v.status==='paid'?'El enlace está desactivado.':waiting?'Esperando confirmación.':'Tu pedido no está activo.',
      share?'Copia el enlace para compartirlo. Quien lo reciba no necesita una cuenta. Este es un pedido de prueba.':
      waiting?'Si ya completaste el paso en Flow, no vuelvas a pagar. Actualiza el estado en unos segundos.':
      'Consulta el estado o usa tu código privado si necesitas recuperar otro pedido.');
    const actions=toolbar(), note=message();
    if(share){
      const shareField=node('label','Enlace del regalo','field');
      const i=node('input','','',shareField);i.readOnly=true;i.value=share;
      btn('Copiar enlace privado',()=>copy(share,note),actions,'btn-primary');
      link('Abrir el regalo',share,actions);
      if(navigator.share)btn('Compartir enlace',()=>navigator.share({title:'Nuestra aventura',url:share}).catch(()=>{}),actions);
    }else{
      const url=waiting&&flowLink(v.checkoutUrl);
      if(url)link('Abrir Flow Sandbox',url,actions);
      btn('Actualizar estado',check,actions);
    }
    if(idPattern.test(v.recoveryCode||'')){
      const details=node('details','','');node('summary','Código de recuperación privado','',details);
      node('p','Guárdalo y no lo compartas con quien recibe el regalo.','quiet',details);
      const input=node('input','','',details);input.readOnly=true;input.value=v.recoveryCode;input.setAttribute('aria-label','Código privado');
      btn('Copiar código',()=>copy(input.value,note),details);
    }
    btn('Recuperar otro pedido',recovery);back();
  }
  async function recovery(){
    screen('Recupera tu compra de prueba.','Usa el código de recuperación. El enlace del regalo no es el código de tu compra.');
    const form=node('form','','wizard-body'), field=node('label','Código de recuperación','field',form);
    const input=node('input','','',field);input.autocomplete='off';input.required=true;input.maxLength=64;input.pattern='[a-f0-9]{64}';
    const submit=node('button','Recuperar pedido','btn btn-primary',form);submit.type='submit';
    const note=message(form);
    form.onsubmit=async e=>{
      e.preventDefault();if(busy||!idPattern.test(input.value.trim()))return;busy=true;submit.disabled=true;
      try{await call('/session',{});await call('/recover',{product,receipt:input.value.trim()});busy=false;if(panel.isConnected)await check();}
      catch{if(panel.isConnected)note.textContent='No pudimos recuperar el pedido. Revisa el código.';}
      finally{busy=false;submit.disabled=false;}
    };
    back();
  }
  function form(config){
    screen('Publica una aventura de prueba.',renderPrice(config.amount)+' en modo Sandbox. Flow no realizará un cobro real.');
    const form=node('form','','wizard-body'), field=node('label','Correo para la compra de prueba','field',form);
    const email=node('input','','',field);email.type='email';email.required=true;email.maxLength=254;email.autocomplete='email';
    const label=node('label','','field',form), consent=node('input','','',label);consent.type='checkbox';consent.required=true;
    label.append('Autorizo guardar mi personalización durante la vigencia del enlace y tengo permiso para compartir su contenido.');
    const privacy=link('Política de privacidad','/politica-de-privacidad.html',form);privacy.className='quiet';
    const actions=node('div','','wizard-nav',form),submit=node('button','Preparar pago de prueba','btn btn-primary',actions);submit.type='submit';
    const note=message(form);
    form.onsubmit=async e=>{
      e.preventDefault();if(busy||!consent.checked)return;busy=true;submit.disabled=true;
      try{
        receipt??=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
        await call('/session',{});
        const v=await call('/orders',{product,gift:{...draft,version:2},email:email.value.trim(),receipt,consent:true});
        if(panel.isConnected)state(v);
      }catch{if(panel.isConnected)note.textContent='No pudimos confirmar el pedido. Consulta su estado antes de volver a intentarlo.';}
      finally{busy=false;submit.disabled=false;}
    };
    btn('Ya tengo un pedido',check);back();
  }
  async function start(){
    if(!draft){await check();return;}
    screen('Consultando el servicio de prueba.','Tu historia todavía no se ha enviado.');
    try{
      const c=await call('/config?product='+product);
      if(!panel.isConnected)return;
      if(c.product===product&&c.enabled===true&&c.giftVersion===2&&c.mode==='sandbox'&&Number.isSafeInteger(c.amount)&&c.amount>0){
        const current=await call('/status',{product});
        if(!panel.isConnected)return;
        if(['creating','pending','create_uncertain'].includes(current.status)){state(current);return;}
        form(c);return;
      }
    }catch{if(!panel.isConnected)return;}
    screen('El pago de prueba aún no está disponible.','Tu historia sigue en la vista previa. No se realizó ningún cobro.');
    btn('Consultar una compra',check);back();
  }
  void start();
}
