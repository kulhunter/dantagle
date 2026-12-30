const clean=s=>String(s??'').replace(/[→]/g,' > ').replace(/[✦◆]/g,'*');
const palette={ink:[25,31,35],accent:[153,72,39],muted:[95,96,91],paper:[247,242,231]};
export function buildCasePDF(game,{isDossier=false,size='letter'}={},JsPDF=globalThis.jspdf?.jsPDF){
 if(!JsPDF)throw Error('El generador de PDF no está disponible. Actualiza la página.');
 const doc=new JsPDF({unit:'mm',format:['letter','a4','legal'].includes(size)?size:'letter',compress:true});
 const w=doc.internal.pageSize.getWidth(),h=doc.internal.pageSize.getHeight(),m=16,wide=w-2*m;let y=30,label='';
 const ink=(c='ink')=>doc.setTextColor(...palette[c]);
 const font=(s=12,b='normal')=>{doc.setFont('helvetica',b);doc.setFontSize(s)};
 function frame(name){label=name;doc.setFillColor(...palette.paper);doc.rect(0,0,w,21,'F');ink('accent');font(9,'bold');doc.text(isDossier?'EL EXPEDIENTE':'ESCAPE ROOM',m,9);font(8);doc.text(clean(game.caseNumber),w-m,9,{align:'right'});ink();font(10,'bold');doc.text(clean(name),m,16);doc.setDrawColor(...palette.accent);doc.line(m,22,w-m,22);y=32}
 function page(name){doc.addPage();frame(name)}
 function ensure(n){if(y+n>h-22)page(label+' / continuación')}
 function text(s,fs=12,b='normal',color='ink',after=5){font(fs,b);ink(color);const lines=doc.splitTextToSize(clean(s),wide);const line=fs*.44;for(const l of lines){ensure(line+2);font(fs,b);ink(color);doc.text(l,m,y);y+=line}y+=after}
 function table(a){const n=a.headers.length,cw=wide/n;const row=(values,header=false)=>{font(header?9:10,header?'bold':'normal');const cols=values.map(t=>doc.splitTextToSize(clean(t),cw-5)),height=Math.max(...cols.map(x=>x.length))*4.5+5;ensure(height+4);if(header){doc.setFillColor(...palette.paper);doc.rect(m,y-4,wide,height,'F')}doc.setDrawColor(183,176,164);for(let i=0;i<n;i++){doc.rect(m+i*cw,y-4,cw,height);ink(header?'accent':'ink');font(header?9:10,header?'bold':'normal');doc.text(cols[i],m+i*cw+2.5,y+1,{lineHeightFactor:1.15})}y+=height};row(a.headers,true);a.rows.forEach(x=>row(x));y+=7}
 function artifact(a){text(a.title,16,'bold','accent');if(a.headers&&a.rows)table(a);for(const p of a.paragraphs||[])text(p,12)}
 doc.setProperties({title:clean(game.title),author:'Dan Tagle',subject:'Juego imprimible personalizado'});
 frame('INICIO · PARA EL EQUIPO');text(game.title,27,'bold');text('Equipo: '+game.team,15,'bold','accent');text(game.theme+' · '+game.level,12,'bold');text(game.briefing,13);text(game.mission,13,'bold');
 text(isDossier?'Lean los documentos en cualquier orden. Discutan las pistas, registren su hipótesis y pidan a la persona anfitriona que compruebe las cuatro respuestas.':'Lean una prueba a la vez. La persona anfitriona confirma la respuesta y entrega el fragmento correspondiente. No lean el documento final hasta reunir todos los fragmentos. Usen lápiz y papel.',12);text('Importante: separa las últimas hojas de soluciones y pistas. Consérvalas únicamente con la persona anfitriona.',11,'bold','accent');
 if(isDossier){
  for(const [i,d] of game.docs.entries()){page('EVIDENCIA '+String(i+1).padStart(2,'0'));text(d.title||d.artifact.title,23,'bold');if(d.intro)text(d.intro);artifact(d.artifact);text('Observaciones: ___________________________________________',11,'normal','muted')}
  page('HIPÓTESIS · PARA EL EQUIPO');text('Lleguen a una conclusión',24,'bold');for(const [name,opts] of [['Responsable',game.suspects.map(s=>s.name)],['Motivo',game.motiveOptions.map(s=>s.value+' · '+s.label)],['Lugar',game.rooms],['Procedimiento',game.methods]]){text(name,15,'bold','accent',2);for(const opt of opts)text('[ ] '+opt,10,'normal','ink',1);y+=5}text('Pruebas que sustentan la hipótesis:',12,'bold');for(let i=0;i<3;i++)text('________________________________________________________________',10,'normal','muted',1);
  page('SOLUCIONARIO · SOLO ANFITRIÓN');text('No entregar al equipo',24,'bold','accent');for(const [key,value] of Object.entries(game.answers))text(({culprit:'Responsable',motive:'Motivo',room:'Lugar',method:'Procedimiento'}[key]||key)+': '+value,13,'bold');for(const s of game.solution)text(s);text(game.resolution,13,'bold');text('Pistas progresivas',16,'bold','accent');for(const [i,hint] of game.hints.entries())text((i+1)+'. '+hint);
 }else{
  for(const s of game.stages){page('PRUEBA '+String(s.id).padStart(2,'0'));text(s.title,24,'bold');text(s.intro);artifact(s.artifact);text(s.prompt,14,'bold','accent');text('Respuesta: ___________________________________________',13);if(s.fragment)text('Fragmento validado por anfitrión: ____ = ____',12,'bold')}
  page('SOLUCIONARIO · SOLO ANFITRIÓN');text('No entregar al equipo',24,'bold','accent');text('Confirma cada respuesta antes de entregar su fragmento. Conserva los ceros iniciales cuando corresponda.',12);
  for(const s of game.stages){text('Prueba '+s.id+' · '+s.title,15,'bold','accent');text('Respuesta: '+s.answer+(s.fragment?' · Fragmento '+s.fragment.tag+' = '+s.fragment.digit:''),13,'bold');text(s.solution);for(const [i,hint] of s.hint.entries())text('Pista '+(i+1)+': '+hint,11,'normal','muted')}
  text('Resolución',17,'bold','accent');text(game.resolution,13);
 }
 const count=doc.getNumberOfPages();for(let i=1;i<=count;i++){doc.setPage(i);font(8);ink('muted');doc.setDrawColor(183,176,164);doc.line(m,h-14,w-m,h-14);doc.text('dantagle.cl/'+(isDossier?'expediente':'escape'),m,h-9);doc.text(i+' / '+count,w-m,h-9,{align:'right'})}
 return doc
}
export function downloadCasePDF(game,opts){const doc=buildCasePDF(game,opts);doc.save((opts.isDossier?'expediente':'escape')+'-'+game.caseNumber+'.pdf')}
