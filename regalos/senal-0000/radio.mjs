const compass = ['N','E','S','O'];
export const symbols = [{name:'Ola',mark:'≈'},{name:'Ancla',mark:'⌁'},{name:'Luna',mark:'☾'},{name:'Estrella',mark:'✦'}];
export const orders=[[0,1,2,3],[2,3,0,1]];
export const circuits=[
  {base:[[1],[0,1],[0,2],[0,1],[0,1],[0,1],[0,2],[0,1],[0]],start:[0,0,1,0,1,1,0,2,0],exit:8,solution:[0,2,1,0,0,2,0,2,0]},
  {base:[[2],[0,2],[0,1],[0,2],[0,2],[0,1],[0,1],[0,2],[3]],start:[0,1,0,1,0,2,0,1,0],exit:8,solution:[0,1,0,0,0,2,0,1,0]},
];
export const settings=[[5,2,8],[3,7,4]];
export const dialNames=['Bajos','Medios','Altos'];
export function ends(base,turn){return base.map(end=>(end+turn)%4);}
export function readout(base,turn){return ends(base,turn).map(x=>compass[x]).join(' · ');}
export function power(puzzle,turns) {
  const active = new Set([0]), queue=[0];
  while(queue.length){
    const tile=queue.shift(),row=Math.floor(tile/3),col=tile%3;
    for(const socket of ends(puzzle.base[tile],turns[tile])){
      const r=row+(socket===2?1:socket===0?-1:0),c=col+(socket===1?1:socket===3?-1:0);
      if(r<0||r>=3||c<0||c>=3)continue;
      const other=r*3+c;
      if(!active.has(other)&&ends(puzzle.base[other],turns[other]).includes((socket+2)%4)){
        active.add(other);queue.push(other);
      }
    }
  }
  return active;
}
export const fresh=edition=>({edition,stage:0,selection:[],turns:[...circuits[edition].start],dials:[0,0,0],hints:[0,0,0]});
const someInt=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
export function restore(value){
 if(!value||!someInt(value.edition,1)||!someInt(value.stage,3)||
    !Array.isArray(value.selection)||value.selection.length>4||!value.selection.every(x=>someInt(x,3))||
    !Array.isArray(value.turns)||value.turns.length!==9||!value.turns.every(x=>someInt(x,3))||value.turns[0]!==0||value.turns[8]!==0||
    !Array.isArray(value.dials)||value.dials.length!==3||!value.dials.every(x=>someInt(x,9))||
    !Array.isArray(value.hints)||value.hints.length!==3||!value.hints.every(x=>someInt(x,3)))return null;
 return value;
}
