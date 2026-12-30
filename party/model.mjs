/* Original party experiences. Pure model; usable from the checkout Worker. */
const f=(name,label,max,hint,more={})=>({name,label,max,hint,...more});
const option=(name,label,opts)=>({name,label,opts});
export const PRODUCTS={
 cumplequiz:{title:'¿Quién conoce mejor al cumpleañero?',price:7990,tag:'Un cumpleaños con historia',headline:'¿Quién lo conoce de verdad?',intro:'Transforma sus gustos, recuerdos y mañas simpáticas en un concurso de 10 preguntas. Que empiece la celebración: jueguen juntos y descubran quién sabe más.',action:'Crear el concurso',benefits:['10 preguntas a medida','Ranking por turnos','Juego online + PDF'],steps:['El protagonista','Sus favoritos','Su mundo','Las últimas pistas'],fields:[
 [f('name','Nombre del cumpleañero o cumpleañera',38,'Vale'),f('from','De parte de',45,'La banda del colegio'),f('note','Un mensaje para celebrar',180,'¡Gracias por otra vuelta al sol!',{long:true})],
 [f('food','Su comida favorita',50,'Empanadas de pino'),f('drink','Su bebida favorita',45,'Té con limón'),f('song','Artista o banda que más escucha',55,'Los Prisioneros'),f('movie','Película o serie favorita',55,'El gran pez')],
 [f('place','Su lugar favorito para descansar',55,'Pucón'),f('hobby','Su pasatiempo favorito',50,'Hacer cerámica'),f('snack','Dulce o snack favorito',45,'Chocolate amargo')],
 [f('animal','Su animal favorito',45,'Zorro'),f('color','Su color favorito',35,'Lavanda'),f('dream','Una actividad que sueña probar',55,'Volar en globo'),option('style','El estilo del concurso',['Fiesta','Pastel','Noche'])]
 ]},
 bingoboda:{title:'Bingo de matrimonio',price:9990,tag:'Para una celebración que se recuerde',headline:'Que las mesas no se queden en silencio.',intro:'Crea el bingo de la celebración con pistas de la pareja, momentos de la fiesta y cartones distintos para tus invitados. Jueguen con el anunciador online o con las tarjetas impresas.',action:'Crear mi bingo',benefits:['Hasta 60 cartones únicos','Anunciador de pistas','Pack imprimible'],steps:['La pareja','Su historia','La celebración'],fields:[
 [f('a','Nombre de una persona',30,'Cata'),f('b','Nombre de la otra persona',30,'Nico'),f('date','Fecha de la celebración',10,'2027-02-13',{type:'date'})],
 [f('meet','Dónde se conocieron',35,'Una biblioteca'),f('place','Lugar que aman',35,'Valdivia'),f('food','Comida que comparten',35,'Pizza margarita'),f('song','Su canción o artista',35,'Violeta Parra')],
 [f('joke','Una frase de la pareja',35,'Una y nos vamos'),f('count','Cantidad de cartones (2 a 60)',2,'30',{type:'number',min:2,limit:60}),f('prize','Premio del bingo',60,'Un brindis dedicado a los novios'),option('style','Estilo de cartones',['Botánico','Terracota','Nocturno'])]
 ]},
 evento:{title:'Invitación interactiva',price:6990,tag:'Una invitación que se vive',headline:'Tu próxima fiesta empieza con un enlace.',intro:'Diseña una invitación con cuenta regresiva, saludo, ubicación, agenda y opción de confirmar asistencia directamente con el organizador. También podrás imprimirla.',action:'Crear mi invitación',benefits:['Enlace personalizado','Confirmación por WhatsApp','Invitación + calendario'],steps:['Tu evento','Cuándo y dónde','Tu invitación'],fields:[
 [option('kind','Tipo de celebración',['Matrimonio','Cumpleaños','Aniversario','Bautizo','Junta','Otra celebración']),f('title','Título o nombres de protagonistas',60,'Fran cumple 30'),f('host','De parte de',50,'Fran y familia')],
 [f('date','Fecha del evento',10,'2027-02-13',{type:'date'}),f('time','Hora local de Chile continental',5,'19:30',{type:'time'}),f('place','Lugar del evento (visible a tus invitados)',90,'Terraza de Los Olivos, Ñuñoa'),f('dress','Vestuario o dato importante',70,'Trae una prenda de color')],
 [f('message','Mensaje de bienvenida',220,'¡Celebremos esta vuelta al sol juntos!',{long:true}),f('phone','WhatsApp del anfitrión (opcional; visible en el enlace)',15,'+56912345678',{optional:true,type:'tel'}),option('style','Estilo de invitación',['Botánico','Terracota','Nocturno'])]
 ]},
 tesoro:{title:'Búsqueda del tesoro',price:9990,tag:'Una aventura en casa',headline:'Convierte tu casa en territorio de aventura.',intro:'Diseña una misión original con seis escondites seguros, acertijos y códigos secretos. Elige entre una aventura en pantalla o una búsqueda real con tarjetas para esconder.',action:'Crear nuestra aventura',benefits:['6 pistas personalizadas','Ayudas y códigos','Modo digital y físico'],steps:['El equipo','Los seis escondites','El gran final'],fields:[
 [f('team','Nombre del equipo',42,'Exploradores de la casa'),option('age','Edad de los participantes',['4–6 años','7–10 años','11+ años']),option('theme','Mundo de aventura',['Isla pirata','Estación espacial','Bosque encantado'])],
 [...Array.from({length:6},(_,i)=>option('loc'+(i+1),'Escondite '+(i+1),['Sofá','Mesa','Almohada','Mochila','Estantería baja','Escritorio','Silla','Foto familiar','Caja vacía','Cajón seguro','Zapatero','Cama']))],
 [f('prize','Tesoro especial del final',120,'Una tarde de juegos con toda la familia'),f('from','Quién preparó la misión',45,'Mamá y papá'),f('note','Mensaje al descubrir el tesoro',180,'¡Lo lograron en equipo! La aventura recién comienza.',{long:true})]
 ]}
};
export const examples={
 cumplequiz:{version:1,name:'Vale',from:'La banda de siempre',note:'¡Qué alegría celebrar otro año de historias juntos!',food:'Empanadas de pino',drink:'Limonada con menta',song:'Los Bunkers',movie:'El gran pez',place:'Valdivia',hobby:'Fotografía',snack:'Chocolate amargo',animal:'Zorro',color:'Lavanda',dream:'Volar en globo',style:'Fiesta'},
 bingoboda:{version:1,a:'Cata',b:'Nico',date:'2027-02-13',meet:'Una biblioteca',place:'Valdivia',food:'Pizza margarita',song:'Violeta Parra',joke:'Una y nos vamos',count:'30',prize:'Un brindis por los novios',style:'Botánico'},
 evento:{version:1,kind:'Cumpleaños',title:'Fran cumple 30',host:'Fran y familia',date:'2027-02-13',time:'19:30',place:'Terraza de Los Olivos · Santiago',dress:'Trae una prenda de color',message:'¡Celebremos esta vuelta al sol juntos! Una tarde de risas, comida rica y nuestros recuerdos favoritos.',phone:'',style:'Terracota'},
 tesoro:{version:1,team:'Exploradores de la casa',age:'7–10 años',theme:'Isla pirata',loc1:'Sofá',loc2:'Mesa',loc3:'Almohada',loc4:'Mochila',loc5:'Estantería baja',loc6:'Caja vacía',prize:'Una tarde de juegos y un picnic en casa',from:'Mamá y papá',note:'¡Lo lograron en equipo! La aventura recién comienza.'}
};
export const keys=Object.keys(PRODUCTS);
export function validateParty(product,v){
 const p=PRODUCTS[product];if(!p||!v||typeof v!=='object'||v.version!==1)throw Error('Personalización inválida.');
 const d={version:1}; for(const x of p.fields.flat()){
  let raw=v[x.name];if(x.optional&&(raw===undefined||raw==='')){d[x.name]='';continue}
  if(typeof raw!=='string'||raw.length>(x.max||50)||!raw.trim()||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(raw))throw Error('Revisa: '+x.label+'.');
  let value=raw.normalize('NFC').trim().replace(/\s+/g,' ');
  if(x.opts&&!x.opts.includes(value))throw Error('Opción inválida: '+x.label+'.');
  if(x.type==='date'&&(!/^20\d{2}-\d{2}-\d{2}$/.test(value)||isNaN(Date.parse(value+'T00:00:00Z'))||new Date(value+'T00:00:00Z').toISOString().slice(0,10)!==value))throw Error('Fecha inválida.');
  if(x.type==='time'&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))throw Error('Hora inválida.');
  if(x.type==='number'&&(!/^\d+$/.test(value)||Number(value)<x.min||Number(value)>x.limit))throw Error('Cantidad de cartones inválida.');
  if(x.type==='tel'){value=value.replace(/[ -]/g,'');if(!/^\+?569\d{8}$/.test(value))throw Error('Usa el formato +56912345678.');if(!value.startsWith('+'))value='+'+value}
  d[x.name]=value;
 }
 if(product==='tesoro'&&new Set(locations(d)).size!==6)throw Error('Elige seis escondites distintos.');
 return d;
}
export function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let x=seed>>>0;return()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
export function shuffle(a,seed){a=[...a];const next=rng(seed);for(let i=a.length-1;i>0;i--){let j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const seed=d=>hash(JSON.stringify(d));
const norm=v=>String(v??'').trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const quizBank=[
 ['food','¿Qué plato pediría sin pensarlo dos veces?',['Sushi','Pasta fresca','Tacos','Cazuela','Pizza','Humitas']],
 ['drink','¿Con qué bebida se queda?',['Café helado','Té verde','Jugo de frutilla','Agua con gas','Chocolate caliente','Té chai']],
 ['song','¿A quién pondría en su lista de reproducción?',['Mon Laferte','Jorge Drexler','Shakira','Los Jaivas','Bad Bunny','Queen']],
 ['movie','¿Qué elegiría para una noche de pantalla?',['Amélie','Coco','El viaje de Chihiro','Interestelar','La vida es bella','Los otros']],
 ['place','¿A qué lugar se arranca para desconectarse?',['Cajón del Maipo','Chiloé','Pichilemu','La Serena','Puerto Varas','San Pedro de Atacama']],
 ['hobby','¿Qué hobby elegiría para perder la noción del tiempo?',['Jardinería','Cocinar','Bailar','Leer','Pintar','Senderismo']],
 ['snack','¿Qué picoteo no dejaría pasar?',['Palomitas','Galletas','Frutos secos','Gomitas','Papas fritas','Cuchuflí']],
 ['animal','¿Qué animal le encanta?',['Gato','Perro','Lobo','Delfín','Capibara','Pingüino']],
 ['color','¿Cuál es su color favorito?',['Azul marino','Verde menta','Rojo','Negro','Amarillo','Coral']],
 ['dream','¿Qué experiencia sueña probar?',['Aprender a surfear','Viajar en tren','Hacer un curso de cocina','Conocer un glaciar','Tomar una clase de baile','Dormir bajo las estrellas']]
];
export function quiz(d){return quizBank.map(([field,question,alts],i)=>{let correct=d[field],wrong=shuffle(alts.filter(a=>norm(a)!==norm(correct)),seed(d)+i).slice(0,3),choices=shuffle([correct,...wrong],seed(d)+31*i);return {id:i+1,question,choices,answer:choices.indexOf(correct)}})}
export function gradeQuiz(d,answers){const q=quiz(d);return q.reduce((n,x,i)=>n+(Number.isInteger(answers[i])&&answers[i]===x.answer?1:0),0)}
const bingoBase=['Primer brindis','Una mesa aplaude','Alguien canta','Foto grupal','Un abrazo','Anécdota de infancia','Un discurso','Un arreglo floral','Un baile espontáneo','Una sonrisa nerviosa','Saludo a distancia','Un pequeño regalo','Alguien dice ¡salud!','Alguien usa zapatillas','Una corbata original','Una foto borrosa','Amigos que se reencuentran','Una risa contagiosa','Un recuerdo de viaje','Una entrada triunfal','Un ramo','Anillos','Votos','Un beso','Música en vivo o grabada','Una historia divertida','Un baile de la pareja','Una servilleta doblada','Un detalle hecho a mano','Una conversación larga','Un brindis familiar','Un recuerdo del colegio','Una foto antigua','Un consejo para la pareja','Una canción para bailar'];
export function bingoPool(d){return [...bingoBase.map((text,i)=>({id:i+1,text})),{id:36,text:'Se conocieron: '+d.meet},{id:37,text:'Lugar favorito: '+d.place},{id:38,text:'Comida favorita: '+d.food},{id:39,text:'Su música: '+d.song},{id:40,text:'Su frase: '+d.joke}]}
export function bingoBoards(d){const base=bingoPool(d).map(x=>x.id),seen=new Set(),out=[];for(let i=0;i<Number(d.count);i++){for(let attempt=0;;attempt++){const cells=shuffle(base,hash(seed(d)+':'+i+':'+attempt)).slice(0,24);cells.splice(12,0,0);const k=cells.join(',');if(!seen.has(k)){seen.add(k);out.push(cells);break}}}return out}
export function bingoCalls(d){return shuffle(bingoPool(d),seed(d)^0x4329)}
const winLines=[...Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>i*5+j)),...Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>j*5+i)),[0,6,12,18,24],[4,8,12,16,20]];
export function bingoWon(board,marked){return winLines.some(line=>line.every(i=>board[i]===0||marked.includes(board[i])))}
export const locations=d=>Array.from({length:6},(_,i)=>d['loc'+(i+1)]);
const locationInfo={
 'Sofá':['Tengo cojines y a veces una manta. Cuando es hora de descansar, suelo ser el favorito.','Donde nos sentamos a conversar o ver una película.'],
 'Mesa':['Tengo patas, pero no salgo a pasear. Aquí se juntan los platos y las historias.','Superficie donde pueden comer o dibujar.'],
 'Almohada':['Soy suave y espero cada noche. En mí descansan los sueños.','Está debajo de tu cabeza cuando duermes.'],
 'Mochila':['Tengo bolsillos y llevo tus cosas; salgo de paseo sobre dos hombros.','Busca donde guardas materiales para salir.'],
 'Estantería baja':['Soy casa de cuentos y pequeñas cosas. Busca en un nivel al que llegues sin subir.','Está a tu altura; no escales ni muevas objetos pesados.'],
 'Escritorio':['Aquí nacen los dibujos, las tareas y grandes ideas. Tengo una superficie de trabajo.','El lugar donde se escribe o estudia.'],
 'Silla':['Cuatro patas me sostienen y te invito a descansar cuando estás de pie.','Busca un asiento individual seguro.'],
 'Foto familiar':['Guardo sonrisas de un instante; el tiempo pasa pero mi escena nunca cambia.','Busca una foto a tu altura, sin desmontar el marco.'],
 'Caja vacía':['Puedo guardar un tesoro, regalos o cartas. Hoy no tengo nada dentro, excepto la sorpresa.','Una caja preparada por el anfitrión.'],
 'Cajón seguro':['Me abres y me cierras para guardar cosas. Hoy solo tengo materiales livianos.','Busca en el cajón seguro preparado por el anfitrión.'],
 'Zapatero':['Soy el descanso de quienes caminan todo el día. Esperan en pares para salir.','Lugar donde guardamos los zapatos, sin mover muebles.'],
 'Cama':['Espero cada noche y cada mañana me despides; tengo sábanas y un sitio para tus sueños.','Lugar donde te acuestas a dormir.']
};
const themes={'Isla pirata':{title:'El mapa de la isla perdida',intro:'El mapa de una isla increíble quedó dividido en seis señales. El equipo debe reunirlas antes de que la marea esconda el tesoro.',chapters:['La bahía tranquila','La brújula dorada','El mensaje del capitán','La cueva de los mapas','El faro secreto','El cofre final']},'Estación espacial':{title:'Rescate de la cápsula estelar',intro:'Una estación espacial perdió seis fragmentos de su mensaje. Reúne las señales y completa la misión antes de volver a la Tierra.',chapters:['Módulo de descanso','Panel de señales','Cámara de sueños','Hangar de equipaje','Archivo galáctico','Cápsula final']},'Bosque encantado':{title:'El secreto del árbol luminoso',intro:'Un árbol de luz escondió seis mensajes para el equipo que se atreva a resolver sus misterios. Encuéntralos y descubrirán su tesoro.',chapters:['El sendero de musgo','La piedra de los cuentos','La luna dormida','El saco mágico','La biblioteca de las hadas','El refugio final']}};
export function hunt(d){const t=themes[d.theme],locs=locations(d),used=new Set(),next=rng(seed(d));const clues=locs.map((place,i)=>{let code;do{code=String(1000+Math.floor(next()*9000))}while(used.has(code));used.add(code);const [riddle,hint]=locationInfo[place],alternatives=shuffle([...Object.keys(locationInfo)].filter(k=>k!==place),seed(d)+i).slice(0,2);let question=d.age==='4–6 años'?hint:riddle;if(d.age==='11+ años'&&i%2===1)question+=' Pista cifrada: '+place.split(' ').map(x=>Array.from(x).reverse().join('')).join(' ')+'.';return {id:i+1,title:t.chapters[i],text:question,hint,place,code,choices:shuffle([place,...alternatives],seed(d)+i+67)}});return {title:t.title,intro:t.intro,clues}}
export function checkClue(d,i,answer,mode){const c=hunt(d).clues[i];return !!c&&(mode==='physical'?String(answer).trim()===c.code:norm(answer)===norm(c.place))}
export function titleFor(product,d){return product==='cumplequiz'?d.name:product==='bingoboda'?d.a+' & '+d.b:product==='evento'?d.title:d.team}
export function rsvpMessage(d,name,reply){return 'Hola '+d.host+'! Soy '+name+'. '+(reply==='yes'?'Confirmo que asistiré a':'No podré asistir a')+' '+d.title+'. ¡Gracias por invitarme!'}
export function whatsapp(d,message){return d.phone?'https://wa.me/'+d.phone.replace(/^\+/,'')+'?text='+encodeURIComponent(message):null}
export function calendarText(d){const q=v=>String(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dan Tagle//Invitaciones//ES','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+seed(d)+'@dantagle.cl','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;TZID=America/Santiago:'+d.date.replace(/-/g,'')+'T'+d.time.replace(':','')+'00','SUMMARY:'+q(d.title),'LOCATION:'+q(d.place),'DESCRIPTION:'+q(d.message),'END:VEVENT','END:VCALENDAR',''].join('\r\n')}
