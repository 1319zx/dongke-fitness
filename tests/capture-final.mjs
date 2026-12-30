/* 生成 README 与交付预览用的干净截图（无 Toast、无测试脚本注入、无焦点环）。
 * 前置：9340 端口已运行无界面 Edge，4173 端口已运行本地预览服务。
 */
import path from 'node:path';
import { attachBrowser, sleep } from './cdp.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const browser = await attachBrowser(Number(process.env.CDP_PORT || 9340));
const blur = () => browser.eval('document.activeElement && document.activeElement.blur && document.activeElement.blur()');
const shot = async (name) => {
  await blur();
  await sleep(90);
  return browser.screenshot(path.resolve('screenshots', name));
};
const settle = () => sleep(320);
async function fresh() {
  await browser.goto(BASE);
  await browser.eval('localStorage.clear()');
  await browser.goto(BASE);
  await sleep(280);
}
async function waitForWeather() {
  for (let i = 0; i < 50; i++) {
    const s = await browser.eval(`({ loading: !!document.querySelector('.weather-status--loading'), ready: !!document.querySelector('.weather-hero-temp'), error: !!document.querySelector('.weather-status--error') })`);
    if (s.ready || s.error || (!s.loading && i >= 4)) return s;
    await sleep(200);
  }
  return { loading: false, ready: false, error: true, timeout: true };
}
async function injectIntakeLogs() {
  await browser.eval(`(() => {
    const s = JSON.parse(localStorage.getItem('dongke.state.v1'));
    const d = new Date();
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    s.intakeLogs = {};
    s.intakeLogs[key] = {
      breakfast: { mainDishId: 'oat_blueberry_bowl', servings: 1.5, extras: { egg: 2, milk: 1 } },
      lunch: { mainDishId: 'none', servings: 0, extras: { rice: 0.5, vegetables: 1 } },
      dinner: { mainDishId: 'none', servings: 0, extras: { tofu: 1, sweet_potato: 1, vegetables: 1 } }
    };
    localStorage.setItem('dongke.state.v1', JSON.stringify(s));
  })()`);
  await browser.goto(BASE);
  await settle();
}

