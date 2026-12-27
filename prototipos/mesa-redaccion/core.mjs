export const CASES = [
  {id:'muelle',name:'La noticia del muelle',intro:'La caja roja salió de la bodega; el diario tiene tres versiones. Antes de imprimir, reconstruyan el traslado.',routes:{
    muelle:'11:20 · Muelle · Lina',bodega:'11:40 · Bodega · Lina',mirador:'11:20 · Mirador · Nico',ribera:'11:40 · Muelle · Nico'},
    keys:['hora','lugar','persona'],values:{
     muelle:{hora:'11:20',lugar:'Muelle',persona:'Lina'},
     bodega:{hora:'11:40',lugar:'Bodega',persona:'Lina'},
     mirador:{hora:'11:20',lugar:'Mirador',persona:'Nico'},
     ribera:{hora:'11:40',lugar:'Muelle',persona:'Nico'}},
    facts:[
      {id:'m1',rule:['hora','11:20'],text:'Recibo del relojero: sellado a las 11:20, cinco minutos antes del cambio de turno.'},
      {id:'m2',rule:['lugar','Muelle'],text:'Foto del traslado: baranda con el número 7. Ese número solo existe en el muelle.'},
      {id:'m3',rule:['persona','Lina'],text:'Acta del galpón: Lina firma como portadora; el nombre de Nico figura como testigo.'},
      {id:'m4',rule:['hora','11:20'],text:'Casete de radio: locución y señal horaria de las 11:20 coinciden con el movimiento.'},
      {id:'m5',rule:['lugar','Muelle'],text:'Libreta del pescador: caja roja vista al pie de la grúa del muelle, no en la bodega.'},
      {id:'m6',rule:['persona','Lina'],text:'Conserjería: credencial de Lina registrada en el portón; Nico entró después.'},
    ]},
  {id:'cine',name:'El rollo que no llegó',intro:'La función se quedó sin película. Tres llamadas confunden el lugar, la hora y quién se llevó el rollo.',routes:{
    teatro:'19:10 · Teatro · Eva',estacion:'19:10 · Estación · Eva',cafeteria:'19:30 · Teatro · Isa',plaza:'19:30 · Estación · Isa'},
    keys:['hora','lugar','persona'],values:{
      teatro:{hora:'19:10',lugar:'Teatro',persona:'Eva'},
      estacion:{hora:'19:10',lugar:'Estación',persona:'Eva'},
      cafeteria:{hora:'19:30',lugar:'Teatro',persona:'Isa'},
      plaza:{hora:'19:30',lugar:'Estación',persona:'Isa'}},
    facts:[
      {id:'c1',rule:['hora','19:10'],text:'Control de puerta: el conteo se detiene en las 19:10, cuando despacharon el rollo.'},
      {id:'c2',rule:['lugar','Teatro'],text:'La caja apoya en el piso de madera con la orla dorada del escenario, no en losa de estación.'},
      {id:'c3',rule:['persona','Eva'],text:'La cámara de acceso registra a Eva con el recipiente; Isa tenía solamente su abrigo.'},
      {id:'c4',rule:['hora','19:10'],text:'Aviso pegado en boletería: reposición confirmada a las 19:10 por la encargada.'},
      {id:'c5',rule:['lugar','Teatro'],text:'El adhesivo en la caja es del Teatro 4, donde la depositaron.'},
      {id:'c6',rule:['persona','Eva'],text:'Eva anotó la secuencia del rollo en su comprobante de entrega.'},
    ]}
];
export function compatible(story,sourceIds) {
  const facts=sourceIds.map(key=>story.facts.find(f=>f.id===key));
  if(facts.some(f=>!f))throw TypeError('Fuente desconocida');
  return Object.keys(story.values).filter(dest=>facts.every(({rule:[key,value]})=>story.values[dest][key]===value));
}
export function validateStory(s) {
 if(!s||new Set(s.facts.map(f=>f.id)).size!==s.facts.length||Object.keys(s.values).length<4) return false;
 const result=compatible(s,s.facts.map(f=>f.id));
 if(result.length!==1)return false;
 return s.keys.every(k=>s.facts.filter(f=>f.rule[0]===k).length>=2)
  &&s.facts.every(f=>{const subset=compatible(s,[f.id]);return subset.length>=2&&subset.length<Object.keys(s.values).length;});
}

export function deal(story,n,random=Math.random){
 if(!validateStory(story)||!Number.isInteger(n)||n<3||n>6)throw RangeError('Mesa de 3 a 6 personas y caso válido.');
 const shuffled=[...story.facts];
 for(let i=shuffled.length-1;i>0;i--){
  const j=Math.min(i,Math.max(0,Math.floor(random()*(i+1))));
  [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
 }
 return Array.from({length:n},(_,i)=>shuffled.filter((_,j)=>j%n===i).map(f=>({id:f.id,text:f.text})));
}

export function verdict(story,evidence,proposal){
 if(!Object.hasOwn(story.values,proposal))throw RangeError('Versión desconocida');
 const possible=compatible(story,[...new Set(evidence)]);
 if(!possible.includes(proposal))return {state:'contradicha',possible};
 if(possible.length!==1)return {state:'no-comprobada',possible};
 return {state:'verificada',possible};
}
