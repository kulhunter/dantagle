import test from 'node:test';
import assert from 'node:assert/strict';
import {planBatch} from './core.mjs';
const base={today:'2027-02-01',target:'2027-02-14',units:8,minutes:45,daily:180,transit:2,cushion:1,approvals:1};

test('trabaja hacia atrás antes del despacho, salta fin de semana y resta carga comprometida',()=>{
  const p=planBatch({...base,occupied:{'2027-02-08':180}});
  assert.equal(p.handoff,'2027-02-09');
  assert.equal(p.cutoff,'2027-02-03');
  assert.deepEqual(p.production.map(x=>x.date),['2027-02-04','2027-02-05']);
  assert.equal(p.availableUnits,16);
});
test('un cierre del transportista y uno del taller no se confunden',()=>{
  const p=planBatch({...base,carrierClosed:['2027-02-11'],productionClosed:['2027-02-04']});
  assert.equal(p.handoff,'2027-02-08');
  assert.deepEqual(p.production.map(x=>x.date),['2027-02-03','2027-02-05']);
  assert.equal(p.cutoff,'2027-02-02');
});
test('retiro toma calendario del taller, admite sábado y no inventa plazo de transporte',()=>{
  const p=planBatch({...base,mode:'retiro',productionDays:[1,2,3,4,5,6]});
  assert.equal(p.handoff,'2027-02-13');
  assert.equal(p.cutoff,'2027-02-10');
});
test('no promete cuando hay aprobación o capacidad insuficiente',()=>{
  assert.equal(planBatch({...base,today:'2027-02-05',occupied:{'2027-02-08':180}}).state,'sin-capacidad');
  const p=planBatch({...base,today:'2027-02-05',units:2,approvals:2});
  assert.equal(p.state,'fuera-de-plazo');
  assert.equal(p.availableUnits,0);
  assert.equal(p.cutoff,null);
  assert.deepEqual(p.production,[]);
});
test('rechaza fechas inexistentes, exceso y valores ambiguos',()=>{
  for(const x of [{target:'2027-02-30'},{target:'2027-01-31'},{daily:0},{units:'4'},{carrierDays:[]},{occupied:{'2027-02-08':181}}]){
    assert.throws(()=>planBatch({...base,...x}),RangeError);
  }
});
