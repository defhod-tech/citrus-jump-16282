'use strict';
const canvas=document.querySelector('#island');
let c=canvas.getContext('2d',{alpha:false});
const INK='#142f4b',paper='#fffbe7',orange='#ff7827',gold='#ffd53a',mint='#55e8b6',tau=Math.PI*2;
const face='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif';
const roman='"Avenir Next","Arial Rounded MT Bold",system-ui,sans-serif';
const sin=Math.sin,cos=Math.cos;
const {Run,dt,platform,levels,clamp}=Jump;
function group(x,y,s,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function paint(fill,stroke,w=2,shape){
 if(fill){c.fillStyle=fill;shape?c.fill(shape):c.fill()}
 if(stroke&&w){c.lineWidth=w;c.strokeStyle=stroke;shape?c.stroke(shape):c.stroke()}
}
const memo=new Map();
function path(d,f,s,w){if(!memo.has(d))memo.set(d,new Path2D(d));paint(f,s,w,memo.get(d))}
function ell(x,y,rx,ry,f,s,w,r=0){c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);paint(f,s,w)}
function dot(x,y,r,f,s,w){ell(x,y,r,r,f,s,w)}
function rect(x,y,w,h,r,f,s,b){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,b)}
function line(x1,y1,x2,y2,f,w){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);paint(null,f,w)}
function grad(y,a,end,b){let g=c.createLinearGradient(0,y,0,end);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function txt(t,x,y,size,color=INK,weight=850,outline=0,edge=INK,font=face){
 c.font=weight+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';
 if(outline){c.strokeStyle=edge;c.lineWidth=outline;c.strokeText(t,x,y)}
 if(color){c.fillStyle=color;c.fillText(t,x,y)}
}
function label(t,x,y,size,color=INK,font=face){txt(t,x,y,size,color,font===roman?750:800,font===roman?0:size*.03,color,font)}
function spark(x,y,r,fill=paper,rot=0){group(x,y,r/10,rot,()=>path('M0 -13 Q1 -2 9 0 Q1 1 0 13 Q-1 1 -9 0 Q-1 -2 0 -13',fill))}
function bubble(x,y,r){dot(x,y,r,'#ffffff2b','#ffffffa8',1.8);ell(x-r*.36,y-r*.42,r*.26,r*.11,'white',null,0,-.7)}
function coin(x,y,r,rot=0){
 group(x,y,r/17,rot,()=>{
 dot(0,0,17,'#ffb722',INK,2);dot(0,0,13.4,'#fff4bf');dot(0,0,11.3,orange);
 for(let i=0;i<8;i++)group(0,0,1,i*tau/8,()=>{line(0,0,11,0,'#fffad3',1.5);ell(6.7,2.7,1.9,1,'#ffbc34')});
 dot(0,0,2.2,'#fffad3');ell(-8,-9,4,1.6,'white',null,0,-.7)
 })
}
function leaf(x,y,s,r){group(x,y,s,r,()=>{
 path('M0 0 Q6 -32 46 -25 Q39 4 0 0Z','#42cb7d',INK,3.8);
 path('M1 -1 Q21 -14 33 -16',null,INK,2.5);
 path('M9 -11 Q15 -20 27 -21',null,'#b3ff96',3)
})}
function sneaker(x,y,r){group(x,y,1,r,()=>{
 path('M-7 -14 L7 -14 L8 0 L-7 0Z',paper,INK,3);
 path('M-10 -5 Q-4 -1 4 -8 Q11 -14 23 -6 Q28 -2 27 5 Q26 12 -9 10 Q-15 6 -10 -5Z','#f6553a',INK,3.6);
 path('M-11 5 Q8 6 27 2 Q30 12 20 12 L-8 13 Q-14 12 -11 5Z',paper,INK,2.8);
 line(3,-4,6,-1,paper,2.6);line(9,-7,12,-4,paper,2.6)
})}
function mascot(x,y,s,tilt,pose='jump',t=0,mirror=1,compression=0){
 group(x,y,s,tilt,()=>{
 c.scale(mirror,1);
 const air=pose==='jump',low=pose==='sad',blink=t%3.8>3.64;
 for(let side of [-1,1])group(0,0,1,0,()=>{
 c.scale(side,1);const dx=air?48:30,dy=air?(side===1?38:61):64;
 line(18,34,dx,dy-6,INK,9);sneaker(dx,dy,air?(side===1?-.7:.66):0)
 });
 c.translate(0,compression*45);c.scale(1+compression*.42,1-compression);
 for(let side of [-1,1])group(0,0,1,0,()=>{
 c.scale(side,1);
 const a=air?(side>0?-1.03:-.06):(.82+.07*sin(5*t));
 group(51,5,1,a,()=>{
 line(-7,0,27,0,INK,8);
 path('M21 5 Q15 2 19 -6 Q16 -13 21 -13 Q25 -15 29 -9 Q37 -12 41 -7 Q48 4 39 10 Q33 14 25 10Z',paper,INK,3.7);
 path('M23 -7 Q28 -9 30 -5',null,INK,2)
 })
 });
 path('M-2 -51 Q-15 -57 -40 -45 C-71 -30 -73 18 -50 39 C-24 64 26 59 49 37 C74 14 68 -30 40 -44 Q19 -56 -2 -51Z',grad(-53,'#ffcb31',51,'#ff7924'),INK,4.7);
 path('M-59 7 Q-37 47 7 41 Q51 39 61 5 Q57 52 -1 54 Q-53 53 -59 7','#f96222');
 path('M-6 -50 Q-3 -63 -12 -70 L-5 -74 Q4 -68 2 -51Z','#ac682a',INK,3);
 leaf(-1,-55,1.21,.06+.07*sin(t*4));
 path('M-52 -21 Q-46 -35 -33 -38',null,'#fff4ba',7);dot(-54,-10,3,'#fff4ba');
 for(let i of [-1,1]){
  ell(36*i,10,10,5.7,'#fc5c42');
  if(blink||low)line(i*21-5,-4,i*21+5,-4,INK,4);
  else if(pose==='wink'&&i===1)path('M25 -12 L17 -6 L25 -3',null,INK,4);
  else{ell(i*21,-6,5.7,10,INK);dot(i*21+1,-10,2.1,'white')}
 }
 if(low)path('M-7 21 Q0 12 7 21',null,INK,3.5);
 else if(air||pose==='wink'){
 path('M-14 7 Q0 10 14 7 C14 35 -14 35 -14 7',INK,INK,2.3);
 path('M-10 18 Q-3 13 9 18 Q0 31 -10 18','#ff7368')
 }else path('M-8 8 Q0 19 8 8',null,INK,3.2);
 for(const [a,b] of [[41,-23],[47,-18],[37,-15],[-41,22],[-33,25]])dot(a,b,1.8,'#da571f');
 })
}
function cloud(x,y,s){
 group(x,y,s,0,()=>{
 path('M-100 0 Q-100 -18 -77 -16 Q-77 -37 -50 -34 C-44 -75 20 -78 26 -41 C45 -49 63 -38 62 -22 Q96 -27 111 0Z','#fffef2');
 path('M-97 0 Q-90 -11 -65 -9 Q-61 -25 -34 -21 Q-24 -48 1 -40 Q18 -36 21 -20 Q49 -27 54 -11 Q80 -16 94 0Z','#daf8ff');
 rect(-80,6,110,5,3,'#ecffff');rect(40,6,14,5,3,'#ecffff')
 })
}
function lighthouse(x,y,s){
 group(x,y,s,-.035,()=>{
 path('M-19 0 L-10 -81 H10 L19 0Z',paper,INK,2.6);
 path('M-16 -23 H16 L14 -40 H-14Z M-12 -58 H12 L11 -73 H-11Z','#fb5941');
 rect(-4,-15,8,16,4,INK);
 rect(-11,-98,22,18,2,'#ffd53d',INK,2);
 line(0,-98,0,-80,INK,2);
 rect(-16,-82,32,5,1.8,paper,INK,2);
 path('M-15 -98 L0 -113 L15 -98Z','#ff6649',INK,2.4);
 line(0,-113,0,-125,INK,2.8);
 path('M1 -125 L21 -122 L1 -116Z','#ff5e39',INK,1.5)
 })
}
function sail(x,y,s){
 group(x,y,s,0,()=>{
 ell(0,4,36,3,'#efffff');
 path('M-27 -4 L28 -4 L19 4 H-17Z',paper,'#215074',2);
 path('M-1 -8 L-1 -56 Q-19 -37 -23 -8Z',paper,'#215074',1.8);
 path('M4 -9 L4 -46 L25 -9Z','#ff6e4a','#215074',1.8);
 path('M-5 -54 L-18 -51 L-5 -47Z','#ff6442')
 })
}
function palm(x,y,s,flip){
 group(x,y,s,0,()=>{c.scale(flip,1);
 path('M-60 170 Q-12 69 0 0 L10 0 Q4 100 -29 170Z','#ffae45',INK,3);
 for(let i=1;i<6;i++)line(-3-i*4,19*i,6-i*2.7,i*19+3,INK,2);
 for(let i of [1,-1])group(0,0,1,0,()=>{c.scale(i,1);
 for(let a of [-.65,.08,.75])group(0,0,1,a,()=>{
 path('M0 0 Q64 -48 103 21 L80 10 L82 19 L53 6 L54 15 Q35 5 0 0Z',a===.08?'#78dc78':'#25b88a',INK,3);
 path('M8 -2 Q37 -13 67 0',null,'#146b68',2)
 })
 })
 })
}
function scenery(t,height=0){
 const sea=486+height;
 const sky=grad(-60,'#2cbaff',sea,'#fff6b8');sky.addColorStop(.64,'#94ecfb');
 rect(-160,-115,740,1060,0,sky);
 dot(328,sea-166,68,'#fff5b56b');dot(328,sea-166,53,'#fff6b8');dot(328,sea-166,45,'#ffec7d');
 cloud(15+sin(t*.2)*9,sea-194,1.12);cloud(385+sin(t*.18)*10,sea-101,1.3);
 cloud(88+sin(t*.23)*12,sea-42,.66);
 cloud(342+sin(t*.27)*11,sea-372,.47);cloud(-10+sin(t*.23)*11,sea-387,.42);
 for(let i=0;i<3;i++)group(58+31*i+8*sin(t*.4),sea-144-14*(i%2),.68-i*.07,-.15+i*.08,()=>path('M-14 -6 Q-3 -6 0 1 Q4 -8 16 -8',null,'#296684',3));
 group(0,sea,1,0,()=>{
 path('M-160 0 V-47 Q-60 -83 38 -34 Q127 -42 161 0 Q200 -24 229 -6 Q267 -64 312 -51 Q387 -88 533 -36 L536 0Z','#5ac4c3');
 path('M-150 0 L-150 -55 Q-51 -91 40 -42 Q106 -45 133 0Z','#249aa2');
 for(const [x,y] of [[4,-60],[21,-43],[43,-39],[71,-26]]){
  rect(x,y,22,39,0,paper,'#236183',1.3);
  group(x,y,1,0,()=>path('M-4 0 L11 -10 L25 0Z','#ff7047','#236183',1.3));
  rect(x+5,y+5,4,7,0,'#2b8aaf');rect(x+13,y+5,4,7,0,'#2b8aaf')
 }
 lighthouse(348,-19,.92);
 path('M282 0 Q294 -29 314 -23 Q335 -45 367 -27 Q399 -50 452 -26 L482 0Z','#25a487','#195b69',2);
 path('M283 0 Q318 -14 343 -9 Q366 -19 445 -8 V0Z','#ffcf69');
 });
 const water=grad(sea,'#18bdce',810,'#1665c0');water.addColorStop(.34,'#1ad3dc');rect(-130,sea,660,460,0,water);
 for(let i=0;i<55;i++){
  const x=(i*117.19)%535-60+sin(t*(.7+i%3*.15)+i)*6;
  const y=sea+5+(i*53.1)%340;
  line(x,y,x+8+(i*5)%43,y,i%3?'#8ff5ee':'#139cc6',1+i%3);
  if(i%5===1)spark(x+3,y,4+2*sin(t*3+i))
 }
 sail(95+10*sin(t*.35),sea+31+2*sin(t*2),.73);
 sail(296+9*cos(t*.27),sea+8+sin(t*3),.4);
 for(let i=0;i<12;i++){
  const x=(i*87)%436-12+sin(t*1.1+i)*6,y=sea-((i*73+20*t)%640);
  bubble(x,y,i%4*2+3)
 }
}
function slice(x,y,w,rot=0){
 group(x,y,w/108,rot,()=>{
  path('M-54 0 L-54 13 C-54 34 54 34 54 13 L54 0Z','#ff8a24',INK,3.8);
  path('M-45 14 L-45 17 M-38 17 L-38 21 M16 20 L15 24 M24 19 L24 23 M40 15 L40 19',null,'#d64c24',2.2);
  ell(0,0,54,16,'#ffb429',INK,3.8);ell(0,0,49,13,paper);
  c.scale(1,.24);dot(0,0,45,'#ff9b14');
  for(let n=0;n<10;n++)group(0,0,1,n*tau/10,()=>{
   line(0,0,46,0,paper,3);ell(29,8,10,3,'#ffcb36',null,0,.26)
  });
  dot(0,0,7,paper)
 })
}
function flag(x,y,s){
 group(x,y,s,0,()=>{
 line(0,0,0,-62,INK,3.4);dot(0,-63,3.3,orange,INK,1.8);
 path('M0 -59 L32 -59 L32 -38 L0 -38Z',paper,INK,2);
 for(let j=0;j<3;j++)for(let i=0;i<5;i++)if((i+j)%2===0)rect(i*6.4,-59+j*7,6.45,7,0,INK)
 })
}
