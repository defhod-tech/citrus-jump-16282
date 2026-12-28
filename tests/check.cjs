'use strict';
const assert=require('node:assert/strict');
const {Run,platform,dt,levels}=require(process.argv[2]?require('node:path').resolve(process.argv[2]):'../reference/physics.js');
function test(label,fn){fn();console.log('PASS  '+label)}
function step(r,n){for(let j=0;j<n;j++)r.tick()}
function play(r,n){
  assert.ok(r.press());step(r,n);assert.ok(r.release());
  for(let i=0;i<330&&!['lost','won','ready'].includes(r.phase);i++)r.tick();
}
test('01 计时由首次蓄力启动，边界处往返',()=>{
 const r=new Run();step(r,960);assert.equal(r.time,0);r.press();step(r,120);assert.ok(r.charge>.999);step(r,120);assert.ok(r.charge<.001);
});
test('02 短跳复位，未扣两次生命，长跳后仍可继续',()=>{
 const r=new Run();play(r,3);assert.equal(r.lives,2);assert.equal(r.last,'short');play(r,120);assert.equal(r.last,'long');assert.equal(r.i,0);play(r,67);assert.equal(r.i,1);assert.equal(r.lives,1);
});
test('03 失败三次冻结，重开恢复',()=>{
 const r=new Run();for(let i=0;i<3;i++)play(r,2);assert.equal(r.phase,'lost');const t=r.time;step(r,600);assert.equal(t,r.time);assert.equal(r.press(),false);assert.equal(new Run().lives,3);
});
test('04 空中拒绝连按，暂停冻结，恢复后可落地',()=>{
 const r=new Run();r.press();step(r,67);r.release();step(r,43);assert.equal(r.press(),false);r.pause();const s=JSON.stringify(r);step(r,300);assert.equal(s,JSON.stringify(r));r.pause();step(r,190);assert.equal(r.i,1);
});
test('05 取消蓄力不判负，落在边缘得普通分',()=>{
 const r=new Run();r.press();step(r,44);r.cancel();assert.equal(r.release(),false);play(r,50);assert.equal(r.i,1);assert.equal(r.perfect,0);assert.equal(r.lives,3)
});
test('06 用固定输入连续过六跳，含两个横移目标',()=>{
 const r=new Run();for(const n of [67,50,68,93,48,48])play(r,n);
 assert.equal(r.i,6);assert.equal(r.phase,'won');assert.equal(r.lives,3);assert.ok(r.perfect>=3);
 console.log('       '+r.time.toFixed(2)+' s, '+r.perfect+'/6 perfect');
});
test('07 全程预判落点与实际判定一致，重放 40 轮',()=>{
 for(let z=0;z<40;z++){const r=new Run();for(let i=0;i<levels.length-1;i++){
   step(r,z*4);r.press();for(let t=0;t<120;t++){if(Math.abs(r.preview().offset)<1.9)break;r.tick()}
   const f=r.preview();assert.ok(Math.abs(f.at(f.duration).y-platform(i+1,0).y)<1e-6);
   r.release();step(r,180);assert.equal(r.i,i+1);assert.equal(r.perfect,i+1);
 }assert.equal(r.phase,'won')}
});
