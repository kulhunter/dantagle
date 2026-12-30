// Receives only the validated delivery payload from the receipt flow.
export function mount(container,data,{demo=false}={}){
  if(demo||!data||typeof data.filename!=='string'||!/^[-A-Za-z0-9_ ]{1,76}\.zip$/.test(data.filename)||
      typeof data.zip!=='string'||data.zip.length<32||data.zip.length>240000)throw new Error('Archivo no disponible');
  const raw=atob(data.zip);
  if(raw.length<22||raw.length>180000||!raw.startsWith('PK\u0003\u0004'))throw new Error('Archivo no disponible');
  const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
  const button=document.createElement('button'),intro=document.createElement('p');
  button.type='button';button.className='g-btn primary';button.textContent='Descargar archivo ZIP';
  intro.textContent='Descarga tu archivo y abre la guía incluida. Conserva tu código de compra para recuperarlo en otro navegador.';
  button.addEventListener('click',()=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([bytes],{type:'application/zip'}));link.download=data.filename;
    document.body.append(link);link.click();const url=link.href;link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  container.replaceChildren(intro,button);
}
