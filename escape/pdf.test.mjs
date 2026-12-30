import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {runInThisContext} from 'node:vm';
import {generateCase,generateDossier,EXAMPLE,DOSSIER_EXAMPLE} from './model.mjs';
import {buildCasePDF} from './pdf.mjs';
const source=readFileSync(new URL('../rompehielo/vendor/jspdf.umd.min.js',import.meta.url),'utf8');
const jsPDF=runInThisContext('(function(){const exports={}; const module={exports};'+source+';return exports.jsPDF})')();
test('printable case and separate solutions, all three sizes',()=>{
 for(const size of ['letter','a4','legal'])for(const isDossier of [false,true]){
  const g=isDossier?generateDossier(DOSSIER_EXAMPLE):generateCase(EXAMPLE),doc=buildCasePDF(g,{size,isDossier},jsPDF);
  assert.ok(doc.getNumberOfPages()>=8);
  const a=new Uint8Array(doc.output('arraybuffer'));
  assert.equal(new TextDecoder().decode(a.slice(0,4)),'%PDF');
  assert.ok(a.length>8000);
 }
});
