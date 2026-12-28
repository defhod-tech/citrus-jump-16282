'use strict';
let game=new Run(),scene='home',clock=0,hold=null,unit,ox,oy,timebank=0,last=0;
const panel=document.querySelector('main'),poster=document.querySelector('#poster');
const settings={brand:"橘浪汽水",slogan:"跳过六座小岛，收集六枚金橘"};
function resize(){
 const w=panel.clientWidth,h=panel.clientHeight,d=Math.min(devicePixelRatio||1,3);
 unit=Math.min(w/400,h/800);ox=(w-400*unit)/2;oy=(h-800*unit)/2;
 canvas.style.width=w+'px';canvas.style.height=h+'px';canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 c.setTransform(unit*d,0,0,unit*d,ox*d,oy*d);c.lineJoin='round';c.lineCap='round';
}
function pill(y,title,fill=gold,w=253,down=false){
 group(200,y+(down?4:0),1,0,()=>{
 rect(-w/2,-27+(down?0:6),w,58,29,INK,INK,3);
 rect(-w/2,-28,w,58,29,fill,INK,3.8);
 if(fill===gold)path('M-108 -7 Q-104 -18 -91 -19',null,'#fff6b8',4.5);
 label(title,0,1,23)
 })
}
function brand(y=48){
 const width=53+17*[...settings.brand].length;
 rect(20,y-18,width,36,19,paper,INK,2.4);coin(40,y,12,-.2);label(settings.brand,57+(width-64)/2,y+1,15);
}
function helpIcon(){
 dot(357,48,20,paper,INK,2.7);label('?',357,49,24,INK,roman)
}
function word(s,x,y,size,color,angle){
 group(x,y,1,angle,()=>{
 const n=[...s].length;
 for(const [dy,w,k] of [[5,20,paper],[0,20,paper],[5,11,INK],[0,11,INK],[.5,1.3,color]]){
  [...s].forEach((letter,i)=>{
   const p=i-(n-1)/2;
   group(p*size*1.04,p*p*5+dy,1,p*.09,()=>txt(letter,0,0,size,k,1000,w,k))
  })
 }
 })
}
function home(t){
 scenery(t);
 brand();helpIcon();
 word('橘子',192,144,82,'#ff912a',-.1);
 leaf(256,95,.83,.09);
 word('跳跳岛',204,236,89,'#ffdf45',-.09);
 for(const [x,y,r] of [[60,151,12],[335,150,9],[297,94,5],[49,179,6],[350,269,8],[91,395,10],[309,452,11]])spark(x,y,r+2*sin(3*t+y));
 const bounce=sin(t*3)*7;
 ell(199,590,129,19,'#1569a591');ell(199,579,146,17,'#ffffe0');
 ell(194,580,159,12,'#91fbf3');ell(204,580,136,9,'#0ebada');
 slice(202,547+sin(t*2)*4,230,-.07);
 ell(201,548+sin(t*2)*4,53+bounce*.6,10,'#c84b114d',null,0,-.05);
 mascot(197,417+bounce,1.31,-.14+.06*sin(t*3),'jump',t);
 coin(62,467+sin(t*3)*5,24,.25*t);coin(309,353-bounce,20,-.46*t);
 palm(-16,608,.92,1);palm(418,601,.86,-1);
 pill(666,'开始挑战  ▸');
 txt(settings.slogan,200,736,17,paper,850,3.6,'#13577d');
}
function heart(x,y,on){
 group(x,y,1,0,()=>path('M0 10 C-19 -3 -9 -14 0 -7 C9 -14 19 -3 0 10Z',on?'#fb5448':'#b1d0db',INK,2))
}
function hud(){
 rect(19,24,304,52,25,paper,INK,3);
 coin(46,50,16,game.time);label(game.i+' / 6',92,51,21,INK,roman);
 line(126,36,126,64,'#a4c6c7',1.8);
 for(let i=0;i<3;i++)heart(149+i*24,51,game.lives>i);
 line(221,36,221,64,'#a4c6c7',1.8);
 label(game.time.toFixed(1)+' s',271,51,18,INK,roman);
 dot(357,50,23,paper,INK,2.6);rect(349,41,5,18,2,INK);rect(360,41,5,18,2,INK)
}
function pad(){
 const aim=game.phase==='aim',p=game.preview();
 const tips={ready:'按住屏幕蓄力，指针进绿区时松手',aim:'松手起跳，金色区可得完美落点',fly:'',fall:'',return:game.last==='short'?'下次多蓄一点力':'下次早点松手',land:game.last==='perfect'?'正中靶心！':'稳稳落地！'};
 rect(23,602,354,168,28,'#12304cde',INK,2);
 const enabled=aim||game.phase==='ready';
 let inside=false;
 if(p&&enabled){
  const px=51,y=654,l=298;
  rect(px,y-8,l,16,8,'#6d8ca6',INK,1);
  rect(px+l*p.aim-l*p.radius/274,y-9,l*2*p.radius/274,18,6,mint);
  rect(px+l*p.aim-l*p.perfect/274,y-9,l*2*p.perfect/274,18,4,gold);
  const x=px+(aim?game.charge:0)*l;
  dot(x,y,11,'white',INK,2.6);dot(x,y,4.5,INK);
  inside=Math.abs(p.offset)<=p.radius;
 }else if(game.phase==='land')for(let i=0;i<game.i;i++)coin(200+(i-(game.i-1)/2)*29,657,11);
 label(tips[game.phase]||'飞跃中…',200,628,15,paper);
 pill(716,enabled?(aim?(inside?'松手起跳！':'蓄力中…'):'按住蓄力'):(game.phase==='return'?'准备再跳':'跳跳岛挑战'),enabled?(inside?mint:gold):'#bdd7d9',248,aim)
}
function board(t){
 const {phase,i,age,point,time}=game;
 const u=phase==='land'?clamp(age/.43,0,1):1;
 const travel=(levels[i][1]-levels[game.from][1])*(1-u*u*(3-2*u));
 const offset=544+levels[i][1]-travel;
 scenery(t,Math.min(186,(offset-544)*.42));
 if(offset>850){
  group(280,300+sin(t)*5,.74,.1,()=>{
   path('M-14 3 L-26 -34 H26 L14 3',null,INK,3);rect(-15,3,30,17,5,'#ffcc6d',INK,2);
   ell(0,-62,43,48,'#fff8df',INK,2.6);ell(0,-62,27,48,'#ff7052');ell(0,-62,10,48,'#ffb229')
  })
 }
 for(let j=6;j>=Math.max(0,i-1);j--){
  const b=platform(j,time),y=offset-b.y;if(y<91||y>652)continue;
  c.save();if(j>i+1)c.globalAlpha=.55*clamp((y-91)/50,0,1);if(j<i)c.globalAlpha=.36;
  if(j===6)flag(b.x+17,y,.95);
  if(j===i+1){
   ell(b.x,y+13,b.w*.64,23,'#fff7a4aa');
   coin(b.x,y-46+4*sin(4*t),17,t*.7);
   spark(b.x-21,y-60,5+2*sin(t*4));
  }
  if(levels[j][3]&&j>i){
   const x0=levels[j][0];
   line(x0-42,y+32,x0+42,y+32,'#214c6d',2.4);
   dot(x0-42,y+32,3.3,INK);dot(x0+42,y+32,3.3,INK);dot(b.x,y+32,5,paper,INK,1.6)
  }
  slice(b.x,y,b.w);c.restore();
 }
 const v=game.preview();
 if(phase==='aim'){
  for(let n=1;n<14;n++){
   const h=v.at(v.duration*n/14);
   dot(h.x,offset-h.y,3.1,paper,'#24618b',1.2)
  }
  const p=v.at(v.duration);
  ell(p.x,offset-p.y,10,4,Math.abs(v.offset)<=v.radius?mint:'#ff6555',INK,2)
 }
 const air=phase==='fly'||phase==='fall',dir=i===6?1:Math.sign(v.b.x-v.a.x);
 if(phase==='land'){
  for(let n=0;n<12;n++){
   const r=tau*n/12;spark(point.x+sin(r)*96*u,offset-point.y-30+cos(r)*79*u,10*(1-u),n%3?paper:gold,r)
  }
 }
 if(phase==='return'){
  for(let n=0;n<10;n++){const q=(n-5)/5;dot(200+q*180*age,601-205*age+260*age*age+q*q*32,7*(1-age),paper)}
 }
 const squash=phase==='aim'?.32*game.charge:phase==='land'?.32*Math.max(0,1-age*6):0;
 mascot(point.x,offset-point.y-(air?28:31)+squash*10,.423,air?dir*(age-.49)*.6:0,air?'jump':phase==='return'?'sad':phase==='land'?'wink':'idle',t,dir,squash);
 hud();pad()
}
function sheet(help){
 rect(-100,-100,660,1000,0,'#11294793');
 rect(32,176,336,447,32,INK);rect(32,170,336,447,32,paper,INK,3.5);
 coin(200,190,35,.23);label(help?'怎么玩':'暂停一下',200,265,30);
 const rules=help?['按住屏幕或空格键，蓄力会往返。','白点到绿区就松手，金色最精准。','集齐六枚金橘通关，失误三次结束。','遇到移动平台，瞄准它将到的位置。']:['继续挑战时，计时器会接着走。','按住蓄力，到绿色区域松手。'];
 rules.forEach((s,i)=>txt(s,200,323+i*35,15,INK,650));
 pill(509,help?'开始挑战':'继续挑战');label(help?'返回首页':'重新开始',200,579,17)
}
function result(t,asImage=false){
 const win=game.phase==='won';
 scenery(t);brand();rect(289,32,87,32,15,INK);label('跳跳岛',332,49,15,paper);
 word(win?'登岛成功':'再跳一次',200,155,66,gold,-.067);
 const bob=sin(t*3)*4;
 slice(202,407,195,-.06);
 mascot(198,300+bob,1.06,win?-.14:0,win?'jump':'sad',t);
 if(win)for(let i=0;i<28;i++){
  const y=116+(i*57+45*t)%303,x=16+(i*87)%366;
  if(x>110&&x<290)continue;
  group(x,y,1,i+t,()=>rect(-3,-6,6,12,2,[paper,gold,'#ff6751',mint][i%4]))
 }
 rect(31,473,338,148,25,INK);rect(31,468,338,148,25,paper,INK,3);
 label(win?(game.perfect>=4?'金橘领航员':'跳岛小能手'):'还差 '+(6-game.i)+' 跳就到啦',200,498,22);
 line(56,521,344,521,'#decfaa',1.6);
 for(let i=0;i<3;i++){
  const x=97+i*103;
  label(['收集金橘','用时 / 秒','完美落点'][i],x,546,14,'#547385');
  label([game.i+' / 6',game.time.toFixed(2),game.perfect+' / 6'][i],x,580,24,INK,roman)
 }
 if(asImage){
  label('橘子跳跳岛',200,688,37,paper);label(settings.slogan,200,736,16,paper);
  return
 }
 pill(680,win?'保存战绩海报':'再试一次');
 label(win?'再玩一局':'回到首页',200,749,18,paper);
}
function save(){
 const target=document.createElement('canvas');target.width=1200;target.height=2400;
 const old=c;c=target.getContext('2d');c.scale(3,3);c.lineCap=c.lineJoin='round';result(1.16,true);c=old;
 document.querySelector('#card').src=document.querySelector('#download').href=target.toDataURL('image/png');poster.showModal()
}
document.querySelector('#close').onclick=()=>poster.close();
function start(){scene='play';game=new Run();hold=null;timebank=0}
function down(x,y,id){
 if(hold!==null||poster.open)return;
 if(scene==='home'){
  if(x>60&&x<340&&y>611&&y<718)start();else if(x>316&&y<90)scene='help'
 }else if(scene==='help'){
  if(y>465&&y<554)start();else if(y>555)scene='home'
 }else if(scene==='result'){
  if(y>630&&y<717){if(game.phase==='won')save();else start()}
  else if(y>=717){if(game.phase==='won')start();else scene='home'}
 }else if(game.paused){
  if(y>465&&y<554)game.pause();else if(y>555)start()
 }else if(y<95&&x>319)game.pause();
 else if(game.press())hold=id
}
function up(id,cancel=false){if(id===hold){if(cancel)game.cancel();else game.release();hold=null}}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);
 const r=canvas.getBoundingClientRect();down((e.clientX-r.left-ox)/unit,(e.clientY-r.top-oy)/unit,e.pointerId)
};
canvas.onpointerup=e=>up(e.pointerId);canvas.onpointercancel=e=>up(e.pointerId,true);
canvas.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{
 if(poster.open||e.repeat)return;
 if(['Space','Enter'].includes(e.code)){
  e.preventDefault();
  if(scene==='play'&&!game.paused)down(200,700,'key');else startOrResume()
 }
 if(e.code==='KeyR')start();
 if(['KeyP','Escape'].includes(e.code)){
  if(scene==='play'){hold=null;game.pause()}else if(scene==='help'||scene==='result')scene='home'
 }
 if(e.code==='KeyS'&&scene==='result'&&game.phase==='won')save()
});
function startOrResume(){if(scene==='play'&&game.paused)game.pause();else start()}
addEventListener('keyup',e=>{if(['Space','Enter'].includes(e.code))up('key')});
function autoPause(){if(scene==='play'&&!game.paused&&game.started){hold=null;game.pause()}}
addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()});
function render(){
 if(scene==='home'||scene==='help'){home(clock);if(scene==='help')sheet(true)}
 if(scene==='play'){board(clock);if(game.paused)sheet(false)}
 if(scene==='result')result(clock)
}
function frame(now){
 const elapsed=Math.min(.09,(now-last)/1000);last=now;
 if(!game.paused||scene!=='play')clock+=elapsed;
 if(scene==='play'){
  timebank+=elapsed;
  while(timebank>=dt){game.tick();timebank-=dt}
  if(['won','lost'].includes(game.phase))scene='result'
 }
 render();requestAnimationFrame(frame)
}
addEventListener('resize',()=>{resize();render()});resize();requestAnimationFrame(frame);
