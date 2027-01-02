import test from 'node:test';
import assert from 'node:assert/strict';
import {maps,worlds,createState,step,totalHearts,patrols,patrolPosition,anchors,statusText} from './game.js';
for(let k=0;k<3;k++){
 test(worlds[k].name+' — modo fácil termina y recoge todos los corazones',()=>{
  const s=createState(k);s.assist=true;for(let i=0;i<120*60&&!s.done;i++)step(s,1/120,{right:true});
  assert.equal(s.done,true);assert.equal(s.falls,0);assert.equal(s.got.size,totalHearts(k));assert.equal(s.cp,maps[k].length-1);
 });
 test(worlds[k].name+' — salto manual y regreso al checkpoint',()=>{
  const s=createState(k);const y=s.y;step(s,1/120,{jump:true});assert.ok(s.y<y);assert.ok(s.vy<0);
  for(let i=0;i<120;i++)step(s,1/120,{});assert.ok(s.ground);
  for(let i=0;i<1000&&s.falls===0;i++)step(s,1/120,{right:true});
  assert.equal(s.falls,1);assert.ok(s.x>=0);assert.equal(s.cp,0);
 });
}

const dt=1/120;
const advance=(s,n,input)=>{for(let i=0;i<n;i++)step(s,dt,input)};
const place=(s,i,x)=>{s.cp=i;s.x=x;s.y=maps[s.stage][i][1];s.vx=s.vy=0;s.ground=true;s.grace=.13};
test('Encuentro: una nube se puede saltar; tocarla devuelve al personaje a la isla, no reinicia el capítulo',()=>{
 const s=createState(0),e=patrols[0][0],z=patrolPosition(0,e,s.t+dt);
 s.got.add(1);place(s,e.i,z.x);step(s,dt);
 assert.equal(s.hits,1);assert.equal(s.falls,0);assert.equal(s.cp,e.i);assert.ok(s.x<z.x-30);
 assert.equal(s.got.has(1),true);assert.match(statusText(s),/alcanzó/);
 place(s,e.i,z.x);s.y-=72;s.immune=0;s.ground=false;step(s,dt);
 assert.equal(s.hits,1);
});
test('Confianza: patrullan más nubes y el primer obstáculo se desplaza con su isla',()=>{
 assert.ok(patrols[1].length>patrols[0].length);
 const e=patrols[1][0],s=createState(1);
 for(const t of [0,.5,1,1.5,2,2.5,3]){
  const [x,y,w,a]=maps[1][e.i],p=patrolPosition(1,e,t),edge=x+Math.sin(t*1.5+e.i)*a;
  assert.ok(p.x>edge+20&&p.x<edge+w-20);assert.ok(p.y<y-20);
 }
 s.assist=true;const p=patrolPosition(1,e,dt);place(s,e.i,p.x);step(s,dt);assert.equal(s.hits,0);
});
test('Hacer equipo: correr no abre el puente; parar junto a la pareja lo enciende y se puede cruzar a pie',()=>{
 const s=createState(2),i=anchors[0],p=maps[2][i],x=p[0]+p[2]-38;
 place(s,i,x);advance(s,90,{right:true});
 assert.equal(s.lit.size,0);assert.ok(s.x<p[0]+p[2]);assert.match(statusText(s),/Suelta/);
 step(s,dt,{jump:true,right:true});advance(s,120,{right:true});
 assert.equal(s.lit.size,0);assert.ok(s.x<p[0]+p[2]);
 advance(s,120,{});assert.equal(s.lit.has(i),true);assert.equal(s.lit.has(anchors[1]),false);
 advance(s,65,{right:true});assert.equal(s.cp,i+1);assert.equal(s.falls,0);
 s.y=H_FOR_TEST;s.ground=false;step(s,dt);
 assert.equal(s.falls,1);assert.equal(s.lit.has(i),true);
});
const H_FOR_TEST=1000;
// A route on each actual map with ordinary left/right/single-jump/release inputs, not teleports.
const normalRoutes=[[[24,1,1],[84,1,0],[12,1,1],[84,1,0],[36,1,1],[84,1,0],[12,1,1],[84,1,0],[48,1,0],[48,1,1],[60,0,0],[36,1,1],[84,1,0],[36,1,1],[84,1,0],[24,1,1],[84,1,0],[12,1,0],[84,1,0],[120,1,0]],[[12,1,1],[84,1,0],[24,1,1],[84,1,0],[24,1,1],[84,1,0],[36,1,1],[84,1,0],[36,0,1],[84,1,0],[60,1,0],[36,1,1],[60,1,0],[24,-1,1],[84,1,0],[36,1,1],[84,1,0],[36,1,1],[84,1,0],[12,0,1],[84,1,0],[120,1,0]],[[12,1,1],[84,1,0],[12,1,1],[84,1,0],[24,1,0],[60,1,1],[48,1,0],[35,1,0],[130,0,0],[48,1,0],[60,0,0],[84,1,0],[48,1,0],[24,0,1],[84,1,0],[12,1,1],[84,1,0],[56,1,0],[130,0,0],[48,1,0],[60,1,1],[24,0,0],[48,1,0],[60,0,0],[60,1,1],[48,1,0],[36,1,1],[84,1,0],[120,1,0]]];
for(let k=0;k<3;k++)test(worlds[k].name+' — recorrido completo sin modo fácil',()=>{
 const s=createState(k);
 for(const [n,dir,jump] of normalRoutes[k])for(let j=0;j<n;j++)step(s,dt,{right:dir===1,left:dir===-1,jump:!!jump&&!j});
 assert.equal(s.done,true);assert.equal(s.hits,0);assert.equal(s.falls,0);
 if(k===2)assert.deepEqual([...s.lit],anchors);
});
