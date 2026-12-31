export const IMPORT_LIMIT=200, LEDGER_LIMIT=3000, SHEET_LIMIT=200;
export const FORMATS=Object.freeze({letter:'Carta',a4:'A4'});
const aliases=new Set(['nombre','name','nombre completo','asistente','attendee']);
const headerKey=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const nameOK=s=>typeof s==='string'&&s.length>0&&s.length<=70&&!/[\u0000-\u001f\u007f]/.test(s);
function rowsFor(source, delimiter) {
  const rows=[]; let row=[], value='', quoted=false, closed=false;
  const field=()=>{row.push(value.trim());value='';closed=false};
  for (let i=0;i<source.length;i++) {
    const c=source[i];
    if (quoted) {
      if (c!=='"') value+=c;
      else if (source[i+1]==='"') {value+='"';i++;}
      else {quoted=false;closed=true;}
    } else if (c===delimiter) field();
    else if (c==='\n') {field(); if (row.some(Boolean)) rows.push(row);row=[];}
    else if (c==='"'&&!value.trim()&&!closed) {value='';quoted=true;}
    else if (closed) {if(c!==' ')throw Error('Hay texto después de una comilla de cierre.');}
    else if (c==='"') throw Error('Hay una comilla sin escapar en la lista.');
    else value+=c;
  }
  if (quoted) throw Error('Falta cerrar una comilla en la lista.');
  field(); if(row.some(Boolean)) rows.push(row);
  return rows;
}
export function parseAttendance(raw) {
  if(typeof raw!=='string'||raw.length>32000)throw Error('Usa una lista de hasta 32.000 caracteres.');
  const s=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
  if(!s)throw Error('Pega al menos un nombre.');
  const first=s.split('\n',1)[0], candidates=['\t',';',','].filter(d=>first.includes(d));
  let rows, nameColumn=0;
  if(candidates.length) {
    for(const delimiter of candidates) {
      let candidate;
      try {candidate=rowsFor(s,delimiter);} catch {continue;}
      if(candidate[0]?.length>1) {
        const indices=candidate[0].flatMap((v,i)=>aliases.has(headerKey(v))?[i]:[]);
        if(indices.length>1)throw Error('Deja una sola columna Nombre.');
        if(indices.length===1) {nameColumn=indices[0];rows=candidate.slice(1);break;}
      }
    }
    if(!rows)throw Error('Si pegas columnas separadas por coma, tabulación o punto y coma, incluye un encabezado Nombre. Si el nombre lleva coma, ponlo entre comillas debajo de ese encabezado.');
  } else {
    rows=rowsFor(s,'\t');
    if(aliases.has(headerKey(rows[0][0])))rows.shift();
  }
  if(!rows.length||rows.length>IMPORT_LIMIT)throw Error('Cada lote admite de 1 a 200 nombres.');
  const names=rows.map(row=>row[nameColumn]??'');
  const invalid=names.findIndex(name=>!nameOK(name));
  if(invalid>=0)throw Error('Nombre vacío, con saltos o de más de 70 caracteres en el registro '+(invalid+1)+'.');
  return names;
}
export function makeAttendanceBatch(names,ledger,issueCode) {
  if(!Array.isArray(names)||names.length<1||names.length>IMPORT_LIMIT||names.some(s=>typeof s!=='string'||!nameOK(s)))throw Error('Lista de nombres no válida.');
  if(ledger.length+names.length>LEDGER_LIMIT)throw Error('Este navegador admite hasta 3.000 entradas por edición.');
  const used=new Set(ledger.map(row=>row.id));
  return names.map(name=>{
    for(let i=0;i<12;i++) {
      const id=issueCode();
      if(!/^[0-9A-F]{14}$/.test(id)||used.has(id))continue;
      used.add(id);return {id,name,used:false,stamps:0,redeemed:0};
    }
    throw Error('No pude generar IDs únicos. No se agregaron registros.');
  });
}
export function selectPendingBadges(ledger,rawQuery='',rawPage=1){
  const query=headerKey(String(rawQuery)).replace(/\s+/g,' ');
  const exactCode=/^[0-9a-f]{14}$/.test(query)?query.toUpperCase():null;
  const all=ledger.filter(t=>!t.used);
  const matching=all.filter(t=>!query||(exactCode?t.id===exactCode:headerKey(t.name).replace(/\s+/g,' ').includes(query)));
  const pageCount=Math.ceil(matching.length/SHEET_LIMIT),n=Number(rawPage);
  const page=Number.isInteger(n)&&n>0?Math.min(n,pageCount||1):1;
  const start=(page-1)*SHEET_LIMIT;
  return {tickets:matching.slice(start,start+SHEET_LIMIT),pending:all.length,found:matching.length,pageCount,page,start};
}
export function pageGeometry(width,height){
  const cardWidth=85,cardHeight=54,gap=7,cols=2,rows=4;
  const x=(width-cols*cardWidth-gap)/2,y=24;
  if(x<12||height-y-rows*cardHeight-(rows-1)*gap<13)throw Error('Papel no compatible.');
  return {cardWidth,cardHeight,gap,cols,rows,x,y};
}
function wrap(pdf,text,width,start,min,limit=2) {
  let font=start,lines;
  do {pdf.setFontSize(font);lines=pdf.splitTextToSize(text,width);if(lines.length<=limit)break;font--;} while(font>=min);
  pdf.setFontSize(Math.max(font,min));
  if(lines.length>limit) {
    lines=lines.slice(0,limit);
    let tail=lines[limit-1];
    while(pdf.getTextWidth(tail+'…')>width&&tail)tail=tail.slice(0,-1);
    lines[limit-1]=tail.trimEnd()+'…';
  }
  return lines;
}
export function renderBadgeBook({format,eventName,tickets,demo=false,makePDF,qrImage}){
  if(!Object.hasOwn(FORMATS,format)||!Array.isArray(tickets)||!tickets.length||tickets.length>SHEET_LIMIT||
    tickets.some(t=>!nameOK(t.name)||!(/^[A-F0-9]{14}$/.test(t.id))))throw Error('Selecciona entre 1 y 200 entradas pendientes.');
  const pdf=makePDF(format), w=pdf.internal.pageSize.getWidth(),h=pdf.internal.pageSize.getHeight(),l=pageGeometry(w,h);
  const per=l.cols*l.rows,pages=Math.ceil(tickets.length/per);
  for(let pi=0;pi<pages;pi++){
    if(pi)pdf.addPage(format,'portrait');
    pdf.setFont('helvetica','bold');pdf.setFontSize(15);pdf.setTextColor('#182d29');pdf.text('ACREDITACIONES',l.x,15);
    pdf.setFont('helvetica','normal');pdf.setFontSize(8);pdf.text(FORMATS[format]+'  /  '+(pi+1)+' de '+pages,w-l.x,15,{align:'right'});
    for(const [i,t] of tickets.slice(pi*per,pi*per+per).entries()){
      const x=l.x+(i%l.cols)*(l.cardWidth+l.gap),y=l.y+Math.floor(i/l.cols)*(l.cardHeight+l.gap);
      pdf.setLineWidth(0.16);pdf.setDrawColor('#8d9994');pdf.setLineDashPattern([1,1],0);
      pdf.rect(x,y,l.cardWidth,l.cardHeight);pdf.setLineDashPattern([],0);
      pdf.setFillColor('#19342e');pdf.rect(x+.25,y+.25,l.cardWidth-.5,14,'F');
      pdf.setTextColor('#fcfbef');pdf.setFont('helvetica','bold');
      pdf.text(wrap(pdf,String(eventName||'Evento').slice(0,80),75,12,9),x+5,y+6,{lineHeightFactor:1.03});
      pdf.setTextColor('#476159');pdf.setFont('helvetica','normal');pdf.setFontSize(7);
      pdf.text(demo?'MUESTRA · NO VÁLIDA':'PASE PERSONAL',x+5,y+22);
      pdf.setFont('helvetica','bold');pdf.setTextColor('#172e28');
      pdf.text(wrap(pdf,t.name,44,14,10,3),x+5,y+30,{lineHeightFactor:1.06});
      pdf.setFont('courier','normal');pdf.setFontSize(8);pdf.text(t.id,x+5,y+49);
      const qr=qrImage(t.id);
      if(!qr)throw Error('No se cargó el generador QR. Reintenta.');
      pdf.addImage(qr,'PNG',x+55,y+20,23,23);
      pdf.setFont('helvetica','normal');pdf.setFontSize(6);pdf.text('CONTROL',x+66.5,y+49,{align:'center'});
    }
    pdf.setFont('helvetica','normal');pdf.setFontSize(7);pdf.setTextColor('#364640');
    pdf.text('Imprime en tamaño real (100%) · recorta por la línea punteada.',l.x,h-7);
  }
  return pdf;
}
export function mountAttendanceBatch({host, eventName, isDemo, getLedger, addRecords, issueCode, makePDF, qrImage}){
  const panel=document.createElement('details');
  panel.style.margin='1rem 0';
  panel.innerHTML='<summary>Emitir e imprimir entradas por lote</summary>'+
    '<p class="note">Pega un nombre por línea, o una tabla con encabezado Nombre. Los nombres no se envían a un servidor. Las coincidencias exactas se mantienen como personas distintas; revisa la lista antes de emitir.</p>'+
    '<form data-batch><label>Lista de nombres<textarea maxlength="32000" rows="5" autocomplete="off" spellcheck="false" placeholder="Nombre&#10;Camila Demo&#10;Nicolás Demo"></textarea></label>'+
    '<div class="row"><button type="button" data-example>Usar ejemplo ficticio</button><button type="submit">Revisar lista</button></div></form>'+
    '<div data-review hidden><p data-names></p><button type="button" class="primary" data-confirm></button></div>'+
    '<p data-result role="status" aria-live="polite"></p>'+
    '<form data-print><p class="note">Imprime o reimprime pases pendientes sin volver a emitirlos. El QR conserva su código original, sin incluir el nombre. El control se hace en este dispositivo.</p>'+
    '<label>Filtrar pendientes por nombre o código completo<input type="search" data-badge-query maxlength="70" autocomplete="off" spellcheck="false" placeholder="Ej.: Nicolás"></label>'+
    '<label>Tamaño de papel<select name="paper"><option value="letter">Carta</option><option value="a4">A4</option></select></label>'+
    '<div data-badge-pagination hidden><label>Lote del PDF<select name="batch-page"></select></label></div>'+
    '<p data-badge-count role="status" aria-live="polite"></p>'+
    '<button type="submit">Descargar PDF de pases</button></form>';
  host.append(panel);
  const q=s=>panel.querySelector(s), input=q('textarea'), status=q('[data-result]'), review=q('[data-review]');
  let names=null;
  function clear(){review.hidden=true;names=null;status.textContent='';}
  q('[data-example]').onclick=()=>{clear();input.value='Nombre\nCamila Demo\nNicolás Demo\nAntonia Demo';input.focus()};
  input.oninput=clear;
  q('[data-batch]').onsubmit=e=>{
    e.preventDefault();clear();
    try {
      names=parseAttendance(input.value);
      q('[data-names]').textContent='Vista previa: '+names.slice(0,4).join(' · ')+(names.length>4?' · …':'');
      q('[data-confirm]').textContent='Emitir '+names.length+(names.length===1?' entrada':' entradas');
      review.hidden=false;q('[data-confirm]').focus();
    } catch (err){status.textContent=err.message;}
  };
  q('[data-confirm]').onclick=()=>{
    try {
      if(!names)return;
      const list=makeAttendanceBatch(names,getLedger(),issueCode), n=list.length;
      addRecords(list,n);
    } catch(err){status.textContent=err.message;}
  };
  const filter=q('[data-badge-query]'), pager=q('[name="batch-page"]'), count=q('[data-badge-count]'), print=q('[data-print] button');
  function refreshPrint(reset=false){
    const page=reset?1:(pager.value||1), current=selectPendingBadges(getLedger(),filter.value,page);
    const {tickets,pending,found,pageCount,start}=current;
    if(pager.options.length!==pageCount){
      const options=Array.from({length:pageCount},(_,i)=>new Option('Lote '+(i+1),String(i+1)));
      pager.replaceChildren(...options);
    }
    if(pageCount)pager.value=String(current.page);
    q('[data-badge-pagination]').hidden=pageCount<2;
    count.textContent=found?'Este PDF incluye '+tickets.length+(tickets.length===1?' pase':' pases')+' ('+(start+1)+'–'+(start+tickets.length)+' de '+found+' '+(filter.value.trim()?'coincidencias':'pendientes')+').':
      pending?'No hay pases pendientes con ese nombre o código.':'No hay pases pendientes. Emite entradas para imprimir.';
    print.disabled=!tickets.length;
    return current;
  }
  filter.oninput=()=>refreshPrint(true);
  pager.onchange=()=>refreshPrint();
  q('[data-print]').onsubmit=e=>{
    e.preventDefault();
    try{
      const {tickets,page}=refreshPrint();
      if(!tickets.length)return;
      const format=q('[name="paper"]').value;
      const pdf=renderBadgeBook({format,eventName,tickets,demo:isDemo,makePDF,qrImage});
      pdf.save('acreditaciones-'+format+'-lote-'+page+'.pdf');
      status.textContent='PDF listo: '+tickets.length+(tickets.length===1?' pase.':' pases.')+' Imprime a escala 100%.';
    } catch(err){status.textContent=err.message;}
  };
  refreshPrint();
  return {panel,status};
}
