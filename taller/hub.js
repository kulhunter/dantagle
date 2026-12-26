(()=>{const {esc,render,presets,generic}=PrintStudio,root=document.querySelector("#hub-grid");
for(const p of [{slug:"aventura",title:"Nuestra aventura",desc:"Tres mundos jugables y una sorpresa con sus recuerdos.",price:19900,img:"/mision/assets/valley.webp",kicker:"VIDEOJUEGO PERSONALIZADO"},{slug:"abrelo-cuando",title:"Ábrelo cuando…",desc:"Cinco cartas digitales para los momentos en que más te necesite.",price:9900,img:"/experiencias/cartas.webp",kicker:"CARTAS INTERACTIVAS"}]){
 const a=document.createElement("a");a.href="/"+p.slug+"/";a.className="hub-card";a.innerHTML='<div class="hub-media hub-mision" style="background:#713949"><img class="hub-picture" src="'+p.img+'" alt="'+esc(p.title)+'"></div><div class="hub-content"><div class="eyebrow">'+p.kicker+'</div><h2>'+esc(p.title)+'</h2><p>'+esc(p.desc)+'</p><div class="hub-price"><b>$'+p.price.toLocaleString("es-CL")+' CLP</b><span>Personalizar →</span></div></div>';root.append(a);
}
for(const [slug,p] of Object.entries(TALLER)){
 const d={...Object.fromEntries(p.fields.map(f=>[f[0],f[2]])),version:1,theme:"classic",places:[...(p.kind==="board-personal"?generic:presets.Santiago||generic)]};
 const a=document.createElement("a");a.href="/"+slug+"/";a.className="hub-card";
 a.innerHTML='<div class="hub-media '+p.color+'">'+(p.kind==="story"?'<div class="preview-page">'+render(p.kind,d)[0]+'</div>':'<div class="preview-page">'+render(p.kind,d)[0]+'</div>')+'</div><div class="hub-content"><div class="eyebrow">'+esc(p.pages)+'</div><h2>'+esc(p.title)+'</h2><p>'+esc(p.subtitle)+'</p><div class="hub-price"><b>$'+p.price.toLocaleString("es-CL")+' CLP</b><span>Personalizar →</span></div></div>';
 root.append(a);const preview=a.querySelector(".preview-page");const scale=()=>preview.style.setProperty("--scale",preview.clientWidth/(215.9*96/25.4));new ResizeObserver(scale).observe(preview);scale();
}
const a=document.createElement("a");a.href="/mision/";a.className="hub-card";a.innerHTML='<div class="hub-media hub-mision"><img class="hub-picture" src="/mision/assets/valley.webp" alt="Una aventura en un valle mágico"></div><div class="hub-content"><div class="eyebrow">JUEGO DIGITAL</div><h2>MISIÓN</h2><p>Una aventura protagonizada por alguien especial.</p><div class="hub-price"><b>Vista previa gratuita</b><span>Jugar →</span></div></div>';root.append(a);
})();
