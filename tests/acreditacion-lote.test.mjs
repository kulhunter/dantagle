import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseAttendance,makeAttendanceBatch,pageGeometry,renderBadgeBook} from '../negocios/acreditacion-lote.mjs';
const id=i=>i.toString(16).toUpperCase().padStart(14,'0');
test('accepts name lists and Excel/CSV clipboard with quoted values and unicode',()=>{
 assert.deepEqual(parseAttendance('Nombre\nCamila Demo\nNicolás Demo'),['Camila Demo','Nicolás Demo']);
 assert.deepEqual(parseAttendance('\ufeffCorreo;Nombre;Tipo\r\nx@example.test;"Pérez, Ana";sede\r\ny@example.test;"Pía ""Pili"" Soto";sede'),['Pérez, Ana','Pía "Pili" Soto']);
 assert.deepEqual(parseAttendance('Nombre\tRol\nJosé Muñoz\tInvitado'),['José Muñoz']);
 assert.deepEqual(parseAttendance('María Paz\nMaría Paz'),['María Paz','María Paz']);
});
test('rejects ambiguous columns, empty names and large batches',()=>{
 for(const raw of ['Entrada,Apodo\n1,Ana','Nombre;Name\nAna;Pia','Rol;Nombre\nInvitado;','Nombre\n'+'x'.repeat(71),'Nombre\n'+('Ana\n'.repeat(201)),'Nombre\n"Sin cierre'])assert.throws(()=>parseAttendance(raw));
});
test('allocates distinct existing-format IDs; never mutates ledger on retry or failure',()=>{
 const ledger=[{id:id(1),name:'Reservada'}];
 let i=0;const codes=[id(1),id(2),id(2),id(3)];
 const made=makeAttendanceBatch(['José','José'],ledger,()=>codes[i++]);
 assert.deepEqual(made.map(t=>[t.name,t.id,t.used]),[['José',id(2),false],['José',id(3),false]]);
 assert.equal(ledger.length,1);assert.throws(()=>makeAttendanceBatch(['Elena'],ledger,()=>id(1)));
 assert.throws(()=>makeAttendanceBatch(['Elena'],Array(3000).fill(ledger[0]),()=>id(5)));
});
test('letter and A4 keep an 8-card run inside the paper, with matching QR payloads',()=>{
 for(const [format,width,height] of [['letter',215.9,279.4],['a4',210,297]]){
  const mesh=pageGeometry(width,height);assert.equal(mesh.cols*mesh.rows,8);
  let pages=1;const cards=[], pictures=[], texts=[], consumed=[];
  const p={internal:{pageSize:{getWidth:()=>width,getHeight:()=>height}},addPage:(f,o)=>{assert.equal(f,format);assert.equal(o,'portrait');pages++},setFont(){},setFontSize(){},setTextColor(){},setLineWidth(){},setDrawColor(){},setLineDashPattern(){},setFillColor(){},rect:(x,y,w,h)=>cards.push([x,y,w,h]),text:t=>texts.push(t),addImage:(...a)=>pictures.push(a),splitTextToSize:s=>[s],getTextWidth:s=>s.length};
  const tickets=Array.from({length:9},(_,i)=>({id:id(i+5),name:'Nicolás Demo '+i}));
  const result=renderBadgeBook({format,eventName:'Evento',tickets,demo:true,makePDF:()=>p,qrImage:k=>{consumed.push(k);return k}});
  assert.equal(result,p);assert.equal(pages,2);assert.equal(pictures.length,9);assert.deepEqual(consumed,tickets.map(t=>t.id));assert.equal(cards.filter(c=>c[2]===85&&c[3]===54).length,9);
  for(const [x,y,w,h] of cards)assert.ok(x>=12&&y>=20&&x+w<=width-12&&y+h<=height-13);
  assert.equal(texts.filter(s=>s==='MUESTRA · NO VÁLIDA').length,9);
 }
});
