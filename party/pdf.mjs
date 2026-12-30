import {PRODUCTS,quiz,bingoPool,bingoBoards,hunt,titleFor} from './model.mjs?v=1';
const rgb=x=>[1,3,5].map(n=>parseInt(x.slice(n,n+2),16)),colors={cumplequiz:['#fcf0d8','#9e3e47','#4a263c'],bingoboda:['#f3f1e6','#42745d','#283b32'],evento:['#fbebdf','#934d42','#4d3333'],tesoro:['#f5ebd2','#855e25','#4a3223']};
function font(doc,size,weight='normal'){doc.setFont('helvetica',weight);doc.setFontSize(size)}
function ink(doc,c){doc.setTextColor(...rgb(c))}
function fill(doc,c){doc.setFillColor(...rgb(c))}
function fit(doc,s,w,size,min=8,lines=4,weight='normal'){font(doc,size,weight);let arr=doc.splitTextToSize(s,w);while(size>min&&arr.length>lines){size--;font(doc,size,weight);arr=doc.splitTextToSize(s,w)}return {arr,size}}
function wrap(doc,s,x,y,w,size=12,weight='normal',align='left',height=100){const max=Math.floor(height/(size*.42)),r=fit(doc,s,w,size,8,Math.max(1,max),weight);doc.text(r.arr,x,y,{align,lineHeightFactor:1.25});return y+r.arr.length*(r.size*.45)}
function heading(doc,product,sub){const [,accent,dark]=colors[product];ink(doc,dark);font(doc,11,'bold');doc.text(PRODUCTS[product].title,12,12);font(doc,9);doc.text('dantagle.cl/'+product,203,12,{align:'right'});doc.setDrawColor(...rgb(accent));doc.line(12,16,203,16);if(sub){ink(doc,accent);font(doc,10,'bold');doc.text(sub,12,24)}}
function footer(doc){font(doc,9);ink(doc,'#666666');doc.text(String(doc.getNumberOfPages()),108,271,{align:'center'})}
function page(doc,p,label){doc.addPage();heading(doc,p,label)}
const dateLabel=d=>new Date(d+'T12:00Z').toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
export async function downloadPDF(product,d){
 if(!window.jspdf?.jsPDF)throw Error('No se cargó el generador. Actualiza la página.');
 const doc=new window.jspdf.jsPDF({unit:'mm',format:'letter',compress:true});
 const [paper,accent,dark]=colors[product];doc.setProperties({title:PRODUCTS[product].title+' · '+titleFor(product,d),author:'Dan Tagle',subject:'Edición personalizada'});
 if(product==='cumplequiz'){
  const qs=quiz(d);heading(doc,product,'PARTICIPANTES · MARCA UNA RESPUESTA POR PREGUNTA');ink(doc,dark);wrap(doc,'El gran concurso de '+d.name,12,36,192,24,'bold');
  font(doc,11);doc.text('Nombre: ________________________________________',12,52);
  doc.text('10 preguntas · 1 punto por respuesta correcta. Las soluciones van al final.',12,60);
  qs.forEach((q,i)=>{if(i===5)page(doc,product,'PREGUNTAS 6–10');let y=i<5?69+i*39:35+(i-5)*45;fill(doc,paper);doc.roundedRect(12,y,192,i<5?37:43,2,2,'F');ink(doc,dark);wrap(doc,q.id+'. '+q.question,17,y+7,180,13,'bold');
   q.choices.forEach((opt,j)=>{let x=17+(j%2)*93,yy=y+18+Math.floor(j/2)*10;doc.setDrawColor(...rgb(accent));doc.rect(x,yy-3,3.5,3.5);wrap(doc,String.fromCharCode(65+j)+') '+opt,x+6,yy,84,10,'normal','left',9)});
  });footer(doc);page(doc,product,'SOLO PARA EL ANFITRIÓN');ink(doc,dark);wrap(doc,'Respuestas y resultado',12,37,190,25,'bold');
  qs.forEach((q,i)=>{font(doc,11,'bold');doc.text(String(q.id)+'. '+String.fromCharCode(65+q.answer),12,53+i*14);wrap(doc,q.choices[q.answer],32,53+i*14,167,11)});
  ink(doc,accent);wrap(doc,'Con cariño, '+d.from+' · '+d.note,12,211,192,13,'bold');footer(doc);
 }else if(product==='bingoboda'){
  const qs=bingoPool(d),lookup=new Map(qs.map(o=>[o.id,o.text])),boards=bingoBoards(d);heading(doc,product,'GUÍA PARA ANFITRIÓN');ink(doc,dark);wrap(doc,titleFor(product,d),12,38,192,29,'bold');wrap(doc,dateLabel(d.date)+' · '+d.count+' cartones distintos',12,52,192,13);let y=72;
  for(const t of ['1. Entrega los cartones numerados sin repetir. Cada cartón tiene 24 pistas y un centro libre.','2. Usa el anunciador online o recorta las 40 fichas que vienen a continuación, mézclalas y anuncia una por una en voz alta.','3. Los jugadores marcan la pista si aparece en su cartón. Gana quien completa una fila, columna o diagonal. La casilla central se considera marcada.','4. Antes de entregar el premio, verifica que las pistas de la línea ganadora hayan sido anunciadas. Premio: '+d.prize+'.','5. Si hay dos ganadores, pueden compartir el premio. Las pistas personalizadas se anuncian igual que las demás.'])y=wrap(doc,t,12,y,192,13,'normal','left',38)+10;
  footer(doc);for(let i=0;i<qs.length;i+=20){page(doc,product,'FICHAS PARA RECORTAR · REVUELVE Y ANUNCIA');qs.slice(i,i+20).forEach((q,j)=>{const x=12+(j%4)*48,y=30+Math.floor(j/4)*47;fill(doc,paper);doc.roundedRect(x,y,46,45,2,2,'F');doc.setDrawColor(...rgb(accent));doc.setLineDashPattern([1,1],0);doc.rect(x,y,46,45);doc.setLineDashPattern([],0);ink(doc,accent);font(doc,9,'bold');doc.text('PISTA '+q.id,x+23,y+6,{align:'center'});ink(doc,dark);const r=fit(doc,q.text,39,12,9,5,'bold');doc.text(r.arr,x+23,y+23-(r.arr.length-1)*2,{align:'center',lineHeightFactor:1.15})});footer(doc)}
  boards.forEach((b,i)=>{page(doc,product,'BINGO · CARTÓN '+String(i+1).padStart(2,'0')+' DE '+boards.length);ink(doc,dark);wrap(doc,titleFor(product,d),108,41,190,26,'bold','center');font(doc,11);doc.text(dateLabel(d.date),108,55,{align:'center'});b.forEach((n,j)=>{const x=12+j%5*38.4,y=64+Math.floor(j/5)*35;fill(doc,n===0?accent:paper);doc.roundedRect(x,y,37,33.6,1.8,1.8,'F');ink(doc,n===0?'#ffffff':dark);let q=fit(doc,n===0?'LIBRE':lookup.get(n),32,11,8,5,'bold');doc.text(q.arr,x+18.5,y+18-(q.arr.length-1)*2,{align:'center',lineHeightFactor:1.2})});ink(doc,dark);wrap(doc,'Marca las pistas anunciadas. Completa una fila, columna o diagonal.',108,251,188,10,'normal','center');footer(doc)});
 }else if(product==='evento'){
  fill(doc,paper);doc.rect(0,0,216,279.4,'F');doc.setDrawColor(...rgb(accent));doc.setLineWidth(.5);doc.rect(10,10,196,258);doc.setLineWidth(.2);doc.rect(13,13,190,252);
  ink(doc,accent);font(doc,11,'bold');doc.text(d.kind.toUpperCase(),108,37,{align:'center'});ink(doc,dark);
  let y=wrap(doc,d.title,108,61,174,35,'bold','center',46)+9;y=wrap(doc,d.message,108,y+6,169,16,'normal','center',48)+10;
  doc.setDrawColor(...rgb(accent));doc.line(48,y,168,y);ink(doc,accent);y=wrap(doc,dateLabel(d.date)+' · '+d.time,108,y+14,170,19,'bold','center',18)+6;
  ink(doc,dark);y=wrap(doc,d.place,108,y+3,170,14,'normal','center',19)+5;y=wrap(doc,d.dress,108,y+5,170,12,'normal','center',20)+6;
  y=wrap(doc,'Con cariño, '+d.host,108,y+5,170,15,'bold','center',20);
  if(d.phone)wrap(doc,'Confirma asistencia por WhatsApp: '+d.phone,108,Math.min(y+14,245),172,12,'normal','center',14);
  ink(doc,accent);font(doc,9);doc.text('Invitación personalizada · dantagle.cl/evento',108,260,{align:'center'});
 }else{
  const T=hunt(d);heading(doc,product,'PREPARACIÓN · SOLO PARA EL ANFITRIÓN');ink(doc,dark);let y=wrap(doc,T.title,12,38,192,25,'bold')+8;y=wrap(doc,'Equipo: '+d.team,12,y,192,15,'bold')+6;y=wrap(doc,T.intro,12,y,192,12)+8;y=wrap(doc,'Recorta las tarjetas de código de las páginas siguientes. Oculta cada una en un sitio seguro, al alcance de los jugadores. En el modo físico se debe leer la pista e ingresar el código encontrado. Supervisa a los menores; no uses sitios altos, calientes, eléctricos, frágiles o con objetos pesados.',12,y,192,12)+10;
  for(const c of T.clues){font(doc,12,'bold');doc.text(c.id+'. '+c.place,14,y);doc.text(c.code,199,y,{align:'right'});y+=11;}
  y=wrap(doc,'Deja el tesoro en el último lugar. Tesoro: '+d.prize,12,y+3,192,12,'bold');footer(doc);
  page(doc,product,'TARJETAS DE CÓDIGO · RECORTA POR LAS LÍNEAS');T.clues.forEach((c,i)=>{let x=12+(i%2)*96,y=32+Math.floor(i/2)*77;fill(doc,paper);doc.roundedRect(x,y,94,73,2,2,'F');doc.setDrawColor(...rgb(accent));doc.setLineDashPattern([1,1],0);doc.rect(x,y,94,73);doc.setLineDashPattern([],0);ink(doc,accent);font(doc,10,'bold');doc.text('SEÑAL '+c.id+' DE 6',x+47,y+12,{align:'center'});ink(doc,dark);font(doc,35,'bold');doc.text(c.code,x+47,y+41,{align:'center'});wrap(doc,'Ingresa el código en la misión digital para desbloquear la siguiente pista.',x+47,y+53,80,10,'normal','center',15)});footer(doc);
  for(let i=0;i<6;i+=3){page(doc,product,'PISTAS · LEE EN ORDEN AL ENCONTRAR CADA SEÑAL');T.clues.slice(i,i+3).forEach((c,j)=>{const y=31+j*77;fill(doc,paper);doc.roundedRect(12,y,192,73,2,2,'F');ink(doc,accent);font(doc,10,'bold');doc.text('PISTA '+c.id,18,y+10);ink(doc,dark);let p=wrap(doc,c.title,18,y+20,174,16,'bold');p=wrap(doc,c.text,18,p+8,175,12);wrap(doc,'Escondite encontrado: __________________   Código: __________',18, y+61,180,11)});footer(doc)}
 }
 doc.save(product+'-edicion-personalizada.pdf');
}
