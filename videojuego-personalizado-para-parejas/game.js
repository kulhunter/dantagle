// Rescate en las nubes — arte y plataformas originales. Coordenadas lógicas 800 × 450.
export const W=800,H=450;
export const worlds=[
 {name:'El bosque del comienzo',subtitle:'CAPÍTULO I · ENCUENTRO',hint:'Acércate, lee el ritmo de las nubes de duda y salta sobre ellas.',sky:['#39315d','#b66587','#ffd19a'],far:'#806084',mid:'#594b75',rock:'#463855',light:'#d3b16d',grass:'#8ebd80',flower:'#ffb9a0',accent:'#ffb976'},
 {name:'El valle de las estrellas',subtitle:'CAPÍTULO II · CONFIANZA',hint:'Espera una isla móvil y aprovecha el momento en que la nube deja paso.',sky:['#122b55','#426d8d','#9ee2bc'],far:'#496b8d',mid:'#285870',rock:'#24445a',light:'#86bdc9',grass:'#80d4b7',flower:'#e0fff0',accent:'#a7f2d4'},
 {name:'La torre de las promesas',subtitle:'CAPÍTULO III · HACER EQUIPO',hint:'Quédate al lado de tu pareja en las dos linternas. Juntos encienden los puentes de la torre.',sky:['#171936','#473867','#eb8c8e'],far:'#6c5179',mid:'#433653',rock:'#3a284d',light:'#ac869d',grass:'#c6a2bc',flower:'#ffdf9f',accent:'#ffb2b5'}
];
const skin=['#ffd9b3','#d49b72','#a86446','#6b3a2c'],hair=['#2d233d','#78432e','#f2bd67','#223454'],coat=['#ee677d','#53c7b8','#f7b54e','#aa91f2'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rnd=(a)=>{const n=Math.sin(a*12.9898+78.233)*43758.5453;return n-Math.floor(n)};
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
function rr(c,x,y,w,h,r,color,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function ellipse(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=color;c.fill()}
function circle(c,x,y,r,color){ellipse(c,x,y,r,r,color)}
function poly(c,pts,color){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
function line(c,pts,color,w=2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()}
function label(c,s,x,y,size,color='#fff3dd',align='left',weight=700){c.fillStyle=color;c.textAlign=align;c.font=weight+' '+size+'px system-ui,sans-serif';c.fillText(s,x,y)}
function star(c,x,y,r,color,rot=0){const pts=[];for(let i=0;i<8;i++){const a=rot+i*Math.PI/4,rad=i%2?r*.27:r;pts.push([x+Math.cos(a)*rad,y+Math.sin(a)*rad])}poly(c,pts,color)}
function heart(c,x,y,s=1,color='#ff6d8e'){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-24,-4,-13,-17,0,-7);c.bezierCurveTo(13,-17,24,-4,0,10);c.fillStyle=color;c.fill();c.restore()}
export function actor(c,p,x,y,face=1,t=0,walking=false,air=false){
 const S=skin[p.skin]||skin[0],L=hair[p.hair]||hair[0],O=coat[p.coat]||coat[0],D='#29243b';
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1);
 const bob=walking?Math.abs(Math.sin(t*12))*2:Math.sin(t*3)*.6;
 c.translate(0,-bob);ellipse(c,0,2,17,4,'#21182f44');
 const step=walking?Math.sin(t*14)*5:0;
 rr(c,-11-step,-9,10,9,3,D);rr(c,2+step,-9,10,9,3,D);rect(c,-10-step,-9,8,3,'#f5dfc0');rect(c,3+step,-9,8,3,'#f5dfc0');
 if(p.style===1){rr(c,-17,-55,31,42,11,L)}
 // scarf and coat with shaded contours
 poly(c,[[-13,-26],[-29,-20+Math.sin(t*6)*4],[-24,-11+Math.sin(t*6)*4],[-9,-18]],O);
 rr(c,-12,-30,24,23,6,D);rr(c,-10,-28,20,19,5,O);
 rect(c,-2,-26,4,13,'#fff5d0');rr(c,-13,-25,5,10,2,S);rr(c,9,-25,5,10,2,S);
 rr(c,-15,-53,30,25,9,D);rr(c,-12,-50,26,21,8,S);
 circle(c,-13,-40,3.2,S);circle(c,13,-40,3.2,S);
 // selectable silhouettes
 rr(c,-15,-56,31,14,7,L);poly(c,[[-14,-49],[-3,-53],[11,-48],[12,-51],[12,-57],[-14,-57]],L);
 if(p.style===0){poly(c,[[-14,-49],[-9,-57],[-2,-48],[7,-54],[12,-48]],L)}
 if(p.style===1){rr(c,-16,-51,7,22,3,L);rr(c,11,-50,6,20,3,L)}
 if(p.style===2){for(let i=0;i<5;i++){circle(c,-14+i*7,-55-(i%2)*3,6,L);circle(c,-15+i*7,-52,4.5,L)}}
 if(p.style===3){rr(c,-15,-58,29,11,5,O);rr(c,-2,-50,21,4,2,O);rect(c,-6,-56,7,3,'#fff7d999')}
 const blink=t>0&&Math.sin(t*1.3)>.996;
 for(const ex of [-5,6]){rr(c,ex,-43,3,blink?1:5,1,D);if(!blink)rect(c,ex,-43,1,1,'#fff')}
 circle(c,-9,-37,2.1,'#ed9b8899');circle(c,10,-37,2.1,'#ed9b8899');line(c,[[-2,-36],[1,-34],[4,-36]],'#854952',1.6);
 if(p.crown){poly(c,[[-12,-60],[-12,-69],[-5,-65],[0,-74],[5,-65],[12,-69],[12,-60]],'#ffd675');rect(c,-12,-61,24,3,'#bc854f');circle(c,0,-64,2,'#ed6f91')}
 c.restore();
}
function backdrop(c,k,cam,t){const q=worlds[k],g=c.createLinearGradient(0,0,0,H);q.sky.forEach((s,i)=>g.addColorStop(i/2,s));c.fillStyle=g;c.fillRect(0,0,W,H);
 const sunX=627-cam*.035,y=112;
 for(let i=3;i>0;i--)circle(c,sunX,y,46+i*17,'#ffe6bd18');
 circle(c,sunX,y,46,k===1?'#d7fff0':k===2?'#ffe0c7':'#fff1be');
 if(k===2)circle(c,sunX+17,y-12,43,'#664b77');
 for(let i=0;i<74;i++){let x=((i*132.21-cam*.045+2500)%860+860)%860-30,yy=15+rnd(i+11)*220;star(c,x,yy,1+rnd(i)*2, k===0?'#fff0c766':'#fff4daae',t*.08+i)}
 for(let i=0;i<10;i++){let x=((i*216+1500-cam*.10+t*4)%1080+1080)%1080-140, yy=48+rnd(i+90)*140;for(let j=-2;j<=2;j++)ellipse(c,x+j*23,yy,35,16-Math.abs(j)*4,'#fff0e815')}
 for(let l=0;l<3;l++){const off=cam*(.12+l*.12),base=215+l*63,amp=80+l*15;const pts=[[-20,H]];for(let i=-2;i<14;i++){let idx=i+Math.floor(off/130),x=i*130-off%130;pts.push([x,base-rnd(idx+44+l*5)*amp])}pts.push([820,H]);poly(c,pts,l===0?q.far:l===1?q.mid:q.rock+'bd')}
 for(let i=0;i<14;i++){const x=((i*123+5000-cam*.46)%940+940)%940-45,yy=365-rnd(i+675)*82; tree(c,x,yy,0.6+rnd(i+3)*.55,k,true)}
}
function tree(c,x,y,s,k,shadow=false){c.save();c.translate(x,y);c.scale(s,s);const q=worlds[k];
 const trunk=shadow?q.rock:'#49394c',leaf=shadow?q.mid:k===0?'#628f78':k===1?'#397a7d':'#8e7094';
 line(c,[[0,0],[0,-43],[-7,-57]],trunk,6);line(c,[[0,-26],[15,-45]],trunk,3);
 if(k===1){for(let i=0;i<3;i++)poly(c,[[0,-83+i*15],[-24-i*2,-43+i*15],[25+i*2,-43+i*15]],leaf)}
 else{for(let i=0;i<5;i++)circle(c,(-20+i*10),-49-Math.sin(i/4*Math.PI)*15,17,leaf);if(!shadow)for(let i=0;i<6;i++)circle(c,-21+rnd(i)*43,-54-rnd(i+7)*17,2.5,q.flower)}
 c.restore();
}
function island(c,x,y,w,k,i,t){const q=worlds[k],g=c.createLinearGradient(x,y,x+w,y+80);g.addColorStop(0,q.rock);g.addColorStop(.52,q.mid);g.addColorStop(1,q.rock);
 poly(c,[[x-3,y+8],[x+w+3,y+8],[x+w-12,y+36],[x+w*.69,y+67],[x+w*.43,y+87],[x+w*.19,y+57],[x+8,y+32]],g);
 for(let a=8;a<w-8;a+=16){const h=15+rnd(i+a)*33;line(c,[[x+a,y+12],[x+a+5,y+h]],q.rock+'aa',2);if(a%32===8)line(c,[[x+a,y+15],[x+a+8,y+17]],q.light+'90',2)}
 rr(c,x-4,y-2,w+8,13,5,q.grass);rect(c,x,y+7,w,4,q.rock+'55');
 for(let a=8;a<w-7;a+=14){const hh=2+rnd(i+a*2)*5;line(c,[[x+a,y-1],[x+a-2,y-hh]],q.grass,2);if(rnd(i+a)>.62){line(c,[[x+a+3,y],[x+a+3,y-7]],'#47796b',1.4);circle(c,x+a+3,y-8,2.6,q.flower)}}
 if(i%3===1&&w>150)tree(c,x+w-26,y,0.7,k);
 if(k===1&&i%3===2){for(let j=0;j<3;j++){line(c,[[x+w-12+j*4,y+15],[x+w-12+j*4+Math.sin(t+j)*3,y+88+j*6]],'#bcebe78c',2.3)}}
 if(k===2&&i%2===1){line(c,[[x+12,y],[x+12,y-27]],'#bbb3c7',2);rr(c,x+6,y-36,13,15,3,q.accent);circle(c,x+12,y-29,3,'#fff0b8')}
}
function castle(c,x,y,k,t){const q=worlds[k];c.save();c.translate(x,y);
 for(let side of [-1,1]){rr(c,side*43-20,-129,43,129,4,q.mid);poly(c,[[side*43-27,-129],[side*43+27,-129],[side*43,-176]],'#694d77');rr(c,side*43-5,-113,10,23,4,'#ffe7b9');}
 rr(c,-34,-168,68,168,4,q.rock);for(let j=0;j<8;j++)for(let i=0;i<4;i++)rect(c,-32+i*17+(j%2)*3,-160+j*21,13,2,'#ffebc024');
 poly(c,[[-44,-169],[0,-226],[44,-169]],'#b86e83');poly(c,[[-42,-169],[0,-216],[6,-169]],'#df9aa0');
 rr(c,-13,-147,26,35,12,'#f8c77a');rr(c,-10,-144,20,29,9,'#ffecb4');rr(c,-20,-67,40,67,17,'#201c42');rr(c,-14,-61,28,61,13,'#ffc985');
 line(c,[[0,-223],[0,-244]],'#e6c99b',3);poly(c,[[1,-241],[49,-239+Math.sin(t*4)*3],[29,-222],[1,-224]],'#f08097');heart(c,16,-232,.42,'#ffe9c7');c.restore();
}
function chest(c,x,y,t){ellipse(c,x,y+1,35,5,'#221f3ea0');rr(c,x-26,y-29,52,29,5,'#7b4160');rr(c,x-28,y-38,56,17,7,'#cf986f');rect(c,x-20,y-36,5,33,'#f5d291');rect(c,x+15,y-36,5,33,'#f5d291');rr(c,x-5,y-25,10,10,2,'#ffdd96');star(c,x,y-53+Math.sin(t*2)*3,12,'#fff1c4',.2)}
// Map rhythm ascends from wide landings to moving islands and a shared path.
export const maps=[
 [[0,342,220],[282,298,178],[516,246,163],[743,291,174],[977,237,176],[1210,192,167],[1435,244,181],[1670,290,181],[1908,244,180],[2143,279,290]],
 [[0,335,214],[273,278,164],[498,231,169,23],[730,184,175],[963,232,163,23],[1187,283,165],[1413,233,167,22],[1644,182,176],[1877,240,178,20],[2120,284,188],[2370,233,290]],
 [[0,342,211],[272,291,169],[499,239,169,14],[725,190,173],[955,190,176],[1192,285,164,16],[1411,236,174],[1640,184,167],[1865,184,166],[2087,289,181,18],[2330,242,175],[2564,280,300]]
];
function platform(m,t,i){const [x,y,w,a=0]=m;return [x+Math.sin(t*1.5+i)*a,y,w]}
// Patrols are bounded to islands. Telegraphs stay visible even before contact.
export const patrols=[
 [{i:2,pace:1.7,span:.10},{i:6,pace:2.3,span:.14}],
 [{i:2,pace:2.5,span:.20},{i:4,pace:2.8,span:.22},{i:6,pace:3,span:.22},{i:8,pace:3.2,span:.24}],
 [{i:2,pace:3,span:.23},{i:5,pace:3.3,span:.24},{i:8,pace:3.4,span:.25},{i:9,pace:3.7,span:.26}]
];
export const anchors=[3,7];
const anchorHold=i=>i===anchors[0]?.52:.78;
function anchorX(map,i){return map[i][0]+map[i][2]-38}
export function patrolPosition(stage,e,t){
 const [x,y,w]=platform(maps[stage][e.i],t,e.i);
 return {x:x+w*(.53+Math.sin(t*e.pace+e.i)*e.span),y:y-26+Math.sin(t*3+e.i)*2};
}
export function createState(stage){const map=maps[stage];return {stage,x:80,y:map[0][1],vy:0,vx:0,t:0,face:1,ground:true,cp:0,grace:.13,buffer:0,got:new Set(),sparks:[],falls:0,done:false,cam:0,assist:false,assistTarget:null,lit:new Set(),charging:0,hits:0,immune:0,note:null}}
export const totalHearts=stage=>maps[stage].length-2;
function respawn(s,map,edge=false){
 const [x,y,w]=platform(map[s.cp],s.t,s.cp);
 s.x=x+(edge?24:w*.5);s.y=y;s.vy=0;s.vx=0;s.ground=true;
 s.assistTarget=null;s.charging=0;s.buffer=0;s.grace=.13;
}
function burst(s,x,y,count=10){
 for(let v=0;v<count;v++)s.sparks.push({x,y,vx:(rnd(v+s.t)*2-1)*95,vy:-40-rnd(v+8)*80,life:.65});
}
export function step(s,dt,input={}){
 if(s.done)return;
 const map=maps[s.stage],end=map.at(-1),t=s.t;s.t+=dt;
 s.immune=Math.max(0,s.immune-dt);
 // A still, grounded player within reach of the partner charges both ends.
 const anchor=s.stage===2?anchors.find(i=>!s.lit.has(i)):undefined;
 const nearAnchor=anchor!==undefined&&s.ground&&s.cp===anchor&&Math.abs(s.x-anchorX(map,anchor))<27;
 let dir=Number(!!input.right)-Number(!!input.left);
 if(nearAnchor&&s.assist&&dir>0)dir=0;
 if(dir)s.face=dir;
 if(nearAnchor&&!dir&&Math.abs(s.vx)<45){
  s.charging+=dt;
  if(s.charging>=anchorHold(anchor)){
   s.lit.add(anchor);burst(s,anchorX(map,anchor),map[anchor][1]-31,18);s.charging=0;
   s.note={text:'Puente encendido. Sigan juntos.',until:s.t+2.4};
  }
 }else s.charging=0;
 let speed=s.assist?248:262;
 if(!s.assist||dir<0)s.assistTarget=null;
 if(s.assist&&s.assistTarget!==null&&!s.ground&&dir>0){
  const [ax,,aw]=platform(map[s.assistTarget],s.t,s.assistTarget);
  speed=clamp((ax+aw*.5-s.x)*8,0,speed);
 }
 s.vx+=(dir*speed-s.vx)*Math.min(1,dt*20);
 if(input.jump)s.buffer=.18;else s.buffer=Math.max(0,s.buffer-dt);
 if(s.ground)s.grace=.13;else s.grace-=dt;
 if(s.ground&&s.cp>=0){const old=platform(map[s.cp],t,s.cp),n=platform(map[s.cp],s.t,s.cp);s.x+=n[0]-old[0]}
 if(s.buffer>0&&s.grace>0){s.vy=s.assist?-587:-567;s.ground=false;s.grace=0;s.buffer=0}
 const prev=s.y;
 s.x=clamp(s.x+s.vx*dt,14,end[0]+end[2]-18);
 if(anchor!==undefined&&!s.lit.has(anchor)){
  const limit=map[anchor][0]+map[anchor][2]-14;
  if(s.x>limit){s.x=limit;s.vx=Math.min(0,s.vx)}
 }
 s.vy+=1250*dt;s.y+=s.vy*dt;s.ground=false;
 map.forEach((m,i)=>{
  const [x,y,w]=platform(m,s.t,i);
  if(s.x>x-8&&s.x<x+w+8&&s.vy>=0&&prev<=y&&s.y>=y){s.y=y;s.vy=0;s.ground=true;s.cp=i;s.assistTarget=null}
 });
 if(s.stage===2&&!s.ground)for(const i of s.lit){
  const [x,y,w]=map[i];
  if(s.x>=x+w&&s.x<=map[i+1][0]&&s.vy>=0&&prev<=y&&s.y>=y){
   s.y=y;s.vy=0;s.ground=true;s.cp=i;s.assistTarget=null;break;
  }
 }
 if(s.y>H+90){respawn(s,map);s.falls++;s.note={text:'Vuelves a la última isla. Inténtalo otra vez.',until:s.t+2.3}}
 if(!s.assist&&!s.immune)for(const enemy of patrols[s.stage]){
  const e=patrolPosition(s.stage,enemy,s.t);
  if(Math.abs(s.x-e.x)<25&&Math.abs(s.y-27-e.y)<26){
   respawn(s,map,true);s.hits++;s.immune=.82;
   s.note={text:'Te alcanzó una nube de duda. Salta cuando deje espacio.',until:s.t+2.5};break;
  }
 }
 if(s.assist&&s.ground&&dir>0){
  const [x,,w]=platform(map[s.cp],s.t,s.cp);
  if(s.cp<map.length-1&&s.x>x+w-18&&!(s.stage===2&&s.lit.has(s.cp)&&s.x<map[s.cp+1][0]-5)){
   s.buffer=.15;s.assistTarget=s.cp+1;
  }
 }
 for(let i=1;i<map.length-1;i++){
  const [x,y,w]=platform(map[i],s.t,i);
  if(!s.got.has(i)&&Math.abs(s.x-(x+w*.52))<27&&Math.abs(s.y-27-(y-30))<47){s.got.add(i);burst(s,s.x,s.y-33)}
 }
 for(const p of s.sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt;p.life-=dt} 
 s.sparks=s.sparks.filter(p=>p.life>0);
 const target=clamp(s.x-235,0,end[0]+end[2]-W);s.cam+=(target-s.cam)*Math.min(1,dt*5);
 if(s.cp===map.length-1&&s.ground&&s.x>end[0]+125&&(s.stage!==2||s.lit.size===anchors.length))s.done=true;
}
export function statusText(s){
 if(s.stage===2){
  const i=anchors.find(n=>!s.lit.has(n));
  if(i!==undefined&&s.cp===i&&Math.abs(s.x-anchorX(maps[2],i))<50)
   return 'Suelta la dirección junto a tu pareja para encender el puente.';
 }
 return s.note&&s.t<s.note.until?s.note.text:worlds[s.stage].hint;
}
function doubt(c,stage,e,s){
 const {x,y}=patrolPosition(stage,e,s.t);if(x<s.cam-44||x>s.cam+W+44)return;
 const tone=s.assist?'#b6a8c4':'#56345f';
 // Spark-edged puffs, two moving eyes and ground dashes mark the collision footprint.
 ellipse(c,x,y+26,26,4,s.assist?'#ffe6be70':'#2f183a99');
 for(const [dx,dy,r] of [[-17,2,10],[-9,-4,12],[3,-8,12],[13,-1,12],[21,4,8]])
  circle(c,x+dx,y+dy,r,tone);
 rr(c,x-21,y+1,44,12,9,tone,'#ffd0bc');
 for(const dx of [-6,7])circle(c,x+dx+Math.sin(s.t*e.pace+e.i)*4,y+1,2.5,'#fff1bb');
 for(let j=0;j<3;j++)star(c,x-17+j*17,y-17-Math.abs(Math.sin(s.t*3+j))*3,3,'#ffd6a6',s.t+j);
}
function drawAnchors(c,data,s,map){
 for(const i of anchors){
  const x=anchorX(map,i),y=map[i][1],left=map[i][0]+map[i][2],right=map[i+1][0],on=s.lit.has(i);
  if(right<s.cam-80||x>s.cam+W+80)continue;
  // The partner takes the far end of the light once the shared bridge is made.
  const partner=on?right+36:x-23;
  actor(c,data.love,partner,y,on?-1:1,s.t);
  if(on){
   line(c,[[left-7,y+2],[right+8,y+2]],'#4a3049',14);
   line(c,[[left-5,y],[right+7,y]],'#ffe3a2',7);
   for(let j=left+8;j<right;j+=15){circle(c,j,y+3,3,'#ffd48b');star(c,j,y-10,3,'#ffeac5',s.t+j)}
  }else {
   for(let j=left-10;j<right+4;j+=13)circle(c,j,y+1,2,'#ffe6b787');
   const fraction=s.cp===i?clamp(s.charging/anchorHold(i),0,1):0;
   rr(c,x-37,y-89,74,23,8,'#372641','#ffdb9c');
   label(c,fraction>0?'JUNTOS…':'AQUÍ',x,y-73,10,'#fff3dd','center',850);
   rr(c,x-29,y-62,58,4,2,'#dfa78d65');
   if(fraction>0)rr(c,x-29,y-62,58*fraction,4,2,'#ffdc91');
  }
  line(c,[[x,y],[x,y-43]],'#ba9daa',3);rr(c,x-7,y-54,14,19,3,on?'#ffe3a7':'#c899bb',on?'#fffce0':'#f5d9ec');
  circle(c,x,y-45,3,on?'#fff9d0':'#5b4264');
 }
}
export function renderScene(c,data,s,{hud=true}={}){const k=s.stage,p=worlds[k],map=maps[k],end=map.at(-1);backdrop(c,k,s.cam,s.t);c.save();c.translate(-s.cam,0);
 for(let i=0;i<map.length;i++){const [x,y,w]=platform(map[i],s.t,i);if(x+w<s.cam-100||x>s.cam+W+100)continue;island(c,x,y,w,k,i,s.t);
  if(i>0&&i<map.length-1&&!s.got.has(i)){ellipse(c,x+w*.52,y-26,22,22,'#ffe0b11c');heart(c,x+w*.52,y-34+Math.sin(s.t*3+i)*4,.9,'#ff8eaa');star(c,x+w*.52+14,y-44,4,'#fff4bd',s.t)}
  if(i===s.cp){line(c,[[x+20,y-4],[x+20,y-33]],'#e5dbc7',2);poly(c,[[x+20,y-33],[x+42,y-30],[x+20,y-18]],'#ffc78b')}
 }
 for(const e of patrols[k])doubt(c,k,e,s);
 if(k===2)drawAnchors(c,data,s,map);
 if(k===2){castle(c,end[0]+215,end[1],k,s.t);actor(c,data.love,end[0]+149,end[1],-1,s.t)}
 else {tree(c,end[0]+225,end[1],1.15,k);chest(c,end[0]+157,end[1],s.t)}
 for(const p of s.sparks)star(c,p.x,p.y,2+p.life*5,'#ffdf92',p.life*8);
 actor(c,data.hero,s.x,s.y,s.face,s.t,s.ground&&Math.abs(s.vx)>20,!s.ground);c.restore();
 for(let i=0;i<16;i++){const x=(rnd(i+12)*W+s.t*(7+i%5))%W,yy=90+rnd(i*9+7)*330+Math.sin(s.t+i)*5;star(c,x,yy,1.4+rnd(i+7),p.accent+'ab',s.t*.7+i)}
 if(hud){rr(c,15,14,178,44,12,'#1e1c39d8','#ffffff40');heart(c,37,35,.65);label(c,s.got.size+' / '+totalHearts(k),55,42,18);label(c,'CAP. '+(k+1)+'/3',123,40,11,'#edd4b2','left',800);
  rr(c,W-196,14,181,44,12,'#1e1c39d8','#ffffff40');rect(c,W-181,36,151,7,'#ffffff26');rr(c,W-181,36,Math.max(3,151*clamp(s.x/(end[0]+125),0,1)),7,4,p.accent);label(c,'CAMINO AL RECUERDO',W-105,30,9,'#fff4dc','center',800)}
}
function scaleCanvas(canvas){const c=canvas.getContext('2d');c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);return c}
export function cover(canvas,data,stage=0,t=0){const c=scaleCanvas(canvas);backdrop(c,stage,0,t);island(c,-25,355,245,stage,1,t);island(c,297,318,178,stage,2,t);island(c,555,352,270,stage,3,t);castle(c,728,352,stage,t);actor(c,data.hero,133,355,1,t);actor(c,data.love,641,352,-1,t);heart(c,388,270+Math.sin(t*3)*5,1.35);for(let i=0;i<4;i++)star(c,360+i*22,228+Math.sin(i+t)*10,4,'#fff1ce',t)}
export function portrait(canvas,p){const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);const w=canvas.width,h=canvas.height,g=c.createRadialGradient(w*.5,h*.4,8,w*.5,h*.5,w*.62);g.addColorStop(0,'#aa7896');g.addColorStop(1,'#36304e');c.fillStyle=g;c.fillRect(0,0,w,h);c.save();c.translate(w*.5,h*.82);c.scale(w/120,w/120);actor(c,p,0,0,1,0);c.restore()}
export function play(canvas,data,stage,controls,win,opts={}){
 const c=scaleCanvas(canvas),s=createState(stage);const events=new AbortController(),opt={signal:events.signal};const keys=new Set(),held=new Map();let last=0,raf,paused=false,jump=false,ended=false,status='';
 const action=e=>({ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'})[e.code];
 const clear=()=>{keys.clear();held.clear();jump=false;last=0};
 window.addEventListener('keydown',e=>{if(e.target instanceof Element&&e.target.closest('button:not([data-key]),input,textarea,select'))return;const k=action(e);if(!k)return;e.preventDefault();if(k==='jump'&&!e.repeat)jump=true;keys.add(k)},opt);
 window.addEventListener('keyup',e=>keys.delete(action(e)),opt);window.addEventListener('blur',clear,opt);document.addEventListener('visibilitychange',clear,opt);
 for(const b of controls.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.key);if(b.dataset.key==='jump')jump=true;b.classList.add('pressed')},opt);for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{held.delete(e.pointerId);b.classList.remove('pressed')},opt)}
 const down=k=>keys.has(k)||[...held.values()].includes(k);
 function draw(now){if(ended)return;let dt=last?Math.min(.055,(now-last)/1000):0;last=now;
  if(!paused)while(dt>0){const q=Math.min(1/120,dt);step(s,q,{left:down('left'),right:down('right'),jump});jump=false;dt-=q}
  const nextStatus=statusText(s);if(nextStatus!==status){status=nextStatus;opts.status?.(status)}
  renderScene(c,data,s);if(paused){rect(c,0,0,W,H,'#160f2ba8');label(c,'PAUSA',W/2,H/2,37,'#fff5d8','center',900);label(c,'Continúa cuando quieras',W/2,H/2+35,16,'#fff5d8','center')}
  if(s.done){ended=true;events.abort();win(s.got.size,totalHearts(stage));return}raf=requestAnimationFrame(draw)
 }
 raf=requestAnimationFrame(draw);
 const stop=()=>{ended=true;cancelAnimationFrame(raf);events.abort()};stop.pause=()=>{paused=!paused;clear();return paused};stop.assist=()=>{s.assist=!s.assist;return s.assist};if(opts.assist)s.assist=true;return stop;
}
