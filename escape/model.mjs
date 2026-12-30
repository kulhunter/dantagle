// Original procedural mystery/escape engine. No network, LLM or external assets.
// Seed and settings are the complete immutable edition; server must reserve a
// unique semantic signature before publishing a paid edition.
export const PRICE=14990, PRODUCT='escape', VERSION=1;
export const THEMES=['Sorpréndeme','Museo después del cierre','Estación polar','Gran Hotel','Tren nocturno','Teatro de medianoche','Observatorio'];
export const LEVELS=['Iniciación','Investigación','Experto'];
const THEMATIC={
 'Museo después del cierre': {
  short:'MUSEO',setting:'el museo, minutos después del cierre',deadline:'la inspección nocturna',
  artifacts:['la brújula de cobre','el reloj de arena azul','la miniatura de marfil sintético','el astrolabio de plata'],
  rooms:['Archivo','Restauración','Galería','Depósito','Taller','Biblioteca'],
  agents:[['Elena Vidal','Curaduría'],['Mauro Funes','Restauración'],['Rita Sáez','Vigilancia'],['Bruno Ríos','Archivo'],['Inés Lara','Montaje']],
  endings:['La exposición abre intacta.','El inventario coincide con todas las piezas.','La colección vuelve a su lugar antes de tiempo.']
 },
 'Estación polar': {
  short:'POLAR',setting:'una estación científica aislada por la nieve',deadline:'el siguiente enlace con el continente',
  artifacts:['el módulo de navegación','la bobina de datos','el mapa de ruta cifrado','la cápsula de calibración'],
  rooms:['Comunicaciones','Taller','Laboratorio','Antena','Enfermería','Hangar'],
  agents:[['Vera Costa','Meteorología'],['Nicolás Lago','Mantenimiento'],['Paula Cruz','Comunicaciones'],['Darío Soto','Logística'],['Irene Mar','Laboratorio']],
  endings:['La estación recupera sus comunicaciones.','El equipo transmite el informe completo.','La siguiente misión puede comenzar.']
 },
 'Gran Hotel': {
  short:'HOTEL',setting:'un hotel antiguo, durante una noche de gala',deadline:'la apertura del salón principal',
  artifacts:['el libro de huéspedes históricos','el medallón conmemorativo','la llave ceremonial','la caja musical de la suite'],
  rooms:['Recepción','Lavandería','Salón','Bodega','Oficina','Biblioteca'],
  agents:[['Silvia Mena','Recepción'],['Joel Palma','Eventos'],['Amalia Vera','Administración'],['Samuel Paz','Mantenimiento'],['Omar León','Conserjería']],
  endings:['El hotel abre sus puertas a la gala.','Los huéspedes recuperan su legado.','La celebración continúa a tiempo.']
 },
 'Tren nocturno': {
  short:'TREN',setting:'un tren de lujo en una parada no programada',deadline:'la llegada a la terminal',
  artifacts:['el cuaderno de rutas','la caja del vagón de gala','el mapa original del recorrido','la medalla de la compañía'],
  rooms:['Coche comedor','Equipajes','Coche correo','Cabina auxiliar','Sala de reserva','Salón'],
  agents:[['Teresa Ibarra','Tripulación'],['Hugo Mora','Equipajes'],['Alicia Fuentes','Cocina'],['Rafael Nieves','Administración'],['Noelia Sol','Servicio']],
  endings:['El viaje concluye sin perder su pieza histórica.','El equipo entrega el objeto recuperado.','El tren completa la ruta con su inventario verificado.']
 },
 'Teatro de medianoche': {
  short:'TEATRO',setting:'un teatro vacío, horas antes del estreno',deadline:'el tercer llamado al público',
  artifacts:['la partitura original','el cuaderno de dirección','el broche del vestuario principal','la caja con cartas del dramaturgo'],
  rooms:['Camerino','Utilería','Foso','Vestuario','Archivo','Cabina'],
  agents:[['Luz Vega','Escenografía'],['Javier Ruiz','Sonido'],['Mila Prado','Vestuario'],['Felipe León','Producción'],['Sonia Rivas','Archivo']],
  endings:['Se levanta el telón a la hora prevista.','El estreno recupera su pieza emblemática.','El equipo celebra el estreno sin misterios pendientes.']
 },
 'Observatorio': {
  short:'ASTRO',setting:'un observatorio de montaña, bajo un cielo despejado',deadline:'la ventana de observación',
  artifacts:['la lente de calibración','el catálogo de estrellas','la brújula de alineación','el disco de observaciones'],
  rooms:['Cúpula','Taller','Sala de cálculo','Archivo','Sala técnica','Biblioteca'],
  agents:[['Ana Soler','Investigación'],['Marco Luna','Instrumentación'],['Clara Días','Archivo'],['Benjamín Cid','Operaciones'],['Noemí Vega','Fotografía']],
  endings:['La observación comienza con todos los instrumentos.','La noche termina con el descubrimiento registrado.','El equipo recupera su oportunidad de observar el cielo.']
 }
};
const MOTIVES=[
 {key:'RETO',text:'poner a prueba el nuevo protocolo de custodia y demostrar sus fallas'},
 {key:'PRUEBA',text:'ocultar temporalmente una prueba de inventario hecha sin autorización'},
 {key:'CREDITO',text:'obligar al equipo a reconocer su trabajo en la recuperación de la pieza'},
 {key:'CAMBIO',text:'forzar un cambio de turno después de un desacuerdo con la coordinación'},
 {key:'ENSAYO',text:'ensayar, sin avisar a nadie, una simulación de emergencia'},
 {key:'ERROR',text:'ganar tiempo para admitir un error durante una revisión de inventario'}
];
const INCIDENTS=[
 {key:'etiqueta',intro:'Apareció una etiqueta duplicada donde debía estar la pieza.',detail:'Dejó pistas para identificar la etiqueta auténtica.'},
 {key:'registro',intro:'El registro de custodia muestra una corrección no autorizada.',detail:'Alteró una anotación del registro, pero no el testigo independiente.'},
 {key:'cambio',intro:'Una caja de traslado vacía volvió con una marca que no le corresponde.',detail:'Preparó una caja de traslado distinta para distraer al equipo.'},
 {key:'aviso',intro:'Un aviso de revisión extraordinaria llegó desde un puesto que no lo solicitó.',detail:'Dejó un aviso ambiguo para que el equipo investigara.'},
 {key:'sobre',intro:'Un sobre con instrucciones apareció en el casillero equivocado.',detail:'Organizó los documentos como un desafío no autorizado.'}
];
const METHODS=['esconderla en un compartimento de archivo','guardarla dentro de una caja de revisión','dejarla detrás de un panel de custodia','trasladarla a un gabinete temporal'];
const NAMES=Object.keys(THEMATIC);
const DURATION={'Iniciación':25,'Investigación':40,'Experto':55};
const STAGE_COUNT={'Iniciación':4,'Investigación':5,'Experto':6}; // + final
const CODE_WORDS=['NORTE','FARO','LUNAR','SELLO','CAUCE','CENIT','ARENA','NEXO','BRISA','RUMBO','PISTA','VIGIA','PUENTE','TRAZA','CIFRA','RAMAL','ALERO','CEDRO'];
const SYMBOLS=['SOL','MAR','LUNA','AVE','HOJA','OJO','NUBE','PICO','ROSA','RAYO','RIO','FLOR'];
const TAGS=['A','B','C','D','E','F','G','H','J','K','L','M','N','P','R','S','T','V','X','Z'];
const pick=(rng,a)=>a[Math.floor(rng()*a.length)];
const int=(rng,lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
function shuffled(rng,input){let a=[...input];for(let i=a.length-1;i>0;i--){let j=int(rng,0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
function rngOf(s){
 let a=2166136261,b=0x9e3779b9,c=0x85ebca6b,d=0xc2b2ae35;
 for(const ch of s){const n=ch.charCodeAt(0);a=Math.imul(a^n,16777619);b=Math.imul(b^n,2246822519);c=Math.imul(c^n,3266489917);d=Math.imul(d^n,1597334677);}
 const next=()=>{a|=0;b|=0;c|=0;d|=0;const t=((a+b|0)+d|0);d=d+1|0;a=b^b>>>9;b=c+(c<<3)|0;c=c<<21|c>>>11;c=c+t|0;return(t>>>0)/4294967296;};
 for(let i=0;i<15;i++)next();return next;
}
const validSeed=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
export function validateEscapeGift(v,{requireSeed=false}={}){
 if(!v||typeof v!=='object'||Array.isArray(v)||v.version!==VERSION)throw Error('Personalización inválida.');
 const team=typeof v.team==='string'?v.team.normalize('NFC').trim():'';
 if(!team||team.length>42||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(team))throw Error('Escribe un nombre de equipo de hasta 42 caracteres.');
 if(!THEMES.includes(v.theme)||!LEVELS.includes(v.difficulty))throw Error('Elige un escenario y una dificultad válidos.');
 if(requireSeed&&!validSeed(v.seed))throw Error('Código de caso inválido.');
 return {version:VERSION,team,theme:v.theme,difficulty:v.difficulty,...(validSeed(v.seed)?{seed:v.seed}:{})};
}
export function normalizeAnswer(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
export function checkAnswer(stage,input){if(typeof input!=='string'||input.length>120)return false;return [stage.answer,...(stage.accept||[])].some(a=>normalizeAnswer(a)===normalizeAnswer(input))}
export const EXAMPLE={version:1,team:'Agencia Medianoche',theme:'Museo después del cierre',difficulty:'Investigación',seed:'1f68b89e1464a68f62ac4ff4c6b2fb5a'};
const escapeCase=d=>validateEscapeGift(d,{requireSeed:true});
const textDoc=(kind,title,paragraphs)=>({kind,title,paragraphs});
const tableDoc=(title,headers,rows,paragraphs=[])=>({kind:'table',title,headers,rows,paragraphs});
function fragment(rng,used){const tag=pick(rng,TAGS.filter(x=>!used.includes(x)));used.push(tag);return {tag,digit:int(rng,0,9)}}
const stamp=(rng)=>String(int(rng,10,99))+'-'+String(int(rng,100,999));
const wordCode=(rng)=>pick(rng,CODE_WORDS);
function accessPuzzle(rng,c,level){
 const names=c.rooms.slice(),target=c.room;let codes=shuffled(rng,TAGS).slice(0,names.length).map(x=>x+int(rng,10,99));
 const routeCode=String(pick(rng,['M','N','T']))+'-'+int(rng,10,99);
 const rows=names.map((r,i)=>[r,codes[i],r===target?'Válido':'Observado',r===target?routeCode:(level==='Iniciación'?'X-'+int(rng,10,99):routeCode)]);
 return {key:'acceso',chapter:'La custodia',title:'Registro de tránsito',intro:'La oficina de custodia guardó una copia de las entradas. Solo un registro cumple las dos condiciones del mensaje de recuperación.',artifact:tableDoc('Registro independiente de custodia',['Sala','Etiqueta','Estado','Ruta'],shuffled(rng,rows),['Mensaje: seguir la entrada con estado VÁLIDO y ruta '+routeCode+'.']),prompt:'¿Cuál es la etiqueta del registro que conduce a la pieza?',answer:codes[names.indexOf(target)],hint:['Busca la columna Estado. Solo una fila está marcada como Válido.','Cruza esa fila con la ruta '+routeCode+'. Copia la etiqueta.'],solution:'La fila de '+target+' coincide con Válido y '+routeCode+'. Su etiqueta es '+codes[names.indexOf(target)]+'.',reward:'Ruta de recuperación confirmada: '+target+'.'};
}
function alibiPuzzle(rng,c,level){
 const agents=c.agents,target=c.culprit;
 const rows=agents.map((a,i)=>{let place=a===target?c.room:pick(rng,c.rooms.filter(x=>x!==c.room));let said=a===target?pick(rng,c.rooms.filter(x=>x!==place)):place;return [a[0],a[1],said,place]});
 return {key:'coartada',chapter:'Las declaraciones',title:'Dos versiones de la historia',intro:'Los cuatro testimonios se tomaron por separado. El registro de presencia es independiente e inalterado. Solo una persona declaró un lugar distinto al que figura en su credencial.',artifact:tableDoc('Entrevistas y control de presencia',['Persona','Función','Declaró estar en','Registro de presencia'],shuffled(rng,rows)),prompt:'Escribe nombre y apellido de la persona que declaró una sala distinta.',answer:target[0],hint:['Compara las últimas dos columnas de cada fila.','Solo hay una discrepancia. El apellido pertenece a '+target[1]+'.'],solution:target[0]+' declaró una sala distinta al registro. Su presencia real coincide con '+c.room+'.',reward:'Responsable identificado: '+target[0]+'. La causa todavía está por comprobarse.'};
}
function cipherPuzzle(rng,c,level){
 const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ',n=int(rng,level==='Iniciación'?1:3,level==='Experto'?12:7);
 const key=c.motive.key,cipher=[...key].map(x=>alpha[(alpha.indexOf(x)+n)%26]).join('');
 const shifted=[...alpha].map((_,i)=>alpha[(i+n)%26]).join('');
 return {key:'cifrado',chapter:'La nota cifrada',title:'Una palabra escondida',intro:'En una nota quedó una palabra clave sobre el motivo de la desaparición. La persona autora empleó un desplazamiento de letras.',artifact:textDoc('cipher','Nota de clasificación',[
 'MENSAJE: '+cipher, 'ALFABETO REAL: '+alpha,'ALFABETO CIFRADO: '+shifted,'Busca cada letra del mensaje en el alfabeto cifrado y toma la letra que está encima en el alfabeto real. Lee de izquierda a derecha.'
 ]),prompt:'¿Cuál es la palabra original?',answer:key,hint:['El mensaje no se lee directamente. Hay que reemplazar cada letra con la fila del alfabeto real.','La primera letra '+cipher[0]+' se traduce a '+key[0]+'. Sigue la misma regla.'],solution:'Aplicando el alfabeto de sustitución a '+cipher+' se obtiene '+key+'.',reward:'Motivo registrado: '+c.motive.text+'.'};
}
function ledgerPuzzle(rng,c,level){
 const a=int(rng,12,69),b=int(rng,11,48),d=int(rng,3,10),e=int(rng,1,9);
 const value=level==='Iniciación'?a*b+d:level==='Investigación'?(a+b)*d+e:(a-b)*d+e+700;
 const safeValue=Math.max(0,value),code=String(safeValue).padStart(4,'0');
 const rule=level==='Iniciación'?'Multiplica CAJAS × CONTENIDO y suma DEVOLUCIONES.':level==='Investigación'?'Suma CAJAS y CONTENIDO, multiplica por DEVOLUCIONES y suma SELLOS.':'Resta CONTENIDO a CAJAS, multiplica por DEVOLUCIONES, agrega SELLOS y luego 700, según el protocolo especial.';
 return {key:'inventario',chapter:'El cierre de la caja',title:'Balance de inventario',intro:'La combinación temporal se generó desde las cuatro cifras del inventario. El protocolo explica exactamente cómo calcularla.',artifact:tableDoc('Acta de inventario',['Concepto','Cantidad'],[['CAJAS',a],['CONTENIDO',b],['DEVOLUCIONES',d],['SELLOS',e]],[rule,'Usa 4 cifras. Si el resultado tiene menos de cuatro, añade ceros a la izquierda.']),prompt:'Introduce los cuatro dígitos de la caja.',answer:code,hint:['La regla está escrita bajo la tabla. Respeta el orden indicado.','El cálculo completo da '+safeValue+'. Escribe cuatro dígitos.'],solution:rule+' Resultado: '+safeValue+'. Código: '+code+'.',reward:'Cálculo de custodia validado. El acta autoriza la siguiente apertura.'};
}
function orderPuzzle(rng,c,level){
 let count=level==='Experto'?5:4;
 let items=shuffled(rng,SYMBOLS).slice(0,count);
 let letters=shuffled(rng,TAGS).slice(0,count);
 let pairs=items.map((x,i)=>[x,letters[i]]);
 const clues=['El símbolo '+items[0]+' va primero.',...items.slice(1).map((x,i)=>x+' va inmediatamente después de '+items[i]+'.')];
 return {key:'orden',chapter:'El panel de prioridad',title:'Una fila de símbolos',intro:'Las fichas del panel están mezcladas. Reconstruye la única configuración aceptada según el acta de montaje.',artifact:tableDoc('Fichas de orden',['Símbolo','Letra'],shuffled(rng,pairs),shuffled(rng,clues)),prompt:'Ordena los símbolos y escribe sus letras juntas, en ese orden.',answer:letters.join(''),hint:['Encuentra el símbolo que se indica como primero.','Empieza por '+items[0]+' y sigue cada instrucción «inmediatamente después».'],solution:'El orden único es '+items.join(' → ')+'. Las letras forman '+letters.join('')+'.',reward:'Orden del panel aceptado.'};
}
function coordinatePuzzle(rng,c,level){
 const rowKeys=shuffled(rng,['A','C','D','F','H','M']).slice(0,level==='Experto'?5:4);
 const colKeys=shuffled(rng,SYMBOLS).slice(0,level==='Experto'?5:4);
 const ri=int(rng,0,rowKeys.length-1),ci=int(rng,0,colKeys.length-1);
 const codes=shuffled(rng,Array.from({length:90},(_,i)=>String(10+i))).slice(0,rowKeys.length*colKeys.length);
 const rows=rowKeys.map((r,i)=>[r,...codes.slice(i*colKeys.length,(i+1)*colKeys.length)]);
 const code=rows[ri][ci+1];
 return {key:'coordenadas',chapter:'La cuadrícula',title:'Coordenadas del compartimento',intro:'La oficina usa filas con letras y columnas con símbolos para localizar compartimentos. El documento de custodia señala una intersección específica.',artifact:tableDoc('Cuadrícula de custodia',['Fila',...colKeys],rows,['Nota del registro: fila '+rowKeys[ri]+' · columna '+colKeys[ci]+'.']),prompt:'¿Qué número hay en la intersección indicada?',answer:code,hint:['Localiza la fila '+rowKeys[ri]+'.','Lee la celda debajo de '+colKeys[ci]+' en esa fila.'],solution:'La intersección '+rowKeys[ri]+' / '+colKeys[ci]+' contiene '+code+'.',reward:'Compartimento identificado en la matriz.'};
}
function sequencePuzzle(rng,c,level){
 const start=int(rng,11,35),a=int(rng,3,9),b=int(rng,2,8),alternates=level!=='Iniciación',seq=[start];
 while(seq.length<6)seq.push(seq.at(-1)+(!alternates||seq.length%2?a:b));
 const rule=alternates?'Suma alternativamente '+a+' y '+b+'. Empieza sumando '+a+'.':'Suma siempre '+a+'.';
 return {key:'secuencia',chapter:'El marcador interrumpido',title:'El último número',intro:'Un contador quedó interrumpido. La etiqueta técnica conserva la regla de su secuencia.',artifact:textDoc('sequence','Contador incompleto',[seq.slice(0,5).join('  ·  ')+'  ·  ?',rule]),prompt:'¿Cuál es el número siguiente?',answer:String(seq[5]),hint:['Calcula la diferencia entre los números de la lista.','La siguiente diferencia es '+(!alternates||5%2?a:b)+'. Súmala al último número visible.'],solution:seq[4]+' + '+(seq[5]-seq[4])+' = '+seq[5]+'.',reward:'Contador reactivado.'};
}
function switchPuzzle(rng,c,level){
 const n=level==='Experto'?6:4;
 const letters=shuffled(rng,TAGS).slice(0,n);let values=Array.from({length:n},()=>int(rng,10,89));
 const even=!!int(rng,0,1),bits=values.map(v=>((v%2===0)===even)?1:0);
 const flags=letters.map((l,i)=>[l,values[i]]);
 return {key:'interruptores',chapter:'El control de señales',title:'Interruptores de verificación',intro:'El sistema perdió su estado temporal. La ficha de prueba indica qué interruptores deben estar encendidos.',artifact:tableDoc('Panel lógico',['Orden','Lectura'],flags,['Escribe 1 si la lectura es '+(even?'par':'impar')+' y 0 si no lo es. Lee las filas de arriba abajo.']),prompt:'Introduce la secuencia de '+n+' ceros y unos.',answer:bits.join(''),hint:['Un número par termina en 0, 2, 4, 6 u 8. Las otras terminaciones son impares.','Revisa fila por fila. El primer interruptor vale '+bits[0]+'.'],solution:'Las lecturas que son '+(even?'pares':'impares')+' producen 1. La configuración es '+bits.join('')+'.',reward:'Panel de verificación estabilizado.'};
}
function acrosticPuzzle(rng,c,level){
 const key=wordCode(rng),starts={
 A:'Antes de cerrar, comprueba la última anotación.',B:'Busca la ficha autorizada en el archivador.',C:'Comprueba los sellos de la carpeta.',E:'Examina la tarjeta antes de continuar.',F:'Firma solo después de verificar el documento.',G:'Guarda una copia del registro.',I:'Identifica el registro vigente.',L:'Lee todas las instrucciones con calma.',M:'Mantén los documentos en su orden.',N:'No cambies el estado del registro.',O:'Observa las anotaciones marginales.',P:'Prepara el registro para la revisión.',R:'Revisa la etiqueta en la primera columna.',S:'Separa los registros antiguos de los vigentes.',T:'Toma nota de las coincidencias.',U:'Usa la ficha de control.',V:'Verifica el número antes de anotarlo.',X:'X señala el expediente reservado.',Z:'Zanja las dudas con el registro independiente.'
 };
 const lines=[...key].map((l,i)=>starts[l]||l+' — revisa la ficha '+(i+1)+'.');
 return {key:'mensaje',chapter:'La circular interna',title:'Lo que dice al comienzo',intro:'La circular habitual tiene una clave ajena a su contenido. Al pie de la hoja quedó una instrucción.',artifact:textDoc('letter','Circular reservada',[...lines,'Anotación: lee la primera letra de cada línea, de arriba abajo; no incluyas esta anotación.']),prompt:'¿Qué palabra forman esas letras?',answer:key,hint:['La información está en las letras iniciales, no en las frases completas.','La palabra comienza por '+key[0]+'.'],solution:'Las primeras letras forman '+key+'.',reward:'Palabra de autenticación confirmada.'};
}
const OPTIONAL=[ledgerPuzzle,orderPuzzle,coordinatePuzzle,sequencePuzzle,switchPuzzle,acrosticPuzzle,accessPuzzle];
export function generateCase(input){
 const d=escapeCase(input),rng=rngOf(d.seed+'|'+d.theme+'|'+d.difficulty);
 const theme=d.theme==='Sorpréndeme'?pick(rng,NAMES):d.theme,t=THEMATIC[theme];
 const c={
  theme,setting:t.setting,deadline:t.deadline,artifact:pick(rng,t.artifacts),
  rooms:shuffled(rng,t.rooms).slice(0,5),agents:shuffled(rng,t.agents).slice(0,4),
  motive:pick(rng,MOTIVES),incident:pick(rng,INCIDENTS),method:pick(rng,METHODS),ending:pick(rng,t.endings)
 };
 c.culprit=pick(rng,c.agents);c.room=pick(rng,c.rooms);
 const optional=shuffled(rng,OPTIONAL).slice(0,STAGE_COUNT[d.difficulty]-2);
 const factories=shuffled(rng,[alibiPuzzle,cipherPuzzle,...optional]);
 const used=[],fragments=[];
 const stages=factories.map((fn,i)=>{
  const p=fn(rng,c,d.difficulty),f=fragment(rng,used);fragments.push(f);
  return {...p,id:i+1,fragment:f,reward:p.reward+' Fragmento '+f.tag+' = '+f.digit+'.'}
 });
 const order=shuffled(rng,fragments);
 const finalCode=order.map(f=>String(f.digit)).join('');
 stages.push({id:stages.length+1,key:'final',chapter:'La cámara de custodia',title:'Apertura del expediente',intro:'Cada prueba validada entregó un fragmento con una letra y un dígito. Usa solo los fragmentos ya obtenidos. Este documento indica en qué orden se combinan.',artifact:textDoc('final','Instrucción de apertura',[order.map(f=>f.tag).join('  →  '),'Sustituye cada letra por el dígito de su fragmento. Lee de izquierda a derecha. Conserva los ceros iniciales.']),prompt:'Escribe los '+fragments.length+' dígitos de apertura.',answer:finalCode,hint:['Abre tu registro de fragmentos. Cada letra identifica un único dígito.','Sigue el orden del documento, comenzando por '+order[0].tag+'. El primer dígito es '+order[0].digit+'.'],solution:'El orden '+order.map(f=>f.tag).join(' → ')+' forma '+finalCode+'.',reward:'Apertura confirmada. Pieza recuperada.'});
 // A semantic signature omits player names, record number and seed. It records
 // the actual mystery and fully generated evidence/rules, not just visual noise.
 const semantic=[theme,c.artifact,c.incident.key,c.room,c.culprit[1],c.motive.key,c.method,...stages.map(s=>[s.key,s.artifact,s.answer,s.fragment||null])];
 const signature=JSON.stringify(semantic);
 const caseNumber=t.short+'-'+stamp(rng)+'-'+d.seed.slice(0,4).toUpperCase();
 return {version:VERSION,caseNumber,signature,team:d.team,theme,level:d.difficulty,duration:DURATION[d.difficulty],setting:t.setting,
  title:'El caso '+(c.artifact.startsWith('el ')?'del '+c.artifact.slice(3):'de '+c.artifact),briefing:'La pieza bajo custodia, '+c.artifact+', ha desaparecido en '+t.setting+'. '+c.incident.intro+' El plazo es '+t.deadline+'. Deben descubrir qué ocurrió, validar las pruebas y recuperar la pieza. Nadie corre peligro: se trata de un incidente de custodia.',
  mission:'Identifiquen el motivo, contrasten las declaraciones y reúnan los fragmentos que permiten abrir el expediente final.',
  suspects:c.agents.map(x=>({name:x[0],role:x[1]})),stages,
  resolution:c.culprit[0]+' ('+c.culprit[1]+') había decidido '+c.motive.text+'. '+c.incident.detail+' Su acción fue '+c.method+'; el registro situaba la pieza en '+c.room+'. Las declaraciones y la nota cifrada permiten confirmar la explicación. '+c.ending,
  culprit:c.culprit[0],motive:c.motive.text,room:c.room,artifact:c.artifact
 };
}
export function caseSignature(d){return generateCase(d).signature}
export function makeProgress(game){return {version:VERSION,caseNumber:game.caseNumber,stage:0,solved:[],hints:{},attempts:{},started:0,ended:0}}
export function validateProgress(game,p){
 const s=makeProgress(game);if(!p||p.version!==VERSION||p.caseNumber!==game.caseNumber||!Number.isInteger(p.stage)||p.stage<0||p.stage>game.stages.length)return s;
 s.stage=p.stage;s.solved=Array.from({length:p.stage},(_,i)=>game.stages[i].id);
 for(let i=0;i<game.stages.length;i++){let k=String(i+1);if(Number.isInteger(p.hints?.[k])&&p.hints[k]>=0&&p.hints[k]<=2)s.hints[k]=p.hints[k];if(Number.isInteger(p.attempts?.[k])&&p.attempts[k]>=0&&p.attempts[k]<=100000)s.attempts[k]=p.attempts[k]}
 if(Number.isFinite(p.started)&&p.started>0&&p.started<=Date.now())s.started=p.started;
 if(s.stage===game.stages.length&&Number.isFinite(p.ended)&&p.ended>=s.started&&p.ended<=Date.now())s.ended=p.ended;
 return s;
}
export function attempt(game,p,input,at=Date.now()){
 if(p.stage>=game.stages.length)return {ok:false,reason:'finished',state:p};
 const q=game.stages[p.stage],next={...p,hints:{...p.hints},attempts:{...p.attempts},solved:[...p.solved]};
 if(!next.started)next.started=at;
 next.attempts[q.id]=(next.attempts[q.id]||0)+1;
 if(!checkAnswer(q,input))return {ok:false,reason:'incorrect',state:next};
 next.solved.push(q.id);next.stage++;
 if(next.stage===game.stages.length)next.ended=at;
 return {ok:true,state:next,reward:q.reward};
}
export function getHint(game,p){
 if(p.stage>=game.stages.length)return {state:p};
 const q=game.stages[p.stage],count=Math.min(2,(p.hints[q.id]||0)+1);
 return {text:q.hint[count-1],state:{...p,hints:{...p.hints,[q.id]:count}}};
}
export function fragmentsOf(game,p){return game.stages.slice(0,p.stage).filter(x=>x.fragment).map(x=>x.fragment)}

export const DOSSIER_PRICE=14990, DOSSIER_PRODUCT='expediente';
export const DOSSIER_EXAMPLE={...EXAMPLE,team:'Equipo de investigación',seed:'e715d290c6458a7e012eafc5d9043b72'};
// A separate investigative game: all documents available at once. No linear
// locks, code fragments or compulsory timer. Solve a four-part hypothesis.
export function generateDossier(input){
 const d=escapeCase(input),rng=rngOf('EXPEDIENTE|'+d.seed+'|'+d.theme+'|'+d.difficulty);
 const theme=d.theme==='Sorpréndeme'?pick(rng,NAMES):d.theme,t=THEMATIC[theme];
 const agents=shuffled(rng,t.agents).slice(0,4),rooms=shuffled(rng,t.rooms).slice(0,4),culprit=pick(rng,agents),
  room=pick(rng,rooms),motive=pick(rng,MOTIVES),method=pick(rng,METHODS),artifact=pick(rng,t.artifacts),incident=pick(rng,INCIDENTS);
 const easy=d.difficulty==='Iniciación',expert=d.difficulty==='Experto';
 const badges=shuffled(rng,TAGS).slice(0,4).map(x=>x+int(rng,20,89));
 const refs=shuffled(rng,['V','Q','N','S','C','D','L']).slice(0,4).map(x=>x+'-'+int(rng,10,99));
 const people=agents.map((x,i)=>{
  let realRoom=x===culprit?room:pick(rng,rooms.filter(r=>r!==room));
  let reported=x===culprit?pick(rng,rooms.filter(r=>r!==realRoom)):realRoom;
  const hour=int(rng,19,22),min=String(int(rng,0,5)*10).padStart(2,'0');
  return {name:x[0],role:x[1],badge:badges[i],reference:refs[i],realRoom,reported,hour:hour+':'+min};
 });
 const active=people.find(p=>p.name===culprit[0]);
 const roomLabels=shuffled(rng,TAGS).slice(0,rooms.length).map((r,i)=>r+'-'+String(40+int(rng,0,9)+i));
 const roomTag=roomLabels[rooms.indexOf(room)];
 const traces=shuffled(rng,['Lectura RX','Marcador Cobre','Muestra Delta','Registro Azul']);
 const trace=traces[METHODS.indexOf(method)];
 const motiveOptions=shuffled(rng,MOTIVES);
 const motiveCode=expert?cipherPuzzle(rng,{motive},'Experto'):cipherPuzzle(rng,{motive},'Investigación');
 const docs=[
  {id:'personas',label:'Personal autorizado',intro:'La oficina entregó los nombres y referencias oficiales. En los anexos, una referencia identifica siempre a una misma persona.',artifact:tableDoc('Nómina de custodia',['Persona','Función','Credencial','Referencia'],shuffled(rng,people.map(p=>[p.name,p.role,p.badge,p.reference])))},
  {id:'versiones',label:'Declaraciones',intro:'Tras notificar la desaparición, cuatro personas entregaron su versión de la revisión. Las horas declaradas son correctas: contrasten únicamente las salas.',artifact:tableDoc('Registro de entrevistas',[easy?'Persona':'Referencia','Hora','Sala declarada'],shuffled(rng,people.map(p=>[easy?p.name:p.reference,p.hour,p.reported])),expert?['La información se transcribió usando referencias; ningún nombre aparece en este documento.']:[])},
  {id:'control',label:'Registros independientes',intro:'Las entradas validadas por el registro independiente permiten verificar la sala en que realmente estuvo cada persona. Las salidas posteriores no intervienen en la hipótesis.',artifact:tableDoc('Control de presencia',[easy?'Persona':'Credencial','Hora','Sala registrada','Observación'],shuffled(rng,people.map(p=>[easy?p.name:p.badge,p.hour,p.realRoom,'Validado'])),expert?['Comprueben credencial y persona contra la nómina. No supongan que referencias y credenciales son el mismo identificador.']:[])},
  {id:'rastreo',label:'Rastreo de custodia',intro:'La referencia de custodia recuperada coincide con una única ubicación. Una segunda marca, hallada en la misma ficha, permite deducir la forma en que se ocultó el objeto.',artifact:tableDoc('Compartimentos de custodia',['Sala','Etiqueta de rastreo'],shuffled(rng,rooms.map((x,i)=>[x,roomLabels[i]])),['Ficha recuperada: '+roomTag+'.','Marca observada: '+trace+'.'])},
  {id:'tecnica',label:'Informe de rastros',intro:'El laboratorio clasificó cuatro posibles formas de traslado. Cada una deja una marca exclusiva. Ninguna conclusión depende de interpretaciones de color o letra.',artifact:tableDoc('Guía de clasificación',['Marca','Procedimiento'],shuffled(rng,METHODS.map((x,i)=>[traces[i],x])))},
  {id:'motivo',label:'Nota reservada',intro:'El contenido de la nota identifica explícitamente la intención de quien escondió el objeto. Las palabras clave corresponden al catálogo anexo y no son nombres de personas.',artifact:easy?textDoc('letter','Nota sin cifrar',['PALABRA CLAVE: '+motive.key,'Compara la palabra con las interpretaciones registradas.']):motiveCode.artifact,extra:tableDoc('Catálogo de motivos',['Clave','Intención'],motiveOptions.map(m=>[m.key,m.text]))}
 ];
 const answers={culprit:culprit[0],motive:motive.key,room,method};
 const solution=[
  'La referencia '+active.reference+' y la credencial '+active.badge+' pertenecen a '+active.name+'. Declaró '+active.reported+', pero su presencia quedó registrada en '+active.realRoom+'. Es la única discrepancia.',
  'La palabra clave '+motive.key+' corresponde a la intención de '+motive.text+'.'+(easy?'':' '+motiveCode.solution),
  'La etiqueta '+roomTag+' corresponde a '+room+'. La ubicación coincide además con el registro de la persona identificada.',
  'La marca '+trace+' indica que el procedimiento fue '+method+'.'
 ];
 const signature=JSON.stringify([theme,artifact,incident.key,culprit[1],motive.key,room,method,docs.map(x=>[x.id,x.artifact,x.extra||null])]);
 return {version:VERSION,caseNumber:'EXP-'+t.short+'-'+stamp(rng)+'-'+d.seed.slice(0,4).toUpperCase(),signature,team:d.team,theme,level:d.difficulty,setting:t.setting,
  title:'El expediente '+(artifact.startsWith('el ')?'del '+artifact.slice(3):'de '+artifact),briefing:'La pieza bajo custodia, '+artifact+', ha desaparecido en '+t.setting+'. '+incident.intro+' El equipo tiene seis documentos independientes para reconstruir lo ocurrido, sin cerrar ninguna hipótesis antes de contrastarla.',
  mission:'Determinen quién ocultó la pieza, por qué, dónde está y cómo fue trasladada. Las cuatro respuestas tienen una única combinación respaldada por las pruebas.',
  docs,answers,suspects:agents.map(x=>({name:x[0],role:x[1]})),motiveOptions:shuffled(rng,MOTIVES).map(x=>({value:x.key,label:x.text})),rooms:shuffled(rng,rooms),methods:shuffled(rng,METHODS),solution,resolution:active.name+' ('+active.role+') había decidido '+motive.text+'. '+incident.detail+' La pieza fue recuperada en '+room+'. '+pick(rng,t.endings),
  hints:['Empiecen por vincular la nómina con las dos versiones de cada presencia. Una declaración no coincide con el registro independiente.','La discrepancia corresponde a la credencial '+active.badge+'. La habitación, el procedimiento y el motivo deben corroborarse por separado con los anexos.','La etiqueta de rastreo es '+roomTag+', la marca '+trace+' y la palabra clave de la nota es '+motive.key+'. Consulten sus tablas respectivas.']
 };
}
export function dossierSignature(d){return generateDossier(d).signature}
export function checkHypothesis(game,v){
 const fields=['culprit','motive','room','method'];
 return {ok:fields.every(k=>v?.[k]===game.answers[k]),matched:fields.filter(k=>v?.[k]===game.answers[k]).length};
}
