/* 动刻 DONGKE · 应用交互层
 * 无框架、无外部依赖；数据仅保存在当前浏览器的 localStorage 中。
 */
(function () {
  'use strict';

  var D = window.DK_DATA;
  var E = window.DK_ENGINE;
  var EX = D.EXERCISES;
  var STORE_KEY = 'dongke.state.v1';
  var APP_VERSION = '1.4.0';
  var DAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var WEEK_SHORT = ['一', '二', '三', '四', '五', '六', '日'];
  var WEEK_EN = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  var GOAL_KEYS = ['fatloss', 'muscle', 'endurance', 'relax'];
  var LEVEL_TITLES = ['初醒新星', '元气选手', '节奏达人', '自律健将', '动刻铁粉'];
  var PLACE_THEME = { home: 'lime', home_equip: 'violet', gym: 'amber', outdoor: 'sky' };
  var EX_CATEGORY_LABELS = { warmup: '动态热身', cardio: '燃脂有氧', strength: '力量训练', core: '核心训练', stretch: '拉伸放松' };
  var INTENSITY_LABELS = { 1: '低强度', 2: '中等强度', 3: '高强度' };
  var SLEEP_QUALITY_EMOJI = ['😣', '😕', '🙂', '😊', '😴'];

  var DEFAULT_PROFILE = {
    name: '阿跃', goal: 'fatloss', level: 'beginner', frequency: 4,
    duration: 20, place: 'home', focus: ['全身'], weight: 62.6
  };
  var DEFAULT_NUTRITION = {
    diet: 'balanced', sex: 'unspecified', age: 28, height: 168, activity: 'auto', swaps: {}
  };

  /* ------------------------------------------------------------------ *
   *  图标（24 × 24 线性图标，统一使用 currentColor）
   * ------------------------------------------------------------------ */
  var ICONS = {
    home: '<path d="M3.5 10.8 12 3.6l8.5 7.2"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-6h5v6"/>',
    dumbbell: '<path d="M7 8v8M4 10v4M17 8v8M20 10v4M7 12h10"/>',
    chart: '<path d="M4 19v-7M9.3 19V5M14.6 19v-6M20 19V8"/><path d="M3 21h18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.2 3.6-6.5 8-6.5s7.2 2.3 8 6.5"/>',
    flame: '<path d="M12 3c1 3.8 5.5 5.6 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.3 1-3.6 2.2-4.7.2 2 1.2 2.8 2.1 3.1C10.2 8.6 10.8 5.5 12 3Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    signal: '<path d="M4 20v-4M9.3 20V12M14.6 20V8M20 20V4"/><path d="M3 20h18"/>',
    sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.5-4M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4M20 20v-5h-5"/>',
    arrowRight: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    chevronLeft: '<path d="m15 5-7 7 7 7"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    play: '<path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="4"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 13v4M8.5 20.5h7M9.5 17h5v3.5h-5z"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    soundOff: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m16 9 5 5M21 9l-5 5"/>',
    vibrate: '<rect x="8" y="4" width="8" height="16" rx="2.2"/><path d="M4.5 9v6M2 10.5v3M19.5 9v6M22 10.5v3"/>',
    scale: '<rect x="3" y="4" width="18" height="17" rx="4"/><path d="M8 9a5.2 5.2 0 0 1 8 0"/><path d="m12 11 1.6-3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.4v.2"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    heart: '<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 7.7 7.5 9 4.3-1.3 7.5-4.4 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    bolt: '<path d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6z"/>',
    leaf: '<path d="M5 19c0-8 5-14 14-14 0 9-5 14-12 14"/><path d="M4 21c3-6 7-9 12-11"/>',
    drop: '<path d="M12 3c3 4 6 7 6 10.5a6 6 0 0 1-12 0C6 10 9 7 12 3z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    run: '<circle cx="15.5" cy="4.8" r="2.1"/><path d="m8 20 3.5-5 .8-5 3.7 2 3.2-1M11.5 9.5 7 9l-2.5 2M12.3 10l-2.8 5 4.2 2.4.8 2.6"/>',
    jump: '<circle cx="12" cy="4.5" r="2.1"/><path d="M12 7.5v5M12 9 6.5 7M12 9l5.5-2M12 12.5 8 20M12 12.5l4 7.5"/>',
    squat: '<circle cx="13.5" cy="4.8" r="2.1"/><path d="M13 7.5v5l4.5 1.5M11 12.5l-4 2.5 4 5M12.5 12.5l5 3"/>',
    lunge: '<circle cx="11" cy="4.5" r="2.1"/><path d="M11 7.5v6M11 9.5l-4 3M11 9.5l5 1M11 13.5l-4 3-2 3.5M11 13.5l5 2 1 5"/>',
    pushup: '<circle cx="6" cy="9" r="2.1"/><path d="M8 10.5 13 12h5M13 12l2 5M18 12v5M4 19.5h17"/>',
    core: '<circle cx="15.5" cy="6" r="2.2"/><path d="M14 9 9 12l-4 1M9 12l4 4 5-2M13 16l-3 4"/>',
    plank: '<circle cx="5.5" cy="10" r="2.1"/><path d="M7.5 11.5 14 13h5M14 13v5M5 20h15"/>',
    yoga: '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v5M12 10 7 12l-3 3.5M12 10l5 2 3 3.5M12 13l-4 4 4-1 4 1z"/>',
    stretch: '<circle cx="12" cy="4.5" r="2.1"/><path d="M12 7v6M12 9 6 7M12 9l6-2M12 13l-3 7M12 13l3 7"/>',
    boxing: '<path d="M7 3h6a3 3 0 0 1 3 3v3H7z"/><path d="M7 9h9v4a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4zM16 8h2a2 2 0 0 1 0 4h-2M9 13l-1 7h5l1-6"/>',
    flag: '<path d="M5 21V4M5 5h11l-2.5 3.5L16 12H5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5V21M8.5 7.5H16M8.5 11.5H16"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2 2 0 1 1-2 2"/>',
    meal: '<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M8 8c0-2 1.1-2.1 1.1-4M12 8c0-2 1.1-2.1 1.1-4M16 8c0-2 1.1-2.1 1.1-4"/><path d="M7 20h10"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    sleep: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/><path d="M15 7h4l-4 5h4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    cloud: '<path d="M7 18h10.2a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.4 4.3 4.3 0 0 0 7 18z"/>',
    rain: '<path d="M7 15h10.2a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 6.4 4.3 4.3 0 0 0 7 15z"/><path d="m8.5 18-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/>',
    snow: '<path d="M7 14h10.2a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 5.4 4.3 4.3 0 0 0 7 14z"/><path d="M8 18v3M6.5 19.5h3M15 18v3M13.5 19.5h3"/>',
    storm: '<path d="M7 13h10.2a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 4.4 4.3 4.3 0 0 0 7 13z"/><path d="m12.6 13-2.2 4h3l-1.8 4.5"/>',
    fog: '<path d="M7 12h10.2a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 3.4 4.3 4.3 0 0 0 7 12z"/><path d="M4 15h16M6 18.5h12M8.5 22h7"/>'
  };

  function icon(name, size, cls) {
    var s = size || 20;
    return '<svg class="ico ' + (cls || '') + '" width="' + s + '" height="' + s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICONS[name] || ICONS.sparkle) + '</svg>';
  }

  function brandMark(size) {
    var s = size || 32;
    return '<svg class="brand-mark" width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true">' +
      '<rect width="40" height="40" rx="12" fill="#D7F76B"/>' +
      '<path d="M12 11h8c6 0 10 3.6 10 9s-4 9-10 9h-8z" fill="none" stroke="#10251E" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="m19.5 16 5.5 4-5.5 4z" fill="#10251E"/></svg>';
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function round1(n) {
    return Math.round(Number(n) * 10) / 10;
  }

  /* ------------------------------------------------------------------ *
   *  日期与小工具
   * ------------------------------------------------------------------ */
  function nowDate() {
    var n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }

  function todayKey() {
    return E.toDateKey(nowDate());
  }

  function parseKey(key) {
    var parts = String(key).split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function dateCN(date) {
    return (date.getMonth() + 1) + '月' + date.getDate() + '日 · ' + DAY_NAMES[date.getDay()];
  }

  function monthDay(date) {
    return (date.getMonth() + 1) + '月' + date.getDate() + '日';
  }

  function dotDate(date) {
    return (date.getMonth() + 1) + '.' + pad2(date.getDate());
  }

  function greetingFor(date) {
    var h = new Date().getHours();
    if (h < 5) return '夜深了';
    if (h < 9) return '早上好';
    if (h < 12) return '上午好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  function localISO(date) {
    var d = date || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' +
      pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }

  function formatClock(totalSeconds) {
    var s = Math.max(0, Math.ceil(totalSeconds));
    return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
  }

  function durationLabel(seconds) {
    if (seconds < 60) return Math.max(1, Math.round(seconds)) + ' 秒';
    return Math.max(1, Math.round(seconds / 60)) + ' 分钟';
  }

  function timeOfISO(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function equipmentName(eq) {
    return D.EQUIPMENT_LABELS[eq] || '无需器械';
  }

  function exerciseCategoryLabel(cat) {
    return EX_CATEGORY_LABELS[cat] || '训练';
  }

  function uniqueValues(list) {
    var out = [];
    list.forEach(function (v) { if (out.indexOf(v) < 0) out.push(v); });
    return out;
  }

  /* ------------------------------------------------------------------ *
   *  本地状态：首次打开带有可体验的演示档案，可在「我的」中恢复
   * ------------------------------------------------------------------ */
  function buildSeedHistory() {
    var seeds = [
      { offset: -1, id: 'core_stability', time: '19:40' },
      { offset: -2, id: 'fat_burn_no_jump', time: '19:10' },
      { offset: -3, id: 'shoulder_relief', time: '20:15' },
      { offset: -5, id: 'glute_legs_basic', time: '18:50' },
      { offset: -6, id: 'hiit_blast', time: '19:30' },
      { offset: -8, id: 'sleep_stretch', time: '21:40' },
      { offset: -9, id: 'upper_dumbbell', time: '19:20' },
      { offset: -11, id: 'morning_activation', time: '07:30' },
      { offset: -12, id: 'fat_burn_no_jump', time: '19:05' },
      { offset: -14, id: 'core_stability', time: '20:10' }
    ];
    var today = nowDate();
    return seeds.map(function (seed, index) {
      var course = D.COURSES.find(function (c) { return c.id === seed.id; });
      var plan = E.planFromCourse(course, DEFAULT_PROFILE);
      var date = E.addDays(today, seed.offset);
      var key = E.toDateKey(date);
      return {
        id: 'seed-' + index,
        planId: plan.id,
        courseId: plan.courseId,
        title: plan.title,
        category: plan.category,
        categoryLabel: plan.categoryLabel,
        theme: plan.theme,
        icon: plan.icon,
        date: key,
        completedAt: key + 'T' + seed.time + ':00',
        durationSec: plan.totalSec,
        kcal: plan.kcal,
        source: 'demo'
      };
    }).sort(function (a, b) { return b.completedAt.localeCompare(a.completedAt); });
  }

  function buildSeedWeights() {
    var seeds = [
      [-63, 65.8], [-56, 65.5], [-49, 65.2], [-42, 64.9], [-35, 64.5],
      [-28, 64.2], [-21, 63.8], [-14, 63.4], [-7, 63.0], [0, 62.6]
    ];
    var today = nowDate();
    return seeds.map(function (pair) {
      return { date: E.toDateKey(E.addDays(today, pair[0])), value: pair[1] };
    }).sort(function (a, b) { return a.date.localeCompare(b.date); });
  }

  function buildSeedSleepLogs() {
    var seeds = [
      [-6, 6.5, 3, ['睡前刷手机']],
      [-5, 7.5, 4, []],
      [-4, 5.5, 2, ['入睡困难', '精神压力']],
      [-3, 8, 4, []],
      [-2, 7, 3, ['夜醒或早醒']],
      [-1, 8, 5, []],
      [0, 7.5, 4, []]
    ];
    var today = nowDate();
    var logs = {};
    seeds.forEach(function (seed) {
      var date = E.toDateKey(E.addDays(today, seed[0]));
      logs[date] = {
        hours: seed[1],
        quality: seed[2],
        factors: seed[3].slice(),
        updatedAt: date + 'T07:10:00'
      };
    });
    return logs;
  }

  function createDefaultState() {
    return {
      version: 1,
      profile: Object.assign({}, DEFAULT_PROFILE, { focus: ['全身'] }),
      settings: { sound: true, haptics: true },
      history: buildSeedHistory(),
      weights: buildSeedWeights(),
      customToday: null,
      dailyVariant: {},
      sleepLogs: buildSeedSleepLogs(),
      intakeLogs: {},
      weather: E.normalizeWeatherState({}),
      nutrition: Object.assign({}, DEFAULT_NUTRITION, { swaps: {} })
    };
  }

  function loadState() {
    var fallback = createDefaultState();
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || !parsed.profile) return fallback;
      var mergedProfile = Object.assign({}, fallback.profile, parsed.profile);
      mergedProfile.focus = Array.isArray(parsed.profile.focus) && parsed.profile.focus.length ? parsed.profile.focus : ['全身'];
      return {
        version: 1,
        profile: mergedProfile,
        settings: Object.assign({}, fallback.settings, parsed.settings || {}),
        history: Array.isArray(parsed.history) ? parsed.history : fallback.history,
        weights: Array.isArray(parsed.weights) && parsed.weights.length ? parsed.weights : fallback.weights,
        customToday: parsed.customToday && parsed.customToday.date ? parsed.customToday : null,
        dailyVariant: parsed.dailyVariant && typeof parsed.dailyVariant === 'object' ? parsed.dailyVariant : {},
        sleepLogs: E.normalizeSleepLogs(parsed.sleepLogs && typeof parsed.sleepLogs === 'object' ? parsed.sleepLogs : fallback.sleepLogs),
        intakeLogs: E.normalizeIntakeLogs(parsed.intakeLogs && typeof parsed.intakeLogs === 'object' ? parsed.intakeLogs : {}),
        weather: E.normalizeWeatherState(parsed.weather && typeof parsed.weather === 'object' ? parsed.weather : {}),
        nutrition: E.normalizeNutrition(Object.assign({}, fallback.nutrition, parsed.nutrition || {}))
      };
    } catch (err) {
      return fallback;
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (err) {
      /* 隐私模式或存储不可用时，应用仍可在当前会话内正常使用 */
    }
  }

  var state = loadState();
  var initialSelected = (sortedHistory()[0] || {}).date || todayKey();
  var initialCalDate = parseKey(initialSelected);
  var ui = {
    tab: 'home',
    planMode: 'plan',
    libraryFilter: 'all',
    calendarMonth: new Date(initialCalDate.getFullYear(), initialCalDate.getMonth(), 1),
    selectedDate: initialSelected,
    showAllHistory: false,
    mealOffset: 0,
    scroll: { home: 0, plan: 0, meal: 0, records: 0, me: 0 },
    sheets: [],
    sheetTrigger: null,
    onboarding: null,
    session: null,
    guide: null,
    playerTimer: null,
    toastTimer: null,
    audioCtx: null,
    weatherQuery: '',
    weatherLoading: false,
    weatherError: '',
    weatherRequestId: 0,
    weatherResetScroll: false
  };

  /* ------------------------------------------------------------------ *
   *  派生数据
   * ------------------------------------------------------------------ */
  var viewEl, tabbarEl, sheetRoot, onboardingRoot, playerRoot, guideRoot, toastRoot, appEl;

  function sortedHistory() {
    return state.history.slice().sort(function (a, b) {
      return String(b.completedAt || b.date).localeCompare(String(a.completedAt || a.date));
    });
  }

  function recordsOn(key) {
    return sortedHistory().filter(function (r) { return r.date === key; });
  }

  function totals() {
    var sessions = state.history.length;
    var seconds = 0;
    var kcal = 0;
    state.history.forEach(function (r) { seconds += Number(r.durationSec) || 0; kcal += Number(r.kcal) || 0; });
    return { sessions: sessions, seconds: seconds, minutes: Math.round(seconds / 60), kcal: Math.round(kcal) };
  }

  function streakInfo() {
    var keys = {};
    state.history.forEach(function (r) { keys[r.date] = true; });
    var cursor = keys[todayKey()] ? nowDate() : E.addDays(nowDate(), -1);
    var current = 0;
    while (keys[E.toDateKey(cursor)]) {
      current += 1;
      cursor = E.addDays(cursor, -1);
    }
    var unique = Object.keys(keys).sort();
    var longest = 0;
    var run = 0;
    var prev = null;
    unique.forEach(function (key) {
      var date = parseKey(key);
      if (prev && E.toDateKey(E.addDays(prev, 1)) === key) run += 1;
      else run = 1;
      longest = Math.max(longest, run);
      prev = date;
    });
    return { current: current, longest: Math.max(longest, current) };
  }

  function weeklyStats(reference) {
    var d = reference ? new Date(reference.getFullYear(), reference.getMonth(), reference.getDate()) : nowDate();
    var weekStart = E.addDays(d, -E.mondayIndex(d));
    var todayK = todayKey();
    var totalSec = 0;
    var totalKcal = 0;
    var sessions = 0;
    var days = [];
    for (var i = 0; i < 7; i++) {
      var date = E.addDays(weekStart, i);
      var key = E.toDateKey(date);
      var recs = recordsOn(key);
      var sec = recs.reduce(function (s, r) { return s + (Number(r.durationSec) || 0); }, 0);
      var kcal = recs.reduce(function (s, r) { return s + (Number(r.kcal) || 0); }, 0);
      totalSec += sec;
      totalKcal += kcal;
      sessions += recs.length;
      days.push({ date: date, key: key, records: recs, minutes: Math.round(sec / 60), kcal: Math.round(kcal), isToday: key === todayK });
    }
    var schedule = D.SCHEDULES[state.profile.frequency] || D.SCHEDULES[4];
    return {
      weekStart: weekStart,
      weekEnd: E.addDays(weekStart, 6),
      days: days,
      sessions: sessions,
      minutes: Math.round(totalSec / 60),
      seconds: totalSec,
      kcal: Math.round(totalKcal),
      target: state.profile.frequency,
      targetMinutes: state.profile.frequency * state.profile.duration,
      schedule: schedule
    };
  }

  function weekRangeLabel(week) {
    var a = week.weekStart;
    var b = week.weekEnd;
    if (a.getMonth() === b.getMonth()) return (a.getMonth() + 1) + '.' + a.getDate() + '–' + b.getDate();
    return (a.getMonth() + 1) + '.' + a.getDate() + '–' + (b.getMonth() + 1) + '.' + b.getDate();
  }

  function getTodayVariant() {
    return Number(state.dailyVariant[todayKey()]) || 0;
  }

  function sleepForDate(key) {
    return E.sleepSummary((state.sleepLogs || {})[key]);
  }

  function getTodayPlan() {
    var key = todayKey();
    var sleep = sleepForDate(key);
    var plan = null;
    var isCustom = false;
    if (state.customToday && state.customToday.date === key) {
      var course = D.COURSES.find(function (c) { return c.id === state.customToday.courseId; });
      if (course) {
        plan = E.planFromCourse(course, state.profile, {
          reason: '你已将它设为今日训练 · 按自己的节奏完成它。'
        });
        plan.isCustomToday = true;
        plan.kicker = 'YOUR PICK';
        isCustom = true;
      }
    }
    if (!plan) {
      var schedule = D.SCHEDULES[state.profile.frequency] || D.SCHEDULES[4];
      if (schedule.indexOf(E.mondayIndex(nowDate())) >= 0) {
        plan = E.generateDaily(state.profile, state.history, nowDate(), getTodayVariant());
      } else {
        plan = E.generateRecovery(state.profile, nowDate(), getTodayVariant());
      }
    }
    if (sleep && sleep.grade === 'poor' && !isCustom) {
      plan = E.generateRecovery(state.profile, nowDate(), getTodayVariant());
      plan.id = 'sleep-recovery-' + key;
      plan.kicker = 'SLEEP RECOVERY';
      plan.reason = '昨晚睡眠 ' + sleep.hours.toFixed(1) + ' 小时 · 质量' + sleep.qualityLabel + '。今天以舒缓恢复为主，给身体留出修复时间。';
      plan.desc = '睡眠恢复不够时，恢复优先。今天把强度降下来，用轻量舒展找回节奏。';
      plan.isDaily = true;
      plan.isRecovery = true;
      plan.sleepAdjusted = true;
    } else {
      plan.sleepAdjusted = false;
    }
    plan.sleep = sleep;
    return plan;
  }

  function getWeekRows() {
    var week = weeklyStats();
    var todayK = todayKey();
    var rows = [];
    for (var i = 0; i < 7; i++) {
      var day = week.days[i];
      var base = {
        date: day.date, key: day.key, weekday: i, isToday: day.key === todayK,
        isFuture: day.key > todayK, isPast: day.key < todayK,
        isScheduled: week.schedule.indexOf(i) >= 0, records: day.records
      };
      if (day.records.length) {
        var rec = day.records[0];
        rows.push(Object.assign(base, {
          status: 'completed',
          title: rec.title,
          theme: rec.theme || 'mint',
          icon: rec.icon || 'check',
          meta: durationLabel(rec.durationSec) + ' · ' + rec.kcal + ' 千卡 · 点击查看',
          record: rec,
          plan: null
        }));
        continue;
      }
      if (base.isToday) {
        var todayPlan = getTodayPlan();
        rows.push(Object.assign(base, {
          status: 'today',
          title: todayPlan.title,
          theme: todayPlan.theme,
          icon: todayPlan.icon,
          meta: todayPlan.durationMin + ' 分钟 · ' + todayPlan.kcal + ' 千卡',
          plan: todayPlan
        }));
        continue;
      }
      if (base.isScheduled) {
        var plan;
        if (base.isFuture) {
          plan = E.generateDaily(state.profile, [], day.date, 0);
        } else {
          var pastHistory = state.history.filter(function (r) { return r.date < day.key; });
          plan = E.generateDaily(state.profile, pastHistory, day.date, 0);
        }
        rows.push(Object.assign(base, {
          status: base.isFuture ? 'upcoming' : 'missed',
          title: plan.title,
          theme: plan.theme,
          icon: plan.icon,
          meta: plan.durationMin + ' 分钟 · ' + plan.kcal + ' 千卡' + (base.isPast ? ' · 未完成' : ''),
          plan: plan
        }));
      } else {
        rows.push(Object.assign(base, {
          status: 'rest',
          title: base.isFuture || base.isToday ? '休息日' : '恢复日',
          theme: 'sky',
          icon: 'moon',
          meta: base.isFuture ? '好好休息，为下一次蓄力' : (base.isPast ? '休息也是计划的一部分' : '散步、拉伸或完全休息都可以'),
          plan: null
        }));
      }
    }
    return rows;
  }

  function levelInfo(totalSessions) {
    var num = Math.min(5, Math.floor(totalSessions / 4) + 1);
    return { num: num, title: LEVEL_TITLES[num - 1] };
  }

  function badgesFor() {
    var total = totals();
    var streak = streakInfo();
    var week = weeklyStats();
    return [
      { name: '初次动起来', icon: 'bolt', theme: 'lime', unlocked: total.sessions >= 1, hint: '完成第 1 次训练' },
      { name: '连续 3 天', icon: 'flame', theme: 'coral', unlocked: streak.current >= 3 || streak.longest >= 3, hint: '连续打卡 3 天' },
      { name: '十次达成', icon: 'trophy', theme: 'amber', unlocked: total.sessions >= 10, hint: '累计完成 10 次训练' },
      { name: '百分钟俱乐部', icon: 'clock', theme: 'sky', unlocked: total.minutes >= 100, hint: '累计训练 100 分钟' },
      { name: '本周达标', icon: 'target', theme: 'violet', unlocked: week.sessions >= week.target, hint: '完成本周训练目标' },
      { name: '一周不断档', icon: 'calendar', theme: 'mint', unlocked: streak.longest >= 7, hint: '连续打卡 7 天' }
    ];
  }

  function getTip(date) {
    var start = new Date(date.getFullYear(), 0, 0);
    var day = Math.floor((date - start) / 86400000);
    return D.TIPS[day % D.TIPS.length];
  }

  function planForDate(key) {
    if (key === todayKey()) return getTodayPlan();
    var date = parseKey(key);
    var schedule = D.SCHEDULES[state.profile.frequency] || D.SCHEDULES[4];
    if (schedule.indexOf(E.mondayIndex(date)) >= 0) {
      var pastHistory = state.history.filter(function (r) { return r.date < key; });
      return E.generateDaily(state.profile, pastHistory, date, 0);
    }
    return E.generateRecovery(state.profile, date, 0);
  }

  function upsertWeight(key, value) {
    var found = state.weights.find(function (w) { return w.date === key; });
    if (found) found.value = value;
    else state.weights.push({ date: key, value: value });
    state.weights.sort(function (a, b) { return a.date.localeCompare(b.date); });
  }

  /* ------------------------------------------------------------------ *
   *  主视图：首页 / 计划 / 记录 / 我的
   * ------------------------------------------------------------------ */
  function viewHTML() {
    if (ui.tab === 'plan') return trainingHTML();
    if (ui.tab === 'meal') return mealHTML();
    if (ui.tab === 'records') return recordsHTML();
    if (ui.tab === 'me') return meHTML();
    return homeHTML();
  }

  function sleepTrainingPill(info, plan) {
    if (!info) return '待记录';
    if (plan && plan.isCustomToday) {
      if (info.grade === 'poor') return '自选保留 · 建议降档';
      if (info.grade === 'fair') return '建议降低一档';
      return '按计划训练';
    }
    if (plan && plan.sleepAdjusted) return '以舒缓恢复为主';
    if (plan && plan.isRecovery) {
      if (info.grade === 'poor') return '恢复日 · 多休息';
      if (info.grade === 'fair') return '恢复日 · 保持轻松';
      return '恢复日 · 轻量舒展';
    }
    if (info.grade === 'poor') return '以舒缓恢复为主';
    if (info.grade === 'fair') return '建议降低一档';
    return '按计划训练';
  }

  function sleepCardHTML(info, plan) {
    if (!info) {
      return '<section class="sleep-card sleep-card--empty" aria-label="睡眠质量">' +
        '<div class="sleep-card-top">' +
          '<div class="sleep-card-title"><span class="sleep-card-ico">' + icon('sleep', 18) + '</span><div><p class="overline">LAST NIGHT · SLEEP</p><h3>睡眠质量</h3></div></div>' +
          '<button type="button" class="sleep-more" data-action="sleep-open">记录' + icon('chevronRight', 14) + '</button>' +
        '</div>' +
        '<div class="sleep-card-main"><span class="sleep-score-badge">--</span><div class="sleep-card-copy"><b>还没记录昨晚睡眠</b><p>记录后，今天的训练和配餐会跟着调整。</p></div></div>' +
      '</section>';
    }
    return '<section class="sleep-card sleep-card--' + info.grade + '" aria-label="睡眠质量">' +
      '<div class="sleep-card-top">' +
        '<div class="sleep-card-title"><span class="sleep-card-ico">' + icon('sleep', 18) + '</span><div><p class="overline">LAST NIGHT · SLEEP</p><h3>睡眠质量</h3></div></div>' +
        '<button type="button" class="sleep-more" data-action="sleep-open">查看' + icon('chevronRight', 14) + '</button>' +
      '</div>' +
      '<div class="sleep-card-main">' +
        '<span class="sleep-score-badge">' + info.score + '<small>分</small></span>' +
        '<div class="sleep-card-copy"><b>' + esc(info.gradeLabel) + '</b><p>' + info.hours.toFixed(1) + ' 小时 · 质量' + esc(info.qualityLabel) + '</p></div>' +
      '</div>' +
      '<div class="sleep-link-row">' +
        '<span class="sleep-link-pill">' + icon('dumbbell', 13) + '训练 · ' + esc(sleepTrainingPill(info, plan)) + '</span>' +
        '<span class="sleep-link-pill">' + icon('meal', 13) + '配餐 · ' + esc(info.dietLabel) + '</span>' +
      '</div>' +
    '</section>';
  }

  function currentCity() {
    return E.getCity(state.weather && state.weather.cityId);
  }

  function weatherFetchedToday() {
    var w = state.weather || {};
    if (!w.snapshot || !w.fetchedAt) return false;
    var fetched = new Date(w.fetchedAt);
    if (isNaN(fetched.getTime())) return false;
    return E.toDateKey(fetched) === todayKey();
  }

  function fmtTemp(value) {
    var n = Number(value);
    if (!isFinite(n)) return '--';
    return (Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1)) + '°';
  }

  function hasWeatherSheet() {
    return ui.sheets.some(function (sheet) { return sheet.type === 'weather'; });
  }

  function weatherStripHTML() {
    var city = currentCity();
    var w = state.weather || {};
    var snapshot = w.snapshot;
    var fetchedToday = weatherFetchedToday();
    var iconName = 'cloud';
    var tone = 'idle';
    var line1 = esc(city.name) + ' · 城市与天气';
    var line2 = '<b>查看实时天气与室内外建议</b>';
    var recIcon = 'search';
    var recLabel = '选择城市';
    var aria = '城市与天气：' + city.name;
    if (snapshot && fetchedToday) {
      var meta = E.weatherMetaFor(snapshot.weatherCode);
      var advice = E.weatherAdvice(snapshot);
      iconName = meta.icon;
      tone = advice ? advice.tone : meta.kind;
      line1 = esc(city.name) + ' · ' + esc(meta.label);
      line2 = '<b>' + fmtTemp(snapshot.temperature) + '</b><em>体感 ' + fmtTemp(snapshot.apparent) + '</em>';
      recIcon = advice ? advice.icon : 'cloud';
      recLabel = advice ? advice.label : '查看天气';
      aria = city.name + '，' + meta.label + '，' + fmtTemp(snapshot.temperature) + '，体感 ' + fmtTemp(snapshot.apparent) + '，' + (advice ? advice.title : '查看天气');
    } else if (ui.weatherLoading) {
      line1 = esc(city.name) + ' · 正在获取天气';
      line2 = '<b>正在更新实时天气…</b>';
      recIcon = 'refresh';
      recLabel = '更新中';
    } else if (ui.weatherError && !snapshot) {
      line1 = esc(city.name) + ' · 天气暂不可用';
      line2 = '<b>获取失败，点击重试</b>';
      recIcon = 'refresh';
      recLabel = '重试';
    } else if (snapshot && !fetchedToday) {
      line1 = esc(city.name) + ' · 今日天气';
      line2 = '<b>点击更新今天的天气</b>';
    }
    return '<button type="button" class="weather-strip weather-strip--' + esc(tone) + '" data-action="weather-open" aria-label="' + esc(aria) + '">' +
      '<span class="weather-strip-icon">' + icon(iconName, 22) + '</span>' +
      '<span class="weather-strip-copy"><small>' + line1 + '</small>' + line2 + '</span>' +
      '<span class="weather-strip-rec">' + icon(recIcon, 13) + recLabel + '</span>' +
      '<span class="weather-strip-chev">' + icon('chevronRight', 15) + '</span>' +
    '</button>';
  }

  function updateWeatherViews() {
    var scrollEl = $('.sheet--weather .sheet-scroll');
    var resetScroll = !!ui.weatherResetScroll;
    var keepScroll = resetScroll ? 0 : (scrollEl ? scrollEl.scrollTop : 0);
    ui.weatherResetScroll = false;
    var activeId = document.activeElement && document.activeElement.id;
    refreshView();
    if (hasWeatherSheet()) {
      renderSheets();
      var nextScroll = $('.sheet--weather .sheet-scroll');
      if (nextScroll) nextScroll.scrollTop = keepScroll;
      if (activeId === 'weather-city-search' && !resetScroll) focusSelector('#weather-city-search');
    }
  }

  function weatherApiUrl(city) {
    return 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(city.lat) +
      '&longitude=' + encodeURIComponent(city.lon) +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
      '&timezone=auto&forecast_days=1';
  }

  function fetchWeather(force) {
    if (ui.weatherLoading && !force) return;
    var city = currentCity();
    if (!force && E.isWeatherFresh(state.weather, new Date()) && state.weather && state.weather.cityId === city.id) {
      ui.weatherLoading = false;
      ui.weatherError = '';
      updateWeatherViews();
      return;
    }
    var requestId = (Number(ui.weatherRequestId) || 0) + 1;
    ui.weatherRequestId = requestId;
    ui.weatherLoading = true;
    ui.weatherError = '';
    updateWeatherViews();
    if (typeof window.fetch !== 'function') {
      ui.weatherLoading = false;
      ui.weatherError = '当前浏览器不支持获取实时天气，请更新浏览器后重试。';
      updateWeatherViews();
      return;
    }
    window.fetch(weatherApiUrl(city), { method: 'GET', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (response) {
        if (!response || !response.ok) throw new Error('weather-http-' + (response ? response.status : 'unknown'));
        return response.json();
      })
      .then(function (data) {
        if (requestId !== (Number(ui.weatherRequestId) || 0)) return;
        if (currentCity().id !== city.id) return;
        var snapshot = E.weatherFromApi(data);
        if (!snapshot) throw new Error('weather-invalid');
        state.weather = E.normalizeWeatherState({
          cityId: city.id,
          snapshot: snapshot,
          fetchedAt: new Date().toISOString()
        });
        saveState();
        ui.weatherLoading = false;
        ui.weatherError = '';
        updateWeatherViews();
      })
      .catch(function () {
        if (requestId !== (Number(ui.weatherRequestId) || 0)) return;
        ui.weatherLoading = false;
        ui.weatherError = (typeof navigator !== 'undefined' && navigator.onLine === false)
          ? '当前网络不可用。联网后再试；如果之前获取过天气，会先显示上次的快照。'
          : '天气服务暂时没有响应，请稍后重试；如果之前获取过天气，会先显示上次的快照。';
        updateWeatherViews();
      });
  }

  function selectWeatherCity(cityId) {
    var city = E.getCity(cityId);
    if (!city) return;
    ui.weatherRequestId = (Number(ui.weatherRequestId) || 0) + 1;
    ui.weatherLoading = false;
    ui.weatherError = '';
    ui.weatherQuery = '';
    ui.weatherResetScroll = true;
    var sameCity = state.weather && state.weather.cityId === city.id;
    state.weather = E.normalizeWeatherState({
      cityId: city.id,
      snapshot: sameCity && state.weather ? state.weather.snapshot : null,
      fetchedAt: sameCity && state.weather ? state.weather.fetchedAt : ''
    });
    saveState();
    updateWeatherViews();
    fetchWeather(false);
  }

  function homeHTML() {
    var now = nowDate();
    var plan = getTodayPlan();
    var week = weeklyStats(now);
    var streak = streakInfo().current;
    var todayRecs = recordsOn(todayKey());
    var trainedToday = todayRecs.length > 0;
    var tip = getTip(now);
    var sleepInfo = sleepForDate(todayKey());
    var goal = D.GOALS[state.profile.goal];
    var secondary = E.recommendCourses(state.profile, {
      variant: getTodayVariant(), limit: 6,
      excludeIds: plan.courseId ? [plan.courseId] : []
    }).slice(0, 3);
    var firstName = Array.from(String(state.profile.name || '动友').trim())[0] || '动';
    var cta = trainedToday ? '再练一组' : (plan.isRecovery ? '开始舒展' : '开始训练');

    var weekDays = week.days.map(function (day, i) {
      var done = day.records.length > 0;
      var cls = done ? 'is-done' : day.isToday ? 'is-today' : week.schedule.indexOf(i) >= 0 ? 'is-planned' : 'is-rest';
      return '<div class="week-day ' + cls + (day.isToday ? ' is-now' : '') + '">' +
        '<span class="week-day-label">' + WEEK_SHORT[i] + '</span>' +
        '<span class="week-day-circle">' + (done ? icon('check', 16) : '<b>' + day.date.getDate() + '</b>') + '</span>' +
        '</div>';
    }).join('');

    var recs = secondary.map(function (p) {
      return '<button type="button" class="rec-card t-' + p.theme + '" data-action="open-course" data-id="' + esc(p.courseId) + '" aria-label="查看课程：' + esc(p.title) + '">' +
        '<span class="rec-top"><span class="rec-icon">' + icon(p.icon, 27) + '</span><span class="rec-match">' + p.match + '% 匹配</span></span>' +
        '<span class="rec-kicker">' + esc(p.categoryLabel) + ' · ' + esc(p.levelLabel) + '</span>' +
        '<span class="rec-title">' + esc(p.title) + '</span>' +
        '<span class="rec-meta"><span>' + icon('clock', 14) + p.durationMin + ' 分钟</span><span>' + icon('flame', 14) + p.kcal + ' 千卡</span></span>' +
        '</button>';
    }).join('');

    var reason = trainedToday
      ? '今天已完成 ' + todayRecs.length + ' 次训练。想加练的话，建议放慢节奏，留意身体感受。'
      : sleepInfo && plan.sleep && plan.sleep.grade === 'fair' && !plan.isCustomToday
        ? '昨夜睡眠有点欠账，今天保留训练，但建议降低一档强度、延长组间休息。'
        : plan.reason;
    var heroTagText = trainedToday ? '今日已练' : plan.sleepAdjusted ? '睡眠恢复' : '今日推荐';
    var heroTagIcon = trainedToday ? 'check' : plan.sleepAdjusted ? 'sleep' : 'sparkle';
    var titleParts = String(plan.title).split(' · ');
    var heroTitleHTML = '<h2 class="hero-title"><span>' + esc(titleParts[0]) + '</span>' +
      (titleParts.length > 1 ? '<em><i>·</i>' + esc(titleParts.slice(1).join(' · ')) + '</em>' : '') + '</h2>';

    return '<div class="screen home-screen">' +
      '<header class="home-head">' +
        '<div><p class="overline">' + dateCN(now) + '</p><h1>' + greetingFor(now) + '，' + esc(state.profile.name) + '<span class="h1-dot">.</span></h1></div>' +
        '<div class="home-head-right">' +
          '<span class="streak-pill" title="连续打卡天数">' + icon('flame', 15) + '<b>' + streak + '</b> 天</span>' +
          '<button type="button" class="avatar-btn" data-action="go-tab" data-tab="me" aria-label="查看我的档案">' + esc(firstName) + '<span class="avatar-ping"></span></button>' +
        '</div>' +
      '</header>' +

      weatherStripHTML() +

      '<article class="hero-card">' +
        '<div class="hero-top">' +
          '<span class="hero-tag">' + icon(heroTagIcon, 14) + heroTagText + '</span>' +
          (plan.sleepAdjusted
            ? '<button type="button" class="hero-swap" data-action="sleep-open">' + icon('sleep', 14) + '睡眠调整</button>'
            : '<button type="button" class="hero-swap" data-action="swap-today">' + icon('refresh', 14) + '换一个</button>') +
        '</div>' +
        '<div class="hero-copy">' +
          '<p class="hero-kicker">' + WEEK_EN[E.mondayIndex(now)] + ' · ' + esc(plan.kicker || 'DAILY FLOW') + ' · ' + esc(goal.short) + '</p>' +
          heroTitleHTML +
          '<p class="hero-sub">' + esc(plan.desc) + '</p>' +
          '<div class="hero-meta">' +
            '<span>' + icon('clock', 15) + plan.durationMin + ' 分钟</span>' +
            '<span>' + icon('flame', 15) + plan.kcal + ' 千卡</span>' +
            '<span>' + icon('signal', 15) + esc(plan.levelLabel) + '</span>' +
          '</div>' +
        '</div>' +
        heroArt(plan) +
        '<div class="hero-reason">' + icon('sparkle', 14) + '<span>' + esc(reason) + '</span></div>' +
        '<button type="button" class="btn-hero" data-action="start-today"><span>' + icon('play', 18) + cta + '</span><i>' + icon('arrowRight', 20) + '</i></button>' +
      '</article>' +

      sleepCardHTML(sleepInfo, plan) +

      '<section class="card week-card" aria-label="本周训练节奏">' +
        '<div class="section-row">' +
          '<div><p class="overline">THIS WEEK</p><h3>本周节奏</h3></div>' +
          '<div class="week-count"><b>' + week.sessions + '</b><span>/ ' + week.target + ' 次</span></div>' +
        '</div>' +
        '<div class="week-days">' + weekDays + '</div>' +
        '<div class="week-foot">' +
          '<span class="week-foot-stat">' + icon('bolt', 14) + '本周已练 <b>' + week.minutes + '</b> 分钟</span>' +
          '<button type="button" class="text-btn" data-action="go-tab" data-tab="plan">查看计划' + icon('arrowRight', 14) + '</button>' +
        '</div>' +
      '</section>' +

      '<section class="section rec-section" aria-label="课程推荐">' +
        '<div class="section-head">' +
          '<div><p class="overline">MORE FOR YOU</p><h2>换个口味</h2></div>' +
          '<button type="button" class="text-btn" data-action="go-library">全部课程' + icon('arrowRight', 14) + '</button>' +
        '</div>' +
        '<div class="rec-scroll">' + recs + '</div>' +
      '</section>' +

      '<section class="tip-card" aria-label="今日小贴士">' +
        '<div class="tip-icon">' + icon(tip.icon, 25) + '</div>' +
        '<div class="tip-body"><p class="overline">今日小贴士 · ' + esc(tip.tag) + '</p><h3>' + esc(tip.title) + '</h3><p>' + esc(tip.body) + '</p></div>' +
      '</section>' +

      '<p class="home-end">动刻 DONGKE · 让每一次训练都刚刚好</p>' +
    '</div>';
  }

  function heroArt(plan) {
    return '<div class="hero-art" aria-hidden="true">' +
      '<span class="hero-orbit"></span>' +
      '<span class="hero-disc"></span>' +
      '<span class="hero-floater"></span>' +
      '<span class="hero-art-icon">' + icon(plan.icon, 60) + '</span>' +
      '<span class="hero-star hero-star--one">' + icon('sparkle', 18) + '</span>' +
      '<span class="hero-star hero-star--two"></span>' +
      '</div>';
  }

  function rowHTML(row) {
    var dateBlock = '<span class="row-date"><span class="row-dow">' + (row.isToday ? '今天' : WEEK_SHORT[row.weekday]) + '</span><span class="row-num">' + row.date.getDate() + '</span></span>';
    var iconBlock = '<span class="row-icon t-' + row.theme + '">' + icon(row.icon, 20) + '</span>';
    var todayTag = row.isToday && row.status !== 'completed' ? '<em class="today-tag">' + (row.status === 'today' ? '今天' : '') + '</em>' : '';
    var infoBlock = '<span class="row-info"><span class="row-title">' + esc(row.title) + todayTag + '</span><span class="row-meta">' + esc(row.meta) + '</span></span>';
    if (row.status === 'rest') {
      return '<div class="day-row is-rest' + (row.isToday ? ' is-today' : '') + '">' + dateBlock + iconBlock + infoBlock +
        '<span class="row-end row-end--rest">' + icon('moon', 17) + '</span></div>';
    }
    var end = '';
    var action = '';
    var extraClass = '';
    var aria = '';
    if (row.status === 'completed') {
      end = '<span class="row-check">' + icon('check', 16) + '</span>';
      action = 'open-record';
      extraClass = ' is-completed';
      aria = '查看 ' + monthDay(row.date) + ' 的训练记录：' + row.title;
    } else if (row.status === 'today') {
      end = '<span class="row-play">' + icon('play', 16) + '</span>';
      action = 'open-day';
      extraClass = ' is-today';
      aria = '查看今天的训练：' + row.title;
    } else if (row.status === 'upcoming') {
      end = '<span class="row-chevron">' + icon('chevronRight', 17) + '</span>';
      action = 'open-day';
      aria = '预览 ' + monthDay(row.date) + ' 的训练：' + row.title;
    } else {
      end = '<span class="row-chevron">' + icon('chevronRight', 17) + '</span>';
      action = 'open-day';
      extraClass = ' is-missed';
      aria = '查看 ' + monthDay(row.date) + ' 的课程：' + row.title;
    }
    return '<button type="button" class="day-row' + extraClass + (row.isToday ? ' is-today' : '') + '" data-action="' + action + '" data-key="' + row.key + '"' + (row.record ? ' data-id="' + esc(row.record.id) + '"' : '') + ' aria-label="' + esc(aria) + '">' +
      dateBlock + iconBlock + infoBlock + '<span class="row-end">' + end + '</span></button>';
  }

  function trainingHTML() {
    var header = '<header class="page-head"><div><p class="overline">TRAIN WITH A PLAN</p><h1>训练计划</h1><p class="page-sub">按自己的节奏，稳稳变强。</p></div></header>' +
      '<div class="segmented" role="tablist" aria-label="训练计划视图">' +
        '<button type="button" role="tab" aria-selected="' + (ui.planMode === 'plan') + '" class="' + (ui.planMode === 'plan' ? 'is-active' : '') + '" data-action="set-plan-mode" data-mode="plan">我的计划</button>' +
        '<button type="button" role="tab" aria-selected="' + (ui.planMode === 'library') + '" class="' + (ui.planMode === 'library' ? 'is-active' : '') + '" data-action="set-plan-mode" data-mode="library">课程库</button>' +
      '</div>';
    return '<div class="screen plan-screen">' + header + (ui.planMode === 'library' ? libraryHTML() : myPlanHTML()) + '</div>';
  }

  function myPlanHTML() {
    var week = weeklyStats();
    var goal = D.GOALS[state.profile.goal];
    var rows = getWeekRows();
    var pct = clamp(Math.round(week.sessions / week.target * 100), 0, 100);
    var remaining = Math.max(0, week.target - week.sessions);
    var place = D.PLACES[state.profile.place];

    return '<section class="plan-hero">' +
        '<div class="plan-orbit" aria-hidden="true"></div>' +
        '<div class="plan-hero-top"><span class="plan-kicker">' + icon('target', 14) + 'MY WEEKLY PLAN</span><span class="plan-week">本周 · ' + weekRangeLabel(week) + '</span></div>' +
        '<h2>' + esc(goal.planName) + '</h2>' +
        '<p class="plan-desc">每周 ' + state.profile.frequency + ' 次 · 每次约 ' + state.profile.duration + ' 分钟 · ' + esc(place.label) + '</p>' +
        '<div class="plan-progress-row"><div class="plan-bar" role="progressbar" aria-label="本周训练进度" aria-valuemin="0" aria-valuemax="' + week.target + '" aria-valuenow="' + Math.min(week.sessions, week.target) + '"><i style="width:' + pct + '%"></i></div><span>' + week.sessions + ' / ' + week.target + ' 次</span></div>' +
        '<div class="plan-stats">' +
          '<div><b>' + week.minutes + '</b><span>本周分钟</span></div>' +
          '<div><b>' + week.kcal + '</b><span>本周千卡</span></div>' +
          '<div><b>' + remaining + '</b><span>还差次数</span></div>' +
        '</div>' +
      '</section>' +
      '<p class="plan-note">' + icon('sparkle', 14) + '<span>计划会随你的测评结果实时更新。休息日也很重要，别把日程排得太满。</span></p>' +
      '<div class="week-list" aria-label="本周每日安排">' + rows.map(rowHTML).join('') + '</div>' +
      '<div class="plan-legend"><span><i class="legend-dot legend-dot--done"></i>已完成</span><span><i class="legend-dot legend-dot--today"></i>今天</span><span><i class="legend-dot legend-dot--plan"></i>待训练</span><span><i class="legend-dot legend-dot--rest"></i>休息日</span></div>';
  }

  function libraryHTML() {
    var all = E.recommendCourses(state.profile);
    var list = ui.libraryFilter === 'all' ? all : all.filter(function (p) { return p.category === ui.libraryFilter; });
    var chips = D.COURSE_CATEGORIES.map(function (c) {
      return '<button type="button" class="chip ' + (ui.libraryFilter === c.key ? 'is-active' : '') + '" data-action="set-filter" data-filter="' + c.key + '" aria-pressed="' + (ui.libraryFilter === c.key) + '">' + esc(c.label) + '</button>';
    }).join('');
    var cards = list.map(function (p, i) {
      return '<button type="button" class="course-card" data-action="open-course" data-id="' + esc(p.courseId) + '" aria-label="查看课程：' + esc(p.title) + '，' + p.match + '% 匹配">' +
        '<span class="course-cover t-' + p.theme + '"><span class="course-index">' + pad2(i + 1) + '</span><span class="course-cover-icon">' + icon(p.icon, 34) + '</span><span class="course-cover-line"></span></span>' +
        '<span class="course-body">' +
          '<span class="course-top"><span class="course-cat">' + esc(p.categoryLabel) + '</span><span class="course-match">' + p.match + '% 匹配</span></span>' +
          '<span class="course-title">' + esc(p.title) + '</span>' +
          '<span class="course-meta">' + icon('clock', 13) + p.durationMin + ' 分钟<span class="dot-sep">·</span>' + esc(p.levelLabel) + '<span class="dot-sep">·</span>' + p.kcal + ' 千卡</span>' +
          '<span class="course-tags">' + p.tags.slice(0, 2).map(function (t) { return '<em>' + esc(t) + '</em>'; }).join('') + '</span>' +
        '</span>' +
        '</button>';
    }).join('');
    return '<div class="chip-scroll" role="group" aria-label="课程分类">' + chips + '</div>' +
      '<div class="library-summary"><span>共 ' + list.length + ' 节课程</span><span>' + icon('sparkle', 13) + '已按你的档案排序</span></div>' +
      '<div class="course-list">' + cards + '</div>' +
      '<p class="library-note">匹配度综合了目标、难度、场地与重点部位，仅供选课参考。</p>';
  }

  function sparklineSVG(weights) {
    if (!weights || !weights.length) return '';
    var w = 320;
    var h = 86;
    var padX = 10;
    var padY = 12;
    var vals = weights.map(function (item) { return Number(item.value); });
    var min = Math.min.apply(null, vals) - 0.3;
    var max = Math.max.apply(null, vals) + 0.3;
    var range = max - min || 1;
    var pts;
    if (weights.length === 1) {
      var y0 = padY + (1 - (vals[0] - min) / range) * (h - padY * 2);
      pts = [{ x: padX, y: y0 }, { x: w - padX, y: y0 }];
    } else {
      pts = weights.map(function (item, i) {
        return {
          x: padX + i * (w - padX * 2) / (weights.length - 1),
          y: padY + (1 - (Number(item.value) - min) / range) * (h - padY * 2)
        };
      });
    }
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    var area = line + ' L' + pts[pts.length - 1].x.toFixed(1) + ' ' + (h - 2) + ' L' + pts[0].x.toFixed(1) + ' ' + (h - 2) + ' Z';
    var last = pts[pts.length - 1];
    return '<div class="weight-chart"><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="体重变化趋势，最新 ' + vals[vals.length - 1].toFixed(1) + ' 千克">' +
      '<defs><linearGradient id="weightAreaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D7F76B" stop-opacity=".6"/><stop offset="1" stop-color="#D7F76B" stop-opacity=".04"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#weightAreaFill)"/>' +
      '<path d="' + line + '" fill="none" stroke="#173D32" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="' + last.x.toFixed(1) + '" cy="' + last.y.toFixed(1) + '" r="5" fill="#D7F76B" stroke="#173D32" stroke-width="2.4"/>' +
      '</svg></div>';
  }

  function recordsHTML() {
    var week = weeklyStats();
    var todayK = todayKey();
    var maxMin = Math.max(30, Math.ceil(week.days.reduce(function (m, d) { return Math.max(m, d.minutes); }, 0) / 10) * 10);
    var bars = week.days.map(function (day, i) {
      var h = day.minutes > 0 ? Math.max(10, Math.round(day.minutes / maxMin * 100)) : 0;
      var cls = 'bar' + (day.minutes > 0 ? (day.isToday ? ' is-today is-filled' : ' is-filled') : ' is-zero') + (day.isToday ? ' is-today' : '');
      return '<div class="bar-col">' +
        '<span class="bar-val">' + (day.minutes > 0 ? day.minutes : '') + '</span>' +
        '<div class="bar-track"><i class="' + cls + '" style="height:' + (h ? h + '%' : '4px') + '" title="' + monthDay(day.date) + ' · ' + day.minutes + ' 分钟"></i></div>' +
        '<span class="bar-day' + (day.isToday ? ' is-today' : '') + '">' + WEEK_SHORT[i] + '</span>' +
        '</div>';
    }).join('');
    var goalPct = clamp(Math.round(week.minutes / week.targetMinutes * 100), 0, 100);

    /* 日历 */
    var cal = ui.calendarMonth;
    var year = cal.getFullYear();
    var month = cal.getMonth();
    var first = new Date(year, month, 1);
    var offset = E.mondayIndex(first);
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var cells = '';
    for (var b = 0; b < offset; b++) cells += '<span class="cal-blank" aria-hidden="true"></span>';
    for (var d = 1; d <= daysInMonth; d++) {
      var dt = new Date(year, month, d);
      var key = E.toDateKey(dt);
      var recs = recordsOn(key);
      var isFuture = key > todayK;
      var classes = 'cal-day' + (key === todayK ? ' is-today' : '') + (key === ui.selectedDate ? ' is-selected' : '') + (recs.length ? ' has-record' : '') + (isFuture ? ' is-future' : '');
      var aria = monthDay(dt) + (recs.length ? '，完成 ' + recs.length + ' 次训练' : '，没有训练记录');
      cells += '<button type="button" class="' + classes + '" data-action="select-date" data-key="' + key + '" aria-label="' + aria + '" aria-pressed="' + (key === ui.selectedDate) + '"><span>' + d + '</span>' + (recs.length ? '<i class="cal-dot"></i>' : '') + '</button>';
    }
    var selectedRecs = ui.selectedDate ? recordsOn(ui.selectedDate) : [];
    var selectedLabel = ui.selectedDate ? monthDay(parseKey(ui.selectedDate)) + ' · ' + DAY_NAMES[parseKey(ui.selectedDate).getDay()] : '选择一天';
    var calDetail;
    if (!ui.selectedDate) {
      calDetail = '<p class="cal-empty">点选日期，看看那天的训练记录。</p>';
    } else if (selectedRecs.length) {
      calDetail = '<div class="cal-detail-head"><b>' + selectedLabel + '</b><span>' + selectedRecs.length + ' 次训练</span></div>' + selectedRecs.map(function (r) {
        return '<button type="button" class="cal-record" data-action="open-record" data-id="' + esc(r.id) + '"><span class="cal-record-dot t-' + (r.theme || 'mint') + '">' + icon(r.icon || 'check', 14) + '</span><span class="cal-record-name">' + esc(r.title) + '</span><span class="cal-record-meta">' + durationLabel(r.durationSec) + ' · ' + r.kcal + ' 千卡</span></button>';
      }).join('');
    } else {
      calDetail = '<div class="cal-detail-head"><b>' + selectedLabel + '</b><span>没有记录</span></div><p class="cal-empty">这一天没有训练记录。休息也是计划的一部分，准备好再出发就好。</p>';
    }

    /* 体重 */
    var weights = state.weights.slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
    var latest = weights[weights.length - 1] || { value: state.profile.weight, date: todayKey() };
    var firstWeight = weights[0] || latest;
    var delta = Number(latest.value) - Number(firstWeight.value);
    var deltaText = (delta > 0 ? '+' : '') + delta.toFixed(1) + ' kg';
    var weightLabels = '<div class="weight-axis"><span>' + monthDay(parseKey(firstWeight.date)) + '</span><span>' + monthDay(parseKey(latest.date)) + '</span></div>';

    /* 历史记录 */
    var all = sortedHistory();
    var shown = ui.showAllHistory ? all : all.slice(0, 5);
    var historyHTML;
    if (!all.length) {
      historyHTML = '<div class="empty-card"><span class="empty-icon">' + icon('calendar', 26) + '</span><b>还没有训练记录</b><p>从一节课开始，完成后的数据会出现在这里。</p><button type="button" class="btn btn-dark btn-small" data-action="go-tab" data-tab="home">去选一节课' + icon('arrowRight', 15) + '</button></div>';
    } else {
      historyHTML = '<div class="history-list">' + shown.map(function (r) {
        var recDate = parseKey(r.date);
        var when = r.date === todayK ? '今天 ' + timeOfISO(r.completedAt) : (r.date === E.toDateKey(E.addDays(nowDate(), -1)) ? '昨天 ' + timeOfISO(r.completedAt) : monthDay(recDate) + ' ' + timeOfISO(r.completedAt));
        return '<button type="button" class="history-row" data-action="open-record" data-id="' + esc(r.id) + '" aria-label="查看训练记录：' + esc(r.title) + '">' +
          '<span class="history-icon t-' + (r.theme || 'mint') + '">' + icon(r.icon || 'check', 21) + '</span>' +
          '<span class="history-info"><span class="history-title">' + esc(r.title) + '</span><span class="history-sub">' + esc(when) + ' · ' + durationLabel(r.durationSec) + '</span></span>' +
          '<span class="history-side"><b>' + r.kcal + '</b><small>千卡</small></span>' +
          '</button>';
      }).join('') + '</div>';
      if (all.length > 5) {
        historyHTML += '<button type="button" class="text-btn history-more" data-action="toggle-history">' + (ui.showAllHistory ? '收起记录' : '展开全部 ' + all.length + ' 条记录') + icon(ui.showAllHistory ? 'chevronLeft' : 'chevronRight', 14) + '</button>';
      }
    }

    return '<div class="screen records-screen">' +
      '<header class="page-head"><div><p class="overline">YOUR PROGRESS</p><h1>训练记录</h1><p class="page-sub">每一次动起来，都算数。</p></div></header>' +

      '<section class="chart-card" aria-label="本周训练时长">' +
        '<div class="chart-head">' +
          '<div><p class="chart-kicker">本周训练时长</p><div class="chart-total"><b>' + week.minutes + '</b><span>分钟</span></div></div>' +
          '<span class="chart-target">' + icon('target', 14) + '目标 ' + week.targetMinutes + ' 分钟</span>' +
        '</div>' +
        '<div class="chart-bars">' + bars + '</div>' +
        '<div class="chart-foot"><span>' + icon('flame', 14) + '本周消耗 <b>' + week.kcal + '</b> 千卡</span><span>已完成 ' + goalPct + '%</span></div>' +
      '</section>' +

      '<section class="card calendar-card" aria-label="训练日历">' +
        '<div class="calendar-head">' +
          '<div><p class="overline">TRAINING CALENDAR</p><h3>' + year + '年' + (month + 1) + '月</h3></div>' +
          '<div class="cal-nav"><button type="button" class="cal-nav-btn" data-action="cal-prev" aria-label="上个月">' + icon('chevronLeft', 17) + '</button><button type="button" class="cal-today-btn" data-action="cal-today" aria-label="回到今天">今</button><button type="button" class="cal-nav-btn" data-action="cal-next" aria-label="下个月">' + icon('chevronRight', 17) + '</button></div>' +
        '</div>' +
        '<div class="cal-weekdays" aria-hidden="true">' + WEEK_SHORT.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
        '<div class="cal-grid">' + cells + '</div>' +
        '<div class="cal-selected">' + calDetail + '</div>' +
      '</section>' +

      '<section class="card weight-card" aria-label="体重趋势">' +
        '<div class="section-row"><div><p class="overline">BODY TREND</p><h3>体重趋势</h3></div><button type="button" class="pill-btn" data-action="open-weight">' + icon('plus', 14) + '记录体重</button></div>' +
        '<div class="weight-main"><div class="weight-value"><b>' + Number(latest.value).toFixed(1) + '</b><span>kg</span></div><span class="weight-delta">' + deltaText + ' <small>较初始</small></span></div>' +
        sparklineSVG(weights) + weightLabels +
      '</section>' +

      '<section class="history-section" aria-label="最近完成">' +
        '<div class="section-head"><div><p class="overline">HISTORY</p><h2>最近完成</h2></div><span class="history-total">共 ' + all.length + ' 次</span></div>' +
        historyHTML +
      '</section>' +
      '<p class="home-end">消耗根据动作强度与体重估算，仅供参考</p>' +
    '</div>';
  }

  function meHTML() {
    var profile = state.profile;
    var goal = D.GOALS[profile.goal];
    var place = D.PLACES[profile.place];
    var total = totals();
    var streak = streakInfo();
    var level = levelInfo(total.sessions);
    var badges = badgesFor();
    var unlocked = badges.filter(function (b) { return b.unlocked; }).length;
    var firstChar = Array.from(String(profile.name || '动友').trim())[0] || '动';
    var prefRows = [
      { icon: 'target', label: '训练目标', value: goal.label },
      { icon: 'calendar', label: '训练节奏', value: '每周 ' + profile.frequency + ' 次 · 每次约 ' + profile.duration + ' 分钟' },
      { icon: place.icon, label: '训练场地', value: place.label },
      { icon: 'sparkle', label: '重点部位', value: profile.focus.join(' / ') }
    ];
    var settingSwitch = function (key, ico, title, sub, on) {
      return '<button type="button" class="settings-row" data-action="toggle-setting" data-key="' + key + '" role="switch" aria-checked="' + on + '">' +
        '<span class="settings-ico">' + icon(ico, 19) + '</span><span class="settings-copy"><b>' + title + '</b><small>' + sub + '</small></span>' +
        '<span class="switch' + (on ? ' is-on' : '') + '" aria-hidden="true"><i></i></span></button>';
    };
    var settingLink = function (action, ico, title, sub) {
      return '<button type="button" class="settings-row" data-action="' + action + '">' +
        '<span class="settings-ico">' + icon(ico, 19) + '</span><span class="settings-copy"><b>' + title + '</b><small>' + sub + '</small></span>' +
        '<span class="settings-arrow">' + icon('chevronRight', 17) + '</span></button>';
    };

    return '<div class="screen me-screen">' +
      '<header class="page-head"><div><p class="overline">YOUR SPACE</p><h1>我的</h1></div><button type="button" class="icon-btn icon-btn--soft" data-action="open-onboarding" aria-label="编辑我的档案">' + icon('edit', 19) + '</button></header>' +

      '<section class="profile-card">' +
        '<div class="profile-orbit" aria-hidden="true"></div>' +
        '<div class="profile-top">' +
          '<div class="profile-avatar">' + esc(firstChar) + '<span></span></div>' +
          '<div class="profile-name"><p class="profile-hi">KEEP MOVING</p><h2>' + esc(profile.name) + '</h2><span class="profile-level">' + icon('bolt', 13) + 'Lv.' + level.num + ' · ' + level.title + '</span></div>' +
          '<button type="button" class="profile-edit" data-action="open-onboarding" aria-label="编辑档案">' + icon('edit', 17) + '</button>' +
        '</div>' +
        '<div class="profile-stats">' +
          '<div><b>' + total.sessions + '</b><span>累计训练 / 次</span></div>' +
          '<div><b>' + total.minutes + '</b><span>累计时长 / 分钟</span></div>' +
          '<div><b>' + streak.current + '</b><span>连续打卡 / 天</span></div>' +
        '</div>' +
      '</section>' +

      '<section class="card pref-card" aria-label="我的训练偏好">' +
        '<div class="section-row"><div><p class="overline">MY PREFERENCES</p><h3>我的训练偏好</h3></div><button type="button" class="text-btn" data-action="open-onboarding">重新测评' + icon('refresh', 14) + '</button></div>' +
        '<div class="pref-list">' + prefRows.map(function (r) {
          return '<div class="pref-row"><span class="pref-ico">' + icon(r.icon, 17) + '</span><span class="pref-label">' + r.label + '</span><span class="pref-value">' + esc(r.value) + '</span></div>';
        }).join('') + '</div>' +
        '<button type="button" class="btn btn-ghost btn-block pref-cta" data-action="open-onboarding">调整偏好，更新我的计划' + icon('arrowRight', 16) + '</button>' +
      '</section>' +

      '<section class="card badges-card" aria-label="成就徽章">' +
        '<div class="section-row"><div><p class="overline">ACHIEVEMENTS</p><h3>成就徽章</h3></div><span class="badge-count">已点亮 <b>' + unlocked + '</b> / ' + badges.length + '</span></div>' +
        '<div class="badge-scroll">' + badges.map(function (b) {
          return '<div class="badge ' + (b.unlocked ? 'is-unlocked' : 'is-locked') + '" title="' + esc(b.hint) + '">' +
            '<span class="badge-circle t-' + b.theme + '">' + icon(b.unlocked ? b.icon : 'shield', 24) + '</span>' +
            '<span class="badge-name">' + esc(b.name) + '</span><span class="badge-hint">' + (b.unlocked ? '已点亮' : esc(b.hint)) + '</span></div>';
        }).join('') + '</div>' +
      '</section>' +

      '<section class="settings-card" aria-label="设置">' +
        settingSwitch('sound', 'sound', '训练提示音', '动作切换与完成时播放轻提示音', !!state.settings.sound) +
        settingSwitch('haptics', 'vibrate', '震动反馈', '在支持的设备上提供轻微触感反馈', !!state.settings.haptics) +
        settingLink('open-weight', 'scale', '记录体重', '更新体重，同时校准热量估算') +
        settingLink('sleep-open', 'sleep', '睡眠质量', '记录昨晚睡眠，联动今日训练与配餐') +
        settingLink('weather-open', 'cloud', '城市与天气', '选择城市，查看实时天气与室内外运动建议') +
        settingLink('confirm-reset', 'refresh', '恢复体验数据', '重新载入初始体验档案与演示记录') +
        settingLink('open-about', 'info', '关于动刻', '版本 ' + APP_VERSION + ' · 产品说明与健康提示') +
      '</section>' +

      '<div class="me-foot"><span class="me-foot-brand">' + brandMark(24) + '<b>动刻 DONGKE</b></span><span>让每一次训练都刚刚好</span></div>' +
    '</div>';
  }

  function renderTabbar() {
    var tabs = [
      { key: 'home', label: '首页', icon: 'home' },
      { key: 'plan', label: '计划', icon: 'dumbbell' },
      { key: 'meal', label: '配餐', icon: 'meal' },
      { key: 'records', label: '记录', icon: 'chart' },
      { key: 'me', label: '我的', icon: 'user' }
    ];
    tabbarEl.innerHTML = tabs.map(function (t) {
      var active = ui.tab === t.key;
      return '<button type="button" class="tab-btn' + (active ? ' is-active' : '') + '" data-action="go-tab" data-tab="' + t.key + '"' + (active ? ' aria-current="page"' : '') + '>' +
        '<span class="tab-ico">' + icon(t.icon, 21) + '</span><span class="tab-label">' + t.label + '</span></button>';
    }).join('');
  }

  function renderView() {
    viewEl.innerHTML = viewHTML();
    viewEl.scrollTop = ui.scroll[ui.tab] || 0;
  }

  function refreshView() {
    ui.scroll[ui.tab] = viewEl.scrollTop;
    renderView();
  }

  function navigate(tab, options) {
    options = options || {};
    var allowed = ['home', 'plan', 'meal', 'records', 'me'];
    if (allowed.indexOf(tab) < 0) tab = 'home';
    ui.sheets = [];
    ui.weatherQuery = '';
    if (ui.sheets.length === 0) {
      sheetRoot.innerHTML = '';
      ui.sheetTrigger = null;
    }
    ui.tab = tab;
    if (options.top) ui.scroll[tab] = 0;
    renderTabbar();
    renderView();
  }

  /* ------------------------------------------------------------------ *
   *  科学配餐：每日三餐页面
   * ------------------------------------------------------------------ */
  function mealDate() {
    return E.addDays(nowDate(), Number(ui.mealOffset) || 0);
  }

  function currentMealPlan() {
    var date = mealDate();
    var sleep = (Number(ui.mealOffset) || 0) === 0 ? sleepForDate(E.toDateKey(date)) : null;
    return E.buildMealPlan(state.profile, state.nutrition, date, { sleep: sleep });
  }

  function fmtInt(value) {
    return String(Math.round(Number(value) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function fmtMacro(value) {
    var n = Number(value) || 0;
    return Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1);
  }

  function fmtQty(qty, unit) {
    var n = Number(qty) || 0;
    if (unit === 'g' || unit === 'ml') return String(Math.round(n));
    return String(Math.round(n * 10) / 10);
  }

  function mealRelativeLabel(offset) {
    if (offset === 0) return '今天';
    if (offset === 1) return '明天';
    if (offset === -1) return '昨天';
    return offset > 0 ? offset + ' 天后' : Math.abs(offset) + ' 天前';
  }

  function mealProgressRow(label, actual, target, unit, allowOver) {
    var pct = target > 0 ? clamp(actual / target * 100, 0, 100) : 0;
    var over = !allowOver && target > 0 && actual > target * 1.08;
    var valueRight = unit === 'kcal'
      ? fmtInt(actual) + ' / ' + fmtInt(target) + ' 千卡'
      : fmtMacro(actual) + ' / ' + fmtMacro(target) + ' ' + unit;
    return '<div class="meal-progress-row' + (over ? ' is-over' : '') + '">' +
      '<div class="meal-progress-head"><span>' + esc(label) + '</span><span><b>' + valueRight.split(' / ')[0] + '</b> / ' + valueRight.split(' / ')[1] + '</span></div>' +
      '<div class="meal-progress-track" role="progressbar" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="' + target + '" aria-valuenow="' + Math.min(actual, target) + '"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
      '</div>';
  }

  function mealSleepBannerHTML(sleep) {
    if (!sleep) {
      return '<button type="button" class="meal-sleep-banner is-empty" data-action="sleep-open">' +
        '<span class="meal-sleep-ico">' + icon('sleep', 18) + '</span>' +
        '<span class="meal-sleep-copy"><small>昨晚睡眠</small><b>记录睡眠，联动今天的配餐与训练</b><em>还没有记录，点击补充</em></span>' +
        icon('chevronRight', 16) +
      '</button>';
    }
    return '<button type="button" class="meal-sleep-banner meal-sleep-banner--' + sleep.grade + '" data-action="sleep-open">' +
      '<span class="meal-sleep-ico">' + icon('sleep', 18) + '</span>' +
      '<span class="meal-sleep-copy"><small>昨晚睡眠 · ' + sleep.score + ' 分</small><b>' + esc(sleep.gradeLabel) + '</b><em>' + esc(sleep.trainingLabel) + ' · ' + esc(sleep.dietLabel) + '</em></span>' +
      icon('chevronRight', 16) +
    '</button>';
  }

  function intakeRowHTML(mealKey, mealLabel, calc) {
    if (calc) {
      return '<button type="button" class="intake-row is-recorded" data-action="intake-open" data-meal="' + esc(mealKey) + '" aria-label="修改' + esc(mealLabel) + '实际摄入">' +
        '<span class="intake-row-ico">' + icon('check', 16) + '</span>' +
        '<span class="intake-row-copy">' +
          '<small>实际摄入 · ' + fmtInt(calc.totals.kcal) + ' 千卡</small>' +
          '<b>' + esc(calc.summary) + '</b>' +
          '<em>蛋白质 ' + fmtMacro(calc.totals.protein) + ' g · 碳水 ' + fmtMacro(calc.totals.carbs) + ' g · 脂肪 ' + fmtMacro(calc.totals.fat) + ' g</em>' +
        '</span>' +
        '<span class="intake-row-action">' + icon('edit', 14) + '修改</span>' +
      '</button>';
    }
    return '<button type="button" class="intake-row is-empty" data-action="intake-open" data-meal="' + esc(mealKey) + '" aria-label="记录' + esc(mealLabel) + '实际摄入">' +
      '<span class="intake-row-ico">' + icon('meal', 16) + '</span>' +
      '<span class="intake-row-copy">' +
        '<small>实际摄入 · 未记录</small>' +
        '<b>这一餐实际吃了什么？</b>' +
        '<em>记下实际食物，营养统计只按真实摄入估算</em>' +
      '</span>' +
      '<span class="intake-row-action">' + icon('plus', 14) + '记录</span>' +
    '</button>';
  }

  function intakeProgressRow(label, actual, target, unit, allowOver) {
    var pct = target > 0 ? clamp(actual / target * 100, 0, 100) : 0;
    var over = !allowOver && target > 0 && actual > target * 1.08;
    return '<div class="intake-progress-row' + (over ? ' is-over' : '') + '">' +
      '<div class="intake-progress-head"><span>' + esc(label) + '</span><span><b>' +
        (unit === 'kcal' ? fmtInt(actual) : fmtMacro(actual)) + '</b> / ' +
        (unit === 'kcal' ? fmtInt(target) + ' 千卡' : fmtMacro(target) + ' ' + unit) +
      '</span></div>' +
      '<div class="intake-progress-track" role="progressbar" aria-label="实际' + esc(label) + '" aria-valuemin="0" aria-valuemax="' + target + '" aria-valuenow="' + Math.min(actual, target) + '"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
    '</div>';
  }

  function intakeSummaryHTML(intake, plan, offset) {
    var t = plan.targets;
    var totals = intake.totals;
    var title = offset === 0 ? '今日实际摄入' : '当日实际摄入';
    var statusText = intake.complete ? '三餐已记录' : (intake.hasAny ? '已记录 ' + intake.recordedMeals + ' / ' + intake.totalMeals + ' 餐' : '尚未记录');
    var statusTone = intake.complete ? 'is-complete' : (intake.hasAny ? 'is-partial' : 'is-empty');
    var diff = Math.round(totals.kcal - t.targetKcal);
    var diffText = intake.complete
      ? (diff === 0 ? '与目标一致' : '比目标' + (diff > 0 ? '高 ' : '低 ') + fmtInt(Math.abs(diff)) + ' 千卡')
      : (intake.hasAny ? '仅汇总已记录餐次' : '记录后估算');
    var body;
    if (!intake.hasAny) {
      body = '<div class="intake-empty">' +
        '<span class="intake-empty-ico">' + icon('meal', 24) + '</span>' +
        '<b>还没有记录实际摄入</b>' +
        '<p>在上面任一餐点「记录实际摄入」，选下真正吃的主餐与额外食物。未记录的餐次不会被当成“没吃”，也不会用配餐计划代替。</p>' +
      '</div>';
    } else {
      var mealLogs = '<ul class="intake-log-list" aria-label="已记录餐次">' + intake.mealList.map(function (item) {
        return '<li><span>' + esc(item.label) + '</span><p>' + esc(item.calc.summary) + '</p><b>' + fmtInt(item.calc.totals.kcal) + ' 千卡</b></li>';
      }).join('') + '</ul>';
      var advice = E.intakeAdvice(t, intake);
      body = '<div class="intake-card-top">' +
          '<div><b>' + fmtInt(totals.kcal) + '</b><span>千卡 / 目标 ' + fmtInt(t.targetKcal) + '</span></div>' +
          '<em>' + diffText + '</em>' +
        '</div>' +
        '<div class="intake-progress-list">' +
          intakeProgressRow('热量', totals.kcal, t.targetKcal, 'kcal', false) +
          intakeProgressRow('蛋白质', totals.protein, t.protein, 'g', false) +
          intakeProgressRow('碳水化合物', totals.carbs, t.carbs, 'g', false) +
          intakeProgressRow('脂肪', totals.fat, t.fat, 'g', false) +
          intakeProgressRow('膳食纤维', totals.fiber, t.fiber, 'g', true) +
        '</div>' +
        mealLogs +
        '<div class="meal-summary-advice intake-advice">' +
          '<b>' + icon('sparkle', 15) + '实际摄入分析</b>' +
          advice.map(function (line) { return '<p>' + esc(line) + '</p>'; }).join('') +
        '</div>';
    }
    return '<section class="intake-card' + (intake.hasAny ? '' : ' intake-card--empty') + '" aria-label="' + esc(title) + '">' +
      '<div class="intake-card-head">' +
        '<div><p class="overline">ACTUAL INTAKE</p><h2>' + title + '</h2></div>' +
        '<span class="intake-card-status ' + statusTone + '">' + icon('edit', 13) + statusText + '</span>' +
      '</div>' +
      '<p class="intake-card-sub">只统计你实际记录的食物；未记录的餐次不计入，也不会被当作“没吃”。</p>' +
      body +
      '<p class="meal-disclaimer intake-disclaimer">' + icon('info', 13) + '<span>实际摄入按菜库基础份量与常见食物份量估算，受品牌、可食部、烹饪方式和实际份量影响，可能与你摄入的真实数值有差异；不构成医疗或临床营养建议。</span></p>' +
    '</section>';
  }

  function mealHTML() {
    var date = mealDate();
    var plan = currentMealPlan();
    var dateKey = E.toDateKey(date);
    var intake = E.buildIntakeSummary(state.intakeLogs || {}, dateKey);
    var t = plan.targets;
    var offset = Number(ui.mealOffset) || 0;
    var relative = mealRelativeLabel(offset);
    var goalText = t.goalAdjustPct === 0
      ? '按当前目标维持每日消耗'
      : '按「' + t.goalLabel + '」目标' + (t.goalAdjustPct > 0 ? '上调' : '下调') + ' ' + Math.abs(t.goalAdjustPct) + '%';
    var statusTone = 'is-good';
    var statusLabel = '计划 · 接近目标';
    var kcalRatio = plan.totals.kcal / t.targetKcal;
    if (kcalRatio < 0.92) { statusTone = 'is-low'; statusLabel = '计划 · 略低于目标'; }
    else if (kcalRatio > 1.08) { statusTone = 'is-high'; statusLabel = '计划 · 略高于目标'; }
    var diffText = plan.kcalDiff === 0
      ? '与目标一致'
      : '比目标' + (plan.kcalDiff > 0 ? '高 ' : '低 ') + fmtInt(Math.abs(plan.kcalDiff)) + ' 千卡';
    var canPrev = offset > -7;
    var canNext = offset < 7;

    var macroTargets =
      '<div class="meal-target-macros">' +
        '<div><span>蛋白质</span><b>' + t.protein + '<small>g</small></b></div>' +
        '<div><span>碳水</span><b>' + t.carbs + '<small>g</small></b></div>' +
        '<div><span>脂肪</span><b>' + t.fat + '<small>g</small></b></div>' +
        '<div><span>纤维</span><b>' + t.fiber + '<small>g</small></b></div>' +
      '</div>';

    var targetCard =
      '<section class="meal-target-card" aria-label="每日营养目标">' +
        '<div class="meal-target-glow" aria-hidden="true"></div>' +
        '<div class="meal-target-top">' +
          '<div><p class="meal-target-kicker">' + icon('target', 13) + ' DAILY TARGET</p>' +
            '<div class="meal-target-kcal"><b>' + fmtInt(t.targetKcal) + '</b><span>千卡 / 天</span></div>' +
          '</div>' +
          '<button type="button" class="meal-adjust-btn" data-action="meal-open-settings">' + icon('sliders', 15) + '调整</button>' +
        '</div>' +
        '<p class="meal-target-desc">' + esc(goalText) + ' · ' + esc(t.activityLabel) + (t.floored ? ' · 已启用安全下限' : '') + '</p>' +
        macroTargets +
        '<div class="meal-target-foot">' +
          '<span>体重 <b>' + Number(t.weight).toFixed(1) + ' kg</b></span>' +
          '<span>基础代谢 <b>' + fmtInt(t.bmr) + '</b></span>' +
          '<span>日常消耗 <b>' + fmtInt(t.tdee) + '</b></span>' +
        '</div>' +
        '<p class="meal-target-settings">' + esc(plan.dietLabel) + ' · ' + esc(t.sexLabel) + ' · ' + t.age + ' 岁 · ' + t.height + ' cm · 体重取自个人档案</p>' +
      '</section>';

    var mealsHTML = plan.meals.map(function (meal, index) {
      var d = meal.dish;
      var tags = d.tags.slice(0, 3).map(function (tag) { return '<span>' + esc(tag) + '</span>'; }).join('');
      var allergen = d.allergens.length
        ? '<span class="dish-allergen">' + icon('shield', 11) + '过敏原：' + esc(d.allergens.join('、')) + '</span>'
        : '<span class="dish-allergen">' + icon('shield', 11) + '未标注常见过敏原</span>';
      return '<section class="meal-section" aria-label="' + meal.label + '搭配">' +
        '<div class="meal-section-head">' +
          '<div class="meal-section-label"><span class="meal-section-num">' + pad2(index + 1) + '</span><div><p class="overline">' + meal.en + ' · ' + meal.sharePct + '%</p><h2>' + meal.label + '</h2></div></div>' +
          '<span class="meal-section-target">本餐目标 ' + fmtInt(meal.targetKcal) + ' 千卡</span>' +
        '</div>' +
        '<p class="meal-section-sub">' + esc(meal.time) + ' · ' + esc(meal.tagline) + '</p>' +
        '<article class="dish-card dish-card--' + d.theme + '">' +
          '<div class="dish-card-top">' +
            '<span class="dish-emoji" aria-hidden="true">' + esc(d.emoji) + '</span>' +
            '<div class="dish-card-title"><h3>' + esc(d.name) + '</h3><p>' + esc(d.summary) + '</p></div>' +
          '</div>' +
          '<div class="dish-card-tags">' + tags + '<span class="dish-tag-index">第 ' + meal.optionIndex + ' / ' + meal.poolSize + ' 种</span></div>' +
          '<div class="dish-card-numbers">' +
            '<div><span>建议份量</span><b>' + meal.portions.toFixed(2) + '<small>份</small></b></div>' +
            '<div><span>热量</span><b>' + fmtInt(meal.actual.kcal) + '<small>千卡</small></b></div>' +
            '<div><span>蛋白质</span><b>' + fmtMacro(meal.actual.protein) + '<small>g</small></b></div>' +
            '<div><span>碳水</span><b>' + fmtMacro(meal.actual.carbs) + '<small>g</small></b></div>' +
          '</div>' +
          '<div class="dish-card-meta"><span>脂肪 ' + fmtMacro(meal.actual.fat) + ' g</span><span>纤维 ' + fmtMacro(meal.actual.fiber) + ' g</span>' + allergen + '</div>' +
          '<div class="dish-card-actions">' +
            '<button type="button" class="dish-btn dish-btn--ghost" data-action="meal-swap" data-meal="' + meal.key + '" aria-label="换一份' + meal.label + '">' + icon('refresh', 15) + '换一份</button>' +
            '<button type="button" class="dish-btn dish-btn--dark" data-action="meal-open-dish" data-meal="' + meal.key + '" aria-label="查看' + esc(d.name) + '的食材与做法">' + icon('book', 15) + '食材与做法' + icon('chevronRight', 14) + '</button>' +
          '</div>' +
        '</article>' +
        intakeRowHTML(meal.key, meal.label, intake.meals[meal.key]) +
      '</section>';
    }).join('');

    var summaryCard =
      '<section class="meal-summary" aria-label="配餐计划合计">' +
        '<div class="meal-summary-head">' +
          '<div><p class="overline">PLAN TOTAL</p><h2>' + (offset === 0 ? '今日配餐计划合计' : '当日配餐计划合计') + '</h2></div>' +
          '<span class="meal-summary-status ' + statusTone + '">' + statusLabel + '</span>' +
        '</div>' +
        '<p class="meal-summary-sub">' + icon('info', 13) + '以下是动刻建议的三餐搭配合计，不等于你实际吃了多少；实际摄入请记录后查看上方卡片。</p>' +
        '<div class="meal-summary-top">' +
          '<div><b>' + fmtInt(plan.totals.kcal) + '</b><span>千卡 / 目标 ' + fmtInt(t.targetKcal) + '</span></div>' +
          '<em>' + diffText + '</em>' +
        '</div>' +
        '<div class="meal-progress-list">' +
          mealProgressRow('热量', plan.totals.kcal, t.targetKcal, 'kcal', false) +
          mealProgressRow('蛋白质', plan.totals.protein, t.protein, 'g', false) +
          mealProgressRow('碳水化合物', plan.totals.carbs, t.carbs, 'g', false) +
          mealProgressRow('脂肪', plan.totals.fat, t.fat, 'g', false) +
          mealProgressRow('膳食纤维', plan.totals.fiber, t.fiber, 'g', true) +
        '</div>' +
        '<div class="meal-summary-advice">' +
          '<b>' + icon('sparkle', 15) + '配餐提示</b>' +
          plan.advice.map(function (line) { return '<p>' + esc(line) + '</p>'; }).join('') +
        '</div>' +
        '<p class="meal-disclaimer">' + icon('info', 13) + '<span>配餐与营养数值是按常见食材估算的一般性参考，不构成医疗或临床营养建议。孕期、哺乳期、儿童青少年，以及糖尿病、肾病、痛风、进食障碍或食物过敏人群，请先咨询医生或注册营养师；如食用后不适，请停止并就医。</span></p>' +
      '</section>';

    return '<div class="screen meal-screen">' +
      '<header class="page-head meal-head">' +
        '<div><p class="overline">DAILY NUTRITION</p><h1>科学配餐</h1><p class="page-sub">按目标与体重安排三餐；实际摄入另按你吃下的食物估算。</p></div>' +
        '<button type="button" class="meal-settings-btn" data-action="meal-open-settings" aria-label="调整配餐目标">' + icon('sliders', 18) + '<span>调整</span></button>' +
      '</header>' +
      '<section class="meal-datebar" aria-label="配餐日期">' +
        '<button type="button" class="meal-date-arrow" data-action="meal-day-prev" aria-label="前一天"' + (canPrev ? '' : ' disabled') + '>' + icon('chevronLeft', 18) + '</button>' +
        '<div class="meal-date-center"><b>' + esc(dateCN(date)) + '</b><span class="meal-date-chip' + (offset === 0 ? ' is-today' : '') + '">' + esc(relative) + '</span></div>' +
        '<button type="button" class="meal-date-arrow" data-action="meal-day-next" aria-label="后一天"' + (canNext ? '' : ' disabled') + '>' + icon('chevronRight', 18) + '</button>' +
      '</section>' +
      (offset !== 0 ? '<button type="button" class="meal-today-btn" data-action="meal-day-today">' + icon('refresh', 13) + '回到今天</button>' : '') +
      (offset === 0 ? mealSleepBannerHTML(plan.sleep) : '') +
      targetCard +
      mealsHTML +
      intakeSummaryHTML(intake, plan, offset) +
      summaryCard +
      '<p class="meal-footnote">每日 3 餐按早餐 25% · 午餐 40% · 晚餐 35% 分配建议热量；每餐都提供至少 3 种可选搭配，点「换一份」即可轮换。实际摄入在每餐下方记录，并与配餐计划分开统计。</p>' +
    '</div>';
  }

  function dishSheetHTML(meal) {
    var d = meal.dish;
    var ingredients = meal.ingredients.map(function (item) {
      return '<li><span>' + esc(item.name) + '</span><b>' + fmtQty(item.qty, item.unit) + ' ' + esc(item.unit) + '</b></li>';
    }).join('');
    var steps = d.steps.map(function (step, i) {
      return '<li><span>' + pad2(i + 1) + '</span><p>' + esc(step) + '</p></li>';
    }).join('');
    var allergens = d.allergens.length
      ? '含 ' + esc(d.allergens.join('、')) + '。请核对食材与调味料标签；严重过敏者请勿选择，并咨询专业人士。'
      : '未标注常见过敏原，但仍请核对实际食材与包装标签，留意交叉污染。';
    return '<div class="sheet-scroll">' +
        '<header class="dish-hero t-' + d.theme + '">' +
          '<span class="sheet-handle" aria-hidden="true"></span>' +
          '<button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭菜品详情">' + icon('close', 20) + '</button>' +
          '<div class="dish-hero-top"><span class="glass-chip">' + icon(meal.icon, 13) + meal.label + '</span><span class="glass-chip glass-chip--match">建议 ' + meal.portions.toFixed(2) + ' 份</span></div>' +
          '<div class="dish-hero-emoji" aria-hidden="true">' + esc(d.emoji) + '</div>' +
          '<div class="dish-hero-copy"><p class="course-hero-kicker">' + esc(meal.en) + ' · ' + esc(meal.label) + '</p><h2>' + esc(d.name) + '</h2><p>' + esc(d.summary) + '</p></div>' +
        '</header>' +
        '<div class="sheet-body">' +
          '<div class="dish-macro-grid">' +
            '<div><span>热量</span><b>' + fmtInt(meal.actual.kcal) + '<small>千卡</small></b></div>' +
            '<div><span>蛋白质</span><b>' + fmtMacro(meal.actual.protein) + '<small>g</small></b></div>' +
            '<div><span>碳水</span><b>' + fmtMacro(meal.actual.carbs) + '<small>g</small></b></div>' +
            '<div><span>脂肪</span><b>' + fmtMacro(meal.actual.fat) + '<small>g</small></b></div>' +
          '</div>' +
          '<div class="dish-serving-line">' + icon('scale', 14) + '本餐目标 ' + fmtInt(meal.targetKcal) + ' 千卡 · 膳食纤维约 ' + fmtMacro(meal.actual.fiber) + ' g</div>' +
          '<div class="sheet-section-head"><h3>食材清单</h3><span>按 ' + meal.portions.toFixed(2) + ' 份换算</span></div>' +
          '<ul class="dish-ingredients">' + ingredients + '</ul>' +
          '<div class="sheet-section-head"><h3>做法</h3><span>' + d.steps.length + ' 步完成</span></div>' +
          '<ol class="steps-list">' + steps + '</ol>' +
          '<div class="note-grid">' +
            '<div class="note-box"><b>' + icon('sparkle', 15) + '营养师提示</b><p>' + esc(d.tip) + '</p></div>' +
            '<div class="note-box note-box--warn"><b>' + icon('shield', 15) + '过敏原</b><p>' + allergens + '</p></div>' +
          '</div>' +
          '<p class="sheet-disclaimer">食材用量和营养数值为估算值，会受品牌、可食部和烹饪方式影响。调味料请按个人情况减少盐、糖和油；特殊人群请先咨询医生或注册营养师。</p>' +
        '</div>' +
      '</div>' +
      '<footer class="sheet-actions"><button type="button" class="btn btn-dark btn-block" data-action="close-sheet" data-autofocus>关闭详情</button></footer>';
  }

  function nutritionSheetHTML() {
    var n = E.normalizeNutrition(state.nutrition);
    var p = state.profile;
    var goal = D.GOALS[p.goal];
    var dietOptions = Object.keys(D.DIET_META).map(function (key) {
      var item = D.DIET_META[key];
      var checked = n.diet === key;
      return '<label class="nut-option">' +
        '<input type="radio" name="nutrition-diet" value="' + key + '"' + (checked ? ' checked data-autofocus' : '') + '>' +
        '<span class="nut-option-body"><span class="nut-option-title"><b>' + item.label + '</b><em>' + item.en + '</em></span><small>' + esc(item.desc) + '</small></span>' +
      '</label>';
    }).join('');
    var sexOptions = [['unspecified', '不指定'], ['female', '女'], ['male', '男']].map(function (pair) {
      var checked = n.sex === pair[0];
      return '<label class="nut-sex-option"><input type="radio" name="nutrition-sex" value="' + pair[0] + '"' + (checked ? ' checked' : '') + '><span>' + pair[1] + '</span></label>';
    }).join('');
    var activityOptions = Object.keys(D.ACTIVITY_META).map(function (key) {
      var item = D.ACTIVITY_META[key];
      return '<option value="' + key + '"' + (n.activity === key ? ' selected' : '') + '>' + esc(item.label) + (item.factor ? ' · 系数 ' + item.factor : ' · 按训练量估算') + '</option>';
    }).join('');
    return '<span class="sheet-handle" aria-hidden="true"></span>' +
      '<button type="button" class="sheet-close sheet-close--dark" data-action="close-sheet" aria-label="关闭配餐设置">' + icon('close', 20) + '</button>' +
      '<div class="sheet-scroll nutrition-scroll">' +
        '<div class="nutrition-head">' +
          '<span class="confirm-icon t-lime">' + icon('sliders', 26) + '</span>' +
          '<p class="overline">NUTRITION SETTINGS</p>' +
          '<h2>调整配餐目标</h2>' +
          '<p>动刻会用你的目标、体重、饮食偏好和活动量，重新估算每日热量与三大营养素，并重排三餐。</p>' +
        '</div>' +
        '<div class="nutrition-body">' +
          '<div class="nut-weight-note">' + icon('scale', 17) + '<div><b>当前档案：' + Number(p.weight).toFixed(1) + ' kg · ' + esc(goal ? goal.label : '目标') + '</b><span>体重可在「我的 → 记录体重」更新，配餐会自动随之调整。</span></div></div>' +
          '<fieldset class="nut-fieldset">' +
            '<legend class="field-label">饮食偏好</legend>' +
            '<div class="nut-option-list">' + dietOptions + '</div>' +
          '</fieldset>' +
          '<fieldset class="nut-fieldset">' +
            '<legend class="field-label">生理性别 <span>用于基础代谢估算</span></legend>' +
            '<div class="nut-sex-grid">' + sexOptions + '</div>' +
          '</fieldset>' +
          '<div class="nut-input-grid">' +
            '<label class="nut-input-field"><span>年龄</span><span class="nut-input-wrap"><input id="nutrition-age" type="number" inputmode="numeric" min="14" max="100" step="1" value="' + n.age + '" required aria-describedby="nutrition-age-help"><em>岁</em></span></label>' +
            '<label class="nut-input-field"><span>身高</span><span class="nut-input-wrap"><input id="nutrition-height" type="number" inputmode="numeric" min="120" max="230" step="1" value="' + n.height + '" required aria-describedby="nutrition-height-help"><em>cm</em></span></label>' +
          '</div>' +
          '<p class="field-help" id="nutrition-age-help">请输入 14–100 岁的年龄；身高范围 120–230 cm。</p>' +
          '<div class="nut-fieldset">' +
            '<label class="field-label" for="nutrition-activity">日常活动水平</label>' +
            '<div class="nut-select-wrap"><select id="nutrition-activity" name="nutrition-activity">' + activityOptions + '</select>' + icon('chevronRight', 16) + '</div>' +
            '<p class="field-help">「自动估算」会根据你的档案训练频率 × 时长计算；手动选项适合日常步行或体力活动较多的人。</p>' +
          '</div>' +
          '<div class="nut-method-note">' + icon('info', 15) + '<p>基础代谢采用 Mifflin–St Jeor 公式，结合活动系数与目标调节；减脂目标最低不低于女性 1200 / 男性 1500 / 未指定 1350 千卡。结果是一般性估算，不替代医生或注册营养师的专业评估。</p></div>' +
        '</div>' +
      '</div>' +
      '<footer class="sheet-actions">' +
        '<button type="button" class="btn btn-ghost sheet-secondary" data-action="close-sheet">取消</button>' +
        '<button type="submit" class="btn btn-dark btn-flex">' + icon('target', 17) + '保存并重新配餐</button>' +
      '</footer>';
  }

  function sleepTrainingEffect(info) {
    if (!info) {
      return {
        title: '记录后自动匹配',
        text: '记录昨晚睡眠后，动刻会为今天匹配更合适的训练强度，并把恢复放在第一位。'
      };
    }
    var plan = getTodayPlan();
    if (plan.isCustomToday) {
      if (info.grade === 'poor') {
        return {
          title: '保留今日自选课程',
          text: '你今天手动选择了课程，动刻不会强制替换；但昨晚恢复不够，建议降低强度或改练舒缓拉伸。'
        };
      }
      if (info.grade === 'fair') {
        return {
          title: '保留今日自选课程',
          text: '自选课程会保留；昨晚睡眠有点欠账，建议降低一档强度、延长组间休息。'
        };
      }
      return { title: '按计划训练', text: '恢复充足，可以按自己的安排完成今天的训练。' };
    }
    var schedule = D.SCHEDULES[state.profile.frequency] || D.SCHEDULES[4];
    var plannedTraining = schedule.indexOf(E.mondayIndex(nowDate())) >= 0;
    if (info.grade === 'poor') {
      if (!plannedTraining) {
        return {
          title: '今天是恢复日',
          text: '今天原计划就是轻量舒展；昨晚恢复不够，更应保持轻松，不必加练。'
        };
      }
      return {
        title: '今日以舒缓恢复为主',
        text: '今日推荐已按睡眠状态降为轻量舒展，先恢复再训练；你仍可在课程库手动选择其他课程。'
      };
    }
    if (plan.isRecovery) {
      return {
        title: '今天是恢复日',
        text: info.grade === 'fair'
          ? '今天原计划就是轻量舒展；昨晚睡眠有点欠账，保持轻松即可，不必加练。'
          : '今天原计划就是轻量舒展；昨晚恢复充足，按恢复日安排拉伸即可，也不必额外加练。'
      };
    }
    if (info.grade === 'fair') {
      return {
        title: '保留训练，建议降一档',
        text: '今天仍可训练；建议降低强度、延长组间休息，不追求个人最好成绩。'
      };
    }
    return {
      title: '按计划训练',
      text: '恢复充足，可以按计划完成今天的训练，仍以动作质量和身体感受为准。'
    };
  }

  function sleepDietEffect(info) {
    if (!info) {
      return {
        title: '记录后自动匹配',
        text: '记录昨晚睡眠后，配餐页会在饮食提示中给出更贴合今天状态的建议。'
      };
    }
    return { title: info.dietLabel, text: info.dietAdvice };
  }

  function sleepHoursText(hours) {
    return Number(hours).toFixed(1);
  }

  function sleepSheetHTML() {
    var key = todayKey();
    var entry = (state.sleepLogs || {})[key] || null;
    var info = E.sleepSummary(entry);
    var trend = E.buildSleepTrend(state.sleepLogs || {}, nowDate());
    var hours = entry ? entry.hours : 7.5;
    var quality = entry ? entry.quality : 3;
    var selectedFactors = entry && Array.isArray(entry.factors) ? entry.factors : [];
    var training = sleepTrainingEffect(info);
    var diet = sleepDietEffect(info);
    var preview = E.sleepSummary({ hours: hours, quality: quality, factors: [] });
    var bars = trend.days.map(function (day) {
      var s = day.summary;
      var grade = s ? s.grade : 'empty';
      return '<div class="sleep-bar' + (s ? '' : ' is-empty') + (day.key === key ? ' is-today' : '') + '">' +
        '<span class="sleep-bar-score">' + (s ? s.score : '–') + '</span>' +
        '<span class="sleep-bar-track"><i class="sleep-bar-fill sleep-bar-fill--' + grade + '" style="height:' + (s ? Math.max(8, s.score) : 0) + '%"></i></span>' +
        '<span class="sleep-bar-day">' + WEEK_SHORT[day.weekday] + '<small>' + day.date.getDate() + '</small></span>' +
      '</div>';
    }).join('');
    var qualityOptions = D.SLEEP_QUALITY_LABELS.map(function (label, index) {
      var value = index + 1;
      return '<label class="sleep-quality-option">' +
        '<input type="radio" name="sleep-quality" value="' + value + '"' + (quality === value ? ' checked' : '') + '>' +
        '<span><i aria-hidden="true">' + SLEEP_QUALITY_EMOJI[index] + '</i><b>' + esc(label) + '</b></span>' +
      '</label>';
    }).join('');
    var factorOptions = D.SLEEP_FACTORS.map(function (factor) {
      var checked = selectedFactors.indexOf(factor) >= 0;
      return '<label class="sleep-factor-option">' +
        '<input type="checkbox" name="sleep-factor" value="' + esc(factor) + '"' + (checked ? ' checked' : '') + '>' +
        '<span><i></i>' + esc(factor) + '</span>' +
      '</label>';
    }).join('');
    return '<div class="sheet-scroll sleep-scroll">' +
        '<header class="sleep-hero">' +
          '<span class="sheet-handle" aria-hidden="true"></span>' +
          '<button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭睡眠质量窗口">' + icon('close', 20) + '</button>' +
          '<div class="sleep-hero-top"><span class="glass-chip">' + icon('sleep', 13) + 'SLEEP QUALITY</span><span class="glass-chip glass-chip--match">成人参考 7–9 小时</span></div>' +
          '<div class="sleep-hero-main">' +
            '<span class="sleep-score-ring sleep-score-ring--' + (info ? info.grade : 'empty') + '" style="--sleep-score:' + (info ? info.score : 0) + '"><i><b>' + (info ? info.score : '--') + '</b><small>' + (info ? '分' : '') + '</small></i></span>' +
            '<div class="sleep-hero-copy"><p class="course-hero-kicker">LAST NIGHT · 昨晚</p><h2>睡眠质量</h2><p>' + (info ? esc(info.gradeLabel) + ' · ' + sleepHoursText(info.hours) + ' 小时' : '还没有记录，填写下面的睡眠情况') + '</p></div>' +
          '</div>' +
          '<p class="sleep-hero-foot">' + icon('heart', 14) + '昨晚的恢复，会影响今天的训练强度与食欲节律。</p>' +
        '</header>' +
        '<div class="sleep-body">' +
          '<section class="sleep-trend-card" aria-label="最近 7 天睡眠评分">' +
            '<div class="section-row"><div><p class="overline">LAST 7 DAYS</p><h3>最近 7 天</h3></div><span class="sleep-avg">' + (trend.recordedCount ? '平均 ' + trend.avgScore + ' 分 · ' + sleepHoursText(trend.avgHours) + ' 小时' : '暂无记录') + '</span></div>' +
            '<div class="sleep-bars" role="img" aria-label="最近 7 天睡眠评分">' + bars + '</div>' +
          '</section>' +

          '<section class="sleep-effect-list" aria-label="睡眠对今天的影响">' +
            '<div class="sleep-effect-card sleep-effect-card--training">' +
              '<div class="sleep-effect-head"><span class="sleep-effect-ico">' + icon('dumbbell', 18) + '</span><div><small>对今日训练的影响</small><b>' + esc(training.title) + '</b></div><button type="button" class="sleep-effect-link" data-action="sleep-go" data-tab="home">查看训练' + icon('chevronRight', 13) + '</button></div>' +
              '<p>' + esc(training.text) + '</p>' +
            '</div>' +
            '<div class="sleep-effect-card sleep-effect-card--diet">' +
              '<div class="sleep-effect-head"><span class="sleep-effect-ico">' + icon('meal', 18) + '</span><div><small>对今日配餐的影响</small><b>' + esc(diet.title) + '</b></div><button type="button" class="sleep-effect-link" data-action="sleep-go" data-tab="meal">查看配餐' + icon('chevronRight', 13) + '</button></div>' +
              '<p>' + esc(diet.text) + '</p>' +
            '</div>' +
          '</section>' +

          '<section class="sleep-form-card" aria-label="记录昨晚睡眠">' +
            '<div class="sleep-form-head"><div><p class="overline">LAST NIGHT LOG</p><h3>记录昨晚睡眠</h3></div><span class="sleep-record-state">' + (info ? '已记录 · ' + sleepHoursText(info.hours) + ' 小时' : '未记录') + '</span></div>' +
            '<fieldset class="sleep-fieldset">' +
              '<legend class="field-label">睡眠时长</legend>' +
              '<div class="sleep-hours-head"><label for="sleep-hours-input">大概睡了多久</label><output id="sleep-hours-output" for="sleep-hours-input">' + sleepHoursText(hours) + '<small>小时</small></output></div>' +
              '<input type="range" id="sleep-hours-input" name="sleep-hours" min="3" max="12" step="0.5" value="' + hours + '" data-autofocus aria-describedby="sleep-hours-help">' +
              '<div class="sleep-range-scale"><span>3h</span><span>建议 7–9h</span><span>12h</span></div>' +
              '<p class="field-help" id="sleep-hours-help">按整晚实际睡着的时间估计即可，不需要精确到分钟。</p>' +
            '</fieldset>' +
            '<fieldset class="sleep-fieldset">' +
              '<legend class="field-label">睡眠质量</legend>' +
              '<div class="sleep-quality-grid">' + qualityOptions + '</div>' +
            '</fieldset>' +
            '<fieldset class="sleep-fieldset">' +
              '<legend class="field-label">影响因素 <span>可多选</span></legend>' +
              '<div class="sleep-factor-grid">' + factorOptions + '</div>' +
            '</fieldset>' +
            '<div class="sleep-live" aria-live="polite"><span>预计评分</span><b id="sleep-live-score">' + preview.score + '</b><em>分</em><strong id="sleep-live-grade" class="sleep-live-grade sleep-live-grade--' + preview.grade + '">' + esc(preview.gradeLabel) + '</strong></div>' +
          '</section>' +

          '<div class="nut-method-note sleep-method-note">' + icon('info', 15) + '<p>评分由睡眠时长（55%）与主观睡眠质量（45%）估算，仅作日常自我观察与训练、饮食安排的参考，不是医学检查。若持续失眠、打鼾憋醒或白天明显嗜睡，请咨询医生或睡眠专业人士。</p></div>' +
        '</div>' +
      '</div>' +
      '<footer class="sheet-actions">' +
        '<button type="button" class="btn btn-ghost sheet-secondary" data-action="close-sheet">取消</button>' +
        '<button type="submit" class="btn btn-dark btn-flex">' + icon('check', 17) + '保存睡眠</button>' +
      '</footer>';
  }

  function updateSleepPreview() {
    var form = $('.sheet--sleep');
    if (!form) return;
    var hoursInput = form.querySelector('#sleep-hours-input');
    var qualityInput = form.querySelector('input[name="sleep-quality"]:checked');
    if (!hoursInput || !qualityInput) return;
    var hours = Number(hoursInput.value);
    var quality = Number(qualityInput.value);
    var output = form.querySelector('#sleep-hours-output');
    if (output) output.innerHTML = sleepHoursText(hours) + '<small>小时</small>';
    var preview = E.sleepSummary({ hours: hours, quality: quality, factors: [] });
    if (!preview) return;
    var scoreEl = form.querySelector('#sleep-live-score');
    var gradeEl = form.querySelector('#sleep-live-grade');
    if (scoreEl) scoreEl.textContent = String(preview.score);
    if (gradeEl) {
      gradeEl.textContent = preview.gradeLabel;
      gradeEl.className = 'sleep-live-grade sleep-live-grade--' + preview.grade;
    }
  }

  /* ------------------------------------------------------------------ *
   *  城市与实时天气：Open-Meteo 快照 + 室内 / 室外运动建议
   * ------------------------------------------------------------------ */
  function filterWeatherCities(query) {
    var q = String(query || '').trim().toLowerCase();
    var cities = D.CITIES || [];
    if (!q) return cities.slice();
    return cities.filter(function (city) {
      return city.name.toLowerCase().indexOf(q) >= 0 || city.region.toLowerCase().indexOf(q) >= 0 || city.id.toLowerCase().indexOf(q) >= 0;
    });
  }

  function weatherCityListHTML(query) {
    var cities = filterWeatherCities(query);
    if (!cities.length) {
      return '<div class="weather-empty">' +
        '<span class="weather-empty-ico">' + icon('search', 22) + '</span>' +
        '<b>没有找到匹配的城市</b>' +
        '<p>试试输入城市名，或者「华东」「华南」这样的地区名。</p>' +
        '<button type="button" class="text-btn" data-action="weather-search-clear">清除搜索</button>' +
      '</div>';
    }
    var activeId = currentCity().id;
    var groups = [];
    cities.forEach(function (city) {
      var last = groups[groups.length - 1];
      if (!last || last.region !== city.region) {
        last = { region: city.region, cities: [] };
        groups.push(last);
      }
      last.cities.push(city);
    });
    return groups.map(function (group) {
      return '<section class="weather-city-group" aria-label="' + esc(group.region) + '">' +
        '<h4>' + esc(group.region) + '</h4>' +
        '<div class="weather-city-grid">' +
          group.cities.map(function (city) {
            var active = city.id === activeId;
            return '<button type="button" class="weather-city' + (active ? ' is-active' : '') + '" data-action="weather-city" data-city="' + esc(city.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
              '<span>' + esc(city.name) + '</span>' + (active ? icon('check', 13) : '') +
            '</button>';
          }).join('') +
        '</div>' +
      '</section>';
    }).join('');
  }

  function weatherCityCountText(query) {
    var count = filterWeatherCities(query).length;
    var trimmed = String(query || '').trim();
    return trimmed ? '找到 ' + count + ' 个城市' : '共 ' + count + ' 个城市';
  }

  function updateWeatherCityList() {
    var list = $('#weather-city-list');
    if (list) list.innerHTML = weatherCityListHTML(ui.weatherQuery);
    var count = $('#weather-city-count');
    if (count) count.textContent = weatherCityCountText(ui.weatherQuery);
  }

  function weatherSheetHTML() {
    var city = currentCity();
    var w = state.weather || {};
    var snapshot = w.snapshot;
    var fetchedToday = weatherFetchedToday();
    var fresh = E.isWeatherFresh(w, new Date());
    var meta = snapshot ? E.weatherMetaFor(snapshot.weatherCode) : null;
    var advice = snapshot ? E.weatherAdvice(snapshot) : null;
    var tone = meta ? meta.tone : 'idle';
    var loading = !!ui.weatherLoading;
    var error = ui.weatherError || '';
    var heroTop = '<div class="weather-hero-top"><span class="glass-chip">' + icon('cloud', 13) + 'CITY WEATHER</span><span class="glass-chip glass-chip--match">实时天气 · Open-Meteo</span></div>';
    var heroMain = '<div class="weather-hero-main">' +
      '<div class="weather-hero-copy">' +
        '<p class="course-hero-kicker">' + esc(city.region) + ' · CHINA</p>' +
        '<h2>' + esc(city.name) + '</h2>' +
        (snapshot
          ? '<p>' + (fetchedToday ? '今天' : '上次获取') + ' ' + esc(meta.label) + '，体感 ' + fmtTemp(snapshot.apparent) + '</p>'
          : '<p>选择城市，查看当地实时天气与室内外运动建议。</p>') +
      '</div>' +
      (snapshot ? '<div class="weather-hero-temp"><span class="weather-hero-ico">' + icon(meta.icon, 42) + '</span><b>' + fmtTemp(snapshot.temperature) + '</b></div>' : '') +
    '</div>';
    var heroStatus = '';
    if (loading) {
      heroStatus += '<div class="weather-status weather-status--loading">' + icon('refresh', 14) + '<span>正在获取 ' + esc(city.name) + ' 的实时天气…</span></div>';
    }
    if (error) {
      heroStatus += '<div class="weather-status weather-status--error">' + icon('info', 14) + '<span>' + esc(error) + '</span><button type="button" class="weather-inline-btn" data-action="weather-refresh">重试</button></div>';
    }
    if (snapshot && !fetchedToday && !loading) {
      heroStatus += '<div class="weather-status weather-status--cache">' + icon('clock', 14) + '<span>以上为上次获取的天气快照，点击刷新获取今天的数据。</span></div>';
    } else if (snapshot && !fresh && !loading && !error) {
      heroStatus += '<div class="weather-status weather-status--cache">' + icon('clock', 14) + '<span>这份天气快照已超过 30 分钟，点击刷新可获取最新情况。</span></div>';
    }
    var metrics = '';
    if (snapshot) {
      metrics = '<div class="weather-metrics" aria-label="当前天气详情">' +
        '<div><span>体感</span><b>' + fmtTemp(snapshot.apparent) + '</b></div>' +
        '<div><span>最高 / 最低</span><b>' + fmtTemp(snapshot.maxTemp) + ' / ' + fmtTemp(snapshot.minTemp) + '</b></div>' +
        '<div><span>降水概率</span><b>' + (snapshot.rainChance === null ? '—' : snapshot.rainChance + '%') + '</b></div>' +
        '<div><span>湿度</span><b>' + snapshot.humidity + '%</b></div>' +
        '<div><span>风速</span><b>' + snapshot.windSpeed + ' km/h</b></div>' +
      '</div>';
    } else if (!loading && !error) {
      heroStatus += '<div class="weather-status weather-status--loading">' + icon('cloud', 14) + '<span>打开后会自动获取当前城市的天气。</span></div>';
    }
    var adviceHTML = advice ? '<section class="weather-advice weather-advice--' + esc(advice.tone) + '" aria-label="今日运动建议">' +
      '<div class="weather-advice-head">' +
        '<span class="weather-advice-icon">' + icon(advice.icon, 24) + '</span>' +
        '<div><p class="overline">TODAY\'S MOVE</p><h3>' + esc(advice.title) + '</h3></div>' +
        '<span class="weather-advice-chip">' + esc(advice.label) + '</span>' +
      '</div>' +
      '<p class="weather-advice-reason">' + esc(advice.reason) + '</p>' +
      '<ul class="weather-advice-tips">' + advice.tips.map(function (tip) {
        return '<li>' + icon('check', 14) + '<span>' + esc(tip) + '</span></li>';
      }).join('') + '</ul>' +
      '<div class="weather-advice-actions">' +
        '<button type="button" class="btn btn-dark" data-action="weather-go" data-tab="home">' + icon('dumbbell', 16) + '查看今日训练</button>' +
        '<button type="button" class="btn btn-ghost" data-action="weather-library">' + icon('book', 15) + '课程库</button>' +
      '</div>' +
      '<p class="weather-advice-note">建议依据天气现象、体感温度、降水概率和风速自动生成，不会修改你的档案或今日训练；请同时留意当地气象部门发布的预警。</p>' +
    '</section>' : '';
    var updateRow = '<div class="weather-update-row">' +
      '<span class="weather-update-copy">' + icon('clock', 13) +
        (w.fetchedAt ? (fetchedToday ? '今天 ' : '上次 ') + timeOfISO(w.fetchedAt) + ' 更新 · ' + esc(city.name) : '尚未获取 ' + esc(city.name) + ' 的天气') +
        ' · 数据来源 Open-Meteo</span>' +
      '<button type="button" class="weather-refresh-btn" data-action="weather-refresh"' + (loading ? ' disabled' : '') + '>' + icon('refresh', 14) + (loading ? '更新中' : '刷新天气') + '</button>' +
    '</div>';
    return '<div class="sheet-scroll weather-scroll">' +
        '<header class="weather-hero weather-hero--' + esc(tone) + '">' +
          '<span class="sheet-handle" aria-hidden="true"></span>' +
          '<button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭城市与天气窗口">' + icon('close', 20) + '</button>' +
          heroTop + heroMain + metrics + heroStatus +
        '</header>' +
        '<div class="weather-body">' +
          updateRow +
          adviceHTML +
          '<section class="weather-cities" aria-label="选择城市">' +
            '<div class="section-row"><div><p class="overline">CHOOSE CITY</p><h3>选择城市</h3></div><span class="weather-city-count" id="weather-city-count">' + weatherCityCountText(ui.weatherQuery) + '</span></div>' +
            '<p class="weather-cities-hint">切换城市后会重新获取当地实时天气，并在首页显示今天的室内 / 室外运动建议。</p>' +
            '<div class="weather-search">' +
              icon('search', 16) +
              '<input id="weather-city-search" type="search" value="' + esc(ui.weatherQuery) + '" placeholder="搜索城市或地区，如 北京、华东" autocomplete="off" enterkeyhint="search" aria-label="搜索城市或地区">' +
              '<button type="button" class="weather-search-clear" data-action="weather-search-clear" aria-label="清空城市搜索">清空</button>' +
            '</div>' +
            '<div id="weather-city-list" class="weather-city-list" aria-live="polite">' + weatherCityListHTML(ui.weatherQuery) + '</div>' +
          '</section>' +
          '<p class="weather-footnote">' + icon('info', 13) + '<span>天气数据来自 <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>（无需登录的公开天气接口）。打开窗口、选择城市或点击刷新时会向 Open-Meteo 发送所选城市的经纬度；天气建议只是一般性参考，不构成医疗建议或安全保证。</span></p>' +
        '</div>' +
      '</div>' +
      '<footer class="sheet-actions"><button type="button" class="btn btn-ghost btn-block" data-action="close-sheet">关闭</button></footer>';
  }

  /* ------------------------------------------------------------------ *
   *  实际摄入：按实际吃下的主餐与额外食物记录，独立于配餐计划
   * ------------------------------------------------------------------ */
  function intakeFoodGroupsHTML(extras) {
    var groups = [];
    (D.QUICK_FOODS || []).forEach(function (food) {
      var groupName = food.group || '其他';
      var last = groups[groups.length - 1];
      if (!last || last.name !== groupName) {
        last = { name: groupName, foods: [] };
        groups.push(last);
      }
      last.foods.push(food);
    });
    return groups.map(function (group) {
      return '<div class="intake-food-group">' +
        '<h4>' + esc(group.name) + '</h4>' +
        '<div class="intake-food-list">' +
          group.foods.map(function (food) {
            var qty = Number(extras[food.id]) || 0;
            return '<div class="intake-food-row">' +
              '<div class="intake-food-copy"><b>' + esc(food.name) + '</b><small>' + esc(food.serving) + ' · ' + food.kcal + ' 千卡 / 份</small></div>' +
              '<div class="intake-stepper">' +
                '<button type="button" class="intake-step" data-action="intake-step" data-food="' + esc(food.id) + '" data-delta="-0.25" aria-label="减少' + esc(food.name) + '">−</button>' +
                '<input type="number" inputmode="decimal" name="intake-extra" data-food="' + esc(food.id) + '" min="0" max="10" step="0.25" value="' + qty + '" aria-label="' + esc(food.name) + '份数">' +
                '<button type="button" class="intake-step" data-action="intake-step" data-food="' + esc(food.id) + '" data-delta="0.25" aria-label="增加' + esc(food.name) + '">+</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('');
  }

  function intakeDishOptions(selectedId) {
    var html = '<option value="none"' + (selectedId === 'none' ? ' selected' : '') + '>未吃主餐（只记录额外食物）</option>';
    E.MEAL_KEYS.forEach(function (mealKey) {
      var dishes = (D.DISHES || []).filter(function (dish) { return dish.meal === mealKey; });
      if (!dishes.length) return;
      var label = (D.MEAL_META[mealKey] && D.MEAL_META[mealKey].label) || mealKey;
      html += '<optgroup label="' + esc(label) + '">' + dishes.map(function (dish) {
        return '<option value="' + esc(dish.id) + '"' + (selectedId === dish.id ? ' selected' : '') + '>' + esc(dish.name) + ' · ' + dish.kcal + ' 千卡 / 份</option>';
      }).join('') + '</optgroup>';
    });
    return html;
  }

  function intakeSheetHTML(mealKey) {
    var key = E.toDateKey(mealDate());
    var existing = ((state.intakeLogs || {})[key] || {})[mealKey] || null;
    var norm = existing ? E.normalizeIntakeEntry(existing) : null;
    var selectedDish = norm ? norm.mainDishId : 'none';
    var servings = norm && norm.mainDishId !== 'none' && norm.servings > 0 ? norm.servings : 1;
    var extras = norm ? norm.extras : {};
    var initialCalc = norm ? E.calculateIntake(norm) : null;
    var meta = D.MEAL_META[mealKey];
    var dateText = dateCN(mealDate());
    var macroText = initialCalc
      ? '蛋白质 ' + fmtMacro(initialCalc.totals.protein) + ' g · 碳水 ' + fmtMacro(initialCalc.totals.carbs) + ' g · 脂肪 ' + fmtMacro(initialCalc.totals.fat) + ' g · 纤维 ' + fmtMacro(initialCalc.totals.fiber) + ' g'
      : '蛋白质 0 g · 碳水 0 g · 脂肪 0 g · 纤维 0 g';
    return '<div class="sheet-scroll intake-scroll">' +
        '<header class="intake-hero">' +
          '<span class="sheet-handle" aria-hidden="true"></span>' +
          '<button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭实际摄入窗口">' + icon('close', 20) + '</button>' +
          '<div class="intake-hero-top"><span class="glass-chip">' + icon('meal', 13) + '实际摄入 · ' + esc(meta.label) + '</span><span class="glass-chip glass-chip--match">' + esc(dateText) + '</span></div>' +
          '<div class="intake-hero-copy"><p class="course-hero-kicker">ACTUAL INTAKE · 按实际吃的估算</p><h2>记录实际摄入</h2><p>只记录这一餐真正吃下去的食物。动刻会按你选的主餐和额外食物重新估算营养，不会把配餐计划自动当作已经吃下。</p></div>' +
        '</header>' +
        '<div class="intake-body">' +
          '<section class="intake-form-card" aria-label="实际主餐">' +
            '<div class="sheet-section-head"><h3>1 · 实际主餐</h3><span>菜品库 27 道，按实际选择</span></div>' +
            '<label class="field-label" for="intake-dish">这一餐实际吃的主餐</label>' +
            '<div class="intake-select-wrap"><select id="intake-dish" name="intake-dish">' + intakeDishOptions(selectedDish) + '</select>' + icon('chevronRight', 16) + '</div>' +
            '<p class="field-help">如果吃的是菜库以外的食物，可以把主餐选为“未吃主餐”，再用下面 18 种常见食物补充。</p>' +
            '<div class="intake-servings-line">' +
              '<div><label class="field-label" for="intake-servings">实际份量</label><small>菜品基础一份为 1 份，可填 0.25 的倍数</small></div>' +
              '<div class="intake-stepper intake-stepper--servings">' +
                '<button type="button" class="intake-step" data-action="intake-step" data-target="servings" data-delta="-0.25" aria-label="减少主餐份量">−</button>' +
                '<input id="intake-servings" name="intake-servings" type="number" inputmode="decimal" min="0" max="4" step="0.25" value="' + servings + '" aria-label="实际主餐份数">' +
                '<span class="intake-stepper-unit">份</span>' +
                '<button type="button" class="intake-step" data-action="intake-step" data-target="servings" data-delta="0.25" aria-label="增加主餐份量">+</button>' +
              '</div>' +
            '</div>' +
          '</section>' +
          '<section class="intake-form-card" aria-label="额外食物">' +
            '<div class="sheet-section-head"><h3>2 · 额外食物</h3><span>可选 · 按常见份量填写</span></div>' +
            '<div class="intake-food-groups">' + intakeFoodGroupsHTML(extras) + '</div>' +
            '<p class="field-help">半碗米饭填 0.5，一个鸡蛋填 1，一杯奶茶填 1；每种食物都可以填 0.25 的倍数。品牌、可食部和做法会影响实际数值。</p>' +
          '</section>' +
          '<div class="intake-live" aria-live="polite">' +
            '<div class="intake-live-head">' +
              '<div><small>按当前选择估算</small><b><span id="intake-live-kcal">' + (initialCalc ? fmtInt(initialCalc.totals.kcal) : '0') + '</span><em>千卡</em></b></div>' +
              '<span class="intake-live-flag" id="intake-live-flag">' + (initialCalc ? '已选择食物' : '等待选择') + '</span>' +
            '</div>' +
            '<p class="intake-live-macros" id="intake-live-macros">' + macroText + '</p>' +
            '<p class="intake-live-items" id="intake-live-items">' + (initialCalc ? esc(initialCalc.summary) : '选择实际吃的主餐，或填写额外食物份数；动刻只按你填写的内容计算。') + '</p>' +
          '</div>' +
          '<div class="nut-method-note intake-method-note">' + icon('info', 15) + '<p>实际摄入只统计你主动记录的食物，未记录的餐次不会按“没吃”处理。数值是按常见份量估算的一般性参考，不构成医疗或临床营养建议；如对食物过敏或不耐受，请以实际食材和标签为准。</p></div>' +
        '</div>' +
      '</div>' +
      '<footer class="sheet-actions">' +
        (norm
          ? '<button type="button" class="btn btn-ghost sheet-secondary" data-action="intake-clear" data-meal="' + esc(mealKey) + '">' + icon('trash', 15) + '清除记录</button>'
          : '<button type="button" class="btn btn-ghost sheet-secondary" data-action="close-sheet">取消</button>') +
        '<button type="submit" class="btn btn-dark btn-flex">' + icon('check', 17) + (norm ? '保存修改' : '保存实际摄入') + '</button>' +
      '</footer>';
  }

  function readIntakeForm(form) {
    if (!form) return null;
    var dishEl = form.querySelector('#intake-dish');
    var servingsEl = form.querySelector('#intake-servings');
    var extras = {};
    Array.prototype.forEach.call(form.querySelectorAll('input[name="intake-extra"]'), function (input) {
      var qty = Number(input.value);
      if (isFinite(qty) && qty > 0) extras[input.dataset.food] = qty;
    });
    return {
      mainDishId: dishEl ? dishEl.value : 'none',
      servings: Number(servingsEl ? servingsEl.value : 0),
      extras: extras
    };
  }

  function updateIntakePreview() {
    var form = $('.sheet--intake');
    if (!form) return;
    var raw = readIntakeForm(form);
    var calc = raw ? E.calculateIntake(raw) : null;
    var kcalEl = form.querySelector('#intake-live-kcal');
    var macrosEl = form.querySelector('#intake-live-macros');
    var itemsEl = form.querySelector('#intake-live-items');
    var flagEl = form.querySelector('#intake-live-flag');
    if (kcalEl) kcalEl.textContent = calc ? fmtInt(calc.totals.kcal) : '0';
    if (macrosEl) {
      macrosEl.textContent = calc
        ? '蛋白质 ' + fmtMacro(calc.totals.protein) + ' g · 碳水 ' + fmtMacro(calc.totals.carbs) + ' g · 脂肪 ' + fmtMacro(calc.totals.fat) + ' g · 纤维 ' + fmtMacro(calc.totals.fiber) + ' g'
        : '蛋白质 0 g · 碳水 0 g · 脂肪 0 g · 纤维 0 g';
    }
    if (itemsEl) itemsEl.textContent = calc ? calc.summary : '选择实际吃的主餐，或填写额外食物份数；动刻只按你填写的内容计算。';
    if (flagEl) flagEl.textContent = calc ? '已选择食物' : '等待选择';
    var live = form.querySelector('.intake-live');
    if (live) live.classList.toggle('has-value', !!calc);
  }

  /* ------------------------------------------------------------------ *
   *  轻提示与底部弹层
   * ------------------------------------------------------------------ */
  function showToast(message, ico) {
    if (!toastRoot) return;
    window.clearTimeout(ui.toastTimer);
    toastRoot.innerHTML = '<div class="toast"><span class="toast-ico">' + icon(ico || 'check', 16) + '</span><span>' + esc(message) + '</span></div>';
    ui.toastTimer = window.setTimeout(function () {
      if (toastRoot) {
        var node = toastRoot.firstElementChild;
        if (node) node.classList.add('is-leaving');
        ui.toastTimer = window.setTimeout(function () { toastRoot.innerHTML = ''; }, 240);
      }
    }, 2400);
  }

  function openSheet(sheet) {
    if (!ui.sheets.length) ui.sheetTrigger = document.activeElement;
    ui.sheets.push(sheet);
    renderSheets();
  }

  function closeSheet() {
    if (!ui.sheets.length) return;
    var closed = ui.sheets.pop();
    if (closed && closed.type === 'weather') ui.weatherQuery = '';
    renderSheets();
    if (!ui.sheets.length) {
      var trigger = ui.sheetTrigger;
      ui.sheetTrigger = null;
      if (trigger && document.contains(trigger) && typeof trigger.focus === 'function') {
        trigger.focus({ preventScroll: true });
      }
    }
  }

  function sheetLabel(sheet) {
    if (sheet.type === 'course') return '课程详情：' + sheet.data.plan.title;
    if (sheet.type === 'exercise') return '动作详情：' + EX[sheet.data.exId].name;
    if (sheet.type === 'record') return '训练记录：' + sheet.data.record.title;
    if (sheet.type === 'weight') return '记录体重';
    if (sheet.type === 'confirm-reset') return '恢复体验数据确认';
    if (sheet.type === 'about') return '关于动刻';
    if (sheet.type === 'dish') return '菜品详情：' + sheet.data.meal.dish.name;
    if (sheet.type === 'nutrition') return '调整配餐目标';
    if (sheet.type === 'sleep') return '睡眠质量';
    if (sheet.type === 'weather') return '城市与天气';
    if (sheet.type === 'intake') return '记录' + ((D.MEAL_META[sheet.data.meal] && D.MEAL_META[sheet.data.meal].label) || '') + '实际摄入';
    if (sheet.type === 'quit') return '结束训练确认';
    if (sheet.type === 'complete') return '训练完成';
    return '详情';
  }

  function renderSheets() {
    if (!sheetRoot) return;
    sheetRoot.innerHTML = ui.sheets.map(function (sheet, index) {
      var isForm = sheet.type === 'weight' || sheet.type === 'nutrition' || sheet.type === 'sleep' || sheet.type === 'intake';
      var tag = isForm ? 'form' : 'section';
      var formAttrs = sheet.type === 'weight' ? ' data-form="weight" novalidate'
        : sheet.type === 'nutrition' ? ' data-form="nutrition" novalidate'
        : sheet.type === 'sleep' ? ' data-form="sleep" novalidate'
        : sheet.type === 'intake' ? ' data-form="intake" data-meal="' + esc(sheet.data.meal) + '" novalidate' : '';
      return '<div class="sheet-layer" style="z-index:' + (60 + index) + '">' +
        '<div class="sheet-backdrop" data-action="close-sheet"></div>' +
        '<' + tag + ' class="sheet sheet--' + sheet.type + '" role="dialog" aria-modal="true" aria-label="' + esc(sheetLabel(sheet)) + '" tabindex="-1"' + formAttrs + '>' +
        sheetInner(sheet, index) +
        '</' + tag + '>' +
        '</div>';
    }).join('');
    var top = sheetRoot.querySelector('.sheet-layer:last-child .sheet');
    if (top) {
      var auto = top.querySelector('[data-autofocus]') || top;
      try { auto.focus({ preventScroll: true }); } catch (err) { auto.focus(); }
    }
  }

  function sheetInner(sheet, index) {
    if (sheet.type === 'course') return courseSheetHTML(sheet.data.plan, index);
    if (sheet.type === 'exercise') return exerciseSheetHTML(sheet.data.exId);
    if (sheet.type === 'record') return recordSheetHTML(sheet.data.record);
    if (sheet.type === 'weight') return weightSheetHTML();
    if (sheet.type === 'confirm-reset') return confirmSheetHTML({
      kicker: 'RESET DEMO DATA', title: '恢复体验数据？',
      body: '这会清除你调整过的健身偏好、新增的训练、体重、睡眠、实际摄入与城市天气记录，并恢复为初始体验档案。此操作无法撤销。',
      iconName: 'refresh', confirmLabel: '确认恢复', confirmAction: 'reset-data', cancelLabel: '再想想'
    });
    if (sheet.type === 'quit') return confirmSheetHTML({
      kicker: 'END SESSION', title: '要结束这次训练吗？',
      body: '已经完成的动作会保留。结束后，当前进度会写入训练记录；如果还想继续，可以回到计时。',
      iconName: 'pause', confirmLabel: '结束训练', confirmAction: 'confirm-quit', cancelLabel: '继续训练', cancelAction: 'quit-cancel', danger: true
    });
    if (sheet.type === 'about') return aboutSheetHTML();
    if (sheet.type === 'dish') return dishSheetHTML(sheet.data.meal);
    if (sheet.type === 'nutrition') return nutritionSheetHTML();
    if (sheet.type === 'sleep') return sleepSheetHTML();
    if (sheet.type === 'weather') return weatherSheetHTML();
    if (sheet.type === 'intake') return intakeSheetHTML(sheet.data.meal);
    if (sheet.type === 'complete') return completeSheetHTML(sheet.data);
    return '';
  }

  function phaseIconName(phase) {
    return phase === 'warmup' ? 'sun' : phase === 'main' ? 'bolt' : 'leaf';
  }

  function courseChipLabel(plan) {
    if (plan.sleepAdjusted) return '睡眠恢复 · 轻柔舒展';
    if (plan.isRecovery) return '恢复日 · 轻量舒展';
    if (plan.isDaily) return '今日推荐 · ' + plan.categoryLabel;
    return plan.categoryLabel + '训练';
  }

  function courseSheetHTML(plan, index) {
    var groups = E.groupTimeline(plan.timeline);
    var isTodayPick = !plan.isDaily && state.customToday && state.customToday.date === todayKey() && state.customToday.courseId === plan.courseId;
    var canSetToday = !plan.isDaily;
    var primaryLabel = plan.isDaily ? (plan.isRecovery ? '开始舒展' : '开始今天的训练') : '开始这节课';
    var phases = groups.map(function (group) {
      var countText = group.items.length + ' 个动作' + (group.phase === 'main' && group.rounds > 1 ? ' · ' + group.rounds + ' 轮' : '');
      var items = group.items.map(function (item) {
        var ex = EX[item.exerciseId];
        var target = item.workSec + ' 秒' + (group.phase === 'main' && group.rounds > 1 ? ' × ' + group.rounds + ' 轮' : '');
        return '<button type="button" class="ex-row" data-action="open-exercise" data-id="' + item.exerciseId + '" aria-label="查看动作：' + esc(ex.name) + '">' +
          '<span class="ex-row-icon t-' + ex.theme + '">' + icon(ex.icon, 20) + '</span>' +
          '<span class="ex-row-main"><b>' + esc(ex.name) + '</b><small>' + esc(ex.focus.join(' / ')) + '</small></span>' +
          '<span class="ex-row-target">' + target + '</span>' +
          '<span class="ex-row-arrow">' + icon('chevronRight', 16) + '</span>' +
          '</button>';
      }).join('');
      return '<div class="phase-group phase-group--' + group.phase + '">' +
        '<div class="phase-head"><span class="phase-badge">' + icon(phaseIconName(group.phase), 16) + '</span><div><b>' + E.PHASE_LABELS[group.phase] + '</b><small>' + countText + '</small></div></div>' +
        '<div class="phase-items">' + items + '</div>' +
        '</div>';
    }).join('');

    return '<div class="sheet-scroll">' +
        '<header class="course-hero t-' + plan.theme + '">' +
          '<span class="sheet-handle" aria-hidden="true"></span>' +
          '<button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭课程详情">' + icon('close', 20) + '</button>' +
          '<div class="course-hero-top"><span class="glass-chip">' + esc(courseChipLabel(plan)) + '</span><span class="glass-chip glass-chip--match">' + icon('sparkle', 13) + plan.match + '% 匹配</span></div>' +
          '<div class="course-hero-art" aria-hidden="true"><span class="course-hero-disc"></span>' + icon(plan.icon, 68) + '</div>' +
          '<div class="course-hero-copy">' +
            '<p class="course-hero-kicker">' + esc(plan.kicker || 'CURATED SESSION') + ' · ' + esc(plan.levelLabel) + '</p>' +
            '<h2>' + esc(plan.title) + '</h2>' +
            '<p class="course-hero-desc">' + esc(plan.desc) + '</p>' +
            '<div class="sheet-tags">' + plan.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
          '</div>' +
        '</header>' +
        '<div class="sheet-body">' +
          '<div class="stat-grid">' +
            '<div><span>时长</span><b>' + plan.durationMin + '<small>分钟</small></b></div>' +
            '<div><span>预计消耗</span><b>' + plan.kcal + '<small>千卡</small></b></div>' +
            '<div><span>动作数</span><b>' + plan.exerciseCount + '<small>个</small></b></div>' +
            '<div><span>训练强度</span><b class="stat-word">' + esc(plan.levelLabel) + '</b></div>' +
          '</div>' +
          '<div class="reason-box"><span>' + icon('sparkle', 18) + '</span><p>' + esc(plan.reason) + '</p></div>' +
          '<div class="sheet-section-head"><h3>训练内容</h3><span>' + plan.durationMin + ' 分钟 · 含热身与拉伸</span></div>' +
          '<div class="phase-list">' + phases + '</div>' +
          '<div class="coach-note"><span class="coach-note-ico">' + icon('heart', 18) + '</span><div><b>教练小叮嘱</b><p>' + esc(plan.note) + '</p></div></div>' +
          '<p class="sheet-disclaimer">消耗按你的体重估算，仅供参考。请根据自身感受调整强度，如有不适请立即停止。</p>' +
        '</div>' +
      '</div>' +
      '<footer class="sheet-actions">' +
        (canSetToday ? '<button type="button" class="btn btn-ghost sheet-secondary" data-action="set-today" data-id="' + esc(plan.courseId) + '"' + (isTodayPick ? ' disabled' : '') + '>' + (isTodayPick ? '已设为今日' : '设为今日训练') + '</button>' : '') +
        '<button type="button" class="btn btn-dark btn-flex" data-action="start-plan">' + icon('play', 18) + primaryLabel + '</button>' +
      '</footer>';
  }

  function exerciseSheetHTML(exId) {
    var ex = EX[exId];
    var focusText = ex.focus.join(' / ');
    var equipment = ex.equipment === 'none' ? '徒手，无需器械' : (ex.equipment === 'mat' ? '瑜伽垫或一条毛巾' : equipmentName(ex.equipment));
    return '<div class="sheet-scroll">' +
        '<header class="ex-hero t-' + ex.theme + '">' +
          '<span class="sheet-handle" aria-hidden="true"></span>' +
          '<button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭动作详情">' + icon('close', 20) + '</button>' +
          '<div class="course-hero-top"><span class="glass-chip">' + esc(exerciseCategoryLabel(ex.category)) + '</span><span class="glass-chip glass-chip--match">' + INTENSITY_LABELS[ex.intensity] + '</span></div>' +
          '<div class="ex-hero-art" aria-hidden="true">' + icon(ex.icon, 62) + '</div>' +
          '<div class="ex-hero-copy"><p class="course-hero-kicker">' + esc(ex.en) + '</p><h2>' + esc(ex.name) + '</h2><p>' + esc(ex.summary) + '</p></div>' +
        '</header>' +
        '<div class="sheet-body">' +
          '<div class="ex-facts">' +
            '<div><span>建议时长</span><b>' + ex.defaultWork + ' 秒</b></div>' +
            '<div><span>重点部位</span><b>' + esc(focusText) + '</b></div>' +
            '<div><span>所需器械</span><b>' + esc(equipment) + '</b></div>' +
          '</div>' +
          '<div class="sheet-section-head"><h3>动作步骤</h3><span>慢慢做，感受每一次发力</span></div>' +
          '<ol class="steps-list">' + ex.steps.map(function (step, i) {
            return '<li><span>' + pad2(i + 1) + '</span><p>' + esc(step) + '</p></li>';
          }).join('') + '</ol>' +
          '<div class="note-grid">' +
            '<div class="note-box"><b>' + icon('sparkle', 15) + '发力提示</b><p>' + esc(ex.cue) + '</p></div>' +
            '<div class="note-box note-box--warn"><b>' + icon('info', 15) + '常见问题</b><p>' + esc(ex.mistake) + '</p></div>' +
          '</div>' +
          '<p class="sheet-disclaimer">动作要点为一般性指导。若关节出现刺痛、头晕或胸闷，请立即停止并咨询专业人士。</p>' +
        '</div>' +
      '</div>';
  }

  function recordDateLabel(record) {
    var d = parseKey(record.date);
    var time = timeOfISO(record.completedAt);
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + DAY_NAMES[d.getDay()] + (time ? ' ' + time : '');
  }

  function recordSheetHTML(record) {
    var theme = record.theme || 'mint';
    var course = record.courseId ? D.COURSES.find(function (c) { return c.id === record.courseId; }) : null;
    var canRepeat = !!course;
    return '<div class="sheet-scroll">' +
        '<header class="record-hero t-' + theme + '">' +
          '<span class="sheet-handle" aria-hidden="true"></span>' +
          '<button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭训练记录">' + icon('close', 20) + '</button>' +
          '<div class="course-hero-top"><span class="glass-chip">' + icon('check', 13) + '已完成</span><span class="glass-chip glass-chip--match">' + (record.categoryLabel || '训练') + '</span></div>' +
          '<div class="record-medal" aria-hidden="true">' + icon(record.icon || 'check', 44) + '</div>' +
          '<div class="record-hero-copy"><p class="course-hero-kicker">' + esc(recordDateLabel(record)) + '</p><h2>' + esc(record.title) + '</h2><p>完成得不错。每一次认真流汗，都会留下痕迹。</p></div>' +
        '</header>' +
        '<div class="sheet-body">' +
          '<div class="stat-grid stat-grid--three">' +
            '<div><span>训练时长</span><b>' + Math.max(1, Math.round(record.durationSec / 60)) + '<small>分钟</small></b></div>' +
            '<div><span>消耗热量</span><b>' + record.kcal + '<small>千卡</small></b></div>' +
            '<div><span>记录日期</span><b class="stat-word">' + (record.date === todayKey() ? '今天' : monthDay(parseKey(record.date))) + '</b></div>' +
          '</div>' +
          '<div class="reason-box"><span>' + icon('heart', 18) + '</span><p>' + (canRepeat ? '想再来一次？按自己的节奏完成同样的课程，或回到首页换一个推荐。' : '这是你的今日定制训练。回到首页，动刻会继续为你安排下一次刚刚好的训练。') + '</p></div>' +
          '<div class="coach-note"><span class="coach-note-ico">' + icon('drop', 18) + '</span><div><b>训练后的小提醒</b><p>记得补充水分，适量摄入蛋白质和碳水。今晚早点休息，让身体好好恢复。</p></div></div>' +
        '</div>' +
      '</div>' +
      '<footer class="sheet-actions">' +
        '<button type="button" class="btn btn-ghost sheet-secondary" data-action="close-sheet">关闭</button>' +
        (canRepeat ? '<button type="button" class="btn btn-dark btn-flex" data-action="repeat-record" data-id="' + esc(record.id) + '">' + icon('refresh', 17) + '再练一次</button>' : '<button type="button" class="btn btn-dark btn-flex" data-action="close-sheet">知道了</button>') +
      '</footer>';
  }

  function weightSheetHTML() {
    var weights = state.weights.slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
    var latest = weights.length ? weights[weights.length - 1].value : state.profile.weight;
    return '<span class="sheet-handle" aria-hidden="true"></span>' +
      '<button type="button" class="sheet-close sheet-close--dark" data-action="close-sheet" aria-label="关闭体重记录">' + icon('close', 20) + '</button>' +
      '<div class="confirm-body">' +
        '<span class="confirm-icon t-lime">' + icon('scale', 28) + '</span>' +
        '<p class="overline">BODY LOG</p>' +
        '<h2>记录今天的体重</h2>' +
        '<p class="confirm-text">体重会因水分和作息自然波动。建议在早晨起床后、进食前称重，关注一周的平均趋势。</p>' +
        '<label class="field-label" for="weight-input">今天的体重</label>' +
        '<div class="weight-input-wrap"><input id="weight-input" name="weight" type="number" inputmode="decimal" step="0.1" min="30" max="250" value="' + Number(latest).toFixed(1) + '" required data-autofocus aria-describedby="weight-help"><span>kg</span></div>' +
        '<p class="field-help" id="weight-help">请输入 30–250 kg 之间的数值，最多保留一位小数。</p>' +
      '</div>' +
      '<footer class="sheet-actions">' +
        '<button type="button" class="btn btn-ghost sheet-secondary" data-action="close-sheet">取消</button>' +
        '<button type="submit" class="btn btn-dark btn-flex">保存记录</button>' +
      '</footer>';
  }

  function confirmSheetHTML(opts) {
    return '<span class="sheet-handle" aria-hidden="true"></span>' +
      '<button type="button" class="sheet-close sheet-close--dark" data-action="close-sheet" aria-label="关闭确认弹窗" data-autofocus>' + icon('close', 20) + '</button>' +
      '<div class="confirm-body">' +
        '<span class="confirm-icon ' + (opts.danger ? 't-coral' : 't-amber') + '">' + icon(opts.iconName || 'info', 28) + '</span>' +
        '<p class="overline">' + esc(opts.kicker) + '</p>' +
        '<h2>' + esc(opts.title) + '</h2>' +
        '<p class="confirm-text">' + esc(opts.body) + '</p>' +
      '</div>' +
      '<footer class="sheet-actions">' +
        '<button type="button" class="btn btn-ghost sheet-secondary" data-action="' + (opts.cancelAction || 'close-sheet') + '">' + esc(opts.cancelLabel || '取消') + '</button>' +
        '<button type="button" class="btn ' + (opts.danger ? 'btn-coral' : 'btn-dark') + ' btn-flex" data-action="' + opts.confirmAction + '">' + esc(opts.confirmLabel) + '</button>' +
      '</footer>';
  }

  function aboutSheetHTML() {
    return '<span class="sheet-handle" aria-hidden="true"></span>' +
      '<button type="button" class="sheet-close sheet-close--dark" data-action="close-sheet" aria-label="关闭关于页面" data-autofocus>' + icon('close', 20) + '</button>' +
      '<div class="about-body">' +
        '<div class="about-brand">' + brandMark(52) + '<div><p class="overline">DONGKE FITNESS</p><h2>动刻</h2></div></div>' +
        '<p class="about-lead">动在此刻，练得刚刚好。</p>' +
        '<p class="about-text">动刻是一款轻量的健身与配餐推荐小程序。它会根据你的目标、运动水平、可用时间、训练场地与重点部位，结合最近的训练记录，为你生成每天的训练建议，并按目标、体重与饮食偏好安排每日三餐。昨晚的睡眠质量也会联动今天的训练强度与配餐建议。</p>' +
        '<div class="about-features">' +
          '<div><span>' + icon('target', 18) + '</span><b>个性化推荐</b><p>目标、水平、场地、时长与恢复状态共同参与推荐。</p></div>' +
          '<div><span>' + icon('play', 18) + '</span><b>完整跟练</b><p>热身、主训练、组间休息与拉伸一个不少，自动计时，动作处可看视频指导。</p></div>' +
          '<div><span>' + icon('meal', 18) + '</span><b>科学配餐</b><p>按目标与体重估算热量和三大营养素，早餐、午餐、晚餐科学搭配。</p></div>' +
          '<div><span>' + icon('sleep', 18) + '</span><b>睡眠联动</b><p>记录昨晚睡眠质量，自动调整今日训练强度，并同步配餐提示。</p></div>' +
          '<div><span>' + icon('chart', 18) + '</span><b>本地记录</b><p>训练、睡眠与体重数据只保存在当前浏览器，不上传服务器。</p></div>' +
        '</div>' +
        '<div class="about-disclaimer"><b>' + icon('shield', 16) + '健康提示</b><p>本应用提供一般性健身信息，不能替代医生、康复师或专业教练的诊断与指导。如你存在慢性疾病、伤病史，或训练中出现胸痛、头晕、关节刺痛等不适，请立即停止并寻求专业意见。</p></div>' +
        '<p class="about-version">版本 ' + APP_VERSION + ' · 纯前端离线可用 · 数据保存在本机</p>' +
      '</div>' +
      '<footer class="sheet-actions"><button type="button" class="btn btn-dark btn-block" data-action="close-sheet">知道了</button></footer>';
  }

  function completeSheetHTML(data) {
    var record = data.record;
    var plan = data.plan;
    var streak = streakInfo().current;
    return '<span class="sheet-handle" aria-hidden="true"></span>' +
      '<button type="button" class="sheet-close sheet-close--dark" data-action="complete-home" aria-label="完成并返回首页">' + icon('close', 20) + '</button>' +
      '<div class="complete-body">' +
        '<div class="complete-burst" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="complete-badge">' + icon('check', 38) + '</div>' +
        '<p class="overline">SESSION COMPLETE</p>' +
        '<h2>训练完成！</h2>' +
        '<p class="complete-lead">' + (streak >= 3 ? '已经连续打卡 ' + streak + ' 天，节奏保持得不错。' : '完成比完美更重要。你又为更好的自己，认真动了一次。') + '</p>' +
        '<div class="complete-course"><span class="complete-course-icon t-' + (record.theme || 'mint') + '">' + icon(record.icon || 'check', 24) + '</span><div><b>' + esc(record.title) + '</b><small>' + esc(plan.categoryLabel) + ' · ' + esc(plan.levelLabel) + '</small></div>' + icon('check', 18) + '</div>' +
        '<div class="complete-stats">' +
          '<div><b>' + durationLabel(record.durationSec) + '</b><span>训练时长</span></div>' +
          '<div><b>' + record.kcal + ' <small>千卡</small></b><span>消耗热量</span></div>' +
          '<div><b>' + streak + ' <small>天</small></b><span>连续打卡</span></div>' +
        '</div>' +
        '<p class="complete-tip">' + icon('drop', 15) + '喝点水，做几次深呼吸，让心率慢慢回落。</p>' +
      '</div>' +
      '<footer class="sheet-actions sheet-actions--complete">' +
        '<button type="button" class="btn btn-dark btn-block" data-action="complete-home" data-autofocus>收下成果' + icon('arrowRight', 17) + '</button>' +
        '<button type="button" class="text-btn complete-link" data-action="complete-records">查看训练记录' + icon('chevronRight', 14) + '</button>' +
      '</footer>';
  }

  /* ------------------------------------------------------------------ *
   *  个性化测评：四步生成专属计划
   * ------------------------------------------------------------------ */
  function openOnboarding() {
    ui.sheets = [];
    sheetRoot.innerHTML = '';
    ui.sheetTrigger = null;
    ui.onboardingTrigger = document.activeElement;
    var p = state.profile;
    ui.onboarding = {
      step: 0,
      draft: {
        name: p.name, goal: p.goal, level: p.level, frequency: p.frequency,
        duration: p.duration, place: p.place, focus: p.focus.slice(), weight: p.weight
      }
    };
    renderOnboarding();
    focusObScreen();
  }

  function closeOnboarding() {
    var trigger = ui.onboardingTrigger;
    ui.onboarding = null;
    ui.onboardingTrigger = null;
    if (onboardingRoot) onboardingRoot.innerHTML = '';
    if (trigger && document.contains(trigger) && typeof trigger.focus === 'function') {
      trigger.focus({ preventScroll: true });
    }
  }

  function focusObScreen() {
    var screen = $('#onboarding-root .ob-screen');
    if (screen) {
      try { screen.focus({ preventScroll: true }); } catch (err) { screen.focus(); }
    }
  }

  function captureOnboardingInputs() {
    if (!ui.onboarding || ui.onboarding.step !== 3) return;
    var nameEl = $('#ob-name');
    var weightEl = $('#ob-weight');
    if (nameEl) ui.onboarding.draft.name = nameEl.value;
    if (weightEl) ui.onboarding.draft.weight = weightEl.value;
  }

  function onboardingHeaderHTML(step) {
    return '<header class="ob-top">' +
      '<button type="button" class="icon-btn icon-btn--soft" data-action="ob-back" aria-label="' + (step === 0 ? '关闭测评' : '返回上一步') + '">' + icon(step === 0 ? 'close' : 'arrowLeft', 19) + '</button>' +
      '<div class="ob-progress" role="progressbar" aria-label="测评进度" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + (step + 1) + '"><i style="width:' + ((step + 1) / 4 * 100) + '%"></i></div>' +
      '<span class="ob-step">' + pad2(step + 1) + '<small>/ 04</small></span>' +
      '</header>';
  }

  function obGoalStep(draft) {
    var cards = GOAL_KEYS.map(function (key) {
      var g = D.GOALS[key];
      var selected = draft.goal === key;
      return '<button type="button" class="goal-card t-' + g.theme + (selected ? ' is-selected' : '') + '" data-action="ob-pick" data-field="goal" data-value="' + key + '" aria-pressed="' + selected + '">' +
        '<span class="goal-card-icon">' + icon(g.icon, 26) + '</span>' +
        '<span class="goal-card-title">' + esc(g.label) + '</span>' +
        '<span class="goal-card-desc">' + esc(g.desc) + '</span>' +
        '<span class="goal-check">' + icon('check', 13) + '</span>' +
        '</button>';
    }).join('');
    return '<p class="ob-kicker">STEP 01 · YOUR GOAL</p>' +
      '<h2 class="ob-title">你希望身体<br>发生什么<span class="hl">变化</span>？</h2>' +
      '<p class="ob-sub">先选一个最贴近当下的目标。没有“最好”的目标，只有此刻最适合你的。</p>' +
      '<div class="goal-grid">' + cards + '</div>';
  }

  function obLevelStep(draft) {
    var levels = Object.keys(D.LEVELS).map(function (key) {
      var lv = D.LEVELS[key];
      var selected = draft.level === key;
      var bars = '';
      for (var i = 1; i <= 3; i++) bars += '<i class="' + (i <= lv.bars ? 'is-on' : '') + '"></i>';
      return '<button type="button" class="level-option' + (selected ? ' is-selected' : '') + '" data-action="ob-pick" data-field="level" data-value="' + key + '" aria-pressed="' + selected + '">' +
        '<span class="level-bars" aria-hidden="true">' + bars + '</span>' +
        '<span class="level-copy"><b>' + lv.label + '</b><small>' + lv.desc + '</small></span>' +
        '<span class="ob-radio" aria-hidden="true"></span>' +
        '</button>';
    }).join('');
    var freqs = [2, 3, 4, 5, 6].map(function (n) {
      var selected = Number(draft.frequency) === n;
      return '<button type="button" class="freq-chip' + (selected ? ' is-selected' : '') + '" data-action="ob-pick" data-field="frequency" data-value="' + n + '" aria-pressed="' + selected + '"><b>' + n + '</b><small>天</small></button>';
    }).join('');
    var hints = {
      2: '隔天练一次，给身体充足的恢复时间。',
      3: '经典节奏，训练与恢复交替进行。',
      4: '推荐节奏，进步与恢复刚好平衡。',
      5: '较高频率，记得穿插轻量日。',
      6: '高频挑战，请保证睡眠并留意身体反馈。'
    };
    return '<p class="ob-kicker">STEP 02 · YOUR RHYTHM</p>' +
      '<h2 class="ob-title">现在的你，<br>运动基础<span class="hl">如何</span>？</h2>' +
      '<p class="ob-sub">我们会据此匹配动作难度、训练轮数与组间休息。</p>' +
      '<div class="level-list">' + levels + '</div>' +
      '<div class="ob-section-label"><h3>每周能留给训练几天？</h3><span><b>' + draft.frequency + '</b> 次 / 周</span></div>' +
      '<div class="freq-options">' + freqs + '</div>' +
      '<p class="ob-hint">' + icon('info', 14) + '<span>' + hints[draft.frequency] + '</span></p>';
  }

  function obTimeStep(draft) {
    var durations = [10, 15, 20, 30, 45].map(function (n) {
      var selected = Number(draft.duration) === n;
      return '<button type="button" class="duration-chip' + (selected ? ' is-selected' : '') + '" data-action="ob-pick" data-field="duration" data-value="' + n + '" aria-pressed="' + selected + '"><b>' + n + '</b><small>分钟</small></button>';
    }).join('');
    var places = Object.keys(D.PLACES).map(function (key) {
      var p = D.PLACES[key];
      var selected = draft.place === key;
      return '<button type="button" class="place-card' + (selected ? ' is-selected' : '') + '" data-action="ob-pick" data-field="place" data-value="' + key + '" aria-pressed="' + selected + '">' +
        '<span class="place-icon t-' + PLACE_THEME[key] + '">' + icon(p.icon, 22) + '</span>' +
        '<span class="place-name">' + esc(p.label) + '</span>' +
        '<span class="place-desc">' + esc(p.desc) + '</span>' +
        '<span class="ob-radio" aria-hidden="true"></span>' +
        '</button>';
    }).join('');
    var placeHints = {
      home: '只需要一块约 2 平米的空间，瑜伽垫可以用厚毛巾代替。',
      home_equip: '哑铃、弹力带会让动作更丰富；即使没有器械，也能正常生成徒手计划。',
      gym: '会优先安排器械动作，也会保留徒手与垫上动作，保证训练完整。',
      outdoor: '只推荐无需器械的徒手动作，公园、跑道或客厅都能练。'
    };
    return '<p class="ob-kicker">STEP 03 · TIME &amp; SPACE</p>' +
      '<h2 class="ob-title">每次练多久，<br>在哪里<span class="hl">练</span>？</h2>' +
      '<p class="ob-sub">时间地点变了，计划也会跟着变，不用硬撑。</p>' +
      '<div class="ob-section-label"><h3>每次训练时长</h3><span>含热身与拉伸</span></div>' +
      '<div class="duration-options">' + durations + '</div>' +
      '<div class="ob-section-label"><h3>主要训练场地</h3><span>影响器械选择</span></div>' +
      '<div class="place-grid">' + places + '</div>' +
      '<p class="ob-hint">' + icon('info', 14) + '<span>' + placeHints[draft.place] + '</span></p>';
  }

  function obFocusStep(draft) {
    var focusButtons = D.FOCUS_OPTIONS.map(function (f) {
      var selected = draft.focus.indexOf(f.value) >= 0;
      return '<button type="button" class="focus-chip' + (selected ? ' is-selected' : '') + '" data-action="ob-focus" data-value="' + esc(f.value) + '" aria-pressed="' + selected + '">' +
        '<span class="focus-chip-check">' + icon('check', 12) + '</span><b>' + esc(f.value) + '</b><small>' + esc(f.desc) + '</small></button>';
    }).join('');
    var goal = D.GOALS[draft.goal];
    var place = D.PLACES[draft.place];
    return '<p class="ob-kicker">STEP 04 · MAKE IT YOURS</p>' +
      '<h2 class="ob-title">最后一步，<br>让计划更像<span class="hl">你</span>。</h2>' +
      '<p class="ob-sub">选择想重点关注的部位（可多选），再告诉我们怎么称呼你。</p>' +
      '<div class="ob-section-label"><h3>重点部位</h3><span>可多选</span></div>' +
      '<div class="focus-grid">' + focusButtons + '</div>' +
      '<div class="ob-field"><label for="ob-name">怎么称呼你</label><input id="ob-name" type="text" maxlength="12" autocomplete="off" placeholder="例如：小跃" value="' + esc(draft.name) + '"></div>' +
      '<div class="ob-field"><label for="ob-weight">体重（仅用于估算消耗，单位 kg）</label><div class="ob-weight-wrap"><input id="ob-weight" type="number" inputmode="decimal" step="0.1" min="30" max="250" value="' + esc(draft.weight) + '" placeholder="例如：60.5"><span>kg</span></div></div>' +
      '<div class="ob-summary">' +
        '<span class="ob-summary-icon">' + icon('sparkle', 21) + '</span>' +
        '<div><span>即将为你定制</span><b>' + esc(goal.planName) + '</b><small>' + esc(goal.label) + ' · 每周 ' + draft.frequency + ' 次 · 每次 ' + draft.duration + ' 分钟 · ' + esc(place.label) + '</small></div>' +
      '</div>';
  }

  function obDoneHTML() {
    var p = state.profile;
    var goal = D.GOALS[p.goal];
    var plan = getTodayPlan();
    return '<div class="ob-done">' +
      '<div class="done-visual" aria-hidden="true">' +
        '<span class="done-ring done-ring--one"></span><span class="done-ring done-ring--two"></span><span class="done-ring done-ring--three"></span>' +
        '<span class="done-badge">' + icon('check', 42) + '</span>' +
        '<span class="done-spark done-spark--one">' + icon('sparkle', 23) + '</span>' +
        '<span class="done-spark done-spark--two">' + icon('sparkle', 15) + '</span>' +
        '<span class="done-dot done-dot--one"></span><span class="done-dot done-dot--two"></span>' +
      '</div>' +
      '<p class="ob-kicker">YOUR PLAN IS READY</p>' +
      '<h2 class="ob-title">专属计划，<br>已经为<span class="hl">你</span>生成。</h2>' +
      '<p class="ob-sub">' + esc(p.name) + '，接下来的每一次训练，都会围绕你的目标和节奏来安排。</p>' +
      '<div class="done-plan t-' + plan.theme + '">' +
        '<span class="done-plan-cover">' + icon(plan.icon, 31) + '</span>' +
        '<div class="done-plan-copy"><span class="done-plan-label">' + esc(goal.planName) + '</span><b>' + esc(plan.title) + '</b><small>' + plan.durationMin + ' 分钟 · ' + esc(plan.levelLabel) + ' · ' + plan.kcal + ' 千卡</small></div>' +
        '<span class="done-plan-badge">' + icon('sparkle', 13) + '专属</span>' +
      '</div>' +
      '<div class="done-points">' +
        '<div><span>' + icon('check', 14) + '</span><p><b>今天的训练已就位</b><small>' + esc(plan.title) + '，打开就能开始。</small></p></div>' +
        '<div><span>' + icon('check', 14) + '</span><p><b>计划会跟着你变化</b><small>每次重新测评，都会即时更新每日推荐与课程匹配。</small></p></div>' +
        '<div><span>' + icon('check', 14) + '</span><p><b>数据只保存在本机</b><small>无需注册账号，训练与体重记录不会上传服务器。</small></p></div>' +
      '</div>' +
      '<button type="button" class="btn btn-dark btn-block ob-finish-btn" data-action="ob-finish-goto">查看今日推荐' + icon('arrowRight', 17) + '</button>' +
      '<button type="button" class="text-btn ob-redo" data-action="ob-restart">' + icon('refresh', 14) + '重新调整偏好</button>' +
      '</div>';
  }

  function renderOnboarding() {
    if (!onboardingRoot) return;
    if (!ui.onboarding) {
      onboardingRoot.innerHTML = '';
      return;
    }
    var step = ui.onboarding.step;
    var draft = ui.onboarding.draft;
    if (step === 4) {
      onboardingRoot.innerHTML = '<div class="ob-layer"><div class="ob-screen ob-screen--done" role="dialog" aria-modal="true" aria-label="专属计划已生成" tabindex="-1">' + obDoneHTML() + '</div></div>';
      return;
    }
    var content = step === 0 ? obGoalStep(draft) : step === 1 ? obLevelStep(draft) : step === 2 ? obTimeStep(draft) : obFocusStep(draft);
    var nextLabel = step === 3 ? icon('sparkle', 17) + '生成我的计划' : '下一步' + icon('arrowRight', 17);
    onboardingRoot.innerHTML = '<div class="ob-layer">' +
      '<div class="ob-screen" role="dialog" aria-modal="true" aria-label="定制我的训练计划，第 ' + (step + 1) + ' 步，共 4 步" tabindex="-1">' +
        onboardingHeaderHTML(step) +
        '<div class="ob-scroll" id="ob-scroll">' + content + '</div>' +
        '<footer class="ob-footer"><p class="ob-footnote">' + icon('shield', 13) + '选择只保存在本机，之后可随时重新测评调整</p><button type="button" class="btn btn-dark btn-block ob-next-btn" data-action="ob-next">' + nextLabel + '</button></footer>' +
      '</div>' +
    '</div>';
  }

  function obNext() {
    if (!ui.onboarding) return;
    captureOnboardingInputs();
    if (ui.onboarding.step < 3) {
      ui.onboarding.step += 1;
      renderOnboarding();
      focusObScreen();
      var sc = $('#ob-scroll');
      if (sc) sc.scrollTop = 0;
      return;
    }
    finishOnboarding();
  }

  function obBack() {
    if (!ui.onboarding) return;
    if (ui.onboarding.step === 0) {
      closeOnboarding();
      return;
    }
    captureOnboardingInputs();
    ui.onboarding.step = Math.max(0, ui.onboarding.step - 1);
    renderOnboarding();
    focusObScreen();
    var sc = $('#ob-scroll');
    if (sc) sc.scrollTop = 0;
  }

  function finishOnboarding() {
    captureOnboardingInputs();
    var d = ui.onboarding.draft;
    var name = String(d.name || '').trim();
    var weight = Number(d.weight);
    if (!name) {
      showToast('先给自己取个称呼吧', 'edit');
      var nameInput = $('#ob-name');
      if (nameInput) nameInput.focus();
      return;
    }
    if (!isFinite(weight) || weight < 30 || weight > 250) {
      showToast('请输入 30–250 kg 之间的体重', 'info');
      var weightInput = $('#ob-weight');
      if (weightInput) weightInput.focus();
      return;
    }
    var focus = Array.isArray(d.focus) && d.focus.length ? d.focus.slice() : ['全身'];
    var roundedWeight = round1(weight);
    var oldWeight = Number(state.profile.weight);
    var newProfile = {
      name: Array.from(name).slice(0, 12).join(''),
      goal: D.GOALS[d.goal] ? d.goal : 'fatloss',
      level: D.LEVELS[d.level] ? d.level : 'beginner',
      frequency: D.SCHEDULES[d.frequency] ? Number(d.frequency) : 4,
      duration: [10, 15, 20, 30, 45].indexOf(Number(d.duration)) >= 0 ? Number(d.duration) : 20,
      place: D.PLACES[d.place] ? d.place : 'home',
      focus: focus,
      weight: roundedWeight
    };
    if (roundedWeight !== oldWeight) upsertWeight(todayKey(), roundedWeight);
    state.profile = newProfile;
    state.customToday = null;
    state.dailyVariant = {};
    saveState();
    ui.onboarding.step = 4;
    ui.onboarding.draft = Object.assign({}, newProfile, { focus: newProfile.focus.slice() });
    ui.scroll.home = 0;
    ui.tab = 'home';
    renderTabbar();
    renderView();
    renderOnboarding();
    focusObScreen();
  }

  function handleFocusPick(value) {
    if (!ui.onboarding) return;
    var draft = ui.onboarding.draft;
    var focus = draft.focus.slice();
    if (value === '全身') {
      focus = ['全身'];
    } else {
      focus = focus.filter(function (f) { return f !== '全身'; });
      if (focus.indexOf(value) >= 0) focus = focus.filter(function (f) { return f !== value; });
      else focus.push(value);
      if (!focus.length) focus = ['全身'];
    }
    draft.focus = focus;
    renderOnboarding();
    var btn = onboardingRoot && onboardingRoot.querySelector('[data-action="ob-focus"][data-value="' + value + '"]');
    if (btn) btn.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------ *
   *  声音与触感反馈
   * ------------------------------------------------------------------ */
  function ensureAudio() {
    try {
      if (!ui.audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ui.audioCtx = new AC();
      }
      if (ui.audioCtx && ui.audioCtx.state === 'suspended') {
        var p = ui.audioCtx.resume();
        if (p && p.catch) p.catch(function () {});
      }
    } catch (err) {
      ui.audioCtx = null;
    }
  }

  function beep(kind) {
    if (!state.settings.sound) return;
    ensureAudio();
    var ctx = ui.audioCtx;
    if (!ctx) return;
    try {
      var now = ctx.currentTime + 0.01;
      var tones = kind === 'complete'
        ? [[660, 0, 0.12], [880, 0.13, 0.12], [1040, 0.26, 0.2]]
        : kind === 'rest'
          ? [[520, 0, 0.12]]
          : [[760, 0, 0.1]];
      tones.forEach(function (tone) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = tone[0];
        var start = now + tone[1];
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.075, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + tone[2]);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + tone[2] + 0.03);
      });
    } catch (err) {
      /* 音频不可用时静默处理，不影响训练计时 */
    }
  }

  function haptic(ms) {
    if (!state.settings.haptics) return;
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 15);
    } catch (err) {
      /* 部分浏览器不支持震动 */
    }
  }

  /* ------------------------------------------------------------------ *
   *  跟练计时
   * ------------------------------------------------------------------ */
  function startSession(plan) {
    if (!plan || !plan.timeline || !plan.timeline.length) {
      showToast('这节课暂时没有可播放的内容', 'info');
      return;
    }
    ui.sheets = [];
    sheetRoot.innerHTML = '';
    ui.sheetTrigger = null;
    ui.guide = null;
    if (guideRoot) guideRoot.innerHTML = '';
    ensureAudio();
    ui.session = {
      plan: plan,
      timeline: plan.timeline,
      idx: 0,
      phase: 'work',
      remaining: plan.timeline[0].workSec,
      running: true,
      lastTick: performance.now(),
      elapsedActiveSec: 0,
      workByExercise: {},
      startedAt: Date.now(),
      finished: false
    };
    renderPlayer();
    startPlayerTimer();
    beep('work');
    haptic(25);
    focusPlayerControl('player-toggle');
  }

  function startPlayerTimer() {
    stopPlayerTimer();
    ui.playerTimer = window.setInterval(tickSession, 200);
  }

  function stopPlayerTimer() {
    if (ui.playerTimer) {
      window.clearInterval(ui.playerTimer);
      ui.playerTimer = null;
    }
  }

  function sessionProgress(s) {
    var done = 0;
    for (var i = 0; i < s.idx; i++) {
      done += s.timeline[i].workSec + s.timeline[i].restSec;
    }
    var entry = s.timeline[s.idx];
    if (s.phase === 'rest') done += entry.workSec + (entry.restSec - s.remaining);
    else done += entry.workSec - s.remaining;
    return clamp(done / s.plan.totalSec * 100, 0, 100);
  }

  function tickSession() {
    var s = ui.session;
    if (!s || s.finished) return;
    if (!s.running) {
      s.lastTick = performance.now();
      return;
    }
    var now = performance.now();
    var delta = (now - s.lastTick) / 1000;
    s.lastTick = now;
    if (delta <= 0) return;
    if (delta > 2) delta = 2;
    var step = Math.min(delta, s.remaining);
    s.elapsedActiveSec += step;
    if (s.phase === 'work') {
      var entry = s.timeline[s.idx];
      s.workByExercise[entry.exerciseId] = (s.workByExercise[entry.exerciseId] || 0) + step;
    }
    s.remaining -= step;
    if (s.remaining <= 0.001) {
      s.remaining = 0;
      handlePhaseEnd(s);
    } else {
      updatePlayerClock();
    }
  }

  function handlePhaseEnd(s) {
    if (s.phase === 'work') {
      var entry = s.timeline[s.idx];
      if (entry.restSec > 0) {
        s.phase = 'rest';
        s.remaining = entry.restSec;
        beep('rest');
        haptic(18);
        renderPlayer();
        focusPlayerControl('player-toggle');
      } else {
        advanceEntry(s);
      }
    } else {
      advanceEntry(s);
    }
  }

  function advanceEntry(s) {
    if (s.idx >= s.timeline.length - 1) {
      finishSession(true);
      return;
    }
    s.idx += 1;
    s.phase = 'work';
    s.remaining = s.timeline[s.idx].workSec;
    s.lastTick = performance.now();
    beep('work');
    haptic(16);
    renderPlayer();
    focusPlayerControl('player-toggle');
  }

  function sessionNext() {
    var s = ui.session;
    if (!s) return;
    s.lastTick = performance.now();
    advanceEntry(s);
  }

  function sessionPrev() {
    var s = ui.session;
    if (!s || s.idx === 0) return;
    s.idx -= 1;
    s.phase = 'work';
    s.remaining = s.timeline[s.idx].workSec;
    s.lastTick = performance.now();
    renderPlayer();
    focusPlayerControl('player-toggle');
    haptic(10);
  }

  function toggleSession() {
    var s = ui.session;
    if (!s) return;
    if (s.running) {
      s.running = false;
      haptic(12);
    } else {
      s.running = true;
      s.lastTick = performance.now();
      ensureAudio();
      haptic(12);
    }
    renderPlayer();
    focusPlayerControl('player-toggle');
  }

  function focusPlayerControl(actionName) {
    var el = playerRoot && playerRoot.querySelector('[data-action="' + actionName + '"]');
    if (el) {
      try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
    }
  }

  function playerClose() {
    var s = ui.session;
    if (!s) return;
    clearGuide();
    if (s.running) {
      s.running = false;
      s.lastTick = performance.now();
      renderPlayer();
    }
    ui.sheets.push({ type: 'quit', data: {} });
    renderSheets();
  }

  function quitCancel() {
    closeSheet();
    var s = ui.session;
    if (s) {
      s.running = true;
      s.lastTick = performance.now();
      renderPlayer();
      focusPlayerControl('player-toggle');
    }
  }

  function finishSession(auto) {
    var s = ui.session;
    if (!s || s.finished) return;
    s.finished = true;
    stopPlayerTimer();
    var savedRecord = null;
    var activeSec = s.elapsedActiveSec;
    var workedIds = Object.keys(s.workByExercise).filter(function (id) { return s.workByExercise[id] > 0.4; });
    if (activeSec >= 1 && workedIds.length > 0) {
      var weightKg = Number(state.profile.weight) || 62;
      var kcal = 0;
      workedIds.forEach(function (id) {
        var ex = EX[id];
        if (ex) kcal += ex.met * 3.5 * weightKg / 200 * (s.workByExercise[id] / 60);
      });
      var now = new Date();
      savedRecord = {
        id: 'rec-' + now.getTime().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        planId: s.plan.id,
        courseId: s.plan.courseId || null,
        title: s.plan.title,
        category: s.plan.category,
        categoryLabel: s.plan.categoryLabel,
        theme: s.plan.theme,
        icon: s.plan.icon,
        date: E.toDateKey(now),
        completedAt: localISO(now),
        durationSec: Math.max(1, Math.round(activeSec)),
        kcal: Math.max(1, Math.round(kcal)),
        source: 'session'
      };
      state.history.unshift(savedRecord);
      saveState();
    }
    ui.session = null;
    playerRoot.innerHTML = '';
    clearGuide();
    document.body.classList.remove('is-training');
    ui.sheets = [];
    sheetRoot.innerHTML = '';
    ui.sheetTrigger = null;
    ui.tab = 'home';
    ui.scroll.home = 0;
    renderTabbar();
    renderView();
    if (savedRecord) {
      ui.sheets = [{ type: 'complete', data: { record: savedRecord, plan: s.plan, auto: !!auto } }];
      renderSheets();
      beep('complete');
      haptic(35);
    } else {
      showToast('这次没有记录到有效训练，准备好再开始吧', 'info');
    }
  }

  function renderPlayer() {
    if (!playerRoot) return;
    var s = ui.session;
    if (!s) {
      playerRoot.innerHTML = '';
      document.body.classList.remove('is-training');
      return;
    }
    document.body.classList.add('is-training');
    var plan = s.plan;
    var entry = s.timeline[s.idx];
    var ex = EX[entry.exerciseId];
    var isRest = s.phase === 'rest';
    var total = s.timeline.length;
    var phaseTotal = isRest ? entry.restSec : entry.workSec;
    var ringRadius = 88;
    var circumference = 2 * Math.PI * ringRadius;
    var fraction = clamp(s.remaining / Math.max(0.01, phaseTotal), 0, 1);
    var offset = circumference * (1 - fraction);
    var pct = sessionProgress(s);
    var phaseText;
    if (isRest) phaseText = '组间休息';
    else if (entry.phase === 'warmup') phaseText = '热身激活';
    else if (entry.phase === 'cooldown') phaseText = '拉伸放松';
    else phaseText = '主训练 · 第 ' + entry.round + ' / ' + plan.rounds + ' 轮';
    var mainInner;

    if (isRest) {
      var nextEntry = s.idx + 1 < total ? s.timeline[s.idx + 1] : null;
      var nextEx = nextEntry ? EX[nextEntry.exerciseId] : null;
      mainInner =
        '<div class="player-status-row"><span class="player-phase player-phase--rest">' + icon('moon', 14) + phaseText + '</span>' + (s.running ? '' : '<span class="player-paused-tag">已暂停</span>') + '<span class="player-count">第 ' + (s.idx + 1) + ' / ' + total + ' 节</span></div>' +
        '<div class="timer-wrap">' +
          '<svg class="timer-ring" viewBox="0 0 210 210" aria-hidden="true">' +
            '<circle class="ring-track" cx="105" cy="105" r="' + ringRadius + '"/>' +
            '<circle class="ring-progress" id="ring-progress" cx="105" cy="105" r="' + ringRadius + '" stroke-dasharray="' + circumference.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '" transform="rotate(-90 105 105)"/>' +
          '</svg>' +
          '<div class="ring-center"><span class="ring-label">休息倒计时</span><strong class="timer-value" id="timer-value">' + formatClock(s.remaining) + '</strong><span class="ring-sub">放慢呼吸</span></div>' +
          '<span class="timer-badge t-sky">' + icon('moon', 25) + '</span>' +
        '</div>' +
        '<h1 class="player-title">缓一缓，再继续</h1>' +
        '<p class="player-target">' + icon('heart', 14) + '休息也是训练的一部分，不必急着开始</p>' +
        (nextEx
          ? '<div class="rest-next"><span class="rest-next-icon t-' + nextEx.theme + '">' + icon(nextEx.icon, 22) + '</span><div><small>下一个动作</small><b>' + esc(nextEx.name) + '</b></div><span class="rest-next-time">' + nextEntry.workSec + ' 秒</span></div>'
          : '<div class="rest-next"><span class="rest-next-icon t-lime">' + icon('flag', 22) + '</span><div><small>下一步</small><b>完成今天的训练</b></div></div>') +
        (nextEx
          ? '<button type="button" class="rest-guide-btn" data-action="player-guide" data-id="' + esc(nextEx.id || nextEntry.exerciseId) + '">' + icon('book', 16) + '<span>预览「' + esc(nextEx.name) + '」视频指导</span>' + icon('chevronRight', 15) + '</button>'
          : '') +
        '<div class="player-steps player-steps--rest"><div class="player-rest-tip">' + icon('drop', 16) + '<p>鼻吸口呼，放松肩膀。需要的话喝一小口水，等呼吸平稳再继续。</p></div></div>';
    } else {
      var steps = ex.steps.map(function (text, i) {
        return '<li><span>' + (i + 1) + '</span><p>' + esc(text) + '</p></li>';
      }).join('');
      mainInner =
        '<div class="player-status-row"><span class="player-phase">' + icon(phaseIconName(entry.phase), 14) + phaseText + '</span>' + (s.running ? '' : '<span class="player-paused-tag">已暂停</span>') + '<span class="player-count">第 ' + (s.idx + 1) + ' / ' + total + ' 节</span></div>' +
        '<div class="timer-wrap">' +
          '<svg class="timer-ring" viewBox="0 0 210 210" aria-hidden="true">' +
            '<circle class="ring-track" cx="105" cy="105" r="' + ringRadius + '"/>' +
            '<circle class="ring-progress" id="ring-progress" cx="105" cy="105" r="' + ringRadius + '" stroke-dasharray="' + circumference.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '" transform="rotate(-90 105 105)"/>' +
          '</svg>' +
          '<div class="ring-center"><span class="ring-label">' + (s.running ? '剩余时间' : '已暂停') + '</span><strong class="timer-value" id="timer-value">' + formatClock(s.remaining) + '</strong><span class="ring-sub">' + (ex.intensity === 3 ? '全力以赴' : ex.intensity === 2 ? '保持节奏' : '找到呼吸') + '</span></div>' +
          '<span class="timer-badge t-' + ex.theme + '">' + icon(ex.icon, 25) + '</span>' +
        '</div>' +
        '<h1 class="player-title">' + esc(ex.name) + '</h1>' +
        '<p class="player-target">' + icon('clock', 14) + '本轮 ' + entry.workSec + ' 秒<span>·</span>' + esc(equipmentName(ex.equipment)) + '<span>·</span>' + INTENSITY_LABELS[ex.intensity] + '</p>' +
        '<button type="button" class="player-guide-btn" data-action="player-guide" aria-label="查看 ' + esc(ex.name) + ' 的视频指导"><span class="player-guide-icon">' + icon('book', 18) + '</span><span class="player-guide-copy"><b>视频指导</b><small>示范视频 · 呼吸节奏 · 步骤拆解</small></span>' + icon('chevronRight', 17) + '</button>' +
        '<div class="player-steps">' +
          '<div class="player-steps-head"><span>动作步骤</span><em>' + esc(ex.focus.join(' · ')) + '</em></div>' +
          '<ol>' + steps + '</ol>' +
          '<p class="player-cue">' + icon('sparkle', 14) + '<span>' + esc(ex.cue) + '</span></p>' +
        '</div>';
    }

    playerRoot.innerHTML = '<div class="player' + (isRest ? ' is-rest' : '') + (s.running ? '' : ' is-paused') + '" role="dialog" aria-modal="true" aria-label="跟练计时：' + esc(plan.title) + '">' +
      '<header class="player-top">' +
        '<button type="button" class="player-round-btn" data-action="player-close" aria-label="结束或退出训练">' + icon('close', 20) + '</button>' +
        '<div class="player-brand">' + brandMark(25) + '<span>动刻跟练</span></div>' +
        '<button type="button" class="player-round-btn" data-action="player-sound" aria-label="' + (state.settings.sound ? '关闭提示音' : '开启提示音') + '" aria-pressed="' + state.settings.sound + '">' + icon(state.settings.sound ? 'sound' : 'soundOff', 19) + '</button>' +
      '</header>' +
      '<div class="player-progress" id="player-progress" role="progressbar" aria-label="训练总进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><i id="player-progress-bar" style="width:' + pct + '%"></i></div>' +
      '<div class="player-main">' + mainInner + '</div>' +
      '<footer class="player-controls">' +
        '<button type="button" class="player-side" data-action="player-prev"' + (s.idx === 0 ? ' disabled' : '') + '>' + icon('arrowLeft', 20) + '<span>上一个</span></button>' +
        '<button type="button" class="player-toggle" data-action="player-toggle" aria-label="' + (s.running ? '暂停训练' : '继续训练') + '" aria-pressed="' + (!s.running) + '">' + icon(s.running ? 'pause' : 'play', 30) + '</button>' +
        '<button type="button" class="player-side" data-action="player-next"><span class="player-side-ico">' + icon(s.idx === total - 1 ? 'check' : 'arrowRight', 21) + '</span><span>' + (s.idx === total - 1 ? '完成' : '下一个') + '</span></button>' +
      '</footer>' +
    '</div>';
  }

  function updatePlayerClock() {
    var s = ui.session;
    if (!s) return;
    var entry = s.timeline[s.idx];
    var phaseTotal = s.phase === 'rest' ? entry.restSec : entry.workSec;
    var tv = $('#timer-value');
    if (tv) tv.textContent = formatClock(s.remaining);
    var ring = $('#ring-progress');
    if (ring) {
      var circumference = 2 * Math.PI * 88;
      ring.style.strokeDashoffset = String(circumference * (1 - clamp(s.remaining / Math.max(0.01, phaseTotal), 0, 1)));
    }
    var pct = sessionProgress(s);
    var bar = $('#player-progress-bar');
    if (bar) bar.style.width = pct + '%';
    var prog = $('#player-progress');
    if (prog) prog.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  /* ------------------------------------------------------------------ *
   *  跟练中的视频指导：打开即暂停，关闭后按原状态继续
   * ------------------------------------------------------------------ */
  function clearGuide() {
    var audio = $('#guide-audio');
    if (audio) {
      try { audio.pause(); } catch (err) { /* ignore */ }
    }
    ui.guide = null;
    if (guideRoot) guideRoot.innerHTML = '';
  }

  function openPlayerGuide(exId) {
    var s = ui.session;
    if (!s || ui.guide) return;
    var targetId = exId;
    if (!targetId) {
      if (s.phase === 'rest') {
        var nextEntry = s.timeline[s.idx + 1];
        targetId = nextEntry ? nextEntry.exerciseId : s.timeline[s.idx].exerciseId;
      } else {
        targetId = s.timeline[s.idx].exerciseId;
      }
    }
    if (!EX[targetId]) return;
    var wasRunning = !!s.running;
    if (wasRunning) {
      s.running = false;
      s.lastTick = performance.now();
      renderPlayer();
    }
    ui.guide = { exId: targetId, wasRunning: wasRunning };
    renderGuide();
  }

  function guideSheetHTML(ex) {
    var s = ui.session;
    var previewNext = s && s.phase === 'rest' && s.timeline[s.idx + 1] && s.timeline[s.idx + 1].exerciseId === ex.id;
    var contextLabel = previewNext ? '下一个动作 · 视频指导' : '视频指导';
    var equipment = ex.equipment === 'none' ? '徒手，无需器械' : (ex.equipment === 'mat' ? '瑜伽垫或一条毛巾' : equipmentName(ex.equipment));
    var stepItems = ex.steps.map(function (text, i) {
      return '<li><span>' + pad2(i + 1) + '</span><p>' + esc(text) + '</p></li>';
    }).join('');
    var resume = ui.guide && ui.guide.wasRunning;
    return '<div class="guide-layer">' +
      '<div class="guide-backdrop" data-action="guide-close"></div>' +
      '<section class="guide-sheet" role="dialog" aria-modal="true" aria-label="视频指导：' + esc(ex.name) + '" data-exercise-id="' + esc(ex.id) + '" tabindex="-1">' +
        '<div class="guide-scroll">' +
          '<header class="guide-hero guide-hero--video t-' + ex.theme + '">' +
            '<span class="sheet-handle" aria-hidden="true"></span>' +
            '<button type="button" class="sheet-close" data-action="guide-close" aria-label="关闭视频指导">' + icon('close', 20) + '</button>' +
            '<div class="guide-hero-top"><span class="glass-chip">' + icon('play', 13) + esc(contextLabel) + '</span><span class="glass-chip glass-chip--match">' + INTENSITY_LABELS[ex.intensity] + '</span></div>' +
            '<div class="guide-video-heading">' +
              '<div class="guide-hero-copy">' +
                '<p class="course-hero-kicker">' + esc(ex.en) + '</p>' +
                '<h2>' + esc(ex.name) + '</h2>' +
                '<p>' + esc(ex.summary) + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="guide-video-box">' +
              '<video class="guide-video" id="guide-video" controls autoplay muted loop playsinline preload="metadata" poster="assets/videos/posters/' + encodeURIComponent(ex.id) + '.jpg" aria-label="' + esc(ex.name) + '视频指导">' +
                '<source src="assets/videos/' + encodeURIComponent(ex.id) + '.mp4" type="video/mp4">' +
                '当前浏览器不支持 HTML5 视频播放，请查看下方的文字动作要点。' +
              '</video>' +
            '</div>' +
            '<div class="guide-audio" data-audio-state="loading">' +
              '<button type="button" class="guide-audio-toggle" data-action="guide-audio-toggle" aria-label="播放语音讲解" aria-pressed="false">' + icon('play', 20) + '</button>' +
              '<div class="guide-audio-main">' +
                '<div class="guide-audio-head"><b>' + icon('sound', 14) + '语音讲解</b><span class="guide-audio-state" id="guide-audio-state" aria-live="polite">正在准备语音…</span></div>' +
                '<input type="range" class="guide-audio-progress" id="guide-audio-progress" min="0" max="100" step="0.1" value="0" aria-label="语音讲解进度">' +
                '<div class="guide-audio-foot"><span id="guide-audio-time">00:00 / --:--</span><span>独立旁白 · 不随视频逐帧同步</span></div>' +
              '</div>' +
              '<audio id="guide-audio" src="assets/audio/' + encodeURIComponent(ex.id) + '.mp3" preload="auto"></audio>' +
            '</div>' +
            '<p class="guide-video-note">' + icon('info', 13) + '视频展示动作节奏与大致姿势，手臂位置、器械等细节以文字要点为准；点击视频可全屏观看。</p>' +
          '</header>' +
          '<div class="guide-body">' +
            '<div class="guide-facts">' +
              '<div><span>建议时长</span><b>' + ex.defaultWork + ' 秒</b></div>' +
              '<div><span>重点部位</span><b>' + esc(ex.focus.join(' / ')) + '</b></div>' +
              '<div><span>所需器械</span><b>' + esc(equipment) + '</b></div>' +
            '</div>' +
            '<div class="guide-breath">' +
              '<span class="guide-breath-visual" aria-hidden="true"><i></i></span>' +
              '<div><b>' + icon('wind', 16) + '呼吸节奏</b><p>发力时缓慢呼气，还原时吸气。保持顺畅，不要憋气；如果跟不上节奏，先放慢动作。</p></div>' +
            '</div>' +
            '<div class="sheet-section-head"><h3>动作步骤</h3><span>' + ex.steps.length + ' 步完成 · 慢一点也没关系</span></div>' +
            '<ol class="steps-list guide-steps">' + stepItems + '</ol>' +
            '<div class="note-grid">' +
              '<div class="note-box"><b>' + icon('sparkle', 15) + '发力提示</b><p>' + esc(ex.cue) + '</p></div>' +
              '<div class="note-box note-box--warn"><b>' + icon('info', 15) + '常见错误</b><p>' + esc(ex.mistake) + '</p></div>' +
            '</div>' +
            '<div class="guide-safety"><b>' + icon('shield', 16) + '安全提示</b><p>动作幅度以不引起疼痛为前提。如出现关节刺痛、头晕或胸闷，请立即停止并休息，必要时咨询专业人士。</p></div>' +
            '<p class="guide-demo-note">示范视频由公有领域动作示范图合成，仅用于一般健身指导；请根据自身感受调整动作幅度。</p>' +
          '</div>' +
        '</div>' +
        '<footer class="guide-actions">' +
          '<div class="guide-pause-note">' + icon('pause', 14) + '<span>查看指导时训练已暂停，' + (resume ? '关闭后会自动继续计时' : '返回后仍保持暂停') + '</span></div>' +
          '<button type="button" class="btn btn-dark btn-block" data-action="guide-close">' + (resume ? icon('play', 17) + '知道了，继续训练' : icon('arrowLeft', 17) + '返回训练') + '</button>' +
        '</footer>' +
      '</section>' +
    '</div>';
  }

  function renderGuide() {
    if (!guideRoot) return;
    if (!ui.guide || !ui.session || !EX[ui.guide.exId]) {
      guideRoot.innerHTML = '';
      return;
    }
    var ex = Object.assign({ id: ui.guide.exId }, EX[ui.guide.exId]);
    guideRoot.innerHTML = guideSheetHTML(ex);
    setupGuideAudio();
    var auto = guideRoot.querySelector('[data-autofocus]') || guideRoot.querySelector('.guide-sheet');
    if (auto) {
      try { auto.focus({ preventScroll: true }); } catch (err) { auto.focus(); }
    }
  }

  function setGuideAudioUI(state) {
    var panel = $('.guide-audio');
    if (!panel) return;
    var toggle = panel.querySelector('.guide-audio-toggle');
    var status = panel.querySelector('#guide-audio-state');
    panel.setAttribute('data-audio-state', state);
    var labels = {
      loading: '正在载入语音…',
      playing: '正在播放语音讲解',
      paused: '语音已暂停',
      ended: '讲解结束，可以重播',
      blocked: '点击播放语音讲解',
      error: '语音加载失败，请点击重试'
    };
    if (status) status.textContent = labels[state] || labels.loading;
    if (toggle) {
      var playing = state === 'playing';
      var ended = state === 'ended';
      toggle.innerHTML = icon(playing ? 'pause' : ended ? 'refresh' : 'play', 20);
      toggle.setAttribute('aria-label', playing ? '暂停语音讲解' : ended ? '重播语音讲解' : '播放语音讲解');
      toggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }
  }

  function updateGuideAudioProgress() {
    var panel = $('.guide-audio');
    if (!panel) return;
    var audio = panel.querySelector('#guide-audio');
    var progress = panel.querySelector('#guide-audio-progress');
    var time = panel.querySelector('#guide-audio-time');
    if (!audio) return;
    var duration = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    var current = isFinite(audio.currentTime) ? audio.currentTime : 0;
    if (progress && document.activeElement !== progress) {
      progress.value = duration ? String(clamp(current / duration * 100, 0, 100)) : '0';
    }
    if (time) time.textContent = formatClock(current) + ' / ' + (duration ? formatClock(duration) : '--:--');
  }

  function playGuideAudio() {
    var audio = $('#guide-audio');
    if (!audio) return;
    if (audio.ended || (isFinite(audio.duration) && audio.duration > 0 && audio.currentTime >= audio.duration - 0.05)) {
      try { audio.currentTime = 0; } catch (err) { /* ignore */ }
    }
    var promise = null;
    try { promise = audio.play(); } catch (err) { setGuideAudioUI('error'); return; }
    if (promise && typeof promise.catch === 'function') {
      promise.catch(function () {
        if (audio.error) setGuideAudioUI('error');
        else setGuideAudioUI('blocked');
      });
    }
  }

  function setupGuideAudio() {
    var panel = $('.guide-audio');
    if (!panel) return;
    var audio = panel.querySelector('#guide-audio');
    if (!audio) return;
    setGuideAudioUI('loading');
    audio.addEventListener('play', function () { setGuideAudioUI('playing'); });
    audio.addEventListener('playing', function () { setGuideAudioUI('playing'); });
    audio.addEventListener('pause', function () {
      if (audio.ended) return;
      if (panel.getAttribute('data-audio-state') === 'blocked') return;
      setGuideAudioUI('paused');
    });
    audio.addEventListener('ended', function () { setGuideAudioUI('ended'); updateGuideAudioProgress(); });
    audio.addEventListener('loadedmetadata', updateGuideAudioProgress);
    audio.addEventListener('durationchange', updateGuideAudioProgress);
    audio.addEventListener('timeupdate', updateGuideAudioProgress);
    audio.addEventListener('error', function () { setGuideAudioUI('error'); });
    updateGuideAudioProgress();
    playGuideAudio();
  }

  function toggleGuideAudio() {
    var audio = $('#guide-audio');
    if (!audio) return;
    if (audio.paused) {
      setGuideAudioUI('loading');
      playGuideAudio();
    } else {
      audio.pause();
    }
  }

  function closePlayerGuide() {
    if (!ui.guide) return;
    var resume = ui.guide.wasRunning;
    clearGuide();
    var s = ui.session;
    if (!s) return;
    if (resume) {
      s.running = true;
      s.lastTick = performance.now();
    }
    renderPlayer();
    focusPlayerControl('player-toggle');
  }

  /* ------------------------------------------------------------------ *
   *  动作分发与事件
   * ------------------------------------------------------------------ */
  function clearSheets() {
    ui.sheets = [];
    ui.weatherQuery = '';
    if (sheetRoot) sheetRoot.innerHTML = '';
    ui.sheetTrigger = null;
  }

  function focusSelector(selector) {
    var el = $(selector);
    if (el) {
      try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
    }
  }

  function setMealOffset(next, focusAction) {
    ui.mealOffset = clamp(Number(next) || 0, -7, 7);
    ui.scroll.meal = 0;
    refreshView();
    var candidates = [focusAction, 'meal-day-prev', 'meal-day-next', 'meal-day-today', 'meal-open-settings'];
    for (var i = 0; i < candidates.length; i++) {
      if (!candidates[i]) continue;
      var el = $('[data-action="' + candidates[i] + '"]');
      if (el && !el.disabled) {
        try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
        break;
      }
    }
  }

  function swapMeal(mealKey) {
    if (E.MEAL_KEYS.indexOf(mealKey) < 0) return;
    var key = E.toDateKey(mealDate());
    if (!state.nutrition.swaps || typeof state.nutrition.swaps !== 'object') state.nutrition.swaps = {};
    var daySwaps = Object.assign({}, state.nutrition.swaps[key] || {});
    daySwaps[mealKey] = (Number(daySwaps[mealKey]) || 0) + 1;
    state.nutrition.swaps[key] = daySwaps;
    saveState();
    refreshView();
    focusSelector('[data-action="meal-swap"][data-meal="' + mealKey + '"]');
    showToast('已换一份' + D.MEAL_META[mealKey].label + '搭配，营养小结同步更新', 'refresh');
  }

  function openDishSheet(mealKey) {
    var plan = currentMealPlan();
    var targetMeal = null;
    for (var i = 0; i < plan.meals.length; i++) {
      if (plan.meals[i].key === mealKey) { targetMeal = plan.meals[i]; break; }
    }
    if (!targetMeal) return;
    openSheet({ type: 'dish', data: { plan: plan, meal: targetMeal } });
  }

  function openIntakeSheet(mealKey) {
    if (E.MEAL_KEYS.indexOf(mealKey) < 0) return;
    openSheet({ type: 'intake', data: { meal: mealKey } });
  }

  function stepIntakeValue(target) {
    var form = target.closest ? target.closest('.sheet--intake') : null;
    if (!form) form = $('.sheet--intake');
    if (!form) return;
    var input = null;
    if (target.dataset.target === 'servings') {
      input = form.querySelector('#intake-servings');
    } else if (target.dataset.food) {
      input = form.querySelector('input[name="intake-extra"][data-food="' + target.dataset.food + '"]');
    }
    if (!input) return;
    var delta = Number(target.dataset.delta) || 0;
    var min = Number(input.min);
    var max = Number(input.max);
    if (!isFinite(min)) min = 0;
    if (!isFinite(max)) max = 10;
    var current = Number(input.value);
    if (!isFinite(current)) current = min;
    var next = Math.round((current + delta) * 4) / 4;
    next = clamp(next, min, max);
    input.value = String(Math.round(next * 100) / 100);
    updateIntakePreview();
  }

  function clearIntakeRecord(mealKey) {
    if (E.MEAL_KEYS.indexOf(mealKey) < 0) return;
    var key = E.toDateKey(mealDate());
    var day = state.intakeLogs && state.intakeLogs[key];
    if (!day || !day[mealKey]) return;
    delete day[mealKey];
    if (!Object.keys(day).length) delete state.intakeLogs[key];
    saveState();
    closeSheet();
    refreshView();
    focusSelector('[data-action="intake-open"][data-meal="' + mealKey + '"]');
    showToast((D.MEAL_META[mealKey] ? D.MEAL_META[mealKey].label : '') + '实际摄入记录已清除', 'trash');
  }

  function resetExperienceData() {
    stopPlayerTimer();
    state = createDefaultState();
    saveState();
    ui.session = null;
    if (playerRoot) playerRoot.innerHTML = '';
    clearGuide();
    document.body.classList.remove('is-training');
    ui.onboarding = null;
    if (onboardingRoot) onboardingRoot.innerHTML = '';
    clearSheets();
    ui.tab = 'home';
    ui.planMode = 'plan';
    ui.libraryFilter = 'all';
    var latestKey = (sortedHistory()[0] || {}).date || todayKey();
    var latestDate = parseKey(latestKey);
    ui.calendarMonth = new Date(latestDate.getFullYear(), latestDate.getMonth(), 1);
    ui.selectedDate = latestKey;
    ui.showAllHistory = false;
    ui.mealOffset = 0;
    ui.weatherQuery = '';
    ui.weatherLoading = false;
    ui.weatherError = '';
    ui.weatherRequestId = (Number(ui.weatherRequestId) || 0) + 1;
    ui.weatherResetScroll = false;
    ui.scroll = { home: 0, plan: 0, meal: 0, records: 0, me: 0 };
    renderTabbar();
    renderView();
    showToast('已恢复为初始体验数据', 'refresh');
  }

  function repeatRecord(id) {
    var rec = state.history.find(function (r) { return r.id === id; });
    if (!rec || !rec.courseId) return;
    var course = D.COURSES.find(function (c) { return c.id === rec.courseId; });
    if (!course) {
      showToast('这节课暂时无法重复，去课程库看看吧', 'info');
      return;
    }
    startSession(E.planFromCourse(course, state.profile));
  }

  function handleAction(action, target) {
    switch (action) {
      case 'go-tab':
        navigate(target.dataset.tab || 'home', { top: true });
        break;
      case 'go-library':
        ui.planMode = 'library';
        ui.libraryFilter = 'all';
        navigate('plan', { top: true });
        break;
      case 'meal-day-prev':
        setMealOffset((Number(ui.mealOffset) || 0) - 1, 'meal-day-prev');
        break;
      case 'meal-day-next':
        setMealOffset((Number(ui.mealOffset) || 0) + 1, 'meal-day-next');
        break;
      case 'meal-day-today':
        setMealOffset(0, 'meal-day-next');
        break;
      case 'meal-swap':
        swapMeal(target.dataset.meal || '');
        break;
      case 'meal-open-dish':
        openDishSheet(target.dataset.meal || '');
        break;
      case 'meal-open-settings':
        openSheet({ type: 'nutrition', data: {} });
        break;
      case 'sleep-open':
        openSheet({ type: 'sleep', data: {} });
        break;
      case 'sleep-go': {
        var sleepTab = target.dataset.tab === 'meal' ? 'meal' : 'home';
        clearSheets();
        navigate(sleepTab, { top: true });
        break;
      }
      case 'weather-open':
        openSheet({ type: 'weather', data: {} });
        fetchWeather(false);
        break;
      case 'weather-refresh':
        fetchWeather(true);
        break;
      case 'weather-city':
        selectWeatherCity(target.dataset.city || '');
        break;
      case 'weather-search-clear':
        ui.weatherQuery = '';
        updateWeatherCityList();
        var weatherSearch = $('#weather-city-search');
        if (weatherSearch) {
          weatherSearch.value = '';
          try { weatherSearch.focus({ preventScroll: true }); } catch (err) { weatherSearch.focus(); }
        }
        break;
      case 'weather-go': {
        var weatherTab = target.dataset.tab === 'plan' ? 'plan' : 'home';
        clearSheets();
        navigate(weatherTab, { top: true });
        break;
      }
      case 'weather-library':
        clearSheets();
        ui.planMode = 'library';
        ui.libraryFilter = 'all';
        navigate('plan', { top: true });
        break;
      case 'intake-open':
        openIntakeSheet(target.dataset.meal || '');
        break;
      case 'intake-step':
        stepIntakeValue(target);
        break;
      case 'intake-clear':
        clearIntakeRecord(target.dataset.meal || '');
        break;
      case 'set-plan-mode':
        ui.planMode = target.dataset.mode === 'library' ? 'library' : 'plan';
        ui.scroll.plan = 0;
        renderView();
        focusSelector('[data-action="set-plan-mode"][data-mode="' + ui.planMode + '"]');
        break;
      case 'set-filter':
        ui.libraryFilter = target.dataset.filter || 'all';
        refreshView();
        focusSelector('[data-action="set-filter"][data-filter="' + ui.libraryFilter + '"]');
        break;
      case 'start-today':
        startSession(getTodayPlan());
        break;
      case 'swap-today': {
        var key = todayKey();
        var current = Number(state.dailyVariant[key]) || 0;
        if (state.customToday && state.customToday.date === key) {
          state.customToday = null;
          showToast('已取消今日自选，换上新的推荐', 'refresh');
        } else {
          state.dailyVariant[key] = (current + 1) % 6;
          showToast('已为你换一个训练灵感', 'refresh');
        }
        saveState();
        refreshView();
        focusSelector('[data-action="swap-today"]');
        break;
      }
      case 'open-day': {
        var dayKey = target.dataset.key;
        if (!dayKey) break;
        openSheet({ type: 'course', data: { plan: planForDate(dayKey) } });
        break;
      }
      case 'open-course': {
        var course = D.COURSES.find(function (c) { return c.id === target.dataset.id; });
        if (!course) break;
        openSheet({ type: 'course', data: { plan: E.planFromCourse(course, state.profile) } });
        break;
      }
      case 'open-exercise': {
        if (!EX[target.dataset.id]) break;
        openSheet({ type: 'exercise', data: { exId: target.dataset.id } });
        break;
      }
      case 'close-sheet':
        closeSheet();
        break;
      case 'start-plan': {
        var courseSheet = null;
        for (var i = ui.sheets.length - 1; i >= 0; i--) {
          if (ui.sheets[i].type === 'course') { courseSheet = ui.sheets[i]; break; }
        }
        if (courseSheet) startSession(courseSheet.data.plan);
        break;
      }
      case 'set-today': {
        var id = target.dataset.id;
        var picked = D.COURSES.find(function (c) { return c.id === id; });
        if (!picked) break;
        state.customToday = { date: todayKey(), courseId: id };
        saveState();
        clearSheets();
        navigate('home', { top: true });
        showToast('已设为今日训练，准备好了就开始吧', 'check');
        break;
      }
      case 'open-record': {
        var rec = state.history.find(function (r) { return r.id === target.dataset.id; });
        if (rec) openSheet({ type: 'record', data: { record: rec } });
        break;
      }
      case 'repeat-record':
        repeatRecord(target.dataset.id);
        break;
      case 'toggle-history':
        ui.showAllHistory = !ui.showAllHistory;
        refreshView();
        focusSelector('[data-action="toggle-history"]');
        break;
      case 'cal-prev':
        ui.calendarMonth = new Date(ui.calendarMonth.getFullYear(), ui.calendarMonth.getMonth() - 1, 1);
        ui.selectedDate = null;
        refreshView();
        focusSelector('[data-action="cal-prev"]');
        break;
      case 'cal-next':
        ui.calendarMonth = new Date(ui.calendarMonth.getFullYear(), ui.calendarMonth.getMonth() + 1, 1);
        ui.selectedDate = null;
        refreshView();
        focusSelector('[data-action="cal-next"]');
        break;
      case 'cal-today': {
        var today = nowDate();
        ui.calendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        ui.selectedDate = todayKey();
        refreshView();
        focusSelector('[data-action="cal-today"]');
        break;
      }
      case 'select-date': {
        var selKey = target.dataset.key;
        if (!selKey) break;
        ui.selectedDate = selKey;
        var selectedDate = parseKey(selKey);
        if (selectedDate.getMonth() !== ui.calendarMonth.getMonth() || selectedDate.getFullYear() !== ui.calendarMonth.getFullYear()) {
          ui.calendarMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
        }
        refreshView();
        focusSelector('[data-action="select-date"][data-key="' + selKey + '"]');
        break;
      }
      case 'open-weight':
        openSheet({ type: 'weight', data: {} });
        break;
      case 'toggle-setting': {
        var settingKey = target.dataset.key;
        if (settingKey !== 'sound' && settingKey !== 'haptics') break;
        state.settings[settingKey] = !state.settings[settingKey];
        saveState();
        if (settingKey === 'haptics' && state.settings.haptics) haptic(25);
        refreshView();
        focusSelector('[data-action="toggle-setting"][data-key="' + settingKey + '"]');
        showToast(settingKey === 'sound'
          ? (state.settings.sound ? '训练提示音已开启' : '训练提示音已关闭')
          : (state.settings.haptics ? '震动反馈已开启' : '震动反馈已关闭'), settingKey === 'sound' ? 'sound' : 'vibrate');
        break;
      }
      case 'confirm-reset':
        openSheet({ type: 'confirm-reset', data: {} });
        break;
      case 'reset-data':
        resetExperienceData();
        break;
      case 'open-about':
        openSheet({ type: 'about', data: {} });
        break;
      case 'open-onboarding':
        openOnboarding();
        break;
      case 'ob-back':
        obBack();
        break;
      case 'ob-next':
        obNext();
        break;
      case 'ob-pick': {
        if (!ui.onboarding) break;
        var field = target.dataset.field;
        var raw = target.dataset.value;
        if (!field) break;
        var value = (field === 'frequency' || field === 'duration') ? Number(raw) : raw;
        ui.onboarding.draft[field] = value;
        renderOnboarding();
        focusSelector('[data-action="ob-pick"][data-field="' + field + '"][data-value="' + raw + '"]');
        break;
      }
      case 'ob-focus':
        handleFocusPick(target.dataset.value);
        break;
      case 'ob-finish-goto':
        closeOnboarding();
        navigate('home', { top: true });
        showToast('新计划已生成 · ' + getTodayPlan().title, 'sparkle');
        break;
      case 'ob-restart':
        if (!ui.onboarding) break;
        ui.onboarding = {
          step: 0,
          draft: {
            name: state.profile.name, goal: state.profile.goal, level: state.profile.level,
            frequency: state.profile.frequency, duration: state.profile.duration,
            place: state.profile.place, focus: state.profile.focus.slice(), weight: state.profile.weight
          }
        };
        renderOnboarding();
        focusObScreen();
        break;
      case 'player-close':
        playerClose();
        break;
      case 'player-toggle':
        toggleSession();
        break;
      case 'player-prev':
        sessionPrev();
        break;
      case 'player-next':
        sessionNext();
        break;
      case 'player-guide':
        openPlayerGuide(target.dataset.id || null);
        break;
      case 'guide-close':
        closePlayerGuide();
        break;
      case 'guide-audio-toggle':
        toggleGuideAudio();
        break;
      case 'player-sound': {
        state.settings.sound = !state.settings.sound;
        saveState();
        if (state.settings.sound) {
          ensureAudio();
          beep('work');
        }
        var soundBtn = playerRoot.querySelector('[data-action="player-sound"]');
        if (soundBtn) {
          soundBtn.innerHTML = icon(state.settings.sound ? 'sound' : 'soundOff', 19);
          soundBtn.setAttribute('aria-label', state.settings.sound ? '关闭提示音' : '开启提示音');
          soundBtn.setAttribute('aria-pressed', String(state.settings.sound));
        }
        break;
      }
      case 'quit-cancel':
        quitCancel();
        break;
      case 'confirm-quit':
        finishSession(false);
        break;
      case 'complete-home':
        clearSheets();
        navigate('home', { top: false });
        break;
      case 'complete-records':
        clearSheets();
        navigate('records', { top: true });
        break;
      default:
        break;
    }
  }

  function onClick(event) {
    var target = event.target.closest ? event.target.closest('[data-action]') : null;
    if (!target || !appEl || !appEl.contains(target)) return;
    if (target.disabled) return;
    handleAction(target.dataset.action, target);
  }

  function onInput(event) {
    var target = event.target;
    if (!target) return;
    if (target.id === 'weather-city-search') {
      ui.weatherQuery = target.value;
      updateWeatherCityList();
      return;
    }
    if (target.id === 'intake-dish' || target.id === 'intake-servings' || target.name === 'intake-extra') {
      updateIntakePreview();
      return;
    }
    if (target.id === 'sleep-hours-input' || target.name === 'sleep-quality') updateSleepPreview();
  }

  function onChange(event) {
    var target = event.target;
    if (!target) return;
    if (target.id === 'guide-audio-progress') {
      var audio = $('#guide-audio');
      if (audio) {
        var duration = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
        var pct = Number(target.value);
        if (duration > 0 && isFinite(pct)) {
          try { audio.currentTime = clamp(pct, 0, 100) / 100 * duration; } catch (err) { /* ignore */ }
        }
      }
      updateGuideAudioProgress();
      return;
    }
    if (target.id === 'weather-city-search' || target.id === 'intake-dish' || target.id === 'intake-servings' || target.name === 'intake-extra') {
      onInput(event);
    }
  }

  function onSubmit(event) {
    var form = event.target;
    if (!form || (form.dataset.form !== 'weight' && form.dataset.form !== 'nutrition' && form.dataset.form !== 'sleep' && form.dataset.form !== 'intake')) return;
    event.preventDefault();
    if (form.dataset.form === 'weight') {
      var input = form.querySelector('#weight-input');
      var raw = input ? input.value : '';
      var value = Number(raw);
      if (!isFinite(value) || value < 30 || value > 250) {
        showToast('请输入 30–250 kg 之间的体重', 'info');
        if (input) input.focus();
        return;
      }
      var rounded = round1(value);
      upsertWeight(todayKey(), rounded);
      state.profile.weight = rounded;
      saveState();
      closeSheet();
      refreshView();
      showToast('体重已记录，消耗估算已更新', 'scale');
      return;
    }

    if (form.dataset.form === 'sleep') {
      var sleepHoursInput = form.querySelector('#sleep-hours-input');
      var sleepQualityInput = form.querySelector('input[name="sleep-quality"]:checked');
      var sleepHours = Number(sleepHoursInput ? sleepHoursInput.value : '');
      if (!isFinite(sleepHours) || sleepHours < 3 || sleepHours > 12) {
        showToast('请输入 3–12 小时之间的睡眠时长', 'info');
        if (sleepHoursInput) sleepHoursInput.focus();
        return;
      }
      if (!sleepQualityInput || !D.SLEEP_QUALITY_LABELS[Number(sleepQualityInput.value) - 1]) {
        showToast('请选择昨晚的睡眠质量', 'info');
        return;
      }
      var sleepFactors = [];
      var factorInputs = form.querySelectorAll('input[name="sleep-factor"]:checked');
      Array.prototype.forEach.call(factorInputs, function (input) {
        if (D.SLEEP_FACTORS.indexOf(input.value) >= 0 && sleepFactors.indexOf(input.value) < 0) sleepFactors.push(input.value);
      });
      var sleepEntry = E.normalizeSleepEntry({
        hours: sleepHours,
        quality: Number(sleepQualityInput.value),
        factors: sleepFactors,
        updatedAt: new Date().toISOString()
      });
      if (!sleepEntry) {
        showToast('睡眠记录无法保存，请检查输入', 'info');
        return;
      }
      if (!state.sleepLogs || typeof state.sleepLogs !== 'object') state.sleepLogs = {};
      state.sleepLogs[todayKey()] = sleepEntry;
      saveState();
      closeSheet();
      refreshView();
      focusSelector('[data-action="sleep-open"]');
      showToast('睡眠已记录，今日训练与配餐已同步', 'sleep');
      return;
    }

    if (form.dataset.form === 'intake') {
      var intakeMeal = form.dataset.meal || '';
      if (E.MEAL_KEYS.indexOf(intakeMeal) < 0) return;
      var intakeRaw = readIntakeForm(form);
      if (!intakeRaw) return;
      var servingsRaw = intakeRaw.servings;
      if (!isFinite(servingsRaw) || servingsRaw < 0 || servingsRaw > 4) {
        showToast('主餐份数请填写 0–4 之间的数字', 'info');
        var servingsInput = form.querySelector('#intake-servings');
        if (servingsInput) servingsInput.focus();
        return;
      }
      var extraInputs = form.querySelectorAll('input[name="intake-extra"]');
      for (var ei = 0; ei < extraInputs.length; ei++) {
        var extraValue = Number(extraInputs[ei].value);
        if (!isFinite(extraValue) || extraValue < 0 || extraValue > 10) {
          showToast('额外食物份数请填写 0–10 之间的数字', 'info');
          extraInputs[ei].focus();
          return;
        }
      }
      var intakeEntry = E.normalizeIntakeEntry({
        mainDishId: intakeRaw.mainDishId,
        servings: servingsRaw,
        extras: intakeRaw.extras,
        updatedAt: new Date().toISOString()
      });
      if (!intakeEntry) {
        showToast('请选择实际吃的主餐，或至少填写一种额外食物', 'info');
        var intakeDishInput = form.querySelector('#intake-dish');
        if (intakeDishInput) intakeDishInput.focus();
        return;
      }
      var intakeKey = E.toDateKey(mealDate());
      if (!state.intakeLogs || typeof state.intakeLogs !== 'object') state.intakeLogs = {};
      var intakeDay = Object.assign({}, state.intakeLogs[intakeKey] || {});
      intakeDay[intakeMeal] = intakeEntry;
      state.intakeLogs[intakeKey] = intakeDay;
      saveState();
      closeSheet();
      refreshView();
      focusSelector('[data-action="intake-open"][data-meal="' + intakeMeal + '"]');
      var intakeAfter = E.buildIntakeSummary(state.intakeLogs, intakeKey);
      showToast(intakeAfter.complete
        ? '三餐实际摄入已齐全，实际营养统计已更新'
        : (D.MEAL_META[intakeMeal] ? D.MEAL_META[intakeMeal].label : '') + '实际摄入已保存，营养按实际食物重新估算',
        'check');
      return;
    }

    var dietInput = form.querySelector('input[name="nutrition-diet"]:checked');
    var sexInput = form.querySelector('input[name="nutrition-sex"]:checked');
    var ageInput = form.querySelector('#nutrition-age');
    var heightInput = form.querySelector('#nutrition-height');
    var activityInput = form.querySelector('#nutrition-activity');
    var age = Number(ageInput ? ageInput.value : '');
    var height = Number(heightInput ? heightInput.value : '');
    var activity = activityInput ? activityInput.value : 'auto';
    if (!dietInput || !D.DIET_META[dietInput.value]) {
      showToast('请选择一种饮食偏好', 'info');
      var firstDiet = form.querySelector('input[name="nutrition-diet"]');
      if (firstDiet) firstDiet.focus();
      return;
    }
    if (!sexInput || !E.SEX_LABELS[sexInput.value]) {
      showToast('请选择生理性别或“不指定”', 'info');
      return;
    }
    if (!isFinite(age) || age < 14 || age > 100) {
      showToast('请输入 14–100 岁之间的年龄', 'info');
      if (ageInput) ageInput.focus();
      return;
    }
    if (!isFinite(height) || height < 120 || height > 230) {
      showToast('请输入 120–230 cm 之间的身高', 'info');
      if (heightInput) heightInput.focus();
      return;
    }
    if (!D.ACTIVITY_META[activity]) activity = 'auto';
    var previousSwaps = E.normalizeNutrition(state.nutrition).swaps;
    state.nutrition = {
      diet: dietInput.value,
      sex: sexInput.value,
      age: Math.round(age),
      height: Math.round(height),
      activity: activity,
      swaps: previousSwaps
    };
    saveState();
    closeSheet();
    refreshView();
    focusSelector('[data-action="meal-open-settings"]');
    showToast('营养目标已更新，三餐已重新搭配', 'target');
  }

  function trapFocus(event) {
    var container = null;
    if (ui.guide) {
      container = $('#guide-root .guide-sheet');
    } else if (ui.sheets.length) {
      container = $('#sheet-root .sheet-layer:last-child .sheet');
    } else if (ui.onboarding) {
      container = $('#onboarding-root .ob-screen');
    } else if (ui.session) {
      container = $('#player-root .player');
    }
    if (!container) return;
    var nodes = Array.prototype.slice.call(container.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return el.getClientRects().length > 0; });
    if (!nodes.length) {
      event.preventDefault();
      container.focus();
      return;
    }
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    var active = document.activeElement;
    if (!container.contains(active) || active === container) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function onKeydown(event) {
    if (event.key === 'Escape') {
      if (ui.guide) {
        closePlayerGuide();
        event.preventDefault();
      } else if (ui.sheets.length) {
        var topSheet = ui.sheets[ui.sheets.length - 1];
        if (topSheet.type === 'quit') quitCancel();
        else if (topSheet.type === 'complete') { clearSheets(); navigate('home', { top: false }); }
        else closeSheet();
        event.preventDefault();
      } else if (ui.onboarding) {
        closeOnboarding();
        event.preventDefault();
      } else if (ui.session) {
        playerClose();
        event.preventDefault();
      }
      return;
    }
    if (event.key === 'Enter' && !event.isComposing && ui.onboarding && ui.onboarding.step === 3 &&
      event.target && (event.target.id === 'ob-name' || event.target.id === 'ob-weight')) {
      event.preventDefault();
      obNext();
      return;
    }
    if (event.key === 'Tab') trapFocus(event);
  }

  function onVisibilityChange() {
    if (document.hidden) {
      if (ui.session && ui.session.running) {
        ui.session.running = false;
        ui.session.lastTick = performance.now();
        ui.autoPaused = true;
        renderPlayer();
      }
    } else if (ui.autoPaused) {
      ui.autoPaused = false;
      if (ui.session && !ui.sheets.length && !ui.guide) {
        showToast('页面切到后台时已自动暂停，点中间按钮继续', 'pause');
      }
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    navigator.serviceWorker.register('./sw.js').catch(function () {
      /* 本地预览环境可能不支持 Service Worker，不影响核心功能 */
    });
  }

  function init() {
    appEl = $('#app');
    viewEl = $('#view');
    tabbarEl = $('#tabbar');
    sheetRoot = $('#sheet-root');
    onboardingRoot = $('#onboarding-root');
    playerRoot = $('#player-root');
    guideRoot = $('#guide-root');
    toastRoot = $('#toast-root');
    saveState();

    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', onKeydown);
    document.addEventListener('visibilitychange', onVisibilityChange);
    viewEl.addEventListener('scroll', function () {
      ui.scroll[ui.tab] = viewEl.scrollTop;
    }, { passive: true });

    updateStatusTime();
    window.setInterval(updateStatusTime, 30000);
    renderTabbar();
    renderView();
    if (document.readyState === 'complete') registerServiceWorker();
    else window.addEventListener('load', registerServiceWorker);
  }

  function updateStatusTime() {
    var el = $('#status-time');
    var now = new Date();
    if (el) el.textContent = now.getHours() + ':' + pad2(now.getMinutes());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
