import GameLoop from "./vendor/kontra/gameLoop.js";
import {palettes,esc} from "./model.js";
// Original levels. The open-source fixed timestep loop handles timing.
export const W=960,H=600,ground=490;
export const levels=[
 {name:"El valle de los comienzos",sub:"Todo empezó con un encuentro",bg:"/mision/assets/valley.webp",tint:"#8bceac",size:2550,solids:[[0,550],[675,535],[1335,480],[1950,600]],ledges:[[290,382,155],[850,374,135],[1505,375,140],[2180,382,160]],stars:[[350,335],[915,327],[1570,328],[2280,335]],hazards:[1025,1700]},
 {name:"El jardín de los recuerdos",sub:"Cada paso guarda una historia",bg:"/mision/assets/valley.webp",tint:"#dfa9cb",size:2850,solids:[[0,600],[740,530],[1410,540],[2110,740]],ledges:[[350,378,130],[910,368,190],[1640,375,180],[2330,360,200]],stars:[[415,330],[980,320],[1730,327],[2430,312]],hazards:[490,1180,1820,2630]},
 {name:"El observatorio de los sueños",sub:"Un futuro por descubrir",bg:"/mision/assets/observatory.webp",tint:"#a9b9ff",size:3000,solids:[[0,580],[735,540],[1425,575],[2160,840]],ledges:[[340,365,160],[925,368,155],[1600,358,190],[2400,350,180]],stars:[[420,317],[1002,320],[1695,310],[2490,302]],hazards:[470,1120,1860,2720]}
];
export function gameState(level=0){return {level,x:80,y:ground-58,vy:0,grounded:true,face:1,collected:new Set(),checkpoint:80,frame:0,finished:false,notice:"",noticeTime:0}}
export function tick(s,keys,dt=1/60){
 if(s.finished)return false;
 const l=levels[s.level],prevY=s.y;s.frame+=dt;
 const direction=(keys.right?1:0)-(keys.left?1:0);
 if(direction){s.x=Math.max(22,Math.min(l.size-35,s.x+direction*350*dt));s.face=direction;}
 if(keys.jump&&s.grounded){s.vy=-740;s.grounded=false;keys.jump=false;}
 s.vy+=1550*dt;s.y+=s.vy*dt;s.grounded=false;
 const platforms=[...l.solids.map(([x,w])=>[x,ground,w]),...l.ledges];
 for(const [x,y,w] of platforms){if(s.vy>=0&&prevY+58<=y+6&&s.y+58>=y&&s.x+26>x&&s.x-26<x+w){s.y=y-58;s.vy=0;s.grounded=true;if(y===ground&&s.x>x+40&&s.x<x+w-40)s.checkpoint=s.x;break;}}
 // Thorn clusters are safe to jump over. Falling loses position, not collected lights.
 const hazard=l.hazards.some(h=>Math.abs(s.x-h)<28&&s.y+58>ground-27);
 if(s.y>H+20||hazard){s.x=Math.max(65,s.checkpoint-55);s.y=ground-58;s.vy=0;s.notice="Intenta otra vez";s.noticeTime=s.frame+1.5;}
 l.stars.forEach(([x,y],i)=>{if(!s.collected.has(i)&&Math.hypot(s.x-x,s.y+25-y)<58){s.collected.add(i);s.notice="¡Recuerdo encontrado!";s.noticeTime=s.frame+1.8;}});
 if(s.x>=l.size-75){if(s.collected.size===4){s.finished=true;return true;}s.notice="Busca las cuatro luces antes de cruzar";s.noticeTime=s.frame+1.5;}
 return false;
}
function round(ctx,x,y,w,h,r,fill){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();}
function avatar(ctx,x,y,color,face,walk,small=false){ctx.save();ctx.translate(x,y);if(small)ctx.scale(.85,.85);const swing=Math.sin(walk*12)*6;
 ctx.fillStyle="#12213255";ctx.beginPath();ctx.ellipse(0,60,25,6,0,0,Math.PI*2);ctx.fill();
 round(ctx,-17,27,34,22,8,color);round(ctx,-17+swing/2,46,12,13,4,"#2e3449");round(ctx,5-swing/2,46,12,13,4,"#2e3449");round(ctx,-22,26,11,20,5,color);round(ctx,11,26,11,20,5,color);
 round(ctx,-18,0,36,31,13,"#e8b38c");round(ctx,-20,-5,40,16,10,"#47333b");round(ctx,face>0?3:-12,14,4,5,2,"#282635");round(ctx,face>0?12:-3,14,4,5,2,"#282635");round(ctx,-10,27,20,5,3,"#fff0cf");ctx.restore();}
