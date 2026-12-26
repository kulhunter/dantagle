import assert from 'node:assert/strict';
import {test} from 'node:test';
import {cleanCounters,eventKey,pilotEnabled} from './funnel.js';
test('opt-in is exact and event suffix accepts only bounded integers',()=>{assert.equal(pilotEnabled('https://example.test/aventura/crear/?medir=1'),true);assert.equal(pilotEnabled('https://example.test/?medir=0#medir=1'),false);assert.equal(eventKey('step_completed',4),'step_completed_4');assert.equal(eventKey('stage_started','texto personal'),'stage_started');assert.equal(eventKey('Correo privado',2),null);});
test('rejects arbitrary fields, object values, prototype and invalid counts',()=>{const c=cleanCounters(JSON.parse('{"demo_started":2,"persona":"Anon","stage_completed_1":3,"__proto__":{"x":true},"step_completed_9":1,"game_finished":123456,"creator_started":0}'));assert.deepEqual({...c},{demo_started:2,stage_completed_1:3});});
