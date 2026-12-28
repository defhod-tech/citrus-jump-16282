'use strict';
// 可选的浏览器集成测试。核心验收只需 node tests/check.cjs。
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {readFile} = require('node:fs/promises');
const {chromium} = require('playwright');
const entry = dir => pathToFileURL(path.resolve(__dirname, '..', dir, 'index.html')).href;

async function test(browser) {
  const page = await browser.newPage({
    viewport: {width:400, height:800}, deviceScaleFactor:2,
    hasTouch:true, isMobile:true, offline:true
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
  await page.goto(entry('starter'));
  assert.ok(await page.evaluate(() => {
    const el = document.getElementById('island');
    const buf = el.getContext('2d').getImageData(0,0,800,1600).data;
    return new Set(new Uint32Array(buf.buffer)).size > 64;
  }));
  await page.goto(entry('reference'));
  await page.keyboard.press('Space');
  await page.keyboard.down('Space');
  await page.waitForFunction(() => scene === 'play' && game.time > 0.05);
  await page.keyboard.up('Space');
  await page.keyboard.press('r');
  assert.equal(await page.evaluate(() => game.time), 0);
  console.log('PASS  offline starter + live animation loop + keyboard reset');

  // 固定帧测试只接管调度，输入经过浏览器事件，物理及判定均来自参考实现。
  await page.addInitScript(() => {window.requestAnimationFrame = () => 1;});
  await page.goto(entry('reference'));
  const advance = n => page.evaluate(count => {
    for(let i=0;i<count;i++){game.tick(); if(!game.paused) clock+=dt;}
    if(['won','lost'].includes(game.phase)) scene='result';
    render();
  },n);
  const tap = (x,y) => page.touchscreen.tap(x,y);
  await tap(355,44);
  assert.equal(await page.evaluate(() => scene),'help');
  await tap(200,510);
  assert.equal(await page.evaluate(() => scene),'play');
  await tap(357,51);
  assert.equal(await page.evaluate(() => game.paused),true);
  await tap(200,510);
  await page.keyboard.down('Space');
  await advance(26);
  await page.keyboard.press('p');
  await page.keyboard.up('Space');
  const frozen = await page.evaluate(() => [game.time, game.i, game.lives]);
  await advance(240);
  assert.deepEqual(await page.evaluate(() => [game.time, game.i, game.lives]),frozen);
  await page.keyboard.press('p');
  assert.equal(await page.evaluate(() => game.phase),'ready');
  await page.keyboard.press('r');
  console.log('PASS  touch help + pause + charge cancellation + resume');

  for(let i=1;i<=3;i++) {
    await page.keyboard.down('Space'); await advance(5);
    await page.keyboard.up('Space'); await advance(250);
    assert.equal(await page.evaluate(() => game.lives),3-i);
  }
  assert.equal(await page.evaluate(() => game.phase),'lost');
  await tap(200,680);
  assert.deepEqual(await page.evaluate(() => [game.i,game.lives,game.time]),[0,3,0]);
  console.log('PASS  three misses + game over + retry');

  await page.mouse.move(202,720);
  for(const [i,n] of [67,50,68,93,48,48].entries()){
    await page.mouse.down(); await advance(n); await page.mouse.up();
    await page.evaluate(() => {
      for(let j=0;j<320 && ['fly','land'].includes(game.phase);j++){game.tick();clock+=dt;}
    });
    await advance(0);
    assert.equal(await page.evaluate(() => game.i),i+1);
  }
  const score = await page.evaluate(() => [game.phase,game.i,game.time.toFixed(2),game.perfect,game.lives]);
  assert.deepEqual(score,['won',6,'10.77',5,3]);
  console.log('PASS  pointer jumps + moving platforms + win',score.join(' / '));

  await tap(200,680);
  await page.waitForSelector('dialog[open]');
  const [download] = await Promise.all([page.waitForEvent('download'),page.click('#download')]);
  const data = await readFile(await download.path());
  assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[1200,2400]);
  await page.click('#close'); await tap(200,745);
  assert.deepEqual(await page.evaluate(() => [game.i,game.lives,game.time]),[0,3,0]);
  console.log('PASS  PNG download 1200x2400 + replay');

  for(const [width,height] of [[390,844],[1280,800]]){
    await page.setViewportSize({width,height});
    await page.evaluate(() => {resize();render();});
    const b = await page.locator('#island').boundingBox();
    assert.ok(b.x>=0 && b.y>=0 && b.x+b.width<=width+1 && b.y+b.height<=height+1);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS  390x844 + 1280x800 / no page errors or HTTP requests');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    console.log('Chrome',browser.version(),'Playwright',require('playwright/package.json').version);
    await test(browser);
  } finally {await browser.close();}
})().catch(err => {console.error(err); process.exitCode = 1;});