function star(ctx,x,y,t,color){ctx.save();ctx.translate(x,y+Math.sin(t*4+x)*5);ctx.shadowColor=color;ctx.shadowBlur=22;ctx.fillStyle="#fff0a8";ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,r=i%2?7:18;const xx=Math.cos(a)*r,yy=Math.sin(a)*r;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.closePath();ctx.fill();ctx.restore()}
export function startGame(root,data,{onExit,onEnd,preview}){
 let s=gameState(),held={left:false,right:false,jump:false},loop,closed=false;
 const imgs=levels.map(l=>{const im=new Image();im.src=l.bg;return im});
 root.innerHTML='<div class="experience"><div class="experience-head"><div><div class="eyebrow">'+(preview?"VISTA PREVIA":"UNA HISTORIA PARA "+esc(data.to))+'</div><h2 id="world-title"></h2></div><button class="secondary" id="leave">Salir</button></div><div class="game-wrap"><canvas width="960" height="600" aria-label="Videojuego; usa flechas y espacio o los botones táctiles"></canvas><div class="hud"><span id="world-count"></span><span id="star-count">✦ 0 / 4</span></div><div class="overlay" id="world-overlay"><div class="overlay-card"><div class="eyebrow" id="over-kicker"></div><h2 id="over-title"></h2><p id="over-text"></p><button class="primary" id="over-next"></button></div></div></div><div class="game-controls"><div class="dir"><button class="secondary" data-key="left" aria-label="Izquierda">◀</button><button class="secondary" data-key="right" aria-label="Derecha">▶</button></div><button class="primary jump" data-key="jump">Saltar ↑</button></div><p class="game-note">Mantén una flecha para caminar, salta sobre los obstáculos y recoge las cuatro luces de cada mundo. Teclado: ← → y espacio.</p></div>';
 const $=q=>root.querySelector(q),cv=$("canvas"),ctx=cv.getContext("2d"),overlay=$("#world-overlay");
 const keys={ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right",ArrowUp:"jump"," ":"jump",w:"jump"};
 const down=e=>{if(keys[e.key]&&!closed){e.preventDefault();if(!e.repeat||keys[e.key]!=="jump")held[keys[e.key]]=true}},up=e=>{if(keys[e.key])held[keys[e.key]]=false};
 const blur=()=>{held={left:false,right:false,jump:false}};
 window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",blur);
 for(const b of root.querySelectorAll("[data-key]")){const k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held[k]=true});for(const ev of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(ev,()=>held[k]=false);}
 function cleanup(){if(closed)return;closed=true;loop?.stop();window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",blur)}
 $("#leave").onclick=()=>{cleanup();onExit()};
 function panel(title,body,button,fn,kicker){$("#over-kicker").textContent=kicker;$("#over-title").textContent=title;$("#over-text").textContent=body;$("#over-next").textContent=button;$("#over-next").onclick=()=>{overlay.hidden=true;blur();fn()};overlay.hidden=false}
 function startLevel(){const l=levels[s.level];$("#world-title").textContent=l.name;$("#world-count").textContent="Mundo "+(s.level+1)+" / 3";$("#star-count").textContent="✦ 0 / 4";render();panel(l.name,l.sub+". "+data.to+", encuentra las cuatro luces para continuar.","Comenzar",()=>loop.start(),"CAPÍTULO "+(s.level+1))}
 function render(){const l=levels[s.level],im=imgs[s.level],cam=Math.max(0,Math.min(l.size-W,s.x-W*.38));ctx.fillStyle="#1d3b46";ctx.fillRect(0,0,W,H);
 if(im.complete&&im.naturalWidth){const scale=Math.max(W/im.naturalWidth,H/im.naturalHeight),ww=im.naturalWidth*scale,hh=im.naturalHeight*scale;ctx.drawImage(im,(W-ww)/2-cam*.065,(H-hh)/2,ww+cam*.065,hh)}
 const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,"#10203b20");shade.addColorStop(.6,"#1d393750");shade.addColorStop(1,"#101c29");ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(-cam,0);for(const [x,y,w] of [...l.solids.map(([x,w])=>[x,ground,w]),...l.ledges]){const h=y===ground?H-y+30:26;round(ctx,x,y,w,h,8,"#25392f");round(ctx,x,y,w,10,5,l.tint);ctx.fillStyle="#d4d8a327";for(let i=10;i<w;i+=37){ctx.fillRect(x+i,y+17,19,3);if(y===ground)ctx.fillRect(x+i-8,y+43,24,3)}}
 for(const x of l.hazards){ctx.fillStyle="#d79383";ctx.beginPath();for(let i=0;i<3;i++){ctx.moveTo(x-24+i*16,ground);ctx.lineTo(x-16+i*16,ground-26);ctx.lineTo(x-8+i*16,ground);}ctx.fill()}
 for(let i=0;i<l.stars.length;i++)if(!s.collected.has(i)){const [x,y]=l.stars[i];star(ctx,x,y,s.frame,l.tint)}
 for(let i=0;i<34;i++){const x=(i*191+90)%l.size,y=85+(i*103)%360;ctx.fillStyle="rgba(255,234,173,"+(.22+Math.sin(i+s.frame*2)*.15)+")";ctx.beginPath();ctx.arc(x,y+Math.sin(s.frame+i)*8,2,0,Math.PI*2);ctx.fill()}
 const door=l.size-60;ctx.strokeStyle=s.collected.size===4?"#ffe7a3":"#a89d91";ctx.lineWidth=8;ctx.beginPath();ctx.roundRect(door-26,ground-95,52,95,[26,26,4,4]);ctx.stroke();ctx.fillStyle=s.collected.size===4?"#ffe9ad50":"#151d3780";ctx.fill();
 avatar(ctx,s.x-40,s.y+8,palettes[data.otherColor]||palettes[1],s.face,s.frame*.8,true);avatar(ctx,s.x,s.y,palettes[data.color]||palettes[0],s.face,held.left||held.right?s.frame:0);
 ctx.font="bold 15px DM, sans-serif";ctx.textAlign="center";ctx.fillStyle="#fff6de";ctx.shadowColor="#000";ctx.shadowBlur=5;ctx.fillText(data.to.slice(0,18),s.x,s.y-12);ctx.shadowBlur=0;ctx.restore();
 if(s.noticeTime>s.frame){ctx.fillStyle="#111a28df";ctx.beginPath();ctx.roundRect(W/2-175,H-62,350,34,17);ctx.fill();ctx.fillStyle="#fff1ce";ctx.font="bold 16px DM, sans-serif";ctx.textAlign="center";ctx.fillText(s.notice,W/2,H-40);}
 }
 function update(dt){const before=s.collected.size;if(tick(s,held,dt)){loop.stop();panel("Un recuerdo para siempre",data.memories[s.level],s.level===2?"Abrir mi sorpresa":"Siguiente mundo",()=>{if(s.level===2){cleanup();onEnd()}else{s=gameState(s.level+1);startLevel()}},"CAPÍTULO COMPLETADO");window.confetti?.({particleCount:42,spread:70,origin:{y:.65},disableForReducedMotion:true});}if(before!==s.collected.size)$("#star-count").textContent="✦ "+s.collected.size+" / 4";}
 loop=GameLoop({context:ctx,clearCanvas:false,update,render,blur:true});imgs.forEach(im=>im.onload=()=>{if(!closed&&loop.isStopped)render()});startLevel();return cleanup;
}
