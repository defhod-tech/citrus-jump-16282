'use strict';
// 此页只展示可用素材和关卡坐标。按 docs/brief.md 实现完整交互。
c.scale(2,2);
c.lineJoin=c.lineCap='round';
const t=0;
scenery(t);
for(let index=0;index<=3;index++){
 const target=platform(index,t);
 slice(target.x,544-target.y,target.w);
}
mascot(93,513,.423,0,'idle',t);
coin(288,370,17);
rect(40,38,320,58,25,paper,INK,3);
label('橘子跳跳岛  /  场景预览',200,68,21);
rect(45,663,310,60,24,INK);
label('在 main.js 中实现跳跃与判定',200,692,16,paper);
// TODO 新增 physics.js，实现 Jump.Run，并接入固定时间步。
// TODO 将键盘、触摸和指针输入转换为蓄力、释放、取消。
// TODO 实现移动目标、镜头、暂停、生命、结算与海报。
