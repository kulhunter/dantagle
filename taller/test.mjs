import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
const context=vm.createContext({window:{}});
for(const file of ["vendor/chile-comunas.js","catalog.js","print.js"]){vm.runInContext(fs.readFileSync(new URL(file,import.meta.url),"utf8"),context)}
const {TALLER,CHILE_COMUNAS}=context.window;const {PrintStudio}=context;
test("catalog contains six distinct products and all 346 commune options",()=>{
 assert.equal(CHILE_COMUNAS.length,346);assert.equal(new Set(CHILE_COMUNAS).size,346);assert.equal(Object.keys(TALLER).length,6);
});
test("every renderer creates the advertised complete packet; content is escaped",()=>{
 const expected={micomuna:10,juegodemesa:10,invitacion:2,"14febrero":7,cuentopersonalizado:8,juegopersonalizado:7};
 for(const [slug,p] of Object.entries(TALLER)){
  const data={...Object.fromEntries(p.fields.map(f=>[f[0],f[2]])),version:1,theme:"classic",places:[...PrintStudio.presets.Santiago]};
  const pages=PrintStudio.render(p.kind,data);
  assert.equal(pages.length,expected[slug],slug);assert(pages.every(x=>x.includes('class="sheet ')));
  data[p.fields[0][0]]="<script>alert(1)</script>";
  assert(!PrintStudio.render(p.kind,data).join("").includes("<script>"));
  if(p.kind.startsWith("board")){
   assert.equal(pages.slice(0,4).join("").match(/class="tile /g).length,24);
   assert.equal(pages.slice(4,6).join("").match(/class="cut-card property"/g).length,12);
   assert.equal(pages.slice(6,8).join("").match(/class="cut-card event-card"/g).length,12);
  }
  if(["couple","friends"].includes(p.kind))assert.equal(pages.join("").match(/class="cut-card prompt-card/g).length,36);
 }
});
