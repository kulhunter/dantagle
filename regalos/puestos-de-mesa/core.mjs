// Millimeters. Sizes refer to the flat card, two equal halves folded into a tent.
export const PAPERS={A4:[210,297],Carta:[215.9,279.4]};
export const FORMATS={clasica:[85,56],ancha:[94,62],compacta:[73,48]};

export function readGuests(raw){
 if(typeof raw!=='string'||raw.length>24000)throw new RangeError('La lista excede el tamaño permitido.');
 const guests=[],problems=[],seen=new Set();
 for(const [i,line] of raw.split(/\r\n|\n|\r/).entries()){
  const code=i+1,text=line.trim();
  if(!text)continue;
  const fields=text.split('|').map(x=>x.trim().normalize('NFC'));
  const [table,name]=fields.length===1?['',fields[0]]:fields;
  if(fields.length>2||!name||[...name].length>70||[...table].length>28||
    /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(name+table)){
    problems.push({line:code,reason:'Revisa nombre, mesa o el separador |.'});continue;
  }
  const key=JSON.stringify([table.toLocaleLowerCase('es-CL'),name.toLocaleLowerCase('es-CL')]);
  if(seen.has(key)){
    problems.push({line:code,reason:'El mismo nombre y mesa ya aparece arriba. Si son dos personas, agrega una inicial.'});continue;
  }
  if(guests.length>=180){problems.push({line:code,reason:'Esta tirada admite hasta 180 tarjetas.'});break;}
  seen.add(key);
  guests.push({name,table,line:code});
 }
 return {guests,problems};
}
const round=n=>Number(n.toFixed(3));

export function planSheets(guests,paper='Carta',format='clasica'){
 if(!Array.isArray(guests)||guests.length>180||!Object.hasOwn(PAPERS,paper)||!Object.hasOwn(FORMATS,format))throw new RangeError('Revisa el papel y el formato.');
 const [w,h]=PAPERS[paper],[cardW,cardH]=FORMATS[format];
 const marginX=12,marginTop=12,marginBottom=25,gap=4;
 const cols=Math.floor((w-2*marginX+gap)/(cardW+gap));
 const rows=Math.floor((h-marginTop-marginBottom+gap)/(cardH+gap));
 if(cols<=0||rows<=0)throw new RangeError('Este formato no cabe en el papel.');
 const x0=(w-(cols*cardW+(cols-1)*gap))/2;
 const capacity=cols*rows,pages=[];
 for(let i=0;i<guests.length;i++){
  if(i%capacity===0)pages.push([]);
  const j=i%capacity;
  const x=round(x0+(j%cols)*(cardW+gap)),y=round(marginTop+Math.floor(j/cols)*(cardH+gap));
  pages.at(-1).push({guest:guests[i],x,y,foldY:round(y+cardH/2)});
 }
 return {paper,format,width:w,height:h,cardW,cardH,cols,rows,capacity,pages,
   calibration:{length:50,x:round((w-50)/2),y:round(h-13)}};
}
