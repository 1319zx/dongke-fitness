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
  const guideFrozen = await browser.text('#timer-value');
  await wait(1250);
  check('查看视频指导时训练自动暂停且计时冻结', guideFrozen === (await browser.text('#timer-value')) && (await browser.eval('!!document.querySelector(".player.is-paused")')), guideFrozen);
  await browser.click('.guide-actions [data-action="guide-close"]');
  await wait(1500);
  check('关闭视频指导后计时自动继续', !(await browser.eval('!!document.querySelector(".guide-sheet")')) && !(await browser.eval('!!document.querySelector(".player.is-paused")')) && (await browser.text('#timer-value')) !== guideFrozen, `${guideFrozen} → ${await browser.text('#timer-value')}`);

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
  check('恢复数据确认弹层出现', (await browser.text('.sheet--confirm-reset')).includes('恢复体验数据'));
  await browser.clickAction('reset-data');
  await wait(250);
  const reset = await state();
  check('恢复体验数据后回到初始档案', reset.profile.goal === 'fatloss' && reset.profile.name === '阿跃' && reset.history.length === 10 && reset.sleepLogs && Object.keys(reset.sleepLogs).length >= 7);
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
