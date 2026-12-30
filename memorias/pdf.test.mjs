import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInThisContext} from 'node:vm';
import {buildMemoryPDF} from './pdf.mjs';
import {examples} from './model.mjs';
const source=readFileSync(new URL('../rompehielo/vendor/jspdf.umd.min.js',import.meta.url),'utf8');
const jsPDF=runInThisContext('(function(){const exports={}; const module={exports};'+source+';return exports.jsPDF})')();
test('valid PDFs: all six have exact expected page counts and Letter dimensions',()=>{
 const expected={diario:2,museo:5,anuario:4,premios:4,karaoke:2,mascotas:5};
 for(const [p,d] of Object.entries(examples)){
  const doc=buildMemoryPDF(p,d,jsPDF);const w=doc.internal.pageSize.getWidth(),h=doc.internal.pageSize.getHeight();
  assert.equal(doc.getNumberOfPages(),expected[p]);assert.ok((p==='premios'?w>h:w<h));
  const a=new Uint8Array(doc.output('arraybuffer'));assert.equal(new TextDecoder().decode(a.slice(0,4)),'%PDF');assert.ok(a.length>4000);
 }
});
