/* 端到端交互测试：需要先在 9340 端口启动带调试接口的无界面 Edge（见 tests/README）。
 * 运行：node tests/e2e.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { attachBrowser, sleep } from './cdp.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const browser = await attachBrowser(Number(process.env.CDP_PORT || 9340));
const shot = (name) => browser.screenshot(path.resolve('screenshots', name));
const state = () => browser.eval('JSON.parse(localStorage.getItem("dongke.state.v1") || "null")');
const wait = (ms) => sleep(ms);
const results = [];
const check = (name, condition, detail = '') => {
  if (!condition) throw new Error(`断言失败：${name}${detail ? ' — ' + detail : ''}`);
  results.push(name);
};

async function go(tab) {
  await browser.clickAction('go-tab', `[data-tab="${tab}"]`);
  await wait(180);
}

try {
  await browser.viewport(390, 844, { dsf: 2, mobile: true });
  await browser.goto(BASE);
  await browser.eval('localStorage.clear()');
  await browser.goto(BASE);

  /* ---------- 首页 ---------- */
  check('首次进入自动生成体验档案', (await state()).history.length === 10 && (await state()).profile.goal === 'fatloss');
  check('首页标题与问候语正常', (await browser.text('.home-head h1')).includes('阿跃'));
  check('今日推荐卡片存在', (await browser.text('.hero-title')).length > 3);
  check('首页提供睡眠质量窗口入口并展示训练配餐联动', (await browser.text('.sleep-card')).includes('睡眠质量') && (await browser.text('.sleep-card')).includes('训练') && (await browser.text('.sleep-card')).includes('配餐') && (await browser.eval('!!document.querySelector(\'[data-action="sleep-open"]\')')));
  const overflow = await browser.eval('({ sw: document.documentElement.scrollWidth, iw: innerWidth, vw: document.querySelector("#view").scrollWidth, cw: document.querySelector("#view").clientWidth })');
  check('移动端无横向溢出', overflow.sw <= overflow.iw && overflow.vw <= overflow.cw + 1, JSON.stringify(overflow));
  const heroBefore = await browser.text('.hero-title');
  await browser.clickAction('swap-today');
  const heroAfter = await browser.text('.hero-title');
  check('“换一个”能切换今日推荐', heroBefore !== heroAfter, `${heroBefore} → ${heroAfter}`);
  check('换一个后仍为 7 天节奏卡', (await browser.eval('document.querySelectorAll(".week-day").length')) === 7);
  await shot('mobile-home.png');

  /* ---------- 计划与课程库 ---------- */
  await go('plan');
  check('本周计划显示 7 天', (await browser.eval('document.querySelectorAll(".day-row").length')) === 7);
  check('今天行有开始按钮并可点击', (await browser.eval('!!document.querySelector(".day-row.is-today.is-today")')));
  const todayRowTitle = await browser.text('.day-row.is-today .row-title');
  await browser.click('.day-row.is-today');
  check('点击今天行打开课程详情', !!(await browser.eval('!!document.querySelector(".sheet--course")')));
  check('详情内展示训练阶段', (await browser.eval('document.querySelectorAll(".phase-group").length')) >= 3);
  await browser.clickAction('close-sheet');

  await browser.clickAction('set-plan-mode', '[data-mode="library"]');
  const allCards = await browser.eval('document.querySelectorAll(".course-card").length');
  check('课程库包含 11 节课程', allCards === 11, String(allCards));
  await browser.clickAction('set-filter', '[data-filter="strength"]');
  const strengthCards = await browser.eval('document.querySelectorAll(".course-card").length');
  check('课程库分类筛选生效', strengthCards > 0 && strengthCards < allCards, `${strengthCards}/${allCards}`);
  await browser.clickAction('set-filter', '[data-filter="all"]');

  await browser.clickAction('open-course', '[data-id="upper_dumbbell"]');
  check('课程详情打开正确', (await browser.text('.sheet--course .course-hero h2')).includes('上肢力量'));
  await browser.eval('document.querySelector("#sheet-root .sheet").scrollTop = 500');
  await shot('mobile-course-sheet.png');
  await browser.clickAction('open-exercise', '');
  check('动作详情可叠加打开', (await browser.eval('document.querySelectorAll(".sheet-layer").length')) === 2 && (await browser.text('.sheet--exercise h2')).length > 1);
  await browser.clickAction('close-sheet');
  check('关闭动作详情回到课程详情', (await browser.eval('document.querySelectorAll(".sheet-layer").length')) === 1);
  await browser.clickAction('set-today', '[data-id="upper_dumbbell"]');
  check('设为今日训练后回到首页', (await browser.eval('!!document.querySelector(".home-screen")')));
  check('今日推荐已替换为所选课程', (await browser.text('.hero-title')).replace(/\s/g, '').includes('上肢力量'));
  const customState = await state();
  check('今日自选已持久化', customState.customToday && customState.customToday.courseId === 'upper_dumbbell');

  /* ---------- 跟练计时 ---------- */
  await browser.clickAction('start-today');
  await wait(500);
  check('跟练播放器已打开', (await browser.eval('!!document.querySelector(".player")')));
  const t1 = await browser.text('#timer-value');
  await wait(1350);
  const t2 = await browser.text('#timer-value');
  check('倒计时在运行', t1 !== t2, `${t1} → ${t2}`);
  await shot('mobile-player.png');

  /* 视频指导：打开即暂停，关闭后自动继续 */
  const guideTargetName = (await browser.text('.player-title')).trim();
  check('跟练界面提供视频指导入口', (await browser.text('.player-guide-btn')).includes('视频指导'));
  await browser.clickAction('player-guide');
  await wait(650);
  const guideInfo = await browser.eval(`({
    open: !!document.querySelector('.guide-sheet'),
    title: document.querySelector('.guide-hero-copy h2')?.textContent || '',
    steps: document.querySelectorAll('.guide-steps li').length,
    breath: document.querySelector('.guide-breath')?.textContent || '',
    notes: document.querySelectorAll('.guide-body .note-box').length,
    pauseNote: document.querySelector('.guide-pause-note')?.textContent || '',
    action: document.querySelector('.guide-actions .btn')?.textContent || '',
    exerciseId: document.querySelector('.guide-sheet')?.getAttribute('data-exercise-id') || '',
    video: (() => {
      const v = document.querySelector('video.guide-video');
      if (!v) return null;
      return {
        src: v.querySelector('source')?.getAttribute('src') || '',
        poster: v.getAttribute('poster') || '',
        autoplay: v.autoplay, muted: v.muted, loop: v.loop, playsInline: v.playsInline,
        readyState: v.readyState, paused: v.paused, currentTime: v.currentTime,
        duration: v.duration, videoWidth: v.videoWidth, videoHeight: v.videoHeight,
        error: v.error ? v.error.code : 0
      };
    })()
  })`);
  check('视频指导层展示视频、步骤、呼吸与暂停提示', guideInfo.open && guideInfo.title === guideTargetName && guideInfo.steps === 3 && guideInfo.breath.includes('呼吸') && guideInfo.notes === 2 && guideInfo.pauseNote.includes('训练已暂停') && guideInfo.action.includes('继续训练') && !!guideInfo.video, JSON.stringify(guideInfo));
  check('视频使用当前动作的 MP4 与海报且可自动循环播放', guideInfo.video && guideInfo.exerciseId && guideInfo.video.src === 'assets/videos/' + guideInfo.exerciseId + '.mp4' && guideInfo.video.poster === 'assets/videos/posters/' + guideInfo.exerciseId + '.jpg' && guideInfo.video.autoplay && guideInfo.video.muted && guideInfo.video.loop && guideInfo.video.playsInline && guideInfo.video.error === 0 && guideInfo.video.readyState >= 2 && guideInfo.video.videoWidth === 480 && guideInfo.video.videoHeight === 640 && !guideInfo.video.paused && guideInfo.video.currentTime > 0, JSON.stringify(guideInfo.video));
  const audioInfo = await browser.eval(`(() => {
    const a = document.querySelector('#guide-audio');
    return {
      panel: !!document.querySelector('.guide-audio'),
      exerciseId: document.querySelector('.guide-sheet')?.getAttribute('data-exercise-id') || '',
      state: document.querySelector('.guide-audio')?.getAttribute('data-audio-state') || '',
      status: document.querySelector('#guide-audio-state')?.textContent || '',
      label: document.querySelector('.guide-audio-toggle')?.getAttribute('aria-label') || '',
      src: a?.getAttribute('src') || '', paused: a?.paused, currentTime: a?.currentTime || 0, duration: a?.duration || 0,
      readyState: a?.readyState || 0, error: a?.error ? a.error.code : 0,
      timeText: document.querySelector('#guide-audio-time')?.textContent || '',
      note: document.querySelector('.guide-audio-foot')?.textContent || ''
    };
  })()`);
  check('视频指导提供本地语音讲解并自动播放', audioInfo.panel && !!audioInfo.exerciseId && audioInfo.src === 'assets/audio/' + audioInfo.exerciseId + '.mp3' && audioInfo.state === 'playing' && !audioInfo.paused && audioInfo.readyState >= 2 && audioInfo.duration > 10 && audioInfo.currentTime > 0 && audioInfo.error === 0 && audioInfo.status.includes('正在播放') && audioInfo.label.includes('暂停') && audioInfo.note.includes('独立旁白') && /^\d\d:\d\d \/ \d\d:\d\d$/.test(audioInfo.timeText), JSON.stringify(audioInfo));
  await browser.clickAction('guide-audio-toggle');
  await wait(260);
  const audioPaused = await browser.eval(`({ paused: document.querySelector('#guide-audio')?.paused, state: document.querySelector('.guide-audio')?.getAttribute('data-audio-state') || '', status: document.querySelector('#guide-audio-state')?.textContent || '', label: document.querySelector('.guide-audio-toggle')?.getAttribute('aria-label') || '', time: document.querySelector('#guide-audio')?.currentTime || 0 })`);
  await browser.clickAction('guide-audio-toggle');
  await wait(650);
  const audioResumed = await browser.eval(`({ paused: document.querySelector('#guide-audio')?.paused, state: document.querySelector('.guide-audio')?.getAttribute('data-audio-state') || '', time: document.querySelector('#guide-audio')?.currentTime || 0 })`);
  check('语音讲解可暂停并继续播放', audioPaused.paused === true && audioPaused.state === 'paused' && audioPaused.status.includes('已暂停') && audioPaused.label.includes('播放') && audioResumed.paused === false && audioResumed.state === 'playing' && audioResumed.time > audioPaused.time + 0.3, JSON.stringify({ audioPaused, audioResumed }));
  await browser.eval(`(() => { const s = document.querySelector('#guide-audio-progress'); s.value = '50'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await wait(300);
  const audioSeek = await browser.eval(`({ currentTime: document.querySelector('#guide-audio')?.currentTime || 0, duration: document.querySelector('#guide-audio')?.duration || 0, slider: document.querySelector('#guide-audio-progress')?.value || '', timeText: document.querySelector('#guide-audio-time')?.textContent || '' })`);
  check('语音讲解进度条可拖动定位', audioSeek.duration > 10 && audioSeek.currentTime > audioSeek.duration * 0.4 && audioSeek.currentTime < audioSeek.duration * 0.8 && Number(audioSeek.slider) > 40 && audioSeek.timeText.includes('/'), JSON.stringify(audioSeek));
  const guideFrozen = await browser.text('#timer-value');
  await wait(1250);
  check('查看视频指导时训练自动暂停且计时冻结', guideFrozen === (await browser.text('#timer-value')) && (await browser.eval('!!document.querySelector(".player.is-paused")')), guideFrozen);
  await browser.click('.guide-actions [data-action="guide-close"]');
  await wait(1500);
  check('关闭视频指导后计时自动继续且语音层已移除', !(await browser.eval('!!document.querySelector(".guide-sheet")')) && !(await browser.eval('!!document.querySelector(".player.is-paused")')) && !(await browser.eval('!!document.querySelector("#guide-audio")')) && (await browser.text('#timer-value')) !== guideFrozen, `${guideFrozen} → ${await browser.text('#timer-value')}`);

  await browser.clickAction('player-toggle');
  await wait(180);
  const pausedAt = await browser.text('#timer-value');
  await wait(900);
  check('暂停后计时停止', pausedAt === (await browser.text('#timer-value')));
  check('暂停状态有清晰提示', (await browser.eval('!!document.querySelector(".player.is-paused")')));
  await browser.clickAction('player-toggle');
  await wait(700);
  const resumedAt = await browser.text('#timer-value');
  check('继续后计时恢复', resumedAt !== pausedAt, `${pausedAt} → ${resumedAt}`);
  const beforeBlocks = await browser.text('.player-count');
  await browser.clickAction('player-next');
  await wait(150);
  const afterBlocks = await browser.text('.player-count');
  check('“下一个”可跳到下一节', beforeBlocks !== afterBlocks, `${beforeBlocks} → ${afterBlocks}`);
  await browser.clickAction('player-prev');
  await wait(150);
  check('“上一个”可回到上一节', (await browser.text('.player-count')) === beforeBlocks);

  /* 直接连续点击“下一个”完成整节课，验证结算与记录写入 */
  await browser.eval(`(() => {
    for (let i = 0; i < 90; i++) {
      if (document.querySelector('.sheet--complete')) break;
      const btn = document.querySelector('#player-root [data-action="player-next"]');
      if (btn) btn.click();
    }
  })()`);
  await wait(450);
  check('完成训练后弹出成果结算', !!(await browser.eval('!!document.querySelector(".sheet--complete")')));
  check('训练记录已写入', (await state()).history.length === 11 && (await state()).history[0].title.includes('上肢力量'));
  await shot('mobile-complete.png');
  await browser.clickAction('complete-home');
  await wait(200);
  check('结算后回到首页且显示今日已练', (await browser.text('.hero-tag')).includes('今日已练'));
  check('今日主按钮变为再练一组', (await browser.text('.btn-hero')).includes('再练一组'));

  /* ---------- 记录、日历、体重 ---------- */
  await go('records');
  check('记录页展示本周数据', (await browser.eval('document.querySelectorAll(".chart-bars .bar-col").length')) === 7);
  await shot('mobile-records.png');
  const calendarBefore = await browser.text('.calendar-head h3');
  await browser.clickAction('cal-prev');
  check('日历可以切换到上个月', (await browser.text('.calendar-head h3')) !== calendarBefore);
  await browser.clickAction('cal-today');
  const calendarNow = new Date();
  const todayLabel = (calendarNow.getMonth() + 1) + '月' + calendarNow.getDate() + '日';
  check('日历可回到今天', (await browser.text('.cal-detail-head b')).includes(todayLabel));
  await browser.clickAction('open-weight');
  await browser.setInput('#weight-input', '61.8');
  await browser.eval('document.querySelector(".sheet--weight .btn-dark").click()');
  await wait(300);
  const afterWeight = await state();
  check('体重记录写入并校准档案', afterWeight.profile.weight === 61.8 && afterWeight.weights.at(-1).value === 61.8);
  check('体重卡片已更新', (await browser.text('.weight-value')).includes('61.8'));

  await browser.scrollView(620);
  await shot('mobile-records-2.png');
  await browser.clickAction('toggle-history');
  await wait(150);
  check('历史记录可展开全部', (await browser.eval('document.querySelectorAll(".history-row").length')) >= 5);
  await browser.eval('document.querySelector(".history-row").click()');
  await wait(200);
  check('历史记录详情可以打开', !!(await browser.eval('!!document.querySelector(".sheet--record")')));
  await browser.clickAction('close-sheet');

  /* ---------- 科学配餐 ---------- */
  await go('meal');
  check('底部导航新增配餐页面', (await browser.eval('document.querySelectorAll(".tab-btn").length')) === 5 && (await browser.eval('!!document.querySelector(".meal-screen")')));
  const initialMeal = await state();
  check('首次进入包含默认营养设置', initialMeal.nutrition && initialMeal.nutrition.diet === 'balanced' && initialMeal.nutrition.sex === 'unspecified' && initialMeal.nutrition.activity === 'auto', JSON.stringify(initialMeal.nutrition));
  const mealInfo = await browser.eval(`({
    cards: document.querySelectorAll('.dish-card').length,
    sections: Array.from(document.querySelectorAll('.meal-section h2')).map((el) => el.textContent),
    targetKcal: document.querySelector('.meal-target-kcal b')?.textContent || '',
    targetMacros: document.querySelectorAll('.meal-target-macros > div').length,
    summaryRows: document.querySelectorAll('.meal-progress-row').length,
    hasDisclaimer: (document.querySelector('.meal-disclaimer')?.textContent || '').includes('不构成医疗'),
    sleepBanner: document.querySelector('.meal-sleep-banner')?.textContent || '',
    first: document.querySelector('.dish-card h3')?.textContent || '',
    summary: document.querySelector('.meal-summary-top')?.innerText || ''
  })`);
  check('配餐页展示每日目标、三餐与睡眠联动提示', mealInfo.cards === 3 && mealInfo.sections.join(',') === '早餐,午餐,晚餐' && mealInfo.targetKcal.length > 0 && mealInfo.targetMacros === 4 && mealInfo.summaryRows === 5 && mealInfo.hasDisclaimer && mealInfo.sleepBanner.includes('睡眠'), JSON.stringify(mealInfo));

  await browser.clickAction('meal-swap', '[data-meal="breakfast"]');
  await wait(300);
  const afterSwap = await state();
  const swappedTitle = await browser.text('.dish-card h3');
  check('换一份会更换早餐并持久化轮换', swappedTitle !== mealInfo.first && Object.values(afterSwap.nutrition.swaps || {}).some((row) => row.breakfast >= 1), `${mealInfo.first} → ${swappedTitle}`);
  check('换一份后营养小结同步更新', (await browser.text('.meal-summary-top')) !== mealInfo.summary);

  await browser.clickAction('meal-day-prev');
  await wait(200);
  check('配餐可以切换到前一天', (await browser.text('.meal-date-chip')).includes('昨天') && (await browser.eval('!!document.querySelector(".meal-today-btn")')));
  await browser.clickAction('meal-day-next');
  await wait(200);
  check('配餐可以回到今天', (await browser.text('.meal-date-chip')).includes('今天') && !(await browser.eval('!!document.querySelector(".meal-today-btn")')));

  await browser.clickAction('meal-open-dish', '[data-meal="lunch"]');
  await wait(300);
  const dishInfo = await browser.eval(`({
    open: !!document.querySelector('.sheet--dish'),
    ingredients: document.querySelectorAll('.dish-ingredients li').length,
    steps: document.querySelectorAll('.sheet--dish .steps-list li').length,
    allergens: document.querySelector('.sheet--dish .note-box--warn')?.textContent || '',
    tip: document.querySelector('.sheet--dish .note-box')?.textContent || ''
  })`);
  check('菜品详情展示换算后的食材、做法与过敏原提示', dishInfo.open && dishInfo.ingredients >= 5 && dishInfo.steps === 3 && dishInfo.allergens.includes('过敏原') && dishInfo.tip.includes('营养师提示'), JSON.stringify(dishInfo));
  await browser.clickAction('close-sheet');
  await wait(150);

  const targetBefore = await browser.text('.meal-target-kcal');
  await browser.clickAction('meal-open-settings');
  await wait(300);
  const settingsInfo = await browser.eval(`({
    open: !!document.querySelector('.sheet--nutrition'),
    dietRadios: document.querySelectorAll('input[name="nutrition-diet"]').length,
    sexRadios: document.querySelectorAll('input[name="nutrition-sex"]').length,
    age: !!document.querySelector('#nutrition-age'),
    height: !!document.querySelector('#nutrition-height'),
    activity: document.querySelectorAll('#nutrition-activity option').length
  })`);
  check('配餐设置包含偏好、性别、年龄、身高与活动水平', settingsInfo.open && settingsInfo.dietRadios === 3 && settingsInfo.sexRadios === 3 && settingsInfo.age && settingsInfo.height && settingsInfo.activity === 5, JSON.stringify(settingsInfo));
  await browser.eval('document.querySelector(\'input[name="nutrition-diet"][value="high_protein"]\').click()');
  await browser.setInput('#nutrition-age', '31');
  await browser.setInput('#nutrition-height', '172');
  await browser.eval('(() => { const s = document.querySelector("#nutrition-activity"); s.value = "moderate"; s.dispatchEvent(new Event("change", { bubbles: true })); })()');
  await browser.eval('document.querySelector(".sheet--nutrition .btn-dark").click()');
  await wait(400);
  const savedNutrition = await state();
  check('营养设置保存并持久化', savedNutrition.nutrition.diet === 'high_protein' && savedNutrition.nutrition.age === 31 && savedNutrition.nutrition.height === 172 && savedNutrition.nutrition.activity === 'moderate', JSON.stringify(savedNutrition.nutrition));
  check('目标会按活动水平重新计算', (await browser.text('.meal-target-kcal')) !== targetBefore, `${targetBefore} → ${await browser.text('.meal-target-kcal')}`);
  check('保存后配餐页显示高蛋白策略', (await browser.text('.meal-target-settings')).includes('高蛋白') && (await browser.eval('!!document.querySelector(".meal-screen")')) && !(await browser.eval('!!document.querySelector(".sheet--nutrition")')));

  await browser.clickAction('meal-open-settings');
  await wait(250);
  await browser.setInput('#nutrition-age', '8');
  await browser.eval('document.querySelector(".sheet--nutrition .btn-dark").click()');
  await wait(250);
  check('非法年龄不会保存且弹层保持打开', (await state()).nutrition.age === 31 && (await browser.eval('!!document.querySelector(".sheet--nutrition")')) && (await browser.eval('!!document.querySelector(".toast")')));
  await browser.clickAction('close-sheet');
  await browser.goto(BASE);
  await wait(300);
  await go('meal');
  const reloadedNutrition = await state();
  check('配餐设置刷新后保持', reloadedNutrition.nutrition.diet === 'high_protein' && reloadedNutrition.nutrition.age === 31 && reloadedNutrition.nutrition.activity === 'moderate');

  /* ---------- 三餐实际摄入：只按实际吃的食物估算 ---------- */
  const intakeKey = await browser.eval(`(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })()`);
  const intakeOpening = await browser.eval(`({
    rows: document.querySelectorAll('.intake-row').length,
    empty: !!document.querySelector('.intake-card--empty'),
    status: document.querySelector('.intake-card-status')?.textContent || '',
    planTitle: document.querySelector('.meal-summary-head h2')?.textContent || '',
    planRows: document.querySelectorAll('.meal-progress-row').length,
    actualRows: document.querySelectorAll('.intake-progress-row').length
  })`);
  check('配餐页将建议计划与实际摄入分开展示', intakeOpening.rows === 3 && intakeOpening.empty && intakeOpening.status.includes('尚未记录') && intakeOpening.planTitle === '今日配餐计划合计' && intakeOpening.planRows === 5 && intakeOpening.actualRows === 0, JSON.stringify(intakeOpening));

  await browser.clickAction('intake-open', '[data-meal="breakfast"]');
  await wait(280);
  const intakeSheet = await browser.eval(`({
    open: !!document.querySelector('.sheet--intake'),
    meal: document.querySelector('.sheet--intake')?.getAttribute('data-meal') || '',
    options: document.querySelectorAll('#intake-dish option').length,
    groups: document.querySelectorAll('#intake-dish optgroup').length,
    foods: document.querySelectorAll('input[name="intake-extra"]').length,
    foodGroups: document.querySelectorAll('.intake-food-group').length,
    selected: document.querySelector('#intake-dish')?.value || '',
    preview: document.querySelector('#intake-live-kcal')?.textContent || '',
    buttons: Array.from(document.querySelectorAll('.sheet--intake .sheet-actions .btn')).map((el) => el.textContent.trim())
  })`);
  check('实际摄入窗口提供主餐、份量与 18 种常见额外食物', intakeSheet.open && intakeSheet.meal === 'breakfast' && intakeSheet.options === 28 && intakeSheet.groups === 3 && intakeSheet.foods === 18 && intakeSheet.foodGroups === 4 && intakeSheet.selected === 'none' && intakeSheet.preview === '0' && intakeSheet.buttons.includes('保存实际摄入') && intakeSheet.buttons.includes('取消'), JSON.stringify(intakeSheet));

  await browser.eval('document.querySelector(".sheet--intake .btn-dark").click()');
  await wait(220);
  check('未选择任何食物时不会保存空摄入记录', !(await state()).intakeLogs?.[intakeKey] && (await browser.eval('!!document.querySelector(".sheet--intake")')) && (await browser.text('.toast')).includes('请选择实际吃的主餐'), await browser.text('.toast'));

  await browser.eval(`(() => { const s = document.querySelector('#intake-dish'); s.value = 'oat_blueberry_bowl'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await browser.setInput('#intake-servings', '1.5');
  await browser.setInput('input[name="intake-extra"][data-food="egg"]', '2');
  await browser.setInput('input[name="intake-extra"][data-food="milk"]', '1');
  await wait(200);
  const intakeLive = await browser.eval(`({
    kcal: document.querySelector('#intake-live-kcal')?.textContent || '',
    macros: document.querySelector('#intake-live-macros')?.textContent || '',
    items: document.querySelector('#intake-live-items')?.textContent || '',
    flag: document.querySelector('#intake-live-flag')?.textContent || ''
  })`);
  check('实际摄入窗口会按所选主餐与额外食物实时估算', intakeLive.kcal === '1,004' && intakeLive.macros.includes('64.1 g') && intakeLive.items.includes('鸡蛋 2 份') && intakeLive.items.includes('牛奶 1 份') && intakeLive.flag === '已选择食物', JSON.stringify(intakeLive));

  await browser.eval('document.querySelector(".sheet--intake .btn-dark").click()');
  await wait(380);
  const afterBreakfastLog = await state();
  const savedBreakfastIntake = afterBreakfastLog.intakeLogs?.[intakeKey]?.breakfast;
  check('早餐实际摄入只保存实际选择的主餐与额外食物', savedBreakfastIntake && savedBreakfastIntake.mainDishId === 'oat_blueberry_bowl' && savedBreakfastIntake.servings === 1.5 && savedBreakfastIntake.extras.egg === 2 && savedBreakfastIntake.extras.milk === 1 && Object.keys(savedBreakfastIntake.extras).length === 2, JSON.stringify(savedBreakfastIntake));
  const intakeAfterBreakfast = await browser.eval(`({
    status: document.querySelector('.intake-card-status')?.textContent || '',
    top: document.querySelector('.intake-card-top')?.innerText || '',
    rows: document.querySelectorAll('.intake-progress-row').length,
    logs: document.querySelectorAll('.intake-log-list li').length,
    advice: document.querySelector('.intake-advice')?.innerText || '',
    breakfastRow: document.querySelector('.intake-row[data-meal="breakfast"]')?.innerText || '',
    planRows: document.querySelectorAll('.meal-progress-row').length
  })`);
  check('早餐实际摄入统计按实际食物更新且不冒充计划', intakeAfterBreakfast.status.includes('1 / 3') && intakeAfterBreakfast.top.includes('1,004') && intakeAfterBreakfast.top.includes('仅汇总已记录餐次') && intakeAfterBreakfast.rows === 5 && intakeAfterBreakfast.logs === 1 && intakeAfterBreakfast.breakfastRow.includes('鸡蛋 2 份') && intakeAfterBreakfast.breakfastRow.includes('1,004') && intakeAfterBreakfast.planRows === 5 && intakeAfterBreakfast.advice.includes('只包含已记录餐次') && intakeAfterBreakfast.advice.includes('暂不判断'), JSON.stringify(intakeAfterBreakfast));

  await browser.clickAction('intake-open', '[data-meal="lunch"]');
  await wait(250);
  await browser.setInput('input[name="intake-extra"][data-food="rice"]', '0.5');
  await browser.setInput('input[name="intake-extra"][data-food="vegetables"]', '1');
  await wait(180);
  const lunchPreview = await browser.text('#intake-live-kcal');
  await browser.eval('document.querySelector(".sheet--intake .btn-dark").click()');
  await wait(360);
  const intakeAfterLunch = await browser.eval(`({
    status: document.querySelector('.intake-card-status')?.textContent || '',
    top: document.querySelector('.intake-card-top')?.innerText || '',
    advice: document.querySelector('.intake-advice')?.innerText || '',
    lunchRow: document.querySelector('.intake-row[data-meal="lunch"]')?.innerText || ''
  })`);
  const savedLunchIntake = (await state()).intakeLogs?.[intakeKey]?.lunch;
  check('可以只记录额外食物，并在未满三餐时只汇总已记录餐次', lunchPreview === '158' && savedLunchIntake && savedLunchIntake.mainDishId === 'none' && savedLunchIntake.extras.rice === 0.5 && savedLunchIntake.extras.vegetables === 1 && intakeAfterLunch.status.includes('2 / 3') && intakeAfterLunch.top.includes('1,162') && intakeAfterLunch.advice.includes('2 / 3 餐') && !intakeAfterLunch.advice.includes('三餐合计比目标') && intakeAfterLunch.lunchRow.includes('米饭 0.5 份'), JSON.stringify({ lunchPreview, savedLunchIntake, intakeAfterLunch }));

  await browser.clickAction('intake-open', '[data-meal="dinner"]');
  await wait(250);
  await browser.eval(`(() => { const s = document.querySelector('#intake-dish'); s.value = 'oat_blueberry_bowl'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await wait(150);
  await browser.eval('document.querySelector(".sheet--intake .btn-dark").click()');
  await wait(380);
  const intakeAfterDinner = await browser.eval(`({
    sheetOpen: !!document.querySelector('.sheet--intake'),
    status: document.querySelector('.intake-card-status')?.textContent || '',
    top: document.querySelector('.intake-card-top')?.innerText || '',
    rows: document.querySelectorAll('.intake-progress-row').length,
    logs: document.querySelectorAll('.intake-log-list li').length,
    advice: document.querySelector('.intake-advice')?.innerText || '',
    toast: document.querySelector('.toast')?.innerText || ''
  })`);
  check('三餐实际摄入齐全后才给出与目标对照的分析', !intakeAfterDinner.sheetOpen && intakeAfterDinner.status === '三餐已记录' && intakeAfterDinner.top.includes('1,647') && intakeAfterDinner.rows === 5 && intakeAfterDinner.logs === 3 && intakeAfterDinner.advice.includes('三餐') && !intakeAfterDinner.advice.includes('暂不判断') && intakeAfterDinner.toast.includes('齐全'), JSON.stringify(intakeAfterDinner));

  await browser.goto(BASE);
  await wait(300);
  await go('meal');
  const intakeReloaded = await browser.eval(`({
    status: document.querySelector('.intake-card-status')?.textContent || '',
    top: document.querySelector('.intake-card-top')?.innerText || '',
    logs: document.querySelectorAll('.intake-log-list li').length,
    breakfastRow: document.querySelector('.intake-row[data-meal="breakfast"]')?.innerText || ''
  })`);
  check('实际摄入记录刷新后保持', intakeReloaded.status === '三餐已记录' && intakeReloaded.top.includes('1,647') && intakeReloaded.logs === 3 && intakeReloaded.breakfastRow.includes('燕麦蓝莓酸奶碗配水煮蛋'), JSON.stringify(intakeReloaded));
  await browser.clickAction('intake-open', '[data-meal="lunch"]');
  await wait(250);
  const intakeEditButtons = await browser.eval(`Array.from(document.querySelectorAll('.sheet--intake .sheet-actions .btn')).map((el) => el.textContent.trim())`);
  check('已有实际摄入时窗口提供修改与清除入口', intakeEditButtons.includes('清除记录') && intakeEditButtons.includes('保存修改'), JSON.stringify(intakeEditButtons));
  await browser.clickAction('intake-clear');
  await wait(350);
  const intakeAfterClear = await browser.eval(`({
    sheetOpen: !!document.querySelector('.sheet--intake'),
    status: document.querySelector('.intake-card-status')?.textContent || '',
    logs: document.querySelectorAll('.intake-log-list li').length,
    advice: document.querySelector('.intake-advice')?.innerText || '',
    lunchRow: document.querySelector('.intake-row[data-meal="lunch"]')?.innerText || '',
    toast: document.querySelector('.toast')?.innerText || ''
  })`);
  const afterClearState = await state();
  check('清除单餐实际摄入后恢复未记录并重新统计', !intakeAfterClear.sheetOpen && intakeAfterClear.status.includes('2 / 3') && intakeAfterClear.logs === 2 && intakeAfterClear.lunchRow.includes('未记录') && intakeAfterClear.advice.includes('暂不判断') && intakeAfterClear.toast.includes('已清除') && afterClearState.intakeLogs?.[intakeKey]?.lunch === undefined, JSON.stringify(intakeAfterClear));

  /* ---------- 我的与设置 ---------- */
  await go('me');
  await shot('mobile-me.png');
  const soundBefore = (await state()).settings.sound;
  await browser.clickAction('toggle-setting', '[data-key="sound"]');
  check('提示音开关生效并持久化', (await state()).settings.sound === !soundBefore);
  await browser.clickAction('toggle-setting', '[data-key="sound"]');
  await browser.clickAction('open-about');
  check('关于弹层可打开', (await browser.text('.sheet--about')).includes('健康提示'));
  await browser.clickAction('close-sheet');

  /* ---------- 四步个性化测评 ---------- */
  await browser.clickAction('open-onboarding');
  check('测评第一步为选择目标', (await browser.eval('document.querySelectorAll(".goal-card").length')) === 4);
  await shot('mobile-onboarding-goal.png');
  await browser.clickAction('ob-pick', '[data-field="goal"][data-value="relax"]');
  await browser.clickAction('ob-next');
  check('第二步为水平与频率', (await browser.eval('document.querySelectorAll(".level-option").length')) === 3 && (await browser.eval('document.querySelectorAll(".freq-chip").length')) === 5);
  await browser.clickAction('ob-pick', '[data-field="level"][data-value="beginner"]');
  await browser.clickAction('ob-pick', '[data-field="frequency"][data-value="3"]');
  await browser.clickAction('ob-next');
  check('第三步为时长与场地', (await browser.eval('document.querySelectorAll(".duration-chip").length')) === 5 && (await browser.eval('document.querySelectorAll(".place-card").length')) === 4);
  await browser.clickAction('ob-pick', '[data-field="duration"][data-value="15"]');
  await browser.clickAction('ob-pick', '[data-field="place"][data-value="home_equip"]');
  await browser.clickAction('ob-next');
  check('第四步为部位与个人信息', (await browser.eval('document.querySelectorAll(".focus-chip").length')) === 6);
  await browser.clickAction('ob-focus', '[data-value="肩颈"]');
  await browser.clickAction('ob-focus', '[data-value="核心"]');
  await browser.setInput('#ob-name', '<b>小燃</b>');
  await browser.setInput('#ob-weight', '61.8');
  await shot('mobile-onboarding-focus.png');
  await browser.clickAction('ob-next');
  await wait(350);
  check('生成专属计划完成页出现', (await browser.eval('!!document.querySelector(".ob-screen--done")')));
  const updated = await state();
  check('新档案已保存', updated.profile.goal === 'relax' && updated.profile.frequency === 3 && updated.profile.duration === 15 && updated.profile.place === 'home_equip');
  check('重点部位多选生效', updated.profile.focus.includes('肩颈') && updated.profile.focus.includes('核心'));
  check('训练历史不会因重新测评丢失', updated.history.length === 11);
  check('重新测评会取消今日手动自选', updated.customToday === null);
  await shot('mobile-onboarding-done.png');
  await browser.clickAction('ob-finish-goto');
  await wait(250);
  check('完成测评后首页已更新', (await browser.eval('!!document.querySelector(".home-screen")')));
  const relaxHero = await browser.text('.hero-title');
  check('新推荐符合舒缓目标', /舒缓|肩颈|睡前/.test(relaxHero), relaxHero);
  const nameSafety = await browser.eval(`(() => {
    const h = document.querySelector('.home-head h1');
    return {
      text: h.textContent,
      injected: Array.from(h.querySelectorAll('b')).some((el) => el.textContent.includes('小燃')),
      scripts: document.querySelectorAll('#app script').length
    };
  })()`);
  check('无脚本注入风险（HTML 被转义）', !nameSafety.injected && nameSafety.scripts === 0, JSON.stringify(nameSafety));
  check('首页展示转义后的用户名', nameSafety.text.includes('<b>小燃</b>'), nameSafety.text);

  /* ---------- 恢复体验数据 ---------- */
  await go('me');
  await browser.clickAction('confirm-reset');
  const resetConfirmText = await browser.text('.sheet--confirm-reset');
  check('恢复数据确认弹层出现并说明会清除哪些数据', resetConfirmText.includes('恢复体验数据') && resetConfirmText.includes('实际摄入') && resetConfirmText.includes('城市天气'));
  await browser.clickAction('reset-data');
  await wait(250);
  const reset = await state();
  check('恢复体验数据后回到初始档案并清空实际摄入与天气', reset.profile.goal === 'fatloss' && reset.profile.name === '阿跃' && reset.history.length === 10 && reset.sleepLogs && Object.keys(reset.sleepLogs).length >= 7 && reset.intakeLogs && Object.keys(reset.intakeLogs).length === 0 && reset.weather && reset.weather.cityId === 'beijing' && reset.weather.snapshot === null, JSON.stringify({ intake: reset.intakeLogs, weather: reset.weather }));
  check('恢复后回到首页', (await browser.eval('!!document.querySelector(".home-screen")')));

  /* ---------- 睡眠质量与训练 / 配餐联动 ---------- */
  await browser.eval(`(() => {
    const s = JSON.parse(localStorage.getItem('dongke.state.v1'));
    s.profile.frequency = 6;
    localStorage.setItem('dongke.state.v1', JSON.stringify(s));
  })()`);
  await browser.goto(BASE);
  await wait(250);
  check('测试日为训练日且默认睡眠评分不干扰计划', (await browser.text('.hero-tag')).includes('今日推荐') && !(await browser.text('.hero-title')).includes('睡前舒缓'), await browser.text('.hero-title'));

  await browser.clickAction('sleep-open');
  await wait(300);
  const sleepUI = await browser.eval(`({
    open: !!document.querySelector('.sheet--sleep'),
    bars: document.querySelectorAll('.sleep-bar').length,
    quality: document.querySelectorAll('.sleep-quality-option').length,
    factors: document.querySelectorAll('.sleep-factor-option').length,
    effects: document.querySelectorAll('.sleep-effect-card').length,
    range: !!document.querySelector('#sleep-hours-input'),
    saved: (document.querySelector('.sheet--sleep .btn-dark')?.textContent || '').includes('保存睡眠')
  })`);
  check('睡眠质量窗口展示 7 天趋势、评分与训练配餐联动', sleepUI.open && sleepUI.bars === 7 && sleepUI.quality === 5 && sleepUI.factors === 8 && sleepUI.effects === 2 && sleepUI.range && sleepUI.saved, JSON.stringify(sleepUI));

  await browser.setInput('#sleep-hours-input', '5.5');
  await browser.eval('document.querySelector(\'input[name="sleep-quality"][value="2"]\').click()');
  await browser.eval('Array.from(document.querySelectorAll(\'input[name="sleep-factor"]\')).find((x) => x.value === "精神压力").click()');
  await wait(180);
  const sleepPreview = await browser.eval(`({
    score: document.querySelector('#sleep-live-score')?.textContent || '',
    grade: document.querySelector('#sleep-live-grade')?.textContent || '',
    hours: document.querySelector('#sleep-hours-output')?.textContent || ''
  })`);
  check('睡眠窗口会实时计算评分与分级', sleepPreview.score === '35' && sleepPreview.grade === '需要恢复' && sleepPreview.hours.includes('5.5'), JSON.stringify(sleepPreview));

  await browser.eval('document.querySelector(".sheet--sleep .btn-dark").click()');
  await wait(450);
  const savedSleep = await state();
  const sleepDate = new Date();
  const sleepTodayKey = sleepDate.getFullYear() + '-' + String(sleepDate.getMonth() + 1).padStart(2, '0') + '-' + String(sleepDate.getDate()).padStart(2, '0');
  const todaySleep = (savedSleep.sleepLogs || {})[sleepTodayKey];
  check('睡眠记录保存到本机并带因素', todaySleep && todaySleep.hours === 5.5 && todaySleep.quality === 2 && todaySleep.factors.includes('精神压力'), JSON.stringify(todaySleep));
  check('睡眠不足后今日训练自动切换为舒缓恢复', (await browser.text('.hero-tag')).includes('睡眠恢复') && (await browser.text('.hero-title')).includes('睡前舒缓') && (await browser.text('.sleep-card')).includes('需要恢复') && (await browser.text('.sleep-card')).includes('以舒缓恢复为主'));

  await browser.goto(BASE);
  await wait(250);
  check('睡眠记录刷新后保持并继续影响训练', (await browser.text('.hero-tag')).includes('睡眠恢复') && (await browser.text('.hero-title')).includes('睡前舒缓'));

  await go('meal');
  check('睡眠不足会显示配餐提醒并加入饮食建议', (await browser.text('.meal-sleep-banner')).includes('需要恢复') && (await browser.text('.meal-summary-advice')).includes('高糖高脂'), await browser.text('.meal-sleep-banner'));
  await browser.click('.meal-sleep-banner');
  await wait(220);
  await browser.clickAction('sleep-go', '[data-tab="home"]');
  await wait(220);
  check('睡眠窗口可跳转到今日训练', (await browser.eval('!!document.querySelector(".home-screen")')) && !(await browser.eval('!!document.querySelector(".sheet--sleep")')));
  await go('me');
  await browser.clickAction('confirm-reset');
  await browser.clickAction('reset-data');
  await wait(250);

  /* ---------- 城市选择、实时天气与室内 / 室外运动建议 ---------- */
  await go('me');
  const meWeatherLink = await browser.eval(`(() => { const el = document.querySelector('.settings-card [data-action="weather-open"]'); return el ? el.innerText : ''; })()`);
  check('“我的”中提供城市与天气入口', meWeatherLink.includes('城市与天气') && meWeatherLink.includes('实时天气'), meWeatherLink);
  await go('home');
  const defaultWeather = await browser.eval(`({ strip: document.querySelector('.weather-strip')?.innerText || '', state: JSON.parse(localStorage.getItem('dongke.state.v1')).weather })`);
  check('首页提供城市天气入口并默认从北京开始', defaultWeather.strip.includes('城市与天气') && defaultWeather.strip.includes('选择城市') && defaultWeather.state.cityId === 'beijing' && defaultWeather.state.snapshot === null, JSON.stringify(defaultWeather));

  await browser.eval(`(() => {
    window.__origWeatherFetch = window.fetch;
    window.__weatherRequests = [];
    window.__weatherMode = 'success';
    window.fetch = async (url, opts) => {
      const u = String(url);
      if (u.includes('api.open-meteo.com')) {
        window.__weatherRequests.push(u);
        if (window.__weatherMode === 'fail') throw new TypeError('mock weather network down');
        const sh = u.includes('latitude=31.2304');
        const payload = sh ? {
          current: { time: '2026-12-31T09:00', temperature_2m: 22.4, relative_humidity_2m: 58, apparent_temperature: 23.1, is_day: 1, precipitation: 0, weather_code: 0, wind_speed_10m: 8.6 },
          daily: { weather_code: [0], temperature_2m_max: [25.2], temperature_2m_min: [16.8], precipitation_probability_max: [10] }
        } : {
          current: { time: '2026-12-31T09:00', temperature_2m: -0.3, relative_humidity_2m: 36, apparent_temperature: -6.7, is_day: 1, precipitation: 0, weather_code: 3, wind_speed_10m: 19.9 },
          daily: { weather_code: [3], temperature_2m_max: [2.4], temperature_2m_min: [-7.1], precipitation_probability_max: [10] }
        };
        return new Response(JSON.stringify(payload), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return window.__origWeatherFetch(url, opts);
    };
  })()`);
  await browser.clickAction('weather-open');
  await wait(650);
  const weatherUI = await browser.eval(`({
    open: !!document.querySelector('.sheet--weather'),
    city: document.querySelector('.weather-hero-copy h2')?.textContent || '',
    temp: document.querySelector('.weather-hero-temp b')?.textContent || '',
    meta: document.querySelector('.weather-hero-copy > p:last-child')?.textContent || '',
    metrics: document.querySelectorAll('.weather-metrics > div').length,
    adviceTitle: document.querySelector('.weather-advice h3')?.textContent || '',
    adviceChip: document.querySelector('.weather-advice-chip')?.textContent || '',
    adviceReason: document.querySelector('.weather-advice-reason')?.textContent || '',
    actions: document.querySelectorAll('.weather-advice-actions .btn').length,
    groups: document.querySelectorAll('.weather-city-group').length,
    cities: document.querySelectorAll('.weather-city').length,
    active: document.querySelector('.weather-city.is-active')?.textContent.trim() || '',
    count: document.querySelector('#weather-city-count')?.textContent || '',
    requests: window.__weatherRequests.length,
    url: window.__weatherRequests[0] || '',
    footnote: document.querySelector('.weather-footnote')?.innerText || '',
    error: !!document.querySelector('.weather-status--error'),
    loading: !!document.querySelector('.weather-status--loading')
  })`);
  check('城市天气窗口展示城市、实时天气与五项指标', weatherUI.open && weatherUI.city === '北京' && weatherUI.temp === '-0.3°' && weatherUI.meta.includes('阴') && weatherUI.meta.includes('体感 -6.7°') && weatherUI.metrics === 5 && weatherUI.groups === 8 && weatherUI.cities === 40 && weatherUI.active === '北京' && weatherUI.count === '共 40 个城市' && !weatherUI.error && !weatherUI.loading && weatherUI.footnote.includes('Open-Meteo'), JSON.stringify(weatherUI));
  check('打开天气窗口会按所选城市坐标请求 Open-Meteo', weatherUI.requests === 1 && weatherUI.url.includes('latitude=39.9042') && weatherUI.url.includes('longitude=116.4074') && weatherUI.url.includes('current=temperature_2m') && weatherUI.url.includes('precipitation_probability_max') && weatherUI.url.includes('timezone=auto'), weatherUI.url);
  check('天气窗口会自动推荐室内训练并给出原因', weatherUI.adviceTitle === '今天更建议室内训练' && weatherUI.adviceChip === '室内训练' && weatherUI.adviceReason.includes('体感约 -6.7°C') && weatherUI.actions === 2, JSON.stringify({ title: weatherUI.adviceTitle, chip: weatherUI.adviceChip, reason: weatherUI.adviceReason }));

  await browser.setInput('#weather-city-search', '华东');
  await wait(160);
  const weatherEast = await browser.eval(`({ count: document.querySelector('#weather-city-count')?.textContent || '', cities: Array.from(document.querySelectorAll('.weather-city')).map((el) => el.textContent.trim()) })`);
  check('城市列表支持按地区搜索', weatherEast.count === '找到 10 个城市' && weatherEast.cities.length === 10 && weatherEast.cities.includes('上海') && weatherEast.cities.includes('青岛'), JSON.stringify(weatherEast));
  await browser.setInput('#weather-city-search', '不存在');
  await wait(160);
  const weatherNoMatch = await browser.eval(`({ empty: document.querySelector('.weather-empty')?.innerText || '', count: document.querySelector('#weather-city-count')?.textContent || '' })`);
  check('没有匹配城市时显示空状态', weatherNoMatch.empty.includes('没有找到匹配的城市') && weatherNoMatch.count === '找到 0 个城市', JSON.stringify(weatherNoMatch));
  await browser.clickAction('weather-search-clear');
  await wait(160);
  const weatherSearchCleared = await browser.eval(`({ value: document.querySelector('#weather-city-search')?.value || '', cities: document.querySelectorAll('.weather-city').length, count: document.querySelector('#weather-city-count')?.textContent || '' })`);
  check('清空城市搜索会恢复完整城市列表', weatherSearchCleared.value === '' && weatherSearchCleared.cities === 40 && weatherSearchCleared.count === '共 40 个城市', JSON.stringify(weatherSearchCleared));

  await browser.setInput('#weather-city-search', '上海');
  await wait(150);
  await browser.clickAction('weather-city', '[data-city="shanghai"]');
  await wait(750);
  const weatherShanghai = await browser.eval(`({
    city: document.querySelector('.weather-hero-copy h2')?.textContent || '',
    temp: document.querySelector('.weather-hero-temp b')?.textContent || '',
    adviceTitle: document.querySelector('.weather-advice h3')?.textContent || '',
    adviceChip: document.querySelector('.weather-advice-chip')?.textContent || '',
    active: document.querySelector('.weather-city.is-active')?.textContent.trim() || '',
    requests: window.__weatherRequests.length,
    url: window.__weatherRequests.at(-1) || '',
    searchValue: document.querySelector('#weather-city-search')?.value || '',
    scrollTop: document.querySelector('.sheet--weather .sheet-scroll')?.scrollTop || 0,
    error: !!document.querySelector('.weather-status--error'),
    state: JSON.parse(localStorage.getItem('dongke.state.v1')).weather
  })`);
  check('切换城市后重新获取当地天气并改为推荐室外运动', weatherShanghai.city === '上海' && weatherShanghai.temp === '22.4°' && weatherShanghai.adviceTitle === '今天适合到户外动一动' && weatherShanghai.adviceChip === '室外运动' && weatherShanghai.active === '上海' && weatherShanghai.requests === 2 && weatherShanghai.url.includes('latitude=31.2304') && weatherShanghai.url.includes('longitude=121.4737') && weatherShanghai.searchValue === '' && weatherShanghai.scrollTop === 0 && !weatherShanghai.error && weatherShanghai.state.cityId === 'shanghai' && weatherShanghai.state.snapshot.temperature === 22.4 && weatherShanghai.state.snapshot.weatherCode === 0 && Date.parse(weatherShanghai.state.fetchedAt) > 0, JSON.stringify(weatherShanghai));

  await browser.eval("window.__weatherMode = 'fail'");
  await browser.clickAction('weather-refresh');
  await wait(600);
  const weatherFailed = await browser.eval(`({
    errorText: document.querySelector('.weather-status--error')?.innerText || '',
    temp: document.querySelector('.weather-hero-temp b')?.textContent || '',
    adviceChip: document.querySelector('.weather-advice-chip')?.textContent || '',
    requests: window.__weatherRequests.length,
    disabled: !!document.querySelector('.weather-refresh-btn')?.disabled,
    retry: !!document.querySelector('.weather-inline-btn'),
    state: JSON.parse(localStorage.getItem('dongke.state.v1')).weather
  })`);
  check('刷新失败时保留上次天气快照并提供重试', weatherFailed.errorText.includes('天气服务暂时没有响应') && weatherFailed.temp === '22.4°' && weatherFailed.adviceChip === '室外运动' && weatherFailed.requests === 3 && !weatherFailed.disabled && weatherFailed.retry && weatherFailed.state.cityId === 'shanghai' && weatherFailed.state.snapshot.temperature === 22.4, JSON.stringify(weatherFailed));
  await browser.eval("window.__weatherMode = 'success'");
  await browser.clickAction('weather-refresh');
  await wait(700);
  const weatherRetried = await browser.eval(`({
    error: !!document.querySelector('.weather-status--error'),
    loading: !!document.querySelector('.weather-status--loading'),
    requests: window.__weatherRequests.length,
    temp: document.querySelector('.weather-hero-temp b')?.textContent || '',
    adviceChip: document.querySelector('.weather-advice-chip')?.textContent || '',
    fetchedAt: JSON.parse(localStorage.getItem('dongke.state.v1')).weather.fetchedAt
  })`);
  check('点击重试后恢复实时天气并清除错误', !weatherRetried.error && !weatherRetried.loading && weatherRetried.requests === 4 && weatherRetried.temp === '22.4°' && weatherRetried.adviceChip === '室外运动' && Date.parse(weatherRetried.fetchedAt) > Date.now() - 2 * 60 * 1000, JSON.stringify(weatherRetried));

  await browser.click('.sheet--weather .sheet-actions [data-action="close-sheet"]');
  await wait(300);
  const weatherHomeStrip = await browser.eval(`({ strip: document.querySelector('.weather-strip')?.innerText || '', tip: document.querySelector('.weather-strip-rec')?.textContent || '', state: JSON.parse(localStorage.getItem('dongke.state.v1')).weather })`);
  check('关闭天气窗口后首页显示城市、温度与室外运动建议', weatherHomeStrip.strip.includes('上海') && weatherHomeStrip.strip.includes('晴') && weatherHomeStrip.strip.includes('22.4°') && weatherHomeStrip.strip.includes('室外运动') && weatherHomeStrip.state.cityId === 'shanghai' && weatherHomeStrip.state.snapshot.weatherCode === 0, JSON.stringify(weatherHomeStrip));

  await browser.goto(BASE);
  await wait(350);
  const weatherReloaded = await browser.eval(`({ strip: document.querySelector('.weather-strip')?.innerText || '', state: JSON.parse(localStorage.getItem('dongke.state.v1')).weather })`);
  check('刷新应用后仍保留城市与天气快照', weatherReloaded.strip.includes('上海') && weatherReloaded.strip.includes('22.4°') && weatherReloaded.strip.includes('室外运动') && weatherReloaded.state.cityId === 'shanghai' && weatherReloaded.state.snapshot.temperature === 22.4, JSON.stringify(weatherReloaded));
  await browser.clickAction('weather-open');
  await wait(450);
  const weatherCached = await browser.eval(`({ city: document.querySelector('.weather-hero-copy h2')?.textContent || '', temp: document.querySelector('.weather-hero-temp b')?.textContent || '', chip: document.querySelector('.weather-advice-chip')?.textContent || '', error: !!document.querySelector('.weather-status--error') })`);
  check('30 分钟内的缓存天气打开即可直接使用', weatherCached.city === '上海' && weatherCached.temp === '22.4°' && weatherCached.chip === '室外运动' && !weatherCached.error, JSON.stringify(weatherCached));
  await browser.clickAction('weather-go');
  await wait(250);
  check('天气窗口可直接跳转到今日训练', (await browser.eval('!!document.querySelector(".home-screen")')) && !(await browser.eval('!!document.querySelector(".sheet--weather")')));

  /* ---------- 切回桌面尺寸检查 ---------- */
  await browser.viewport(1440, 1000, { dsf: 1, mobile: false });
  await browser.goto(BASE);
  await browser.eval('document.activeElement && document.activeElement.blur && document.activeElement.blur()');
  await shot('desktop-home.png');
  check('桌面端展示手机外框与品牌区', (await browser.eval('getComputedStyle(document.querySelector(".side-panel")).display')) !== 'none');
  check('桌面端无横向溢出', (await browser.eval('document.documentElement.scrollWidth <= innerWidth')));

  check('页面没有未捕获脚本异常', browser.errors.length === 0, browser.errors.join('\n'));
  check('控制台没有错误日志', browser.consoleErrors.length === 0, browser.consoleErrors.join('\n'));

  console.log(`通过 ${results.length} 项端到端断言`);
  results.forEach((r) => console.log('  ✓ ' + r));
  fs.writeFileSync(path.resolve('tests', 'e2e-result.json'), JSON.stringify({ passed: results.length, results, at: new Date().toISOString() }, null, 2));
} catch (err) {
  console.error('E2E 失败：', err.message);
  try { await shot('e2e-failure.png'); } catch { /* ignore */ }
  console.error('最近通过：', results.slice(-6));
  console.error('页面异常：', browser.errors, browser.consoleErrors);
  process.exitCode = 1;
} finally {
  await browser.close();
}
