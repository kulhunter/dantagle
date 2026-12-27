import assert from 'node:assert/strict';
import test from 'node:test';
import { CASES, compatible, deal, validateStory, verdict } from './core.mjs';

for(const story of CASES) {
  const all=story.facts.map(f=>f.id);
  test(story.name+': tres dimensiones independientes y ninguna pista decisiva sola',()=>{
    assert.ok(validateStory(story));
    const [answer]=compatible(story,all);
    for (const omitted of story.keys) {
      const partial=story.facts.filter(f=>f.rule[0]!==omitted).map(f=>f.id);
      assert.equal(verdict(story,partial,answer).state,'no-comprobada');
      assert.equal(compatible(story,partial).length,2);
    }
    for (let a=0;a<2;a++) for (let b=0;b<2;b++) for (let c=0;c<2;c++) {
      const evidence=[a,b,c].map((n,i)=>story.facts.filter(f=>f.rule[0]===story.keys[i])[n].id);
      assert.equal(verdict(story,evidence,answer).state,'verificada');
      const wrong=Object.keys(story.values).find(k=>k!==answer);
      assert.equal(verdict(story,evidence,wrong).state,'contradicha');
    }
  });
  test(story.name+': reparte seis pruebas privadas, sin duplicarlas',()=>{
    for(let seats=3;seats<=6;seats++){
      const hands=deal(story,seats,()=>.6);
      assert.equal(hands.length,seats);
      assert.ok(hands.every(h=>h.length));
      assert.deepEqual(hands.flat().map(x=>x.id).sort(),[...all].sort());
    }
    assert.throws(()=>deal(story,2),RangeError);
  });
}