try {
  /* ---------- 移动端 ---------- */
  await browser.viewport(390, 844, { dsf: 2, mobile: true });
  await fresh();

  /* ---------- 城市与实时天气（优先真实 Open-Meteo 数据，失败时回退缓存示例） ---------- */
  await browser.clickAction('weather-open');
  let weatherState = await waitForWeather();
  if (!weatherState.ready) {
    await browser.eval(`(() => {
      const s = JSON.parse(localStorage.getItem('dongke.state.v1'));
      s.weather = {
        cityId: 'beijing',
        snapshot: { temperature: 1.8, apparent: -1.2, humidity: 42, windSpeed: 12, precipitation: 0, weatherCode: 2, isDay: true, maxTemp: 5, minTemp: -4, rainChance: 10, observedAt: '2026-12-31T09:00' },
        fetchedAt: new Date().toISOString()
      };
      localStorage.setItem('dongke.state.v1', JSON.stringify(s));
    })()`);
    await browser.goto(BASE);
    await settle();
    await browser.clickAction('weather-open');
    weatherState = await waitForWeather();
    console.log('实时天气请求失败，截图改用缓存示例：', JSON.stringify(weatherState));
  }
  await blur();
  await shot('mobile-weather.png');
  await browser.eval(`(() => {
    const sc = document.querySelector('.sheet--weather .sheet-scroll');
    const el = document.querySelector('.weather-cities');
    if (sc && el) sc.scrollTop += el.getBoundingClientRect().top - sc.getBoundingClientRect().top - 14;
  })()`);
  await settle();
  await blur();
  await shot('mobile-weather-cities.png');
  await browser.click('.sheet--weather .sheet-actions [data-action="close-sheet"]');
  await settle();
  await browser.eval('document.querySelector("#view").scrollTop = 0');
  await settle();

  await browser.eval(`(() => {
    const s = JSON.parse(localStorage.getItem('dongke.state.v1'));
    s.profile.frequency = 6;
    localStorage.setItem('dongke.state.v1', JSON.stringify(s));
  })()`);
  await browser.goto(BASE);
  await settle();
  await blur();
  await shot('mobile-home.png');
  await browser.scrollView(620);
  await shot('mobile-home-2.png');
  await blur();
  await injectIntakeLogs();

  /* ---------- 睡眠质量窗口 ---------- */
  await browser.clickAction('sleep-open');
  await settle();
  await blur();
  await shot('mobile-sleep.png');
  await browser.eval('document.querySelector(".sheet--sleep .sheet-scroll").scrollTop = 600');
  await settle();
  await blur();
  await shot('mobile-sleep-form.png');
  await browser.clickAction('close-sheet');

  await browser.clickAction('go-tab', '[data-tab="plan"]');
  await settle();
  await blur();
  await shot('mobile-plan.png');
  await browser.scrollView(560);
  await shot('mobile-plan-2.png');

  await browser.clickAction('set-plan-mode', '[data-mode="library"]');
  await settle();
  await blur();
  await shot('mobile-library.png');
  await browser.clickAction('open-course', '[data-id="glute_legs_basic"]');
  await settle();
  await shot('mobile-course-sheet.png');
  await browser.clickAction('open-exercise', '');
  await settle();
  await blur();
  await shot('mobile-exercise-sheet.png');
  await browser.clickAction('close-sheet');
  await browser.clickAction('close-sheet');

  /* ---------- 科学配餐 ---------- */
  await browser.clickAction('go-tab', '[data-tab="meal"]');
  await settle();
  await blur();
  await shot('mobile-meal.png');
  await browser.eval(`(() => {
    const sc = document.querySelector('#view');
    const el = document.querySelector('.intake-card');
    if (sc && el) sc.scrollTop += el.getBoundingClientRect().top - sc.getBoundingClientRect().top - 14;
  })()`);
  await settle();
  await blur();
  await shot('mobile-meal-2.png');
  await browser.scrollView(0);
  await browser.clickAction('intake-open', '[data-meal="breakfast"]');
  await settle();
  await blur();
  await shot('mobile-intake-form.png');
  await browser.eval(`(() => {
    const sc = document.querySelector('.sheet--intake .sheet-scroll');
    const el = document.querySelector('.intake-live');
    if (sc && el) {
      const top = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
      sc.scrollTop = top - sc.clientHeight + el.offsetHeight + 70;
    }
  })()`);
  await settle();
  await blur();
  await shot('mobile-intake-food.png');
  await browser.click('.sheet--intake .sheet-close');
  await settle();
  await browser.clickAction('meal-open-dish', '[data-meal="breakfast"]');
  await settle();
  await shot('mobile-meal-dish.png');
  await browser.clickAction('close-sheet');
  await browser.clickAction('meal-open-settings');
  await settle();
  await blur();
  await shot('mobile-meal-settings.png');
  await browser.clickAction('close-sheet');

  /* ---------- 睡眠不足联动：训练降档与配餐提示 ---------- */
  await browser.eval(`(() => {
    const s = JSON.parse(localStorage.getItem('dongke.state.v1'));
    s.profile.frequency = 6;
    localStorage.setItem('dongke.state.v1', JSON.stringify(s));
  })()`);
  await browser.goto(BASE);
  await settle();
  await browser.clickAction('sleep-open');
  await settle();
  await browser.setInput('#sleep-hours-input', '5.5');
  await browser.eval('document.querySelector(\'input[name="sleep-quality"][value="2"]\').click()');
  await browser.eval('Array.from(document.querySelectorAll(\'input[name="sleep-factor"]\')).find((x) => x.value === "精神压力").click()');
  await browser.eval('document.querySelector(".sheet--sleep .btn-dark").click()');
  await settle();
  await blur();
  await shot('mobile-sleep-recovery.png');
  await browser.clickAction('go-tab', '[data-tab="meal"]');
  await settle();
  await blur();
  await shot('mobile-meal-sleep.png');
  await fresh();

  await browser.clickAction('go-tab', '[data-tab="records"]');
  await settle();
  await blur();
  await shot('mobile-records.png');
  await browser.scrollView(640);
  await shot('mobile-records-2.png');

  await browser.clickAction('go-tab', '[data-tab="me"]');
  await settle();
  await blur();
  await shot('mobile-me.png');
  await browser.scrollView(610);
  await shot('mobile-me-2.png');

  /* ---------- 跟练播放器（默认今日推荐） ---------- */
  await fresh();
  await browser.clickAction('start-today');
  await sleep(1400);
  await blur();
  await shot('mobile-player.png');
  await browser.clickAction('player-guide');
  await settle();
  await shot('mobile-action-guide.png');
  await browser.eval(`(() => {
    const sc = document.querySelector('.guide-scroll');
    const el = document.querySelector('.guide-audio');
    if (sc && el) {
      const top = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
      sc.scrollTop = Math.max(0, top - 150);
    }
  })()`);
  await settle();
  await blur();
  await shot('mobile-guide-audio.png');

  /* ---------- 四步测评与生成结果 ---------- */
  await fresh();
  await browser.clickAction('go-tab', '[data-tab="me"]');
  await settle();
  await browser.clickAction('open-onboarding');
  await settle();
  await blur();
  await shot('mobile-onboarding-goal.png');
  await browser.clickAction('ob-next');
  await settle();
  await browser.clickAction('ob-pick', '[data-field="level"][data-value="beginner"]');
  await settle();
  await blur();
  await shot('mobile-onboarding-level.png');
  await browser.clickAction('ob-next');
  await settle();
  await browser.clickAction('ob-pick', '[data-field="duration"][data-value="20"]');
  await browser.clickAction('ob-pick', '[data-field="place"][data-value="home_equip"]');
  await settle();
  await browser.eval('document.querySelector("#ob-scroll").scrollTop = 340');
  await settle();
  await blur();
  await shot('mobile-onboarding-time.png');
  await browser.clickAction('ob-next');
  await settle();
  await browser.clickAction('ob-focus', '[data-value="核心"]');
  await browser.clickAction('ob-focus', '[data-value="臀腿"]');
  await browser.setInput('#ob-name', '林小跃');
  await browser.setInput('#ob-weight', '60.5');
  await settle();
  await blur();
  await shot('mobile-onboarding-focus.png');
  await browser.clickAction('ob-next');
  await sleep(420);
  await blur();
  await shot('mobile-onboarding-done.png');
  await browser.clickAction('ob-finish-goto');
  await settle();
  await sleep(2600);
  await blur();
  await shot('mobile-home-personalized.png');

  /* ---------- 桌面端 ---------- */
  await browser.viewport(1440, 1000, { dsf: 1, mobile: false });
  await fresh();
  await browser.eval('window.scrollTo(0,0)');
  await blur();
  await sleep(550);
  await shot('desktop-home.png');

  console.log('已生成最终截图：', 'desktop-home, mobile-home, mobile-weather, mobile-weather-cities, mobile-intake-form, mobile-intake-food, mobile-sleep, mobile-sleep-form, mobile-plan, mobile-library, mobile-course-sheet, mobile-exercise-sheet, mobile-meal, mobile-meal-2, mobile-meal-dish, mobile-meal-settings, mobile-sleep-recovery, mobile-meal-sleep, mobile-records, mobile-me, mobile-player, mobile-action-guide, mobile-guide-audio, onboarding x5, personalized home');
  console.log('页面异常：', browser.errors, browser.consoleErrors);
} finally {
  await browser.close();
}
