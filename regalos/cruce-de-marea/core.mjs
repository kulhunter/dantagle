// . water; # rock; D safe anchorage; H high-tide channel; L low-tide channel;
// S start buoy; E destination; * package; : exposed water (no anchoring, as with all non-docks).
const DIRECTIONS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const MAPS=[
 {id:'canal-corto',name:'Canal de las boyas',tide:'baja',rows:[
  '########','#S.DH*E#','#..#####','########'
 ]},
 {id:'doble-orilla',name:'Dos orillas',tide:'baja',rows:[
  '#########','#S..L..E#','#.##.##.#','#D*H.D*L#','#...#...#','#########'
 ]},
 {id:'rompiente',name:'La rompiente',tide:'alta',rows:[
  '##########','#S..#D.L*#','#.H.#.#..#','#*#.L.#H.#','#..##..#E#','#.DHL.D*.#','##########'
 ]},
];

export function prepare(map){
 if(!map||!['alta','baja'].includes(map.tide)||!Array.isArray(map.rows)||!map.rows.length)throw TypeError('Carta náutica no válida.');
 const width=map.rows[0].length,height=map.rows.length;
 const grid=map.rows.join('');
 const occurrences=c=>[...grid].flatMap((v,i)=>v===c?[i]:[]);
 const start=occurrences('S'),end=occurrences('E'),cargo=occurrences('*');
 if(width<3||width>12||height<3||height>12||map.rows.some(row=>row.length!==width||/[^.#DHLSE*:]/.test(row))||
   start.length!==1||end.length!==1||cargo.length<1||cargo.length>6)throw TypeError('Carta náutica no válida.');
 return {...map,width,height,grid,start:start[0],end:end[0],cargo,full:(1<<cargo.length)-1};
}

export function start(map){return {cell:map.start,tide:map.tide,load:0,moves:0,done:false};}

export function move(map,state,command){
 if(state.done)return {state,ok:false,reason:'entregado'};
 const high=state.tide==='alta';
 let next=state.cell;
 if(command==='wait'){
  if(!['D','S'].includes(map.grid[next]))return {state,ok:false,reason:'solo-en-amarre'};
 }else{
  if(!Object.hasOwn(DIRECTIONS,command))return {state,ok:false,reason:'rumbo-desconocido'};
  const [dx,dy]=DIRECTIONS[command],x=state.cell%map.width+dx,y=Math.floor(state.cell/map.width)+dy;
  if(x<0||x>=map.width||y<0||y>=map.height)return {state,ok:false,reason:'fuera-de-carta'};
  next=y*map.width+x;
  const terrain=map.grid[next];
  if(terrain==='#')return {state,ok:false,reason:'roca'};
  if((terrain==='H'&&!high)||(terrain==='L'&&high))return {state,ok:false,reason:terrain==='H'?'requiere-alta':'requiere-baja'};
  if(next===map.end&&state.load!==map.full)return {state,ok:false,reason:'falta-carga'};
 }
 const i=map.cargo.indexOf(next);
 const load=i<0?state.load:state.load|(1<<i);
 return {state:{cell:next,tide:high?'baja':'alta',load,moves:state.moves+1,done:next===map.end},ok:true,reason:null};
}

export function shortest(map,initial=start(map)){
 const key=s=>s.cell+'/'+s.tide+'/'+s.load;
 const queue=[[initial,[]]],seen=new Set([key(initial)]);
 for(let i=0;i<queue.length;i++){
  const [state,path]=queue[i];
  if(state.done)return path;
  for(const cmd of ['up','right','down','left','wait']){
   const result=move(map,state,cmd);
   if(!result.ok||seen.has(key(result.state)))continue;
   seen.add(key(result.state));queue.push([result.state,[...path,cmd]]);
  }
 }
 return null;
}
