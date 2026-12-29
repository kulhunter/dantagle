import {downloadPDF} from '../pdf.js';
const $=id=>document.getElementById(id);let key='',cursor=null,gen=0;
const make=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n};
const money=n=>'$'+Number(n).toLocaleString('es-CL');
async function api(body){
 if(location.origin!=='https://dantagle.cl')throw Error('Este panel se utiliza únicamente en dantagle.cl.');
 const current=key;if(!current)throw Error('Ingresa la clave de administración.');
 const r=await fetch('/api/checkout/v1/rompehielo-fulfillment',{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json','Authorization':'Bearer '+current},body:JSON.stringify(body)});
 const data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data.error||'No fue posible consultar los pedidos.');return data;
}
const setStatus=s=>$('adminStatus').textContent=s;
function clear(){gen++;key='';cursor=null;$('key').value='';$('orders').replaceChildren();$('adminActions').hidden=true;$('more').hidden=true;setStatus('Sesión cerrada.')}
function makeOrder(o){
 const node=make('article','merchant-order');
 node.append(make('h2','',o.edition),make('p','fine',o.orderId+' · '+o.cards+' cartas · '+money(o.amount)+' · pago confirmado'));
 const contact=make('div','merchant-contact');for(const [label,value] of [['Recibe',o.shipping.recipient],['Contacto',o.shipping.phone],['Correo',o.shipping.email],['Dirección',o.shipping.address],['Comuna y región',o.shipping.commune+', '+o.shipping.region],['Indicaciones',o.shipping.shippingNote||'—']]){const p=make('p','');p.append(make('strong','',label+': '),document.createTextNode(value));contact.append(p)}node.append(contact);
 const controls=make('div','merchant-controls'),paper=make('select','');for(const [v,l] of [['carta','Carta'],['a4','A4'],['oficio','Oficio']])paper.add(new Option(l,v));paper.setAttribute('aria-label','Formato PDF');const pdf=make('button','button secondary','Descargar mazo');pdf.type='button';
 pdf.addEventListener('click',async()=>{const g=gen;pdf.disabled=true;try{const r=await api({action:'deck',orderId:o.orderId});if(g!==gen)return;downloadPDF(r.deck,paper.value);setStatus('PDF del pedido generado.')}catch(e){if(g===gen)setStatus(e.message)}finally{pdf.disabled=false}});
 const state=make('select','');state.setAttribute('aria-label','Estado de despacho');for(const [v,l] of [['preparing','Preparando impresión'],['shipped','Enviado'],['delivered','Entregado']])state.add(new Option(l,v));state.value=o.status;
 const tracking=make('input','');tracking.placeholder='Número de seguimiento (opcional)';tracking.setAttribute('aria-label','Número de seguimiento');tracking.maxLength=100;tracking.value=o.tracking;
 const save=make('button','button primary','Guardar estado');save.type='button';save.addEventListener('click',async()=>{const g=gen;save.disabled=true;try{await api({action:'dispatch',orderId:o.orderId,status:state.value,tracking:tracking.value});if(g===gen)setStatus('Estado actualizado.')}catch(e){if(g===gen)setStatus(e.message)}finally{save.disabled=false}});
 controls.append(paper,pdf,state,tracking,save);node.append(controls);return node;
}
async function load(append=false){
 const g=++gen;setStatus('Consultando pedidos pagados…');$('more').disabled=true;
 try{const r=await api({action:'list',...(append&&cursor?{before:cursor}:{})});if(g!==gen)return;if(!append)$('orders').replaceChildren();for(const o of r.orders)$('orders').append(makeOrder(o));cursor=r.next;$('more').hidden=!cursor;$('adminActions').hidden=false;setStatus(r.orders.length?'Pedidos cargados.':'No hay pedidos físicos pagados en esta página.')}catch(e){if(g===gen){$('orders').replaceChildren();$('adminActions').hidden=true;$('more').hidden=true;setStatus(e.message)}}finally{$('more').disabled=false}
}
$('accessForm').addEventListener('submit',e=>{e.preventDefault();key=$('key').value;$('key').value='';load()});$('adminRefresh').addEventListener('click',()=>load());$('adminLogout').addEventListener('click',clear);$('more').addEventListener('click',()=>load(true));window.addEventListener('pagehide',clear);
