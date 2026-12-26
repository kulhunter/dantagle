import test from "node:test";
import assert from "node:assert/strict";
import {levels,gameState,tick,ground} from "./game.js";
test("three levels have reachable platforms, collectible memories and locked exits",()=>{
 for(let i=0;i<levels.length;i++){
  const l=levels[i],s=gameState(i);
  assert.equal(l.stars.length,4);
  for(let j=1;j<l.solids.length;j++){const [x,w]=l.solids[j-1];assert.ok(l.solids[j][0]-x-w<200)}
  for(let j=0;j<4;j++){
   const [x,y]=l.stars[j];const ledge=l.ledges.find(([px,py,w])=>x>=px&&x<=px+w&&Math.abs(y-(py-48))<4);assert.ok(ledge);
   assert.ok(ground-ledge[1]<170);
   s.x=x;s.y=ledge[1]-58;s.vy=0;s.grounded=true;tick(s,{});assert.ok(s.collected.has(j));
  }
  s.x=l.size-45;s.y=ground-58;assert.equal(tick(s,{}),true);
  const locked=gameState(i);locked.x=l.size-45;assert.equal(tick(locked,{}),false);
 }
});
test("jump, fall and persistent collected lights",()=>{
 const s=gameState(0);tick(s,{jump:true});assert.ok(s.vy<0);assert.ok(s.y<ground-58);
 for(let i=0;i<70;i++)tick(s,{});assert.equal(s.grounded,true);
 s.collected.add(1);s.x=610;s.y=609;tick(s,{});s.y=640;tick(s,{});assert.ok(s.x<550);assert.ok(s.collected.has(1));
});

test("a player can traverse every world using ordinary walk and jump controls",()=>{
 for(let i=0;i<3;i++){
  const l=levels[i],s=gameState(i);
  for(let f=0;f<3600&&!s.finished;f++){
   const target=l.stars.find((x,j)=>!s.collected.has(j))?.[0]??l.size-40,dir=Math.sign(target-s.x),p=l.solids.find(([x,w])=>s.x>=x-10&&s.x<x+w);
   const gap=p&&dir>0&&p[0]+p[1]-s.x<105&&p[0]+p[1]<l.size,h=l.hazards.some(x=>Math.abs(x-s.x)<90&&(x-s.x)*dir>=0),near=Math.abs(target-s.x)<100,go=s.grounded&&Math.abs(target-s.x)<12&&s.collected.size<4?0:dir;
   tick(s,{right:go>0,left:go<0,jump:!!(s.grounded&&(gap||h||near))});
  }
  assert.equal(s.finished,true,"world "+(i+1));assert.equal(s.collected.size,4);
 }
});
