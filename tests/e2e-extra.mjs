/* 补充端到端测试：自然计时流转、退出确认、测评返回/关闭、输入校验、离线能力、file:// 直开。
 * 运行：node tests/e2e-extra.mjs
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { attachBrowser, sleep } from './cdp.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const browser = await attachBrowser(Number(process.env.CDP_PORT || 9340));
const results = [];
const check = (name, condition, detail = '') => {
  if (!condition) throw new Error(`断言失败：${name}${detail ? ' — ' + detail : ''}`);
  results.push(name);
};
const wait = (ms) => sleep(ms);
const state = () => browser.eval('JSON.parse(localStorage.getItem("dongke.state.v1") || "null")');
const go = async (tab) => { await browser.clickAction('go-tab', `[data-tab="${tab}"]`); await wait(180); };

try {
  await browser.viewport(390, 844, { dsf: 1, mobile: true });
  await browser.goto(BASE);
  await browser.eval('localStorage.clear()');
  await browser.goto(BASE);

  /* ---------- 自然计时：热身 → 组间休息 → 下一个动作 ---------- */
  await browser.clickAction('go-library');
  await browser.clickAction('open-course', '[data-id="shoulder_relief"]');
  await browser.clickAction('start-plan');
  await wait(350);
  check('舒缓课程已开始', (await browser.eval('!!document.querySelector(".player:not(.is-rest)")')));
  await wait(30500);
  const restState = await browser.eval(`({
    rest: !!document.querySelector('.player.is-rest'),
    phase: document.querySelector('.player-phase')?.textContent || '',
    next: document.querySelector('.rest-next b')?.textContent || '',
    time: document.querySelector('#timer-value')?.textContent || ''
  })`);
  check('计时归零后自动进入组间休息', restState.rest && restState.phase.includes('组间休息'), JSON.stringify(restState));
  check('休息页提示下一个动作', restState.next.length > 1, restState.next);
  check('休息页提供下一个动作的视频指导预览', (await browser.text('.rest-guide-btn')).includes('视频指导') && (await browser.text('.rest-guide-btn')).includes('肩关节环绕'));
  await browser.click('.rest-guide-btn');
  await wait(350);
  const previewGuide = await browser.eval(`({
    title: document.querySelector('.guide-hero-copy h2')?.textContent || '',
    chip: document.querySelector('.guide-hero .glass-chip')?.textContent || '',
    steps: document.querySelectorAll('.guide-steps li').length,
    restBehind: !!document.querySelector('.player.is-rest.is-paused')
  })`);
  check('休息时可预览下一个动作的完整视频指导', previewGuide.title.includes('肩关节环绕') && previewGuide.chip.includes('下一个动作') && previewGuide.steps === 3 && previewGuide.restBehind, JSON.stringify(previewGuide));
  const restFrozen = await browser.text('#timer-value');
  await wait(900);
  check('预览下一个动作时休息倒计时暂停', restFrozen === (await browser.text('#timer-value')), restFrozen);
  await browser.click('.guide-actions [data-action="guide-close"]');
  await wait(5600);
  const afterRest = await browser.eval(`({
    rest: !!document.querySelector('.player.is-rest'),
    title: document.querySelector('.player-title')?.textContent || '',
    count: document.querySelector('.player-count')?.textContent || ''
  })`);
  check('休息结束后自动开始下一个动作', !afterRest.rest && afterRest.title.includes('肩关节环绕') && afterRest.count.includes('2 /'), JSON.stringify(afterRest));

  /* ---------- 退出训练确认 ---------- */
  await browser.clickAction('player-close');
  check('点击关闭会先弹出结束确认', (await browser.eval('!!document.querySelector(".sheet--quit")')));
  await browser.clickAction('quit-cancel');
  await wait(300);
  check('取消退出后继续训练', (await browser.eval('!!document.querySelector(".player")')) && !(await browser.eval('!!document.querySelector(".sheet--quit")')));
  const runningTime = await browser.text('#timer-value');
  await wait(1300);
  check('取消退出后计时自动恢复', runningTime !== (await browser.text('#timer-value')));
  await browser.clickAction('player-close');
  await browser.clickAction('confirm-quit');
  await wait(400);
  check('确认结束后生成训练成果', (await browser.eval('!!document.querySelector(".sheet--complete")')));
  const saved = await state();
  check('主动结束的训练同样写入记录', saved.history.length === 11 && saved.history[0].source === 'session' && saved.history[0].durationSec >= 35, JSON.stringify({ n: saved.history.length, d: saved.history[0]?.durationSec }));
  await browser.clickAction('complete-home');
  await wait(200);

  /* ---------- 测评返回与关闭不会改动档案 ---------- */
  await go('me');
  const before = JSON.stringify((await state()).profile);
  await browser.clickAction('open-onboarding');
  await browser.clickAction('ob-pick', '[data-field="goal"][data-value="muscle"]');
  await browser.clickAction('ob-next');
  await browser.clickAction('ob-back');
  check('测评返回上一步会保留已选内容', (await browser.eval('!!document.querySelector(".goal-card.is-selected.t-violet")')));
  await browser.clickAction('ob-back');
  await wait(200);
  check('关闭测评后档案保持不变', JSON.stringify((await state()).profile) === before);
  check('关闭测评后遮罩已移除', (await browser.eval('document.querySelector("#onboarding-root").innerHTML === ""')));

  /* ---------- 输入校验 ---------- */
  await go('records');
  const weightBefore = (await state()).profile.weight;
  await browser.clickAction('open-weight');
  await browser.setInput('#weight-input', '20');
  await browser.eval('document.querySelector(".sheet--weight .btn-dark").click()');
  await wait(250);
  check('非法体重不会写入', (await state()).profile.weight === weightBefore && (await browser.eval('!!document.querySelector(".sheet--weight")')));
  check('非法体重会显示提示', (await browser.eval('!!document.querySelector(".toast")')));
  await browser.clickAction('close-sheet');

  /* ---------- Escape 关闭弹层 ---------- */
  await go('me');
  await browser.clickAction('open-about');
  await browser.eval('document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))');
  await wait(200);
  check('按 Esc 可关闭最上层弹层', !(await browser.eval('!!document.querySelector(".sheet--about")')));

  /* ---------- PWA 与离线可用 ---------- */
  await browser.goto(BASE);
  await wait(600);
  const swState = await browser.eval('navigator.serviceWorker.ready.then((r) => r.active ? r.active.state : "none")');
  check('Service Worker 已激活', swState === 'activated', swState);
  if (!(await browser.eval('!!navigator.serviceWorker.controller'))) {
    await browser.send('Page.reload', { ignoreCache: false });
    await wait(1200);
  }
  check('页面已被 Service Worker 接管', await browser.eval('!!navigator.serviceWorker.controller'));
  const cachedMedia = await browser.eval(`(async () => {
    const names = await caches.keys();
    const name = names.find((n) => n.startsWith('dongke-shell-'));
    if (!name) return false;
    const cache = await caches.open(name);
    return !!(await cache.match('./assets/videos/bodyweight_squat.mp4')) && !!(await cache.match('./assets/videos/posters/bodyweight_squat.jpg'));
  })()`);
  check('Service Worker 已预缓存动作视频与海报', cachedMedia);
  await browser.send('Network.enable');
  await browser.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
  await browser.send('Page.reload', { ignoreCache: false });
  await wait(1700);
  const offline = await browser.eval('({ title: document.title, home: !!document.querySelector(".home-screen"), ready: document.readyState })');
  check('断网刷新后仍能从缓存打开应用', offline.home && offline.title.includes('动刻'), JSON.stringify(offline));
  await browser.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'wifi' });
  await wait(300);

  /* ---------- 直接双击 index.html 也能打开 ---------- */
  const fileUrl = pathToFileURL(path.resolve('index.html')).href;
  await browser.goto(fileUrl);
  await wait(900);
  const fileSmoke = await browser.eval('({ title: document.title, home: !!document.querySelector(".home-screen"), scripts: document.scripts.length, tabbar: document.querySelectorAll(".tab-btn").length })');
  check('file:// 直接打开也能渲染应用', fileSmoke.home && fileSmoke.tabbar === 5, JSON.stringify(fileSmoke));
  await browser.clickAction('go-tab', '[data-tab="plan"]');
  check('file:// 下页面切换正常', (await browser.eval('!!document.querySelector(".plan-screen")')));
  await browser.clickAction('go-tab', '[data-tab="meal"]');
  check('file:// 下配餐页面可正常渲染', (await browser.eval('document.querySelectorAll(".dish-card").length')) === 3);

  check('补充测试过程中没有未捕获异常', browser.errors.length === 0, browser.errors.join('\n'));

  console.log(`通过 ${results.length} 项补充端到端断言`);
  results.forEach((r) => console.log('  ✓ ' + r));
} catch (err) {
  console.error('补充 E2E 失败：', err.message);
  console.error('最近通过：', results.slice(-6));
  console.error('页面异常：', browser.errors, browser.consoleErrors);
  try { await browser.screenshot(path.resolve('screenshots', 'e2e-extra-failure.png')); } catch { /* ignore */ }
  process.exitCode = 1;
} finally {
  try { await browser.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'wifi' }); } catch { /* ignore */ }
  await browser.close();
}
