import {story,boardCards,cells,players,dateCards,PRODUCTS} from './model.mjs?v=1';
import {illustration} from './art.mjs?v=1';
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const color=(doc,h)=>doc.setFillColor(...rgb(h)), ink=(doc,h)=>doc.setTextColor(...rgb(h));
const font=(d,size,bold=false)=>{d.setFont('helvetica',bold?'bold':'normal');d.setFontSize(size)};
function lines(doc,text,x,y,w,size=12,lh=5.5,bold=false){font(doc,size,bold);const a=doc.splitTextToSize(String(text),w);doc.text(a,x,y);return y+a.length*lh}
function title(doc,t,p){ink(doc,'#253833');font(doc,11,true);doc.text(t,12,12);font(doc,9);doc.text('dantagle.cl/'+p,203,12,{align:'right'});doc.setDrawColor(180);doc.line(12,15,203,15)}
function footer(doc,i){font(doc,9);ink(doc,'#666666');doc.text(String(i),108,270,{align:'center'})}
function card(doc,x,y,w,h,kind,t,body,index,fill='#f2e9d5'){
 color(doc,fill);doc.roundedRect(x,y,w,h,2,2,'F');doc.setDrawColor(165,155,140);doc.setLineDashPattern([1,1],0);doc.rect(x,y,w,h);doc.setLineDashPattern([],0);
 ink(doc,'#394c46');let v=lines(doc,kind+' / '+index,x+4,y+8,w-8,9,4,true);v=lines(doc,t,x+4,v+5,w-8,12,5.2,true);lines(doc,body,x+4,v+3,w-8,10,4.2);}
function sheetCards(doc,cards,product,make){let per=6;for(let i=0;i<cards.length;i+=per){doc.addPage();title(doc,'RECORTA POR LA LÍNEA PUNTEADA',product);cards.slice(i,i+per).forEach((q,j)=>make(q,j%3*64+12,Math.floor(j/3)*118+21,62,116));footer(doc,doc.getNumberOfPages())}}
export async function downloadPDF(product,d){
 if(!window.jspdf?.jsPDF)throw Error('No se cargó el generador. Actualiza la página.');
 const doc=new window.jspdf.jsPDF({unit:'mm',format:'letter',compress:true});const P=PRODUCTS[product];
 doc.setProperties({title:P.title,author:'Dan Tagle',subject:'Edición personalizada'});
 if(product==='cuento'){
  const pages=story(d);for(let i=0;i<pages.length;i++){if(i)doc.addPage();let p=pages[i];color(doc,'#fcf6e8');doc.rect(0,0,216,279.4,'F');title(doc,'MI MUNDO DE CUENTO','cuento');let canvas=document.createElement('canvas');canvas.width=1200;canvas.height=675;illustration(canvas,d,p.scene);doc.addImage(canvas.toDataURL('image/jpeg',.9),'JPEG',12,26,192,108);ink(doc,'#263d37');let y=lines(doc,p.title,18,154,180,25,11,true);lines(doc,p.text,18,y+12,180,17,8.5);footer(doc,i+1)}
 }else if(product==='tablero'){
  title(doc,'LA RUTA DE NOSOTROS','tablero');ink(doc,'#263d37');let y=lines(doc,d.edition,12,29,190,23,10,true);y=lines(doc,d.note,12,y+4,190,12,5.5);y=Math.max(y+8,62);const grid=cells(d),colors=({'Costa':['#d8e7d8','#f2d9a9','#e8e5d7','#d8e0e7','#f0d9d5'],'Bosque':['#bdd6a4','#d8c8a6','#e8e5d7','#c0d7c9','#e8bb9c'],'Atardecer':['#e6c0dc','#f4ce95','#e8e5d7','#d6d2ef','#efbdc0']})[d.palette];const index=['Inicio','Lugar','Pausa','Recuerda','Desafío'];grid.forEach((q,i)=>{let x=12+(i%4)*48,y0=y+Math.floor(i/4)*29;color(doc,colors[index.indexOf(q.kind)]);doc.roundedRect(x,y0,46,27,2,2,'F');ink(doc,'#273831');font(doc,9,true);doc.text(String(i+1),x+3,y0+5);lines(doc,q.label,x+3,y0+11,40,10,4.3,true)});footer(doc,1);
  doc.addPage();title(doc,'REGLAS Y FICHAS','tablero');ink(doc,'#263d37');let yy=lines(doc,'Cómo se juega',12,30,192,24,10,true);for(const [i,t] of ['Prepara el tablero, recorta las cartas y fichas. Cada jugador empieza en casilla 1 y con 0 puntos. Usa un dado real de seis caras (no incluido).','Juega 6 rondas. En tu turno lanza el dado, avanza y resuelve el tipo de casilla. Inicio o pausa: suma 1 punto. En las demás casillas, toma una carta del tipo correspondiente; si no quedan, toma cualquiera y vuelve a barajar al agotar el mazo. En lugar: toma cualquier carta.','Si completas la carta, suma 2 puntos. Siempre puedes pasar sin penalización. Al terminar 6 rondas, gana el mayor puntaje; en empate comparten la victoria. En cooperativo, sumen todos: objetivo '+(players(d).length*6)+' puntos.','Usen las fichas y anoten los puntos a mano. El tablero sigue la numeración: después de la casilla 24 vuelve a 1.'].entries())yy=lines(doc,(i+1)+'. '+t,12,yy+5,190,12,5.5);
  yy+=10;players(d).forEach((n,i)=>{let x=12+(i%3)*64,y0=yy+Math.floor(i/3)*22;color(doc,colors[i%colors.length]);doc.roundedRect(x,y0,62,19,2,2,'F');ink(doc,'#263d37');lines(doc,(i+1)+' · '+n,x+3,y0+8,56,10,4,true)});
  sheetCards(doc,boardCards(d),'tablero',(q,x,y,w,h)=>card(doc,x,y,w,h,q.kind,'Carta '+q.id,q.text,q.id));
 }else{
  title(doc,'52 CITAS PENDIENTES','citas');ink(doc,'#553d48');let y=lines(doc,d.a+' & '+d.b,12,37,192,26,11,true);y=lines(doc,d.note,12,y+5,192,15,7);y=lines(doc,'Una cita cada semana a partir del '+d.start+'. Recorta las cartas y guarda las realizadas. Los planes se pueden adaptar al presupuesto y al tiempo de ambos.',12,y+7,192,12,5.8);
  const cs=dateCards(d);for(let i=0;i<52;i++){let x=12+(i%4)*48,y0=y+10+Math.floor(i/4)*13;doc.setDrawColor(140);doc.rect(x,y0,4,4);font(doc,9);doc.text('Semana '+(i+1),x+6,y0+3)}footer(doc,1);
  sheetCards(doc,cs,'citas',(q,x,y,w,h)=>card(doc,x,y,w,h,q.kind,q.title,q.date+' · '+q.pace+'\n\n'+q.text,q.id,'#f6e7e2'));
 }
 doc.save(product+'-edicion-personalizada.pdf');
}
export function downloadCalendar(d){const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');const ical=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dan Tagle//52 citas//ES','CALSCALE:GREGORIAN',...dateCards(d).flatMap(q=>['BEGIN:VEVENT','UID:'+q.id+'-'+q.date+'-'+Date.now()+'@dantagle.cl','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+q.date.replace(/-/g,''),'SUMMARY:'+esc(q.title),'DESCRIPTION:'+esc(q.text),'END:VEVENT']),'END:VCALENDAR'].join('\r\n');const url=URL.createObjectURL(new Blob([ical],{type:'text/calendar;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='52-citas-pendientes.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
