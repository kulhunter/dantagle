const palettes=[
 ['#6459ae','#ffa281','#ffe5ab','#ae6c96','#754d86','#40366b','#ffca75'],
 ['#184970','#47a6ad','#ffe79b','#378e91','#275973','#152c56','#83f4c3'],
 ['#151839','#653782','#f98999','#714386','#512a6b','#261941','#ffa2a5']
];
const skins=['#ffd6ab','#d39568','#975233','#593226'];
const clothes=['#fa6576','#55e6cc','#ffc655','#b6a1ff'];
const hair=['#312342','#87442c','#ffc568','#20243b'];
export function actor(c,p,x,y,face=1,t=0,walking=false){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1);
 const fill=(a,b,w,h,color)=>{c.fillStyle=color;c.fillRect(a,b,w,h)};
 const dark='#241934', outfit=clothes[p.coat], skin=skins[p.skin], locks=hair[p.hair];
 const step=walking?Math.round(Math.sin(t*17)*4):0;
 fill(-8-step,-6,7,6,dark);fill(2+step,-6,7,6,dark);
 fill(-8,-18,16,13,dark);fill(-7,-18,14,11,outfit);
 fill(-10,-15,4,7,skin);fill(7,-15,4,7,skin);
 fill(-10,-20,18,4,'#fff2c4');fill(-16,-19,8,3,outfit);
 fill(-10,-34,20,15,dark);fill(-7,-31,17,11,skin);
 fill(-10,-35,20,6,locks);fill(-8,-37,13,3,locks);
 fill(-10,-31,5,12,locks);fill(-6,-31,7,4,locks);
 if(p.style===1){fill(-13,-31,6,19,locks);fill(-16,-22,6,10,locks)}
 if(p.style===2){for(let i=0;i<4;i++)fill(-12+6*i,-36-(i%2)*2,7,7,locks)}
 if(p.style===3){fill(-9,-36,16,5,outfit);fill(-4,-32,19,3,outfit)}
 fill(0,-26,2,3,dark);fill(7,-26,2,3,dark);fill(-4,-23,3,2,'#f48477');
 if(p.crown){fill(-8,-40,16,4,'#ffbe3f');for(let i=-8;i<=6;i+=7)fill(i,-45,3,6,'#ffe695')}
 c.restore()
}
function oval(c,x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function sky(c,k,offset,t){
 const [a,b,d,m,n]=palettes[k],g=c.createLinearGradient(0,0,0,330);
 g.addColorStop(0,a);g.addColorStop(.65,b);g.addColorStop(1,d);c.fillStyle=g;c.fillRect(0,0,640,360);
 for(let i=0;i<52;i++)oval(c,(i*133+770-offset*.06)%700-25,(i*239)%165,1,1.4,'#fffee2aa');
 for(let r of [72,53,38])oval(c,462-offset*.03,98,r,r,r===38?'#fff2bc':'#fff7c32a');
 for(let i=0;i<8;i++){
  const x=((i*293+1800+t*5-offset*.15)%900)-110,y=60+(i*179)%135;
  for(let j=-2;j<=2;j++)oval(c,x+21*j,y,32,19-6*Math.abs(j),'#fff1dc55');
 }
 for(let layer=0;layer<2;layer++)for(let i=0;i<12;i++){
  const x=i*119-(offset*(.21+layer*.19)%119)-60,y=168+layer*68+Math.sin(i*15+Math.floor(offset*(.21+layer*.19)/119)*15)*39;
  c.fillStyle=layer?n:m;c.beginPath();c.moveTo(x-110,360);c.lineTo(x,y);c.lineTo(x+130,360);c.fill();
  c.fillStyle='#ffefd43a';c.beginPath();c.moveTo(x-28,y+48);c.lineTo(x,y);c.lineTo(x+16,y+27);c.lineTo(x,y+18);c.fill()
 }
}
function island(c,x,y,w,k){
 const colors=palettes[k];c.fillStyle=colors[5];c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w-12,y+31);c.lineTo(x+w*.43,y+58);c.lineTo(x+12,y+33);c.fill();
 c.fillStyle=colors[4];c.fillRect(x,y+7,w,12);c.fillStyle=colors[6];c.fillRect(x-2,y,w+4,8);
 for(let a=10;a<w-6;a+=24){c.fillStyle='#fff3bd';c.fillRect(x+a,y-3,3,4);c.fillStyle='#ffadc4';c.fillRect(x+a-1,y-5,5,3)}
}
function tower(c,x,y,k){
 c.fillStyle=palettes[k][5];c.fillRect(x-35,y-119,70,119);
 for(let i=-1;i<=1;i++){c.fillRect(x-34+27*i,y-112,16,106);c.fillRect(x-14+24*i,y-131,18,16)}
 c.fillStyle='#f4b480';c.fillRect(x-16,y-77,32,77);oval(c,x,y-76,16,16,'#f4b480');
 c.fillStyle='#ffc270';c.fillRect(x,y-175,3,55);c.fillStyle='#ff566f';c.fillRect(x+3,y-175,39,20)
}
function heart(c,x,y){
 c.fillStyle='#fff4d1';c.font='bold 29px system-ui';c.textAlign='center';c.fillText('♥',x,y+9);
 c.fillStyle='#fc4267';c.font='bold 21px system-ui';c.fillText('♥',x,y+6)
}
export function cover(canvas,data){
 const c=canvas.getContext('2d');sky(c,0,0,0);island(c,0,282,188,0);island(c,239,237,113,0);island(c,425,276,215,0);tower(c,549,276,0);
 c.save();c.scale(2,2);actor(c,data.hero,63,141);actor(c,data.love,244,138,-1);c.restore();
 heart(c,295,185);
}
const maps=[
 [[0,295,205],[250,252,155],[460,216,150],[660,261,152],[870,210,130],[1060,261,250]],
 [[0,280,165],[215,232,142],[411,180,137],[616,236,145],[820,190,138],[1014,143,130],[1200,206,240]],
 [[0,290,170],[240,244,136],[440,198,136],[646,154,136],[850,212,129],[1045,255,135],[1245,200,132],[1445,255,235]]
];
export function play(canvas,data,stage,controls,win){
 const c=canvas.getContext('2d'),map=maps[stage],end=map.at(-1),goal=end[0]+110;
 const keys=new Set(),held=new Map(),events=new AbortController(),opt={signal:events.signal};
 let x=65,y=map[0][1],vy=0,face=1,ground=true,grace=.1,buffer=0,checkpoint=0,t=0,last=0,raf,done=false;
 const hearts=map.slice(1,-1).map(([a,b,w])=>({x:a+w*.5,y:b-24,got:false}));
 const isControl=e=>e.target instanceof Element&&e.target.closest("button:not([data-key])");
 const action=e=>({ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'})[e.code];
 window.addEventListener('keydown',e=>{const k=action(e);if(!k||isControl(e))return;e.preventDefault();if(k==='jump'&&!e.repeat)buffer=.16;keys.add(k)},opt);
 window.addEventListener('keyup',e=>keys.delete(action(e)),opt);
 const clear=()=>{keys.clear();held.clear();buffer=0;last=0};
 window.addEventListener('blur',clear,opt);document.addEventListener('visibilitychange',clear,opt);
 for(const b of controls.querySelectorAll('[data-key]')){
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.key);if(b.dataset.key==='jump')buffer=.16},opt);
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>held.delete(e.pointerId),opt);
 }
 const down=k=>keys.has(k)||[...held.values()].includes(k);
 function step(dt){
  t+=dt;
  const dir=Number(down('right'))-Number(down('left'));
  if(dir)face=dir;
  if(ground)grace=.11;else grace-=dt;
  if(buffer>0&&grace>0){vy=-496;grace=0;ground=false;buffer=0}
  buffer-=dt;
  x=Math.max(12,Math.min(end[0]+end[2]-12,x+dir*226*dt));
  const prev=y;vy+=1180*dt;y+=vy*dt;ground=false;
  map.forEach(([a,b,w],i)=>{
   if(x>a-6&&x<a+w+6&&vy>=0&&prev<=b&&y>=b){y=b;vy=0;ground=true;checkpoint=i}
  });
  if(y>405){const [a,b,w]=map[checkpoint];x=a+w/2;y=b;vy=0;ground=true}
  for(const h of hearts)if(Math.abs(x-h.x)<22&&Math.abs(y-20-h.y)<38)h.got=true;
  if(x>=goal-24&&ground&&checkpoint===map.length-1)done=true;
 }
 function draw(now){
  let delta=last?Math.min(.06,(now-last)/1000):0;last=now;
  while(delta>0){const dt=Math.min(1/120,delta);step(dt);delta-=dt}
  const cam=Math.min(end[0]+end[2]-640,Math.max(0,x-207));
  sky(c,stage,cam,t);c.save();c.translate(-cam,0);
  for(const [a,b,w] of map)island(c,a,b,w,stage);
  tower(c,goal+65,end[1],stage);
  for(const h of hearts)if(!h.got)heart(c,h.x,h.y+Math.sin(t*3+h.x)*4);
  if(stage===2)actor(c,data.love,goal+3,end[1],-1);
  else {c.fillStyle='#fff0cf';c.fillRect(goal-16,end[1]-43,36,26);heart(c,goal+2,end[1]-30)}
  actor(c,data.hero,x,y,face,t,ground&&(down('left')||down('right')));
  c.restore();c.fillStyle='#201530cc';c.fillRect(14,12,133,31);c.fillStyle='white';c.textAlign='left';c.font='bold 16px system-ui';c.fillText('♥ '+hearts.filter(h=>h.got).length+'/'+hearts.length+'   ·   '+(stage+1)+'/3',26,33);
  if(done){events.abort();win(hearts.filter(h=>h.got).length,hearts.length);return}
  raf=requestAnimationFrame(draw)
 }
 raf=requestAnimationFrame(draw);
 return ()=>{cancelAnimationFrame(raf);events.abort()}
}
