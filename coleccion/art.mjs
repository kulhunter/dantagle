import {actor} from '../videojuego-personalizado-para-parejas/game.js?v=4';
export function illustration(canvas,d,scene=0){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height; c.save();c.scale(W/800,H/450);
 const n=d.world==='Bosque de las estrellas'?0:d.world==='Isla de los secretos'?1:2;
 const color=[['#263e51','#77b49e','#f6d598'],['#31557b','#74b8bb','#fbce98'],['#484071','#a799d2','#ffd5aa']][n];
 let g=c.createLinearGradient(0,0,0,450);g.addColorStop(0,color[0]);g.addColorStop(.65,color[1]);g.addColorStop(1,color[2]);c.fillStyle=g;c.fillRect(0,0,800,450);
 function circle(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
 function star(x,y,r,fill){c.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4,rr=i%2?r*.22:r;i?c.lineTo(x+rr*Math.cos(a),y+rr*Math.sin(a)):c.moveTo(x+rr*Math.cos(a),y+rr*Math.sin(a))}c.closePath();c.fillStyle=fill;c.fill()}
 function hill(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill()}
 circle(620-35*(scene+1),100,63,'#fff3c9');circle(620-35*(scene+1)+16,91,51,color[0]);
 for(let i=0;i<32;i++){let x=(i*193+scene*53+800)%800,y=(i*79+40)%235;star(x,y,2+(i%4),'#fff3cb')}
 hill(130,350,290,160,'#385b64');hill(665,340,330,145,'#53797a');hill(360,450,510,128,'#315653');
 if(n===0){for(let i=0;i<8;i++){let x=i*115+(scene%3)*13-40,h=100+(i*31)%100;c.fillStyle='#283f43';c.fillRect(x+22,340-h,10,h);for(let j=0;j<3;j++){c.beginPath();c.moveTo(x-20+j*9,310-h+j*28);c.lineTo(x+28,225-h+j*27);c.lineTo(x+76-j*9,310-h+j*28);c.closePath();c.fillStyle=['#305d59','#426e64','#5c8d79'][j];c.fill()}}}
 else if(n===1){for(let i=0;i<8;i++){let x=i*120+20;c.beginPath();c.moveTo(x,365);c.quadraticCurveTo(x+40,330,x+85,365);c.strokeStyle='#bce8db';c.lineWidth=3;c.stroke()}c.fillStyle='#f0d39f';c.beginPath();c.ellipse(390,434,280,80,0,0,Math.PI*2);c.fill()}
 else{for(let i=0;i<7;i++){let x=i*122+15,y=250-(i*53)%120;hill(x,y,55,16,'#e1ddf2');hill(x+32,y-10,30,22,'#e1ddf2');c.fillStyle='#8378ae';c.fillRect(x-8,y-60,40,55);c.fillStyle='#e8d0ee';c.fillRect(x+5,y-44,13,15);}}
 c.fillStyle='#d7b884';c.beginPath();c.moveTo(295,450);c.quadraticCurveTo(382,371,395,315);c.quadraticCurveTo(425,365,570,450);c.fill();
 const skin=['Arena','Miel','Cobre','Cacao'].indexOf(d.skin),hair=['Negro','Castaño','Rubio','Azul noche'].indexOf(d.hair),style=['Corto','Largo','Rizos','Gorra'].indexOf(d.style),coat=['Coral','Menta','Oro','Lila'].indexOf(d.coat);
 c.save();c.translate(398,385);c.scale(4.3,4.3);actor(c,{skin,hair,style,coat,crown:false},0,0,1,scene,true);c.restore();
 for(let i=0;i<9;i++){star(260+(i*59)%330,205+(i*41)%180,5+i%3,'#ffe5a0')}
 c.restore();
}
