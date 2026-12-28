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
  root.Jump={dt,g,vy,platform,levels,clamp};
})(window);
