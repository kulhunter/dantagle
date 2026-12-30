import test from 'node:test';
import assert from 'node:assert/strict';
import {maps,worlds,createState,step,totalHearts} from './game.js';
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
