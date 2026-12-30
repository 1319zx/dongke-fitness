/* 响应式与溢出检查：覆盖小屏手机、主流手机与常见桌面窗口尺寸。 */
import { attachBrowser, sleep } from './cdp.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const browser = await attachBrowser(Number(process.env.CDP_PORT || 9340));
const results = [];
const check = (name, condition, detail = '') => {
  if (!condition) throw new Error(`断言失败：${name}${detail ? ' — ' + detail : ''}`);
  results.push(name);
};
const wait = (ms) => sleep(ms);
const go = async (tab) => { await browser.clickAction('go-tab', `[data-tab="${tab}"]`); await wait(140); };

try {
  await browser.goto(BASE);
  await browser.eval('localStorage.clear()');
  await browser.goto(BASE);

  for (const [w, h] of [[320, 700], [360, 780], [375, 812], [390, 844], [430, 932]]) {
    await browser.viewport(w, h, { dsf: 1, mobile: true });
    await browser.goto(BASE);
    await blurActive();
    const tag = `${w}×${h}`;
    let dims = await browser.eval('({ sw: document.documentElement.scrollWidth, iw: innerWidth, vw: document.querySelector("#view").scrollWidth, cw: document.querySelector("#view").clientWidth, tab: document.querySelector(".tabbar").getBoundingClientRect().toJSON() })');
    check(`手机端首页无横向溢出 ${tag}`, dims.sw <= w && dims.vw <= dims.cw + 1 && dims.tab.right <= w + 1 && dims.tab.left >= -1, JSON.stringify(dims));
    const tabFit = await browser.eval(`Array.from(document.querySelectorAll('.tab-btn')).map((el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width, label: el.innerText.trim() }; })`);
    check(`五项底部导航完整显示 ${tag}`, tabFit.length === 5 && tabFit.every((r) => r.left >= -1 && r.right <= w + 1 && r.width >= 38), JSON.stringify(tabFit));
    for (const tab of ['plan', 'meal', 'records', 'me']) {
      await go(tab);
      dims = await browser.eval('({ sw: document.documentElement.scrollWidth, vw: document.querySelector("#view").scrollWidth, cw: document.querySelector("#view").clientWidth })');
      check(`手机端 ${tab} 页无横向溢出 ${tag}`, dims.sw <= w && dims.vw <= dims.cw + 1, JSON.stringify(dims));
    }
    await browser.clickAction('open-onboarding');
    await wait(220);
    const ob = await browser.eval(`(() => {
      const screen = document.querySelector('.ob-screen').getBoundingClientRect();
      const footer = document.querySelector('.ob-footer').getBoundingClientRect();
      const btn = document.querySelector('.ob-next-btn').getBoundingClientRect();
      const cards = Array.from(document.querySelectorAll('.goal-card')).map((el) => el.getBoundingClientRect());
      return { screenW: screen.width, screenH: screen.height, footerBottom: footer.bottom, btnRight: btn.right, btnLeft: btn.left, cardOverflow: cards.some((r) => r.right > screen.right + 1 || r.left < screen.left - 1), scrollW: document.querySelector('.ob-screen').scrollWidth, innerW: innerWidth };
    })()`);
    check(`测评页适配窄屏且按钮可见 ${tag}`, ob.screenW === w && ob.footerBottom <= h + 1 && ob.btnRight <= w + 1 && ob.btnLeft >= -1 && !ob.cardOverflow && ob.scrollW <= ob.innerW + 1, JSON.stringify(ob));
    await browser.clickAction('ob-back');
    await wait(120);
  }

  for (const [w, h] of [[320, 700], [390, 844]]) {
    await browser.viewport(w, h, { dsf: 1, mobile: true });
    await browser.goto(BASE);
    await blurActive();
    await browser.clickAction('start-today');
    await wait(350);
    await browser.clickAction('player-guide');
    await wait(700);
    const guide = await browser.eval(`(() => {
      const sheet = document.querySelector('.guide-sheet').getBoundingClientRect();
      const btn = document.querySelector('.guide-actions .btn').getBoundingClientRect();
      const videoBox = document.querySelector('.guide-video-box').getBoundingClientRect();
      const video = document.querySelector('video.guide-video');
      const title = document.querySelector('.guide-hero-copy h2').getBoundingClientRect();
      const audio = document.querySelector('.guide-audio')?.getBoundingClientRect();
      const audioToggle = document.querySelector('.guide-audio-toggle')?.getBoundingClientRect();
      return {
        sheetTop: sheet.top, sheetLeft: sheet.left, sheetRight: sheet.right, sheetW: sheet.width,
        btnBottom: btn.bottom, btnRight: btn.right, docSw: document.documentElement.scrollWidth,
        steps: document.querySelectorAll('.guide-steps li').length,
        videoBoxW: videoBox.width, videoBoxRight: videoBox.right,
        videoReady: video ? video.readyState : 0, videoW: video ? video.videoWidth : 0,
        videoH: video ? video.videoHeight : 0, videoError: video && video.error ? video.error.code : 0,
        titleRight: title.right, titleLeft: title.left,
        audioPanel: !!audio, audioW: audio ? audio.width : 0, audioRight: audio ? audio.right : 9999, audioLeft: audio ? audio.left : -9999,
        audioToggleRight: audioToggle ? audioToggle.right : 9999, audioState: document.querySelector('.guide-audio')?.getAttribute('data-audio-state') || '',
        audioStateText: document.querySelector('#guide-audio-state')?.textContent || ''
      };
    })()`);
    check(`视频指导层与语音讲解适配窄屏且继续按钮可见 ${w}×${h}`, guide.sheetTop >= -1 && guide.sheetLeft >= -1 && guide.sheetRight <= w + 1 && guide.btnBottom <= h + 1 && guide.btnRight <= w + 1 && guide.docSw <= w && guide.steps === 3 && guide.videoBoxW >= 190 && guide.videoBoxRight <= w + 1 && guide.videoReady >= 2 && guide.videoW === 480 && guide.videoH === 640 && guide.videoError === 0 && guide.titleRight <= w + 1 && guide.audioPanel && guide.audioW >= 280 && guide.audioLeft >= -1 && guide.audioRight <= w + 1 && guide.audioToggleRight <= w + 1 && guide.audioStateText.length > 0, JSON.stringify(guide));
    await browser.click('.guide-actions [data-action="guide-close"]');
    await wait(200);
  }

  for (const [w, h] of [[320, 700], [360, 780], [390, 844]]) {
    await browser.viewport(w, h, { dsf: 1, mobile: true });
    await browser.goto(BASE);
    await blurActive();
    await go('meal');
    await wait(220);
    const meal = await browser.eval(`(() => {
      const cards = Array.from(document.querySelectorAll('.dish-card')).map((el) => el.getBoundingClientRect());
      const buttons = Array.from(document.querySelectorAll('.dish-btn')).map((el) => el.getBoundingClientRect());
      const target = document.querySelector('.meal-target-card').getBoundingClientRect();
      const settings = document.querySelector('.meal-settings-btn').getBoundingClientRect();
      const intakeRows = Array.from(document.querySelectorAll('.intake-row')).map((el) => el.getBoundingClientRect());
      const intakeCard = document.querySelector('.intake-card').getBoundingClientRect();
      return {
        cards: cards.length, buttons: buttons.length,
        cardRightMax: Math.max(...cards.map((r) => r.right)), cardWMin: Math.min(...cards.map((r) => r.width)),
        buttonRightMax: Math.max(...buttons.map((r) => r.right)),
        targetRight: target.right, settingsRight: settings.right,
        sw: document.documentElement.scrollWidth, iw: innerWidth,
        vw: document.querySelector('#view').scrollWidth, cw: document.querySelector('#view').clientWidth,
        sections: Array.from(document.querySelectorAll('.meal-section h2')).map((el) => el.textContent),
        intakeRows: intakeRows.length, intakeRowsRightMax: Math.max(...intakeRows.map((r) => r.right)), intakeCardRight: intakeCard.right
      };
    })()`);
    check(`配餐页三张餐卡、操作按钮与实际摄入入口适配窄屏 ${w}×${h}`, meal.cards === 3 && meal.buttons === 6 && meal.sections.join(',') === '早餐,午餐,晚餐' && meal.sw <= w && meal.vw <= meal.cw + 1 && meal.cardRightMax <= w + 1 && meal.buttonRightMax <= w + 1 && meal.cardWMin >= w - 50 && meal.targetRight <= w + 1 && meal.settingsRight <= w + 1 && meal.intakeRows === 3 && meal.intakeRowsRightMax <= w + 1 && meal.intakeCardRight <= w + 1, JSON.stringify(meal));
  }

  for (const [w, h] of [[320, 700], [390, 844]]) {
    await browser.viewport(w, h, { dsf: 1, mobile: true });
    await browser.goto(BASE);
    await blurActive();
    const homeSleep = await browser.eval(`(() => {
      const card = document.querySelector('.sleep-card').getBoundingClientRect();
      return { left: card.left, right: card.right, sw: document.documentElement.scrollWidth, iw: innerWidth, title: document.querySelector('.sleep-card h3')?.textContent || '' };
    })()`);
    check(`首页睡眠卡适配窄屏 ${w}×${h}`, homeSleep.title === '睡眠质量' && homeSleep.left >= -1 && homeSleep.right <= w + 1 && homeSleep.sw <= w, JSON.stringify(homeSleep));
    await browser.clickAction('sleep-open');
    await wait(320);
    const sleepSheet = await browser.eval(`(() => {
      const sheet = document.querySelector('.sheet--sleep').getBoundingClientRect();
      const scroll = document.querySelector('.sheet--sleep .sheet-scroll');
      const save = document.querySelector('.sheet--sleep .btn-dark').getBoundingClientRect();
      const barRects = Array.from(document.querySelectorAll('.sleep-bar')).map((el) => el.getBoundingClientRect());
      const qualityRects = Array.from(document.querySelectorAll('.sleep-quality-option')).map((el) => el.getBoundingClientRect());
      const factorRects = Array.from(document.querySelectorAll('.sleep-factor-option')).map((el) => el.getBoundingClientRect());
      return {
        top: sheet.top, left: sheet.left, right: sheet.right,
        saveRight: save.right, saveBottom: save.bottom,
        bars: barRects.length, quality: qualityRects.length, factors: factorRects.length,
        maxRight: Math.max(...barRects.map((r) => r.right), ...qualityRects.map((r) => r.right), ...factorRects.map((r) => r.right)),
        scrollW: scroll.scrollWidth, clientW: scroll.clientWidth,
        sw: document.documentElement.scrollWidth, iw: innerWidth
      };
    })()`);
    check(`睡眠质量窗口适配窄屏且保存按钮可见 ${w}×${h}`, sleepSheet.top >= -1 && sleepSheet.left >= -1 && sleepSheet.right <= w + 1 && sleepSheet.saveRight <= w + 1 && sleepSheet.saveBottom <= h + 1 && sleepSheet.bars === 7 && sleepSheet.quality === 5 && sleepSheet.factors === 8 && sleepSheet.maxRight <= w + 1 && sleepSheet.scrollW <= sleepSheet.clientW + 1 && sleepSheet.sw <= w, JSON.stringify(sleepSheet));
    await browser.click('.sheet--sleep .sheet-actions .btn-ghost');
    await wait(160);
  }

  /* 注入一份缓存天气与三餐实际摄入，检查新窗口在窄屏下的布局（不发起网络请求）。 */
  await browser.viewport(390, 844, { dsf: 1, mobile: true });
  await browser.goto(BASE);
  await browser.eval(`(() => {
    const s = JSON.parse(localStorage.getItem('dongke.state.v1') || 'null');
    if (!s) return;
    const d = new Date();
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    s.weather = {
      cityId: 'shanghai',
      snapshot: { temperature: 22.4, apparent: 23.1, humidity: 58, windSpeed: 8.6, precipitation: 0, weatherCode: 0, isDay: true, maxTemp: 25.2, minTemp: 16.8, rainChance: 10, observedAt: '2026-12-31T09:00' },
      fetchedAt: new Date().toISOString()
    };
    s.intakeLogs = {};
    s.intakeLogs[key] = {
      breakfast: { mainDishId: 'oat_blueberry_bowl', servings: 1.5, extras: { egg: 2, milk: 1 } },
      lunch: { mainDishId: 'none', servings: 0, extras: { rice: 0.5, vegetables: 1 } },
      dinner: { mainDishId: 'none', servings: 0, extras: { tofu: 1, sweet_potato: 1, vegetables: 1 } }
    };
    localStorage.setItem('dongke.state.v1', JSON.stringify(s));
  })()`);

  for (const [w, h] of [[320, 700], [390, 844]]) {
    await browser.viewport(w, h, { dsf: 1, mobile: true });
    await browser.goto(BASE);
    await blurActive();
    const homeWeather = await browser.eval(`(() => {
      const strip = document.querySelector('.weather-strip').getBoundingClientRect();
      const rec = document.querySelector('.weather-strip-rec').getBoundingClientRect();
      return { left: strip.left, right: strip.right, recRight: rec.right, text: document.querySelector('.weather-strip').innerText.replace(/\\s+/g, ' '), sw: document.documentElement.scrollWidth, iw: innerWidth };
    })()`);
    check(`首页天气条适配窄屏 ${w}×${h}`, homeWeather.left >= -1 && homeWeather.right <= w + 1 && homeWeather.recRight <= w + 1 && homeWeather.text.includes('上海') && homeWeather.text.includes('室外运动') && homeWeather.sw <= w, JSON.stringify(homeWeather));

    await browser.clickAction('weather-open');
    await wait(480);
    const weatherSheet = await browser.eval(`(() => {
      const sheet = document.querySelector('.sheet--weather').getBoundingClientRect();
      const closeBtn = document.querySelector('.sheet--weather .sheet-actions .btn').getBoundingClientRect();
      const hero = document.querySelector('.weather-hero').getBoundingClientRect();
      const temp = document.querySelector('.weather-hero-temp').getBoundingClientRect();
      const metrics = document.querySelector('.weather-metrics').getBoundingClientRect();
      const advice = document.querySelector('.weather-advice').getBoundingClientRect();
      const adviceBtns = Array.from(document.querySelectorAll('.weather-advice-actions .btn')).map((el) => el.getBoundingClientRect());
      const cityBtns = Array.from(document.querySelectorAll('.weather-city')).map((el) => el.getBoundingClientRect());
      const search = document.querySelector('.weather-search').getBoundingClientRect();
      const scroll = document.querySelector('.sheet--weather .sheet-scroll');
      return {
        open: !!document.querySelector('.sheet--weather'),
        top: sheet.top, left: sheet.left, right: sheet.right,
        closeRight: closeBtn.right, closeBottom: closeBtn.bottom,
        heroRight: hero.right, tempLeft: temp.left, tempRight: temp.right,
        metricsLeft: metrics.left, metricsRight: metrics.right,
        adviceLeft: advice.left, adviceRight: advice.right,
        adviceBtnsRightMax: Math.max(...adviceBtns.map((r) => r.right)),
        cities: cityBtns.length, citiesRightMax: Math.max(...cityBtns.map((r) => r.right)),
        searchLeft: search.left, searchRight: search.right,
        scrollW: scroll.scrollWidth, clientW: scroll.clientWidth, sw: document.documentElement.scrollWidth, iw: innerWidth,
        city: document.querySelector('.weather-hero-copy h2')?.textContent || '',
        chip: document.querySelector('.weather-advice-chip')?.textContent || ''
      };
    })()`);
    check(`城市天气窗口适配窄屏且关闭按钮可见 ${w}×${h}`, weatherSheet.open && weatherSheet.top >= -1 && weatherSheet.left >= -1 && weatherSheet.right <= w + 1 && weatherSheet.closeRight <= w + 1 && weatherSheet.closeBottom <= h + 1 && weatherSheet.heroRight <= w + 1 && weatherSheet.tempLeft >= -1 && weatherSheet.tempRight <= w + 1 && weatherSheet.metricsLeft >= -1 && weatherSheet.metricsRight <= w + 1 && weatherSheet.adviceLeft >= -1 && weatherSheet.adviceRight <= w + 1 && weatherSheet.adviceBtnsRightMax <= w + 1 && weatherSheet.cities === 40 && weatherSheet.citiesRightMax <= w + 1 && weatherSheet.searchLeft >= -1 && weatherSheet.searchRight <= w + 1 && weatherSheet.scrollW <= weatherSheet.clientW + 1 && weatherSheet.sw <= w && weatherSheet.city === '上海' && weatherSheet.chip === '室外运动', JSON.stringify(weatherSheet));
    await browser.click('.sheet--weather .sheet-actions [data-action="close-sheet"]');
    await wait(220);

    await go('meal');
    await wait(220);
    const intakeCard = await browser.eval(`(() => {
      const card = document.querySelector('.intake-card').getBoundingClientRect();
      const rows = Array.from(document.querySelectorAll('.intake-row')).map((el) => el.getBoundingClientRect());
      return {
        cardLeft: card.left, cardRight: card.right,
        rows: rows.length, rowsRightMax: Math.max(...rows.map((r) => r.right)),
        status: document.querySelector('.intake-card-status')?.textContent || '',
        progress: document.querySelectorAll('.intake-progress-row').length,
        logs: document.querySelectorAll('.intake-log-list li').length,
        sw: document.documentElement.scrollWidth, vw: document.querySelector('#view').scrollWidth, cw: document.querySelector('#view').clientWidth
      };
    })()`);
    check(`配餐页实际摄入统计卡适配窄屏 ${w}×${h}`, intakeCard.cardLeft >= -1 && intakeCard.cardRight <= w + 1 && intakeCard.rows === 3 && intakeCard.rowsRightMax <= w + 1 && intakeCard.status === '三餐已记录' && intakeCard.progress === 5 && intakeCard.logs === 3 && intakeCard.sw <= w && intakeCard.vw <= intakeCard.cw + 1, JSON.stringify(intakeCard));

    await browser.clickAction('intake-open', '[data-meal="breakfast"]');
    await wait(320);
    const intakeSheet = await browser.eval(`(() => {
      const sheet = document.querySelector('.sheet--intake').getBoundingClientRect();
      const closeBtn = document.querySelector('.sheet--intake .sheet-close').getBoundingClientRect();
      const save = document.querySelector('.sheet--intake .btn-dark').getBoundingClientRect();
      const scroll = document.querySelector('.sheet--intake .sheet-scroll');
      const select = document.querySelector('#intake-dish').getBoundingClientRect();
      const steppers = Array.from(document.querySelectorAll('.intake-food-row .intake-stepper')).map((el) => el.getBoundingClientRect());
      const foods = Array.from(document.querySelectorAll('.intake-food-row')).map((el) => el.getBoundingClientRect());
      const live = document.querySelector('.intake-live').getBoundingClientRect();
      return {
        open: !!document.querySelector('.sheet--intake'),
        top: sheet.top, left: sheet.left, right: sheet.right,
        closeRight: closeBtn.right, saveRight: save.right, saveBottom: save.bottom,
        scrollW: scroll.scrollWidth, clientW: scroll.clientWidth,
        selectLeft: select.left, selectRight: select.right,
        steppers: steppers.length, steppersRightMax: Math.max(...steppers.map((r) => r.right)),
        foods: foods.length, foodsRightMax: Math.max(...foods.map((r) => r.right)),
        liveLeft: live.left, liveRight: live.right, liveTop: live.top,
        preview: document.querySelector('#intake-live-kcal')?.textContent || '',
        sw: document.documentElement.scrollWidth, iw: innerWidth
      };
    })()`);
    check(`实际摄入记录窗口适配窄屏且保存按钮可见 ${w}×${h}`, intakeSheet.open && intakeSheet.top >= -1 && intakeSheet.left >= -1 && intakeSheet.right <= w + 1 && intakeSheet.closeRight <= w + 1 && intakeSheet.saveRight <= w + 1 && intakeSheet.saveBottom <= h + 1 && intakeSheet.scrollW <= intakeSheet.clientW + 1 && intakeSheet.selectLeft >= -1 && intakeSheet.selectRight <= w + 1 && intakeSheet.steppers === 18 && intakeSheet.steppersRightMax <= w + 1 && intakeSheet.foods === 18 && intakeSheet.foodsRightMax <= w + 1 && intakeSheet.liveLeft >= -1 && intakeSheet.liveRight <= w + 1 && intakeSheet.preview === '1,004' && intakeSheet.sw <= w, JSON.stringify(intakeSheet));
    await browser.click('.sheet--intake .sheet-close');
    await wait(200);
  }

  for (const [w, h] of [[1280, 720], [1366, 768], [1440, 900], [1440, 1000], [1920, 1080]]) {
    await browser.viewport(w, h, { dsf: 1, mobile: false });
    await browser.goto(BASE);
    await blurActive();
    const tag = `${w}×${h}`;
    const info = await browser.eval(`(() => {
      const phone = document.querySelector('.phone-shell').getBoundingClientRect();
      const side = document.querySelector('.side-panel');
      const h1 = document.querySelector('.side-copy h1')?.getBoundingClientRect();
      const points = document.querySelector('.side-points')?.getBoundingClientRect();
      const hit = document.elementFromPoint(${Math.round(w / 2)}, ${Math.round(h / 2)});
      return {
        phone: { top: phone.top, bottom: phone.bottom, left: phone.left, right: phone.right, width: phone.width },
        sideDisplay: getComputedStyle(side).display,
        h1: h1 ? { top: h1.top, bottom: h1.bottom, left: h1.left, right: h1.right } : null,
        points: points ? { top: points.top, bottom: points.bottom } : null,
        sw: document.documentElement.scrollWidth, iw: innerWidth,
        bodyH: document.documentElement.scrollHeight, ih: innerHeight,
        hit: hit ? hit.className : null
      };
    })()`);
    check(`桌面端手机框完整可见 ${tag}`, info.phone.top >= -1 && info.phone.bottom <= h + 1 && info.phone.left >= 0 && info.phone.right <= w + 1, JSON.stringify(info.phone));
    check(`桌面端无横向滚动 ${tag}`, info.sw <= w, `${info.sw} > ${w}`);
    check(`桌面端品牌区展示完整 ${tag}`, info.sideDisplay !== 'none' && info.h1 && info.h1.top >= 0 && info.h1.right <= info.phone.left, JSON.stringify({ sideDisplay: info.sideDisplay, h1: info.h1, phoneLeft: info.phone.left }));
    if (w <= 1440) check(`桌面端页面无需纵向滚动 ${tag}`, info.bodyH <= h + 1, `${info.bodyH} > ${h}`);
    if (w === 1366) await browser.screenshot('screenshots/_responsive-1366x768.png');
    if (w === 1920) await browser.screenshot('screenshots/_responsive-1920x1080.png');
  }

  await browser.viewport(320, 700, { dsf: 2, mobile: true });
  await browser.goto(BASE);
  await blurActive();
  await browser.screenshot('screenshots/_responsive-320x700.png');
  check('响应式检查期间没有脚本异常', browser.errors.length === 0, browser.errors.join('\n'));
  console.log(`通过 ${results.length} 项响应式检查`);
} catch (err) {
  console.error('响应式检查失败：', err.message);
  console.error('最近通过：', results.slice(-5));
  process.exitCode = 1;
} finally {
  await browser.close();
}

async function blurActive() {
  await browser.eval('document.activeElement && document.activeElement.blur && document.activeElement.blur()');
}
