export const CASES = [
  {id:'muelle',name:'La noticia del muelle',edition:'Edición 014 · Puerto Arrayán',headline:'La caja roja cruzó el puerto',
    intro:'La caja de la cápsula del tiempo salió del galpón. Hay cuatro partes sin verificar y la imprenta espera. Averigüen quién la llevó, a qué hora salió y dónde terminó.',
    close:'La caja ya está a bordo. Los documentos para la ceremonia de mañana llegaron sin mojarse; el diario alcanzó a corregir la edición.',
    values:{
      muelle:{hora:'11:20',lugar:'Muelle',persona:'Lina'},
      bodega:{hora:'11:20',lugar:'Bodega anexa',persona:'Lina'},
      mirador:{hora:'11:40',lugar:'Muelle',persona:'Lina'},
      ribera:{hora:'11:20',lugar:'Muelle',persona:'Nico'}},
    facts:[
      {id:'m1',title:'Recibo del relojero',rule:['hora','11:20'],text:'Recibí la llave de la caja cuando salió del galpón. Mi copia quedó timbrada 11:20.'},
      {id:'m2',title:'Negativo con baranda',rule:['lugar','Muelle'],text:'La caja ya descansaba contra una baranda marcada con un 7. Según el plano, solo el muelle tiene barandas numeradas.'},
      {id:'m3',title:'Acta del galpón',rule:['persona','Lina'],text:'Lina firma como portadora de la caja. Nico firmó al lado, pero en la columna de testigos.'},
      {id:'m4',title:'Cinta de radio',rule:['hora','11:20'],text:'En la grabación, la salida de caja se canta encima de la señal horaria: once y veinte. Luego vuelve el noticiero.'},
      {id:'m5',title:'Croquis del pescador',rule:['lugar','Muelle'],text:'Marqué dónde quedó la caja al final: al pie de la grúa. En todo el recinto, la única grúa está en el muelle.'},
      {id:'m6',title:'Registro de custodia',rule:['persona','Lina'],text:'La jefa de turno saldó el retiro con la credencial de Lina. El registro no muestra un traspaso a otra persona.'},
    ]},
  {id:'cine',name:'El rollo que no llegó',edition:'Edición 027 · Barrio Estación',headline:'La función vuelve a la pantalla',
    intro:'El cine del barrio se quedó sin película. Su único rollo de repuesto cambió de manos. Comprueben quién recibió el rollo, cuándo lo despacharon y dónde lo dejaron.',
    close:'El proyeccionista recuperó el rollo a tiempo para la última función. Se apagaron las luces y el barrio dejó de preguntar por la película.',
    values:{
      teatro:{hora:'19:10',lugar:'Teatro 4',persona:'Eva'},
      estacion:{hora:'19:10',lugar:'Estación',persona:'Eva'},
      cafeteria:{hora:'19:30',lugar:'Teatro 4',persona:'Eva'},
      plaza:{hora:'19:10',lugar:'Teatro 4',persona:'Isa'}},
    facts:[
      {id:'c1',title:'Control de salida',rule:['hora','19:10'],text:'En el despacho, el reloj de registro marca 19:10 justo al leer el código del rollo de repuesto.'},
      {id:'c2',title:'Detalle de la foto',rule:['lugar','Teatro 4'],text:'El rollo quedó sobre madera con una franja de latón. El teatro tiene ese piso; la estación usa baldosas de cemento.'},
      {id:'c3',title:'Parte de guardia',rule:['persona','Eva'],text:'Eva recibió el rollo en mano. Isa estaba al lado con el abrigo de Eva y no recibió ningún paquete.'},
      {id:'c4',title:'Cinta del despacho',rule:['hora','19:10'],text:'La encargada dicta «repuesto despachado» y lee enseguida la hora para el registro: diecinueve diez.'},
      {id:'c5',title:'Adhesivo de destino',rule:['lugar','Teatro 4'],text:'La etiqueta amarilla, pegada al depositar el rollo, dice «existencia en bodega: Teatro 4».'},
      {id:'c6',title:'Copia de entrega',rule:['persona','Eva'],text:'El comprobante identifica a Eva como receptora. Isa aparece solo como contacto de la función.'},
    ]}
].map(story=>({...story,keys:['hora','lugar','persona'],routes:Object.fromEntries(
  Object.entries(story.values).map(([key,x])=>[key,[x.hora,x.lugar,x.persona].join(' · ')]))}));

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
