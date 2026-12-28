# 橘子跳跳岛

原生 Canvas 2D 平台跳跃开发题 · 中等 · 1.0

<img src="evidence/home.png" alt="首页" width="26%"> <img src="evidence/aim0.png" alt="蓄力与预判" width="26%"> <img src="evidence/end.png" alt="六跳通关" width="26%">

下载并解压整个工程，在 Chrome 直接打开 **reference/index.html** 开始挑战。鼠标、手指或空格键按住蓄力，等指针进入绿色区时松开。落点越接近中心越好。收齐六枚金橘即可生成战绩海报。P 暂停或继续，R 重开，通关后 S 打开海报。游戏无外部资源请求，无需账号和构建步骤。

| 入口 | 用途 |
| --- | --- |
| docs/brief.md | 发给开发者的原始需求、物理参数与达标线 |
| starter/index.html | 仅有画布、关卡和自绘素材的开发起点 |
| reference/index.html | 可玩参考实现 |
| tests/check.cjs | 无第三方依赖的固定输入测试 |
| tests/browser.cjs | 可选的 Chrome 集成复测，覆盖两个入口、输入、胜负与海报导出 |
| docs/rubric.md | Agent 试玩路径、任务对照与 100 分评分表 |
| docs/notes.md | 环境、迭代、测试记录、来源和权限 |
| evidence/ | 两份测试输出、三张实机画面与竖屏通关回放 |
| SHA256SUMS | 文件完整性校验值 |

## 如何复测

在工程根目录执行 `node tests/check.cjs`。打包时使用 Node.js v24.24.0。无需下载包。若浏览器限制本地脚本，进入工程目录执行 `python3 -m http.server 8800 --bind 127.0.0.1`，访问 http://127.0.0.1:8800/reference/ 。静态服务器只用于本机复测。

浏览器集成复测仅在本机已安装 Chrome、Node.js 和 Playwright 1.62.1 时需要。可在工程副本中执行 `npm install --no-save --package-lock=false playwright@1.62.1` 准备可选的测试依赖，再执行 `node tests/browser.cjs`。游戏和核心测试均不需要安装 Playwright。离线运行结果见 [浏览器记录](evidence/browser.txt) 和 [核心测试记录](evidence/node.txt)。

独立评测时仅提供 docs/brief.md 与 starter/。验收方保留参考解与证据。解压后请保留各子目录的相对位置。

## 权利说明

本仓库用于订单交付与验收，未对公众授予额外的开源或商业使用许可。按订单约定完成付款后，相关成果权利依平台条款归买方。素材出处、工具使用和买方的训练与评测用途见 [制作说明](docs/notes.md)。
