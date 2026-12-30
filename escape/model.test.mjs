import test from 'node:test';import assert from 'node:assert/strict';
import {PRICE,THEMES,LEVELS,EXAMPLE,validateEscapeGift,generateCase,caseSignature,makeProgress,validateProgress,attempt,getHint,fragmentsOf,checkAnswer} from './model.mjs';
const seed=i=>i.toString(16).padStart(32,'0');
test('validated inputs, deterministic seed, same narrative signature despite player name',()=>{
 assert.equal(PRICE,14990);
 assert.deepEqual(validateEscapeGift({...EXAMPLE,pollute:'yes'}),EXAMPLE);
 assert.deepEqual(validateEscapeGift({...EXAMPLE,seed:'invalid'}),{version:1,team:EXAMPLE.team,theme:EXAMPLE.theme,difficulty:EXAMPLE.difficulty});
 for(const v of [null,{},[],{...EXAMPLE,version:2},{...EXAMPLE,team:'  '},{...EXAMPLE,team:'\u202Etest'},{...EXAMPLE,seed:'unsafe'},{...EXAMPLE,theme:'otro'},{...EXAMPLE,difficulty:'imposible'}])assert.throws(()=>validateEscapeGift(v,{requireSeed:true}));
 const g=generateCase(EXAMPLE);assert.deepEqual(generateCase(EXAMPLE),g);
 assert.equal(caseSignature({...EXAMPLE,team:'Otros jugadores'}),g.signature);
 assert.notEqual(g.title,'El caso de el reloj de arena azul');
});
function independentAnswer(p){
 const a=p.artifact;
 switch(p.key){
  case'acceso':return a.rows.find(r=>r[2]==='Válido')[1];
  case'coartada':{const rows=a.rows.filter(r=>r[2]!==r[3]);assert.equal(rows.length,1);return rows[0][0]}
  case'cifrado':{let [msg,plain,cipher]=a.paragraphs.map(x=>x.split(': ')[1]);return [...msg].map(x=>plain[cipher.indexOf(x)]).join('')}
  case'inventario':{const [x,y,z,w]=a.rows.map(r=>Number(r[1]));const t=a.paragraphs[0];return String(t.startsWith('Multiplica')?x*y+z:t.startsWith('Suma')?(x+y)*z+w:(x-y)*z+w+700).padStart(4,'0')}
  case'orden':{const start=a.paragraphs.find(x=>x.startsWith('El símbolo ')).split(' ')[2];const next=new Map(a.paragraphs.filter(x=>x.includes(' inmediatamente ')).map(x=>[x.match(/después de (\w+)/)[1],x.split(' ')[0]]));let order=[start];while(next.has(order.at(-1)))order.push(next.get(order.at(-1)));assert.equal(order.length,a.rows.length);return order.map(x=>a.rows.find(r=>r[0]===x)[1]).join('')}
  case'coordenadas':{const [,r,c]=a.paragraphs[0].match(/fila (\w+) · columna (\w+)/);return a.rows.find(x=>x[0]===r)[a.headers.indexOf(c)]}
  case'secuencia':{const seq=a.paragraphs[0].split('  ·  ').slice(0,-1).map(Number);const increments=a.paragraphs[1].match(/\d+/g).map(Number);return String(seq.at(-1)+increments[0])}
  case'interruptores':{const even=a.paragraphs[0].includes('es par ');return a.rows.map(r=>(r[1]%2===0)===even?'1':'0').join('')}
  case'mensaje':return a.paragraphs.slice(0,-1).map(x=>x[0]).join('');
 }
 throw new Error(p.key);
}
test('2100 distinct solvable editions: independently recompute each puzzle, no duplicate semantic signatures, final fragment code unique',()=>{
 const signatures=new Set(),types=new Set(),motives=new Set(),culprits=new Set(),structure=new Set();
 for(const theme of THEMES)for(const difficulty of LEVELS)for(let i=1;i<=100;i++){
  const game=generateCase({version:1,team:'Equipo',theme,difficulty,seed:seed(i)});
  assert(!signatures.has(game.signature),'duplicate semantic case');signatures.add(game.signature);
  assert.equal(game.suspects.length,4);assert(game.suspects.some(x=>x.name===game.culprit));
  assert.equal(game.stages.length,LEVELS.indexOf(difficulty)+5);
  assert.equal(new Set(game.stages.map(x=>x.key)).size,game.stages.length);
  assert.equal(new Set(game.stages.slice(0,-1).map(s=>s.fragment.tag)).size,game.stages.length-1);
  let state=makeProgress(game);
  for(const p of game.stages){
   assert.equal(p.id,state.stage+1);assert.equal(p.hint.length,2);
   let answer;
   if(p.key==='final'){
    const recovered=fragmentsOf(game,state);const order=p.artifact.paragraphs[0].split('  →  ');
    answer=order.map(v=>recovered.find(f=>f.tag===v).digit).join('');
   }else{answer=independentAnswer(p);types.add(p.key)}
   assert(checkAnswer(p,answer),p.key+' generated wrong answer '+p.answer+' vs '+answer);
   assert(!checkAnswer(p,'garbage-xxyyzz'));
   state=attempt(game,state,answer).state;
  }
  assert.equal(state.stage,game.stages.length);assert(state.ended>=state.started);
  motives.add(game.motive);culprits.add(game.culprit);structure.add(game.stages.map(x=>x.key).join('|'));
 }
 assert.equal(signatures.size,2100);
 assert.equal(types.size,9);assert(motives.size>=6);assert(culprits.size>=24);assert(structure.size>200);
});
test('wrong answers never advance, hints progressive, save validation and independent demo',()=>{
 const g=generateCase(EXAMPLE),p=makeProgress(g),bad=attempt(g,p,'NO ES CORRECTA');
 assert.equal(bad.state.stage,0);assert.equal(bad.state.attempts[1],1);
 const h1=getHint(g,bad.state),h2=getHint(g,h1.state);assert.notEqual(h1.text,h2.text);assert.equal(h2.state.hints[1],2);
 assert.equal(getHint(g,h2.state).state.hints[1],2);
 const correct=attempt(g,h2.state,g.stages[0].answer).state;assert.equal(correct.stage,1);
 assert.deepEqual(validateProgress(g,correct),correct);
 assert.deepEqual(validateProgress(g,{...correct,caseNumber:'otro'}),p);
 assert.deepEqual(validateProgress(g,{...correct,stage:1000}),p);
 assert(checkAnswer({answer:'Mauro Funes'},'  mauro--fünes '));assert(checkAnswer({answer:'0041'},'00 41'));assert(!checkAnswer({answer:'0041'},'41'));
});
import {generateDossier,dossierSignature,DOSSIER_EXAMPLE,checkHypothesis} from './model.mjs';
test('dossiers: 2100 distinct independently verifiable investigations with four-part conclusion',()=>{
 const signatures=new Set(),culprits=new Set(),motives=new Set();
 for(const theme of THEMES)for(const difficulty of LEVELS)for(let i=1;i<=100;i++){
  const game=generateDossier({version:1,team:'Equipo',theme,difficulty,seed:seed(i)});
  assert(!signatures.has(game.signature));signatures.add(game.signature);
  const find=(id)=>game.docs.find(d=>d.id===id).artifact;
  const roster=find('personas').rows,claims=find('versiones').rows,log=find('control').rows;
  const easy=difficulty==='Iniciación';
  const corroborated=claims.map(row=>{const identity=roster.find(p=>p[easy?0:3]===row[0]);const entry=log.find(l=>l[0]===identity[easy?0:2]&&l[1]===row[1]);assert(entry);return {person:identity[0],reported:row[2],recorded:entry[2]}});
  const mismatch=corroborated.filter(x=>x.reported!==x.recorded);assert.equal(mismatch.length,1);assert.equal(mismatch[0].person,game.answers.culprit);
  const tracking=find('rastreo'),tag=tracking.paragraphs[0].split(': ')[1].replace(/\.$/,''),trace=tracking.paragraphs[1].split(': ')[1].replace(/\.$/,'');
  const room=tracking.rows.find(x=>x[1]===tag)[0],method=find('tecnica').rows.find(x=>x[0]===trace)[1];
  assert.equal(mismatch[0].recorded,room);
  const note=find('motivo');const motive=easy?note.paragraphs[0].split(': ')[1]:independentAnswer({key:'cifrado',artifact:note});
  assert(game.motiveOptions.some(x=>x.value===motive));assert(checkHypothesis(game,{culprit:mismatch[0].person,room,method,motive}).ok);
  assert(!checkHypothesis(game,{culprit:'Nobody',room,method,motive}).ok);
  culprits.add(game.answers.culprit);motives.add(game.answers.motive);
 }
 assert.equal(signatures.size,2100);assert.equal(motives.size,6);assert(culprits.size>=24);
 assert.equal(dossierSignature({...DOSSIER_EXAMPLE,team:'Andere'}),dossierSignature(DOSSIER_EXAMPLE));
});
