import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd(), owner=process.argv[2], destination=process.argv[3];
if(process.env.REBUILD_LEGACY_REGALOS!=='1') throw Error('Catálogo archivado; regenerar solo en un checkout aislado con REBUILD_LEGACY_REGALOS=1.');
if(!owner||!destination)throw Error('Uso: node scripts/build-regalos.mjs <fuentes privadas> <directorio privado R2>');
for(const folder of [owner,destination]){
  const local=path.relative(root,path.resolve(folder));
  if(!local||(!local.startsWith('..'+path.sep)&&local!=='..'))throw Error('Las fuentes y los productos completos deben quedar fuera del repositorio.');
}
const base='https://dantagle.cl', out=path.join(root,'regalos');
const groups=[
  ['eventos','Fiestas y verano','Desde la cuenta regresiva de Año Nuevo hasta una sobremesa que nadie quiere terminar.','AÑO NUEVO',1],
  ['parejas','Pareja y San Valentín','Planes para hacer juntos, con algo que elegir, resolver o recordar.','ENTRE DOS',2],
  ['juegos','Misterios y cumpleaños','Pistas y casos originales que se pueden jugar en una mesa o en un teléfono.','PELIGRO: PISTAS',3],
  ['familia','Familia y vuelta a clases','Herramientas para ordenar la semana y juegos que no dependen del Wi-Fi.','VIDA EN COMÚN',4],
  ['herramientas','Regalos para todo el año','Para cambios de casa, despedidas y otros momentos que merecen un gesto propio.','OTROS HITOS',5],
];
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0});
const brand=await readFile('productos/index.html','utf8');
const chrome=kind=>brand.match(new RegExp('<!-- DT:'+kind+'[^>]*-->[\\s\\S]*?<!-- DT:end-'+kind+' -->'))[0];
const output=async(file,body)=>{ await mkdir(path.dirname(file),{recursive:true});await writeFile(file,body);};
const themes=new Set(['sol','rosa','verde','noche']);
const products=[], used=new Set();
const publicMap={};
for(const [engine,, ,label] of groups){
  const data=JSON.parse(await readFile(path.join(owner,engine+'.json'),'utf8'));
  if(data.length!==8)throw Error(engine+' needs exactly 8 products');
  await copyFile(path.join(owner,engine+'.mjs'),path.join(out,'assets',engine+'.mjs'));
  for(const p of data) {
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)||used.has(p.slug)||['compra','assets','muestras'].includes(p.slug)||
       !p.title||!p.subtitle||!p.description||!p.occasion||!p.audience||!Number.isInteger(p.price)||p.price<3990||p.price>14990||
       !p.demo||!p.content||!Array.isArray(p.features)||p.features.length!==3||!themes.has(p.theme)||JSON.stringify(p.demo)===JSON.stringify(p.content))throw Error('Ficha inválida: '+p.slug);
    used.add(p.slug); products.push({...p,engine,label});
    publicMap[p.slug]={title:p.title,price:p.price,engine,version:'v1'};
    await output(path.join(out,'muestras',p.slug+'.json'),JSON.stringify({engine,data:p.demo}));
    await output(path.join(destination,'products',p.slug,'v1.json'),JSON.stringify({engine,data:p.content}));
  }
}
function art(p,big=false){
  const n=[...p.slug].reduce((s,c)=>s+c.charCodeAt(0),0);
  const line=(n%5)*11+28;
  return `<div class="g-art ${big?'g-hero-art':''}" data-theme="${escape(p.theme)}" aria-hidden="true"><svg viewBox="0 0 480 320" preserveAspectRatio="xMidYMid slice" fill="none"><defs><pattern id="p-${p.slug}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="currentColor" stroke-opacity=".16"/></pattern></defs><path d="M0 0h480v320H0z" fill="url(#p-${p.slug})"/><path d="M30 34h420v250H30z" stroke="currentColor" stroke-opacity=".25"/><circle cx="${line+35}" cy="73" r="${line}" stroke="currentColor" stroke-opacity=".55"/><circle cx="${405-line}" cy="250" r="${line+22}" stroke="currentColor" stroke-opacity=".45"/><path d="M70 255V179h44v76zm285-145V53h49v57zM335 191h102m-51-51v102M65 97h70m-35-35v70" stroke="currentColor" stroke-opacity=".43"/></svg><strong>${escape(p.title)}</strong><small>${escape(p.label)}</small></div>`;
}
function page(title,desc,url,body,{script='',noindex=false,robotsExtra=''}={}){
return `<!doctype html>
<html lang="es-CL"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} | Dan Tagle</title><meta name="description" content="${escape(desc)}">
${noindex?'<meta name="robots" content="noindex,nofollow">':`<link rel="canonical" href="${base+url}"><meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(desc)}"><meta property="og:url" content="${base+url}">`}
<meta name="referrer" content="strict-origin-when-cross-origin"><link rel="icon" href="/brand/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="/brand/site.css"><link rel="stylesheet" href="/regalos/assets/shop.css"><script src="/brand/nav.js" defer></script>${script?`<script type="module" src="/regalos/assets/${script}.mjs"></script>`:''}</head>
<body class="dt-site gift-shop">${chrome('header')}${body}${chrome('footer')}</body></html>
`;}
const link=p=>'/regalos/'+p.slug+'/';
function card(p){return `<article class="g-card" data-search="${escape([p.title,p.subtitle,p.occasion,p.audience,p.description,p.features.join(' '),groups.find(g=>g[0]===p.engine)[1]].join(' '))}">${art(p)}<div class="g-card-body"><h4><a href="${link(p)}">${escape(p.title)}</a></h4><p>${escape(p.subtitle)}</p><p class="g-note">${escape(p.occasion)} · ${money.format(p.price)} CLP</p><a class="g-btn" href="${link(p)}">Ver producto</a></div></article>`;}
const hero={slug:'regalos-para-hacer',title:'Un regalo que pasa.',theme:'verde',label:'UNA COLECCIÓN DE DAN TAGLE'};
const catalog=groups.map(([id,label,desc])=>`<section class="g-group" id="${id}"><h3>${escape(label)}</h3><p>${escape(desc)}</p><div class="g-grid">${products.filter(p=>p.engine===id).map(card).join('')}</div></section>`).join('');
await output(path.join(out,'index.html'),page('Regalos digitales e interactivos en Chile','Juegos, experiencias y herramientas originales para Año Nuevo, San Valentín, cumpleaños y familia. Prueba antes de elegir.','/regalos/',`<main id="dt-main" class="dt-page g-wrap" tabindex="-1">
<header class="g-hero"><div><p class="g-eyebrow">Regalos / Colección 01 / Chile</p><h1>Regalos para hacer, no para guardar.</h1><p class="g-deck">Una cuenta regresiva que puedes dirigir. Un misterio que se resuelve entre todos. Una cita que se decide entre dos. Prueba una parte antes de elegir.</p><div class="g-tools"><a class="g-btn primary" href="#catalogo">Explorar 40 productos</a><a class="g-btn" href="/regalos/compra/">Abrir mi compra</a></div></div>${art(hero,true)}</header>
<div class="g-intro"><div><b>Prueba en el navegador</b><p>No necesitas descargar una app para abrir la demo.</p></div><div><b>Elige por ocasión</b><p>Planes, juegos y herramientas hechos en español de Chile.</p></div><div><b>Sin envíos físicos</b><p>Las fichas indican qué incluye la versión completa y cuándo está disponible.</p></div></div>
<section class="g-section" id="catalogo"><h2>Elige la ocasión</h2><nav class="g-tools g-shop-links" aria-label="Ocasiones">${groups.map(([id,label])=>`<a class="g-btn" href="#${id}">${label}</a>`).join('')}</nav><div class="g-filter"><label class="g-search" for="buscar">Buscar producto<input type="search" id="buscar" placeholder="Ej. misterio, Año Nuevo, pareja"></label><button class="g-btn" id="limpiar" type="button">Limpiar búsqueda</button></div><p class="g-result" id="resultados" role="status">40 productos</p>${catalog}</section></main>`,{script:'catalog'}));
for(const p of products){
  const group=groups.find(g=>g[0]===p.engine);
  const related=products.filter(q=>q.engine===p.engine&&q.slug!==p.slug).slice(0,3);
  await output(path.join(out,p.slug,'index.html'),page(p.title+' · '+p.occasion,p.description,link(p),`<main id="dt-main" class="dt-page g-wrap" tabindex="-1" data-slug="${p.slug}">
 <nav class="g-breadcrumb g-noprint" aria-label="Ruta"><a href="/regalos/">Regalos</a> / <a href="/regalos/#${p.engine}">${escape(group[1])}</a></nav>
 <header class="g-hero"><div><p class="g-eyebrow">${escape(p.occasion)} · Producto digital</p><h1>${escape(p.title)}</h1><p class="g-deck">${escape(p.description)}</p><p class="g-note"><strong>Para:</strong> ${escape(p.audience)}</p><div class="g-tools"><a class="g-btn primary" href="#demo">Probar muestra</a><a class="g-btn" href="#precio">Ver precio y acceso</a></div></div>${art(p,true)}</header>
 <div class="g-detail"><section id="demo"><p class="g-eyebrow g-noprint">Muestra interactiva / sin pago</p><h2 class="g-noprint">Pruébalo antes de elegir</h2><p class="g-note g-noprint">La demo tiene contenido de muestra. Lo que hagas aquí no se guarda en la tienda.</p><div class="g-tools g-noprint"><button type="button" class="g-btn primary" id="demo-boton" aria-controls="demo-app">Abrir demo</button></div><div class="g-app" tabindex="-1" id="demo-app" hidden></div><noscript><p>Activa JavaScript para usar la muestra interactiva.</p></noscript></section>
 <aside class="g-buy g-noprint" id="precio"><h2>Qué recibes</h2><ul>${p.features.map(x=>`<li>${escape(x)}</li>`).join('')}</ul><p class="g-price">${money.format(p.price)} CLP</p><p id="modo-pago" class="g-note">Vista previa del catálogo. La compra se habilita cuando la pasarela esté disponible.</p>
 <form id="comprar-form" hidden><label for="correo-compra">Correo para el pago</label><input id="correo-compra" name="email" type="email" autocomplete="email" required maxlength="160"><label><input type="checkbox" name="consent" required> Acepto las <a href="/terminos-y-condiciones.html">condiciones de compra</a> y el uso de mi correo para gestionar el pedido según la <a href="/politica-de-privacidad.html">política de privacidad</a>.</label><button class="g-btn primary" id="comprar">Generar enlace de pago</button></form>
 <output id="compra-estado" class="g-status" aria-live="polite"></output><div hidden><label for="codigo-compra">Código privado de compra</label><input id="codigo-compra" readonly><button type="button" class="g-btn" id="copiar-codigo">Copiar</button></div><a class="g-btn primary" id="ir-flow" hidden>Ir a Flow</a><p class="g-note"><a href="/regalos/compra/">Abrir mi compra</a></p></aside></div>
 <section class="g-section g-related"><h2>Más para esta ocasión</h2><div class="g-grid">${related.map(card).join('')}</div></section></main>`,{script:'product'}));
}
await output(path.join(out,'compra','index.html'),page('Abrir mi compra','Recupera el producto de una compra confirmada.','/regalos/compra/',`<main id="dt-main" class="dt-page g-wrap" tabindex="-1"><nav class="g-breadcrumb g-noprint"><a href="/regalos/">Volver al catálogo</a></nav><section class="g-section"><p class="g-eyebrow g-noprint">Recuperación de compra</p><h1 class="g-noprint">Abre tu producto</h1><p class="g-note g-noprint">Pega el código privado que guardaste al pedir el enlace de pago. Si Flow aún está confirmando, puedes volver a consultar sin pagar otra vez.</p><label class="g-search g-noprint" hidden>Pedidos en este navegador<select id="compras-locales"><option value="">Selecciona un producto</option></select></label><form id="recuperar" class="g-filter g-noprint"><label class="g-search">Código privado<input name="recibo" maxlength="64" minlength="64" pattern="[a-fA-F0-9]{64}" required autocomplete="off" spellcheck="false"></label><button class="g-btn primary">Consultar compra</button></form><p class="g-status g-noprint" id="estado" role="status"></p><a class="g-btn primary g-noprint" id="continuar-pago" hidden>Continuar pago en Flow</a><div class="g-app" id="producto-comprado" tabindex="-1" hidden></div></section></main>`,{script:'receipt',noindex:true}));
await output(path.join(root,'workers','regalos-shop','catalog.mjs'),'export default '+JSON.stringify(publicMap,null,2)+';\n');
const sitemap=path.join(root,'sitemap.xml');
let xml=await readFile(sitemap,'utf8');
xml=xml.replace(/\s*<url><loc>https:\/\/dantagle\.cl\/regalos\/[^<]*<\/loc><\/url>/g,'');
xml=xml.replace('</urlset>', ['/regalos/',...products.map(link)].map(p=>'  <url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>');
await output(sitemap,xml);
console.log('40 landings + catalogue + 40 demos + 40 private R2 assets verified');
