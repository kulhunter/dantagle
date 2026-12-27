import assert from 'node:assert/strict';
import test from 'node:test';
import {CASES,compatible,deal,validateStory,verdict} from './core.mjs';
for(const s of CASES){
 test(s.name+' tiene solución única sin pista decisiva suelta',()=>{
   assert.ok(validateStory(s));
   for(const clue of s.facts)assert.ok(compatible(s,[clue.id]).length>1);
   const all=s.facts.map(c=>c.id), result=compatible(s,all);
   assert.equal(result.length,1);
   assert.equal(verdict(s,[],result[0]).state,'no-comprobada');
   assert.equal(verdict(s,all,result[0]).state,'verificada');
   const wrong=Object.keys(s.values).find(k=>k!==result[0]);
   assert.equal(verdict(s,all,wrong).state,'contradicha');
 });
 test(s.name+' reparte una o más pruebas por persona y ninguna dos veces',()=>{
   for(let seats=3;seats<=6;seats++){
     const distributed=deal(s,seats,()=>.6);
     assert.equal(distributed.length,seats);
     assert.ok(distributed.every(seat=>seat.length));
     assert.equal(new Set(distributed.flat().map(x=>x.id)).size,s.facts.length);
   }
 });
}
