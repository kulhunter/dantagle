import assert from 'node:assert/strict';
import test from 'node:test';
import { MAPS, prepare, start, move, shortest } from './core.mjs';
test('las tres cartas tienen solución, con curva de 6, 11 y 24 turnos',()=>{
  assert.deepEqual(MAPS.map(m=>shortest(prepare(m)).length),[6,11,24]);
  for(const raw of MAPS){
    const map=prepare(raw),solution=shortest(map);
    let state=start(map);
    for(const cmd of solution){
      const step=move(map,state,cmd);assert.ok(step.ok);state=step.state;
    }
    assert.equal(state.done,true);assert.equal(state.load,map.full);
  }
});
test('entrar al canal exige marea correcta y las jugadas fallidas no cambian el reloj',()=>{
  const map=prepare(MAPS[0]);
  let state=start(map);
  for(const cmd of ['right','right'])state=move(map,state,cmd).state;
  assert.equal(state.tide,'baja');
  const blocked=move(map,state,'right');
  assert.equal(blocked.reason,'requiere-alta');
  assert.equal(blocked.state,state);
  state=move(map,state,'wait').state;
  assert.equal(state.tide,'alta');
  state=move(map,state,'right').state;
  assert.equal(move(map,state,'wait').reason,'solo-en-amarre');
});
test('marea baja y carga completa son condiciones distintas; nunca se resuelve por el camino más fácil sin carga',()=>{
  const map=prepare({rows:['######','#SL.E#','#.*.##','######'],tide:'alta'});
  let state=start(map);
  assert.equal(move(map,state,'right').reason,'requiere-baja');
  for(const cmd of ['wait','right','right'])state=move(map,state,cmd).state;
  assert.equal(move(map,state,'right').reason,'falta-carga');
  assert.ok(shortest(map,state).length>1);
});
