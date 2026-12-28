import assert from 'node:assert/strict';
import test from 'node:test';
import {readGuests,planSheets,PAPERS,FORMATS} from './core.mjs';

test('acepta nombre solo, mesa y nombre, tildes, dos mesas distintas y línea vacía',()=>{
 const {guests,problems}=readGuests('  Paula M.\r\n\r\nM1 | Jose\u0301 Pinto\r\nM2 | José Pinto');
 assert.deepEqual(guests,[{name:'Paula M.',table:'',line:1},{name:'José Pinto',table:'M1',line:3},{name:'José Pinto',table:'M2',line:4}]);
 assert.deepEqual(problems,[]);
});
test('avisa duplicados, separadores sobrantes y nombres vacíos con número de línea',()=>{
 const r=readGuests('M1 | María\nM1 | maría\nM2 | \nM3 | A | B');
 assert.equal(r.guests.length,1);assert.deepEqual(r.problems.map(p=>p.line),[2,3,4]);
});
test('ninguna tarjeta sobrepasa márgenes, se superpone o invade la regla de calibración',()=>{
 const {guests}=readGuests(Array.from({length:31},(_,i)=>'Mesa '+(i%4+1)+' | Invitado '+(i+1)).join('\n'));
 for(const paper of Object.keys(PAPERS))for(const format of Object.keys(FORMATS)){
  const p=planSheets(guests,paper,format);
  assert.equal(p.pages.flat().length,31);assert.equal(p.pages.length,Math.ceil(31/p.capacity));
  for(const page of p.pages)for(const [i,c] of page.entries()){
   assert.ok(c.x>=12&&c.x+p.cardW<=p.width-12&&c.y>=12&&c.y+p.cardH<p.calibration.y);
   assert.equal(c.foldY,c.y+p.cardH/2);
   assert.ok(page.slice(i+1).every(d=>Math.abs(c.x-d.x)>=p.cardW||Math.abs(c.y-d.y)>=p.cardH));
  }
  assert.equal(p.calibration.length,50);
 }
});
