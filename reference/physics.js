/* 橘子跳跳岛 · 固定时间步，模型只用逻辑像素和秒，不依赖浏览器。 */
(function(root){
  'use strict';
  const dt=1/120, g=1410, vy=746;
  const levels=[
    [93,0,124,0],[288,128,112,0],[131,250,101,0],[329,385,95,0],
    [75,523,102,17],[227,652,86,0],[77,784,104,24]
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function platform(i,t){
    const [x,y,w,drift]=levels[i];
    return {x:x+drift*Math.sin(t*2.15+i),y,w};
  }
  class Run{
    constructor(){
      this.i=this.misses=this.perfect=this.time=this.age=this.charge=0;
      this.from=0; this.phase='ready'; this.started=false; this.paused=false;
      this.last=''; this.delta=0; this.point=platform(0,0);
    }
    get lives(){return 3-this.misses}
    get lastIndex(){return levels.length-1}
    change(s){this.phase=s;this.age=0}
    press(){
      if(this.paused||this.phase!=='ready')return false;
      this.started=true;this.charge=0;this.change('aim');return true;
    }
    preview(){
      if(this.i===this.lastIndex)return null;
      const a=platform(this.i,this.time),next=platform(this.i+1,this.time);
      const duration=(vy+Math.sqrt(vy*vy-2*g*(next.y-a.y)))/g;
      const b=platform(this.i+1,this.time+duration);
      const dir=Math.sign(b.x-a.x), range=42+274*this.charge;
      const vx=dir*range/duration, offset=range-Math.abs(b.x-a.x);
      const radius=b.w/2-3, perfect=14;
      const aim=(Math.abs(b.x-a.x)-42)/274;
      return {duration,vx,offset,radius,perfect,aim,a,b,
        at:t=>({x:a.x+vx*t,y:a.y+vy*t-g*t*t/2})};
    }
    release(){
      if(this.paused||this.phase!=='aim')return false;
      this.flight=this.preview();this.change('fly');return true;
    }
    cancel(){if(this.phase==='aim'){this.change('ready');this.charge=0}}
    pause(){if(['lost','won'].includes(this.phase))return;this.cancel();this.paused=!this.paused}
    tick(){
      if(this.paused||!this.started||['lost','won'].includes(this.phase))return;
      this.time+=dt;this.age+=dt;
      switch(this.phase){
        case 'ready': case 'aim':
          if(this.phase==='aim')this.charge=1-Math.abs(1-this.age%2);
          this.point=platform(this.i,this.time);break;
        case 'fly':{
          const f=this.flight;
          this.point=f.at(this.age);
          if(this.age>=f.duration){
            this.delta=f.offset;
            if(Math.abs(f.offset)<=f.radius){
              this.from=this.i++;this.last=Math.abs(f.offset)<=f.perfect?'perfect':'land';
              if(this.last==='perfect')this.perfect++;
              this.point={x:f.at(f.duration).x,y:f.b.y};this.landError=this.point.x-platform(this.i,this.time).x;
              this.change('land');
            }else{this.last=f.offset<0?'short':'long';this.change('fall')}
          }
          break;
        }
        case 'fall':
          this.point=this.flight.at(this.age+this.flight.duration);
          if(this.age>.34){this.misses++;this.change(this.lives?'return':'lost')}
          break;
        case 'return':
          this.point=platform(this.i,this.time);
          if(this.age>=.72)this.change('ready');break;
        case 'land':
          this.point=platform(this.i,this.time);
          this.point.x+=this.landError*Math.pow(1-clamp(this.age/.30,0,1),2);
          if(this.age>=.43)this.change(this.i===this.lastIndex?'won':'ready');break;
      }
    }
  }
  const api={Run,dt,g,vy,platform,levels,clamp};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Jump=api;
})(typeof window==='undefined'?globalThis:window);
