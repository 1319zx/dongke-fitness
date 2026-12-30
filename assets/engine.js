/* 动刻 DONGKE · 训练推荐引擎
 * 纯前端、确定性推荐：同样的档案与日期会得到同样的计划；
 * “换一个”通过 variant 改变当天侧重点，历史记录用于恢复判断。
 */
(function (root) {
  'use strict';

  var D = root.DK_DATA;
  var EX = D.EXERCISES;
  var LEVEL_LABELS = ['初级', '中级', '进阶'];
  var PHASE_LABELS = { warmup: '热身激活', main: '主训练', cooldown: '拉伸放松' };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function hashString(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function normalizeDate(date) {
    var d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function toDateKey(date) {
    var d = normalizeDate(date);
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function addDays(date, amount) {
    var d = normalizeDate(date);
    d.setDate(d.getDate() + amount);
    return d;
  }

  /* 周一 = 0 ... 周日 = 6 */
  function mondayIndex(date) {
    var day = normalizeDate(date).getDay();
    return (day + 6) % 7;
  }

  function dayOfYear(date) {
    var d = normalizeDate(date);
    var start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  }

  function normalizeProfile(profile) {
    var p = profile || {};
    var weight = Number(p.weight);
    return {
      name: p.name || '动友',
      goal: D.GOALS[p.goal] ? p.goal : 'fatloss',
      level: D.LEVELS[p.level] ? p.level : 'beginner',
      frequency: D.SCHEDULES[p.frequency] ? Number(p.frequency) : 4,
      duration: [10, 15, 20, 30, 45].indexOf(Number(p.duration)) >= 0 ? Number(p.duration) : 20,
      place: D.PLACES[p.place] ? p.place : 'home',
      focus: Array.isArray(p.focus) && p.focus.length ? p.focus.slice() : ['全身'],
      weight: isFinite(weight) && weight >= 30 && weight <= 250 ? weight : 62
    };
  }

  function uniqueEquipment(timeline, exercises) {
    var list = [];
    timeline.forEach(function (entry) {
      var ex = (exercises || EX)[entry.exerciseId];
      if (ex && list.indexOf(ex.equipment) === -1) list.push(ex.equipment);
    });
    return list;
  }

  function equipmentText(equipmentList) {
    var real = equipmentList.filter(function (eq) { return eq !== 'none' && eq !== 'mat'; });
    if (!real.length) return '徒手';
    if (real.length === 1) return D.EQUIPMENT_LABELS[real[0]] || '小器械';
    return '小器械组合';
  }

  /* 把课程 spec 展开成按时间顺序排列的训练片段 */
  function buildTimeline(spec) {
    var entries = [];
    (spec.warmup || []).forEach(function (item) {
      entries.push({ exerciseId: item.ex, phase: 'warmup', round: 1, workSec: item.work, restSec: item.rest || 0 });
    });
    var rounds = Math.max(1, Number(spec.rounds) || 1);
    for (var r = 1; r <= rounds; r++) {
      (spec.main || []).forEach(function (item) {
        entries.push({ exerciseId: item.ex, phase: 'main', round: r, workSec: item.work, restSec: item.rest || 0 });
      });
    }
    (spec.cooldown || []).forEach(function (item) {
      entries.push({ exerciseId: item.ex, phase: 'cooldown', round: 1, workSec: item.work, restSec: item.rest || 0 });
    });
    return entries;
  }

  function buildRuntime(spec, weightKg) {
    var timeline = buildTimeline(spec);
    var weight = Number(weightKg) || 62;
    var totalSec = 0;
    var workSec = 0;
    var kcal = 0;
    var seen = {};
    timeline.forEach(function (entry) {
      var ex = EX[entry.exerciseId];
      if (!ex) return;
      totalSec += entry.workSec + entry.restSec;
      workSec += entry.workSec;
      kcal += ex.met * 3.5 * weight / 200 * (entry.workSec / 60);
      seen[entry.exerciseId] = true;
    });
    var equipment = uniqueEquipment(timeline);
    return {
      timeline: timeline,
      totalSec: totalSec,
      workSec: workSec,
      kcal: Math.max(1, Math.round(kcal)),
      durationMin: Math.max(1, Math.round(totalSec / 60)),
      exerciseCount: Object.keys(seen).length,
      equipment: equipment,
      equipmentText: equipmentText(equipment),
      rounds: Math.max(1, Number(spec.rounds) || 1)
    };
  }

  function courseNeededEquipment(course) {
    return uniqueEquipment(buildTimeline(course.spec));
  }

  function courseFit(course, profile) {
    var p = normalizeProfile(profile);
    var levelNum = p.level === 'beginner' ? 1 : p.level === 'intermediate' ? 2 : 3;
    var allowed = D.PLACES[p.place].allowed;
    var needed = courseNeededEquipment(course);
    var equipmentFit = needed.every(function (eq) { return allowed.indexOf(eq) >= 0; });
    var goalFit = course.goals.indexOf(p.goal) >= 0;
    var diff = course.level - levelNum;
    var levelFit = Math.abs(diff);
    var matchedFocus = [];
    var tagText = course.tags.concat(course.title);
    (p.focus || []).forEach(function (f) {
      if (f !== '全身' && tagText.some(function (t) { return t.indexOf(f) >= 0; }) && matchedFocus.indexOf(f) < 0) matchedFocus.push(f);
    });
    if (p.focus.indexOf('全身') >= 0 && tagText.indexOf('全身') >= 0 && matchedFocus.indexOf('全身') < 0) matchedFocus.push('全身');
    var focusMatch = matchedFocus.length > 0;

    var score = 76;
    score += goalFit ? 8 : -4;
    if (levelFit === 0) score += 5;
    else if (levelFit === 1) score += 2;
    else score -= 4;
    if (equipmentFit) score += 5;
    else score -= 7;
    if (focusMatch) score += 3;

    var reasons = [];
    reasons.push(goalFit
      ? '契合你的' + D.GOALS[p.goal].label + '目标'
      : '可作为' + D.GOALS[p.goal].label + '计划的交叉训练');
    if (focusMatch) reasons.push('重点照顾' + matchedFocus.slice(0, 2).join('、'));
    if (equipmentFit) {
      reasons.push(needed.filter(function (eq) { return eq !== 'none'; }).length === 0
        ? '无需额外器械'
        : (equipmentText(needed) === '徒手' ? '只需瑜伽垫或毛巾' : equipmentText(needed) + '已具备'));
    } else {
      var missing = needed.filter(function (eq) { return allowed.indexOf(eq) < 0; });
      reasons.push('需要' + missing.map(function (eq) { return D.EQUIPMENT_LABELS[eq] || eq; }).join('、'));
    }
    if (levelFit === 0) reasons.push('难度与当前水平匹配');
    else if (diff > 0) reasons.push('稍有挑战，可以放慢节奏完成');
    else reasons.push('强度温和，适合作为热身或恢复');

    return {
      score: clamp(Math.round(score), 62, 98),
      goalFit: goalFit,
      levelFit: levelFit,
      equipmentFit: equipmentFit,
      focusMatch: focusMatch,
      reasons: reasons
    };
  }

  function planFromCourse(course, profile, options) {
    options = options || {};
    var p = normalizeProfile(profile);
    var runtime = buildRuntime(course.spec, p.weight);
    var fit = courseFit(course, p);
    var categoryLabel = '';
    D.COURSE_CATEGORIES.forEach(function (c) { if (c.key === course.category) categoryLabel = c.label; });

    return Object.assign({}, course, runtime, {
      courseId: course.id,
      categoryLabel: categoryLabel || '训练',
      levelValue: course.level,
      levelLabel: LEVEL_LABELS[course.level - 1] || '初级',
      match: fit.score,
      fit: fit,
      isDaily: false,
      isRecovery: !!options.isRecovery,
      reason: options.reason || ('推荐理由：' + fit.reasons.slice(0, 3).join(' · ')),
      kicker: 'CURATED SESSION'
    });
  }

  function matchPercentFromList(list, rng) {
    var total = 0;
    list.forEach(function (item) { total += item.w; });
    var target = rng() * total;
    var cursor = 0;
    for (var i = 0; i < list.length; i++) {
      cursor += list[i].w;
      if (target <= cursor) return list[i].ex;
    }
    return list[list.length - 1].ex;
  }

  function pickWeighted(pool, weightFn, count, rng) {
    var remaining = pool.slice();
    var picked = [];
    count = Math.min(count, remaining.length);
    for (var i = 0; i < count; i++) {
      var weighted = remaining.map(function (ex) {
        return { ex: ex, w: Math.max(0.0001, weightFn(ex)) };
      });
      var chosen = matchPercentFromList(weighted, rng);
      picked.push(chosen);
      remaining = remaining.filter(function (ex) { return ex.id !== chosen.id; });
    }
    return picked;
  }

  function exercisePool(categories, allowed, maxIntensity) {
    return Object.keys(EX).map(function (id) { return Object.assign({ id: id }, EX[id]); })
      .filter(function (ex) {
        return categories.indexOf(ex.category) >= 0 &&
          allowed.indexOf(ex.equipment) >= 0 &&
          ex.intensity <= maxIntensity;
      });
  }

  function buildReason(profile, history, date, goalKey, intensityWord) {
    var yKey = toDateKey(addDays(date, -1));
    var trainedYesterday = (history || []).some(function (r) { return r.date === yKey; });
    if (trainedYesterday) {
      if (goalKey === 'relax') return '昨天有训练记录，今天用舒缓拉伸帮助身体恢复。';
      return '昨天已完成训练，今天安排' + intensityWord + '，保持节奏也留出恢复空间。';
    }
    var g = D.GOALS[goalKey];
    return '根据你的' + g.label + '目标 · ' + D.LEVELS[profile.level].label + '水平 · ' + D.PLACES[profile.place].label + '条件推荐。';
  }

  function generateDaily(profileInput, history, date, variant, options) {
    options = options || {};
    var p = normalizeProfile(profileInput);
    var d = normalizeDate(date);
    var variantNum = Math.max(0, Number(variant) || 0);
    var dateKey = toDateKey(d);
    var weekday = mondayIndex(d);
    var goal = D.GOALS[p.goal];
    var relax = p.goal === 'relax';
    var level = D.LEVELS[p.level];
    var allowed = D.PLACES[p.place].allowed;

    var seed = hashString([
      dateKey, p.goal, p.level, p.place, p.duration, p.frequency,
      (p.focus || []).join(','), variantNum
    ].join('|'));
    var rng = mulberry32(seed);

    var flavourList = goal.flavours;
    var flavour = flavourList[(weekday + variantNum + (dayOfYear(d) % flavourList.length)) % flavourList.length];

    var profileFocus = (p.focus || []).filter(function (f) { return f !== '全身'; });

    function focusBoost(ex, bias, targetBias) {
      var factor = 1;
      if (bias && bias.length) {
        factor *= bias.some(function (f) { return ex.focus.indexOf(f) >= 0; }) ? 1.55 : 0.76;
      }
      if (profileFocus.length) {
        factor *= profileFocus.some(function (f) { return ex.focus.indexOf(f) >= 0; }) ? 1.3 : 0.92;
      }
      return factor;
    }

    /* 热身：低强度动态动作，偏重今天会用到或用户关注的部位 */
    var warmPool = exercisePool(['warmup'], allowed, 1);
    if (relax) {
      var gentle = warmPool.slice().sort(function (a, b) {
        var order = { cat_cow: 0, side_bend: 1, shoulder_circles: 2, arm_swings: 3, hip_circles: 4, march_in_place: 5, leg_swings: 6 };
        var oa = order[a.id] != null ? order[a.id] : 9;
        var ob = order[b.id] != null ? order[b.id] : 9;
        return oa - ob;
      });
      warmPool = gentle.slice(0, 3).concat(gentle.slice(3));
    }
    var warmHints = (profileFocus.length ? profileFocus : []).concat(flavour.focusBias || []);
    var warmups = pickWeighted(warmPool, function (ex) {
      var w = 1 + (warmHints.some(function (f) { return ex.focus.indexOf(f) >= 0; }) ? 0.8 : 0);
      if (relax && (ex.id === 'cat_cow' || ex.id === 'side_bend')) w += 1.6;
      return w;
    }, 2, rng);

    /* 主训练 */
    var mainPool;
    var pickCount = p.duration >= 30 ? 6 : p.duration >= 20 ? 5 : 4;
    if (relax) {
      mainPool = exercisePool(['stretch'], allowed, 1);
      pickCount = Math.min(p.duration >= 30 ? 6 : 4, mainPool.length);
    } else {
      mainPool = exercisePool(Object.keys(flavour.weights), allowed, level.maxIntensity);
      if (mainPool.length < 4) {
        var supplement = exercisePool(['cardio', 'strength', 'core'], allowed, level.maxIntensity)
          .filter(function (ex) { return mainPool.every(function (m) { return m.id !== ex.id; }); });
        mainPool = mainPool.concat(supplement);
      }
    }
    var mains = pickWeighted(mainPool, function (ex) {
      var base = relax ? (flavour.weights.stretch || 3) : (flavour.weights[ex.category] || 0.15);
      var w = base * focusBoost(ex, flavour.focusBias, profileFocus);
      if (!relax) {
        if (ex.intensity === 3) w *= p.level === 'advanced' ? 1.15 : 0.8;
        if (p.place === 'home_equip' || p.place === 'gym') {
          if (ex.equipment === 'dumbbell' || ex.equipment === 'band' || ex.equipment === 'gym') w *= 1.12;
        }
      }
      return w;
    }, pickCount, rng);
    var mainIds = mains.map(function (ex) { return ex.id; });

    /* 放松拉伸：优先选择今天没有练过、且贴合重点的部位 */
    var coolPool = exercisePool(['stretch'], allowed, 1);
    var cooldowns = pickWeighted(coolPool, function (ex) {
      var w = 1;
      if (mainIds.indexOf(ex.id) >= 0) w *= 0.3;
      if (profileFocus.some(function (f) { return ex.focus.indexOf(f) >= 0; })) w *= 1.5;
      if ((flavour.focusBias || []).some(function (f) { return ex.focus.indexOf(f) >= 0; })) w *= 1.2;
      if (relax && (ex.id === 'child_pose' || ex.id === 'cobra' || ex.id === 'neck_stretch')) w *= 1.35;
      return w;
    }, 2, rng);

    var warmSpec = warmups.map(function (ex) {
      return { ex: ex.id, work: ex.defaultWork, rest: relax ? 5 : Math.min(ex.defaultRest, 10) };
    });
    var mainSpec = mains.map(function (ex) {
      return { ex: ex.id, work: ex.defaultWork, rest: relax ? 5 : ex.defaultRest };
    });
    var coolSpec = cooldowns.map(function (ex) {
      return { ex: ex.id, work: ex.defaultWork, rest: 0 };
    });

    var targetSec = p.duration * 60;
    var fixedSec = warmSpec.reduce(function (s, it) { return s + it.work + it.rest; }, 0) +
      coolSpec.reduce(function (s, it) { return s + it.work + it.rest; }, 0);
    var perRound = mainSpec.reduce(function (s, it) { return s + it.work + it.rest; }, 0) || 60;
    var rounds = clamp(Math.round((targetSec - fixedSec) / perRound), relax ? 1 : 2, relax ? 30 : 10);
    var spec = { warmup: warmSpec, main: mainSpec, rounds: rounds, cooldown: coolSpec };
    var runtime = buildRuntime(spec, p.weight);

    var avgIntensity = mains.reduce(function (s, ex) { return s + ex.intensity; }, 0) / Math.max(1, mains.length);
    var intensityLevel = avgIntensity <= 1.55 ? 1 : avgIntensity <= 2.3 ? 2 : 3;
    if (p.level === 'beginner') intensityLevel = Math.min(intensityLevel, 1);
    if (relax) intensityLevel = 1;
    intensityLevel = clamp(intensityLevel, 1, 3);
    var levelLabel = LEVEL_LABELS[intensityLevel - 1];
    var intensityWord = relax ? '轻柔舒展' : ['低强度', '中等强度', '高强度'][intensityLevel - 1];

    var reason = options.reason || buildReason(p, history, d, p.goal, intensityWord);
    var tags = flavour.tags.concat([rounds + ' 轮循环']);
    var subtitle = relax
      ? runtime.equipmentText + ' · 轻柔拉伸 · 跟着呼吸慢慢来'
      : runtime.equipmentText + ' · ' + intensityWord + ' · ' + (flavour.tags[1] || '全身') + '循环';
    var desc = '根据你的' + goal.label + '目标和' + level.label + '水平生成，从热身到拉伸的完整 ' + runtime.durationMin + ' 分钟训练。' + goal.longDesc;

    var reasonParts = [p.level === 'beginner' ? '新手友好' : p.level === 'intermediate' ? '节奏适中' : '进阶挑战'];
    if (runtime.equipmentText === '徒手') reasonParts.push('无需器械');
    else reasonParts.push(runtime.equipmentText + '就绪');
    reasonParts.push(relax ? '舒缓身心' : (flavour.tags[1] || '全身'));
    var plan = Object.assign({}, runtime, {
      id: 'daily-' + dateKey + '-v' + variantNum,
      title: flavour.title,
      category: relax ? 'stretch' : p.goal === 'muscle' ? 'strength' : p.goal === 'endurance' ? 'burn' : 'burn',
      categoryLabel: relax ? '拉伸' : D.GOALS[p.goal].short,
      levelValue: intensityLevel,
      levelLabel: levelLabel,
      goals: [p.goal],
      theme: goal.theme,
      icon: goal.icon,
      tags: tags,
      desc: desc,
      note: goal.coachNote,
      match: clamp(88 + (p.level === 'beginner' ? 2 : 3) + (runtime.equipmentText === '徒手' ? 4 : 3) + (flavour.focusBias.length ? 2 : 1) + (variantNum % 2), 90, 98),
      reason: '为你定制 · ' + reason,
      kicker: 'DAILY FLOW',
      isDaily: true,
      isRecovery: false,
      variant: variantNum,
      spec: spec,
      flavourKey: flavoursKey(goal.flavours, flavour),
      fit: { reasons: reasonParts, goalFit: true, levelFit: 0, equipmentFit: true, focusMatch: flavour.focusBias.length > 0 }
    });
    return plan;
  }

  function flavoursKey(list, flavour) {
    return list.indexOf(flavour);
  }

  function generateRecovery(profileInput, date, variant) {
    var p = normalizeProfile(profileInput);
    var focus = p.focus || [];
    var variantNum = Number(variant) || 0;
    var preferredId = focus.indexOf('肩颈') >= 0 ? 'shoulder_relief' : 'sleep_stretch';
    var alternateId = preferredId === 'shoulder_relief' ? 'sleep_stretch' : 'shoulder_relief';
    var chosenId = variantNum % 2 === 0 ? preferredId : alternateId;
    var course = D.COURSES.find(function (c) { return c.id === chosenId; });
    var plan = planFromCourse(course, p, {
      isRecovery: true,
      reason: '今天是计划恢复日，用一组轻量舒展帮助身体恢复，也为下一次训练蓄力。'
    });
    plan.id = 'recovery-' + toDateKey(date) + '-' + course.id + '-v' + (variantNum % 2);
    plan.title = course.title;
    plan.kicker = 'RECOVERY DAY';
    plan.isDaily = true;
    plan.isRecovery = true;
    plan.variant = variantNum;
    return plan;
  }

  function recommendCourses(profileInput, options) {
    options = options || {};
    var p = normalizeProfile(profileInput);
    var variantNum = Math.max(0, Number(options.variant) || 0);
    var exclude = options.excludeIds || [];
    var list = D.COURSES
      .filter(function (c) { return exclude.indexOf(c.id) < 0; })
      .map(function (course, index) {
        var fit = courseFit(course, p);
        return {
          course: course,
          fit: fit,
          order: hashString(course.id + '|' + p.goal + p.level + p.place + (p.focus || []).join(',')) + index
        };
      })
      .sort(function (a, b) {
        if (b.fit.score !== a.fit.score) return b.fit.score - a.fit.score;
        return a.order - b.order;
      });
    if (variantNum) {
      var head = list.slice(0, Math.min(6, list.length));
      var shift = variantNum % head.length;
      list = head.slice(shift).concat(head.slice(0, shift)).concat(list.slice(6));
    }
    var limit = options.limit || list.length;
    return list.slice(0, limit).map(function (item) {
      return planFromCourse(item.course, p);
    });
  }

  /* 将线性时间轴按阶段合并，供课程详情展示 */
  function groupTimeline(timeline) {
    var phases = ['warmup', 'main', 'cooldown'];
    return phases.map(function (phase) {
      var entries = timeline.filter(function (e) { return e.phase === phase; });
      var unique = [];
      var byId = {};
      entries.forEach(function (entry) {
        if (!byId[entry.exerciseId]) {
          byId[entry.exerciseId] = {
            exerciseId: entry.exerciseId,
            workSec: entry.workSec,
            rounds: 1
          };
          unique.push(byId[entry.exerciseId]);
        } else {
          byId[entry.exerciseId].rounds = Math.max(byId[entry.exerciseId].rounds, entry.round);
        }
      });
      unique.forEach(function (item) {
        item.rounds = entries.filter(function (e) { return e.exerciseId === item.exerciseId; }).length;
      });
      return {
        phase: phase,
        label: PHASE_LABELS[phase],
        items: unique,
        rounds: entries.reduce(function (m, e) { return Math.max(m, e.round); }, 1)
      };
    }).filter(function (group) { return group.items.length > 0; });
  }

  function phaseStats(timeline) {
    var stats = { warmup: 0, main: 0, cooldown: 0 };
    timeline.forEach(function (entry) {
      stats[entry.phase] += entry.workSec + entry.restSec;
    });
    return stats;
  }

  /* ------------------------------------------------------------------ *
   *  科学配餐：每日三餐的目标计算、菜品轮换与份量缩放
   *  说明：Mifflin–St Jeor 公式 + 活动系数是一般性估算，不替代营养门诊。
   * ------------------------------------------------------------------ */
  var MEAL_KEYS = ['breakfast', 'lunch', 'dinner'];
  var SEX_LABELS = { unspecified: '不指定', female: '女', male: '男' };
  var NUTRITION_GOAL_FACTORS = { fatloss: 0.85, muscle: 1.10, endurance: 1.05, relax: 1.00 };
  var CALORIE_FLOORS = { unspecified: 1350, female: 1200, male: 1500 };

  function roundTo(value, digits) {
    var factor = Math.pow(10, digits || 0);
    return Math.round(Number(value) * factor) / factor;
  }

  function normalizeNutrition(input) {
    var n = input && typeof input === 'object' ? input : {};
    var swaps = {};
    if (n.swaps && typeof n.swaps === 'object') {
      Object.keys(n.swaps).forEach(function (key) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
        var row = n.swaps[key];
        if (!row || typeof row !== 'object') return;
        var clean = {};
        MEAL_KEYS.forEach(function (meal) {
          var count = Number(row[meal]);
          if (isFinite(count) && count > 0) clean[meal] = Math.floor(count);
        });
        if (Object.keys(clean).length) swaps[key] = clean;
      });
    }
    var age = Number(n.age);
    var height = Number(n.height);
    if (!isFinite(age) || age <= 0) age = 28;
    if (!isFinite(height) || height <= 0) height = 168;
    return {
      diet: D.DIET_META[n.diet] ? n.diet : 'balanced',
      sex: SEX_LABELS[n.sex] ? n.sex : 'unspecified',
      age: clamp(Math.round(age), 14, 100),
      height: clamp(Math.round(height), 120, 230),
      activity: D.ACTIVITY_META[n.activity] ? n.activity : 'auto',
      swaps: swaps
    };
  }

  function calculateNutrition(profileInput, nutritionInput) {
    var p = normalizeProfile(profileInput);
    var n = normalizeNutrition(nutritionInput);
    var weight = p.weight;
    var sexConstant = n.sex === 'male' ? 5 : n.sex === 'female' ? -161 : -78;
    var bmr = 10 * weight + 6.25 * n.height - 5 * n.age + sexConstant;
    var weeklyMinutes = p.frequency * p.duration;
    var activityFactor;
    var activityLabel;
    var isAutoActivity = n.activity === 'auto';
    if (isAutoActivity) {
      activityFactor = clamp(1.3 + weeklyMinutes / 1000, 1.3, 1.65);
      activityLabel = '自动估算 · 每周约 ' + weeklyMinutes + ' 分钟训练';
    } else {
      activityFactor = D.ACTIVITY_META[n.activity].factor;
      activityLabel = D.ACTIVITY_META[n.activity].label;
    }
    var goalFactor = NUTRITION_GOAL_FACTORS[p.goal] || 1;
    var floor = CALORIE_FLOORS[n.sex] || 1350;
    var rawTarget = bmr * activityFactor * goalFactor;
    var targetKcal = Math.max(floor, Math.round(rawTarget / 10) * 10);
    var diet = D.DIET_META[n.diet];
    var proteinCap = targetKcal * 0.32 / 4;
    var protein = Math.round(Math.min(proteinCap, Math.max(weight * diet.proteinPerKg, targetKcal * diet.proteinFloorRatio / 4, weight * 0.8)));
    var fatMin = Math.min(weight * 0.6, targetKcal * 0.22 / 9);
    var fatMax = targetKcal * 0.35 / 9;
    var fat = Math.round(clamp(targetKcal * diet.fatRatio / 9, fatMin, fatMax));
    var carbs = Math.max(0, Math.round((targetKcal - protein * 4 - fat * 9) / 4));
    var fiber = Math.round(targetKcal / 1000 * 14);
    return {
      weight: weight,
      goal: p.goal,
      goalLabel: (D.GOALS[p.goal] && D.GOALS[p.goal].label) || '目标',
      goalFactor: goalFactor,
      goalAdjustPct: Math.round((goalFactor - 1) * 100),
      sex: n.sex,
      sexLabel: SEX_LABELS[n.sex],
      age: n.age,
      height: n.height,
      diet: n.diet,
      dietLabel: diet.label,
      proteinPerKg: diet.proteinPerKg,
      fatRatio: diet.fatRatio,
      activity: n.activity,
      activityLabel: activityLabel,
      activityFactor: Math.round(activityFactor * 1000) / 1000,
      weeklyMinutes: weeklyMinutes,
      autoActivity: isAutoActivity,
      bmr: Math.round(bmr),
      tdee: Math.round(bmr * activityFactor),
      rawTargetKcal: Math.round(rawTarget / 10) * 10,
      floorKcal: floor,
      floored: rawTarget < floor,
      targetKcal: targetKcal,
      protein: protein,
      carbs: carbs,
      fat: fat,
      fiber: fiber
    };
  }

  function nutritionAdvice(targets, totals) {
    var list = [];
    var kcalDiff = Math.round(totals.kcal - targets.targetKcal);
    if (kcalDiff <= -Math.round(targets.targetKcal * 0.12)) {
      list.push('三餐合计比目标低约 ' + Math.abs(kcalDiff) + ' 千卡；如果容易饿，可以加一份主食，或用无糖酸奶配水果作加餐。');
    } else if (kcalDiff >= Math.round(targets.targetKcal * 0.12)) {
      list.push('三餐合计比目标高约 ' + kcalDiff + ' 千卡；可以先减少半份主食或烹调用油，不必跳过正餐。');
    }
    if (totals.protein < targets.protein * 0.9) {
      list.push('蛋白质比目标少约 ' + Math.max(1, Math.round(targets.protein - totals.protein)) + ' g，可优先补充鸡蛋、无糖酸奶、鱼虾、瘦肉或豆制品。');
    }
    if (totals.fiber < targets.fiber * 0.85) {
      list.push('膳食纤维略低，建议加一份蔬菜，或把部分精制主食换成全谷物、杂豆。');
    }
    if (!list.length) {
      list.push('三餐整体接近目标。尽量固定进餐时间，并根据当天饥饿感和训练量微调份量。');
    }
    list.push('营养数值会随食材品牌、可食部和烹饪方式变化，不必追求每一克都完全精确。');
    return list;
  }

  /* ------------------------------------------------------------------ *
   *  睡眠质量：时长 + 主观质量评分，并联动训练与配餐建议
   *  评分只是一般性生活参考，不替代睡眠监测或医疗评估。
   * ------------------------------------------------------------------ */
  var SLEEP_FACTORS = D.SLEEP_FACTORS || [];
  var SLEEP_QUALITY_LABELS = D.SLEEP_QUALITY_LABELS || ['很差', '一般', '尚可', '不错', '很好'];
  var SLEEP_GRADE_LABELS = { poor: '需要恢复', fair: '有点欠账', good: '恢复充足' };

  function normalizeSleepEntry(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    var hours = Number(input.hours);
    var quality = Number(input.quality);
    if (!isFinite(hours) || hours <= 0 || hours > 24) return null;
    if (!isFinite(quality) || quality < 1 || quality > 5) return null;
    hours = clamp(Math.round(hours * 100) / 100, 0.5, 16);
    quality = Math.round(clamp(quality, 1, 5));
    var factors = [];
    if (Array.isArray(input.factors)) {
      input.factors.forEach(function (item) {
        if (SLEEP_FACTORS.indexOf(item) >= 0 && factors.indexOf(item) < 0) factors.push(item);
      });
    }
    return {
      hours: hours,
      quality: quality,
      factors: factors,
      updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : ''
    };
  }

  function normalizeSleepLogs(input) {
    var out = {};
    if (!input || typeof input !== 'object' || Array.isArray(input)) return out;
    Object.keys(input).forEach(function (key) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
      var entry = normalizeSleepEntry(input[key]);
      if (entry) out[key] = entry;
    });
    return out;
  }

  function sleepDurationScore(hours) {
    if (hours >= 7 && hours <= 9) return 100;
    if (hours > 9 && hours <= 12) return 100 - (hours - 9) / 3 * 20;
    if (hours > 12) return clamp(80 - (hours - 12) * 5, 60, 80);
    if (hours >= 6) return 55 + (hours - 6) * 45;
    if (hours >= 4.5) return 20 + (hours - 4.5) / 1.5 * 35;
    if (hours < 4.5) return clamp(hours / 4.5 * 20, 0, 20);
  }

  function sleepSummary(input) {
    var entry = normalizeSleepEntry(input);
    if (!entry) return null;
    var durationScore = sleepDurationScore(entry.hours);
    var qualityScore = (entry.quality - 1) / 4 * 100;
    var score = clamp(Math.round(durationScore * 0.55 + qualityScore * 0.45), 0, 100);
    var grade = (entry.hours < 6 || score < 60) ? 'poor' : (entry.hours < 7 || score < 80) ? 'fair' : 'good';
    var durationStatus = entry.hours < 6 ? '明显偏少' : entry.hours < 7 ? '偏少' : entry.hours <= 9 ? '充足' : '偏长';
    var trainingLabels = { poor: '建议改为舒缓恢复', fair: '建议降低一档', good: '按计划训练' };
    var dietLabels = { poor: '稳定能量 · 少糖少油', fair: '规律三餐 · 午间蛋白', good: '均衡三餐 · 正常节奏' };
    var trainingAdvice = {
      poor: '昨晚睡眠恢复得不够。今天优先安排舒缓拉伸，避免高强度训练；如果仍想动一动，选择轻松的散步或拉伸。',
      fair: '今天仍可训练，但建议降低一档强度、延长组间休息，以完成动作和保持呼吸为先。',
      good: '恢复充足，可以按计划完成今天的训练；仍以动作质量和身体感受为准。'
    }[grade];
    var dietAdvice = {
      poor: '昨晚睡眠恢复得不够时，白天可能更容易想吃高糖高脂食物。今天优先规律吃三餐，选择高蛋白、高纤维、少精制糖的食物，并少量多次喝水；咖啡或茶尽量早些喝，别用甜饮料提神。',
      fair: '昨晚睡眠有点欠账，今天尽量规律吃三餐；午餐保证蛋白质和蔬菜，下午困倦时先喝水或起身活动，再用适量水果或坚果做加餐。',
      good: '睡眠充足时食欲和精力通常更稳，按正常节奏吃好三餐即可，不需要额外进补。'
    }[grade];
    return {
      recorded: true,
      hours: entry.hours,
      quality: entry.quality,
      qualityLabel: SLEEP_QUALITY_LABELS[entry.quality - 1],
      factors: entry.factors.slice(),
      updatedAt: entry.updatedAt,
      durationScore: Math.round(durationScore),
      qualityScore: Math.round(qualityScore),
      score: score,
      grade: grade,
      gradeLabel: SLEEP_GRADE_LABELS[grade],
      durationStatus: durationStatus,
      trainingMode: grade === 'poor' ? 'recover' : grade === 'fair' ? 'easy' : 'normal',
      trainingLabel: trainingLabels[grade],
      trainingAdvice: trainingAdvice,
      dietMode: grade === 'poor' ? 'stabilize' : grade === 'fair' ? 'regular' : 'maintain',
      dietLabel: dietLabels[grade],
      dietAdvice: dietAdvice
    };
  }

  function buildSleepTrend(logsInput, date) {
    var logs = normalizeSleepLogs(logsInput);
    var end = normalizeDate(date || new Date());
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = addDays(end, -i);
      var key = toDateKey(d);
      days.push({ date: d, key: key, weekday: mondayIndex(d), summary: sleepSummary(logs[key]) });
    }
    var recorded = days.filter(function (day) { return !!day.summary; });
    var scoreSum = recorded.reduce(function (sum, day) { return sum + day.summary.score; }, 0);
    var hoursSum = recorded.reduce(function (sum, day) { return sum + day.summary.hours; }, 0);
    return {
      days: days,
      recordedCount: recorded.length,
      avgScore: recorded.length ? Math.round(scoreSum / recorded.length) : null,
      avgHours: recorded.length ? roundTo(hoursSum / recorded.length, 1) : null,
      latest: days[days.length - 1].summary
    };
  }

  /* ------------------------------------------------------------------ *
   *  实际摄入：按用户实际吃的主餐与额外食物估算，不用配餐计划代替
   * ------------------------------------------------------------------ */
  var INTAKE_STEP = 0.25;
  var MAX_MAIN_SERVINGS = 4;
  var MAX_EXTRA_SERVINGS = 10;
  var QUICK_FOOD_MAP = {};
  (D.QUICK_FOODS || []).forEach(function (food) { QUICK_FOOD_MAP[food.id] = food; });
  var DISH_MAP = {};
  (D.DISHES || []).forEach(function (dish) { DISH_MAP[dish.id] = dish; });

  function quickFoodById(id) {
    return QUICK_FOOD_MAP[id] || null;
  }

  function dishById(id) {
    return DISH_MAP[id] || null;
  }

  function portionStep(value, max) {
    var num = Number(value);
    if (!isFinite(num) || num <= 0) return 0;
    var stepped = Math.round(num / INTAKE_STEP) * INTAKE_STEP;
    return clamp(roundTo(stepped, 2), 0, max);
  }

  function normalizeIntakeEntry(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    var dish = dishById(input.mainDishId);
    var servings = dish ? portionStep(input.servings, MAX_MAIN_SERVINGS) : 0;
    if (dish && !(servings > 0)) dish = null;
    var extras = {};
    var extraInput = input.extras && typeof input.extras === 'object' && !Array.isArray(input.extras) ? input.extras : {};
    if (extraInput && typeof extraInput === 'object') {
      Object.keys(extraInput).forEach(function (foodId) {
        if (!quickFoodById(foodId)) return;
        var qty = portionStep(extraInput[foodId], MAX_EXTRA_SERVINGS);
        if (qty > 0) extras[foodId] = qty;
      });
    }
    var hasDish = !!dish;
    var hasExtras = Object.keys(extras).length > 0;
    if (!hasDish && !hasExtras) return null;
    return {
      mainDishId: hasDish ? dish.id : 'none',
      servings: hasDish ? servings : 0,
      extras: extras,
      updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : ''
    };
  }

  function normalizeIntakeLogs(input) {
    var out = {};
    if (!input || typeof input !== 'object' || Array.isArray(input)) return out;
    Object.keys(input).forEach(function (key) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
      var row = input[key];
      if (!row || typeof row !== 'object' || Array.isArray(row)) return;
      var clean = {};
      MEAL_KEYS.forEach(function (mealKey) {
        var entry = normalizeIntakeEntry(row[mealKey]);
        if (entry) clean[mealKey] = entry;
      });
      if (Object.keys(clean).length) out[key] = clean;
    });
    return out;
  }

  function emptyIntakeTotals() {
    return { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  }

  function addIntakeValue(totals, source, qty) {
    totals.kcal += Number(source.kcal) * qty;
    totals.protein += Number(source.protein) * qty;
    totals.carbs += Number(source.carbs) * qty;
    totals.fat += Number(source.fat) * qty;
    totals.fiber += Number(source.fiber) * qty;
  }

  function roundIntakeTotals(totals) {
    return {
      kcal: Math.round(totals.kcal),
      protein: roundTo(totals.protein, 1),
      carbs: roundTo(totals.carbs, 1),
      fat: roundTo(totals.fat, 1),
      fiber: roundTo(totals.fiber, 1)
    };
  }

  function calculateIntake(input) {
    var entry = normalizeIntakeEntry(input);
    if (!entry) return null;
    var items = [];
    var totals = emptyIntakeTotals();
    var dish = entry.mainDishId !== 'none' ? dishById(entry.mainDishId) : null;
    if (dish && entry.servings > 0) {
      addIntakeValue(totals, dish, entry.servings);
      items.push({
        kind: 'dish',
        id: dish.id,
        name: dish.name,
        emoji: dish.emoji || '',
        qty: entry.servings,
        serving: '菜品基础份量 × ' + entry.servings.toFixed(2).replace(/0+$/, '').replace(/\.$/, '') + ' 份'
      });
    }
    Object.keys(entry.extras).forEach(function (foodId) {
      var food = quickFoodById(foodId);
      if (!food) return;
      var qty = entry.extras[foodId];
      addIntakeValue(totals, food, qty);
      items.push({
        kind: 'food',
        id: food.id,
        name: food.name,
        emoji: '',
        qty: qty,
        serving: food.serving
      });
    });
    var summaryParts = [];
    if (dish && entry.servings > 0) summaryParts.push(dish.name + ' ' + entry.servings + ' 份');
    Object.keys(entry.extras).forEach(function (foodId) {
      var food = quickFoodById(foodId);
      if (food) summaryParts.push(food.name + ' ' + entry.extras[foodId] + ' 份');
    });
    return {
      entry: entry,
      mainDish: dish && entry.servings > 0 ? dish : null,
      items: items,
      summary: summaryParts.join(' + '),
      totals: roundIntakeTotals(totals)
    };
  }

  function buildIntakeSummary(logsInput, date) {
    var logs = normalizeIntakeLogs(logsInput);
    var key = typeof date === 'string' ? date : toDateKey(date || new Date());
    var totals = emptyIntakeTotals();
    var meals = {};
    var mealList = [];
    MEAL_KEYS.forEach(function (mealKey) {
      var entry = logs[key] && logs[key][mealKey];
      var calc = entry ? calculateIntake(entry) : null;
      meals[mealKey] = calc;
      if (!calc) return;
      mealList.push({
        key: mealKey,
        label: (D.MEAL_META[mealKey] && D.MEAL_META[mealKey].label) || mealKey,
        calc: calc
      });
      addIntakeValue(totals, calc.totals, 1);
    });
    var emptyMeals = MEAL_KEYS.filter(function (mealKey) { return !meals[mealKey]; });
    return {
      date: key,
      meals: meals,
      mealList: mealList,
      recordedMeals: mealList.length,
      totalMeals: MEAL_KEYS.length,
      complete: mealList.length === MEAL_KEYS.length,
      hasAny: mealList.length > 0,
      emptyMeals: emptyMeals,
      totals: roundIntakeTotals(totals)
    };
  }

  function intakeAdvice(targetsInput, summaryInput) {
    var summary = summaryInput || { hasAny: false, complete: false, recordedMeals: 0, totalMeals: 3, emptyMeals: MEAL_KEYS.slice(), totals: emptyIntakeTotals() };
    if (!summary.hasAny) {
      return ['还没有记录实际摄入。吃完一餐后记下实际吃的主餐和额外食物，这里才会按真实摄入估算营养，而不是把配餐计划当成已经吃下。'];
    }
    if (!summary.complete) {
      var missing = (summary.emptyMeals || []).map(function (mealKey) {
        return (D.MEAL_META[mealKey] && D.MEAL_META[mealKey].label) || mealKey;
      });
      return [
        '目前已记录 ' + summary.recordedMeals + ' / ' + summary.totalMeals + ' 餐。这里的合计只包含已记录餐次，未记录的餐次不按“没吃”处理，也暂不判断全天偏高或偏低。',
        '记录完' + (missing.length ? missing.join('、') : '剩余餐次') + '后，会给出与每日目标对照的实际营养建议。'
      ];
    }
    var targets = targetsInput || {};
    return nutritionAdvice(targets, summary.totals);
  }

  /* ------------------------------------------------------------------ *
   *  城市与天气：把 Open-Meteo 返回整理成快照，并按天气给出室内 / 室外建议
   *  天气建议只基于天气本身，不替代当地气象台预警与个人健康状况判断。
   * ------------------------------------------------------------------ */
  var DEFAULT_CITY = { id: 'beijing', name: '北京', region: '华北', lat: 39.9042, lon: 116.4074 };

  function getCity(cityId) {
    var cities = D.CITIES || [];
    for (var i = 0; i < cities.length; i++) {
      if (cities[i].id === cityId) return cities[i];
    }
    return cities[0] || DEFAULT_CITY;
  }

  function weatherMetaFor(code) {
    var c = Number(code);
    var meta = { icon: 'cloud', tone: 'cloudy', kind: 'cloudy', label: '天气信息' };
    if (!isFinite(c)) return meta;
    if (c === 0) return { icon: 'sun', tone: 'clear', kind: 'clear', label: '晴' };
    if (c === 1) return { icon: 'cloud', tone: 'clear', kind: 'clear', label: '晴间多云' };
    if (c === 2) return { icon: 'cloud', tone: 'cloudy', kind: 'cloudy', label: '多云' };
    if (c === 3) return { icon: 'cloud', tone: 'cloudy', kind: 'cloudy', label: '阴' };
    if (c === 45) return { icon: 'fog', tone: 'fog', kind: 'fog', label: '雾' };
    if (c === 48) return { icon: 'fog', tone: 'fog', kind: 'fog', label: '雾凇' };
    if (c === 51 || c === 53 || c === 55) return { icon: 'rain', tone: 'rain', kind: 'rain', label: '毛毛雨' };
    if (c === 56 || c === 57) return { icon: 'rain', tone: 'rain', kind: 'rain', label: '冻毛毛雨' };
    if (c === 61) return { icon: 'rain', tone: 'rain', kind: 'rain', label: '小雨' };
    if (c === 63) return { icon: 'rain', tone: 'rain', kind: 'rain', label: '中雨' };
    if (c === 65) return { icon: 'rain', tone: 'rain', kind: 'rain', label: '大雨' };
    if (c === 66 || c === 67) return { icon: 'rain', tone: 'rain', kind: 'rain', label: '冻雨' };
    if (c === 71) return { icon: 'snow', tone: 'snow', kind: 'snow', label: '小雪' };
    if (c === 73) return { icon: 'snow', tone: 'snow', kind: 'snow', label: '中雪' };
    if (c === 75) return { icon: 'snow', tone: 'snow', kind: 'snow', label: '大雪' };
    if (c === 77) return { icon: 'snow', tone: 'snow', kind: 'snow', label: '雪粒' };
    if (c === 80) return { icon: 'rain', tone: 'rain', kind: 'rain', label: '阵雨' };
    if (c === 81) return { icon: 'rain', tone: 'rain', kind: 'rain', label: '较强阵雨' };
    if (c === 82) return { icon: 'rain', tone: 'rain', kind: 'rain', label: '强阵雨' };
    if (c === 85) return { icon: 'snow', tone: 'snow', kind: 'snow', label: '阵雪' };
    if (c === 86) return { icon: 'snow', tone: 'snow', kind: 'snow', label: '强阵雪' };
    if (c === 95) return { icon: 'storm', tone: 'storm', kind: 'storm', label: '雷暴' };
    if (c === 96 || c === 99) return { icon: 'storm', tone: 'storm', kind: 'storm', label: '雷暴伴冰雹' };
    return meta;
  }

  function weatherNumber(value, fallback, min, max) {
    var num = Number(value);
    if (!isFinite(num)) return fallback;
    if (min !== undefined && num < min) num = min;
    if (max !== undefined && num > max) num = max;
    return num;
  }

  function normalizeWeatherSnapshot(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    var temperature = Number(input.temperature);
    if (!isFinite(temperature)) return null;
    var apparent = weatherNumber(input.apparent, temperature, -80, 70);
    var maxTemp = weatherNumber(input.maxTemp, temperature, -80, 70);
    var minTemp = weatherNumber(input.minTemp, temperature, -80, 70);
    var rainRaw = input.rainChance;
    var rainChance = rainRaw === null || rainRaw === undefined || rainRaw === '' ? null : weatherNumber(rainRaw, null, 0, 100);
    var code = Number(input.weatherCode);
    var isDay = !(input.isDay === false || input.isDay === 0 || input.is_day === 0);
    return {
      temperature: roundTo(clamp(temperature, -80, 70), 1),
      apparent: roundTo(clamp(apparent, -80, 70), 1),
      humidity: Math.round(weatherNumber(input.humidity, 0, 0, 100)),
      windSpeed: roundTo(weatherNumber(input.windSpeed, 0, 0, 300), 1),
      precipitation: roundTo(weatherNumber(input.precipitation, 0, 0, 1000), 1),
      weatherCode: isFinite(code) ? Math.round(code) : null,
      isDay: isDay,
      maxTemp: roundTo(clamp(Math.max(maxTemp, minTemp), -80, 70), 1),
      minTemp: roundTo(clamp(Math.min(maxTemp, minTemp), -80, 70), 1),
      rainChance: rainChance === null ? null : Math.round(rainChance),
      observedAt: typeof input.observedAt === 'string' ? input.observedAt : ''
    };
  }

  function weatherFromApi(data) {
    if (!data || typeof data !== 'object' || !data.current) return null;
    var current = data.current;
    var daily = data.daily && typeof data.daily === 'object' ? data.daily : {};
    var dailyMax = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max[0] : undefined;
    var dailyMin = Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min[0] : undefined;
    var raw = {
      temperature: current.temperature_2m,
      apparent: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      precipitation: current.precipitation,
      weatherCode: current.weather_code,
      isDay: current.is_day,
      maxTemp: dailyMax === undefined || dailyMax === null ? current.temperature_2m : dailyMax,
      minTemp: dailyMin === undefined || dailyMin === null ? current.temperature_2m : dailyMin,
      rainChance: Array.isArray(daily.precipitation_probability_max) ? daily.precipitation_probability_max[0] : null,
      observedAt: typeof current.time === 'string' ? current.time : ''
    };
    return normalizeWeatherSnapshot(raw);
  }

  function normalizeWeatherState(input) {
    var w = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
    var city = getCity(w.cityId);
    var fetchedAt = '';
    if (typeof w.fetchedAt === 'string' && w.fetchedAt) {
      var parsed = new Date(w.fetchedAt);
      if (!isNaN(parsed.getTime())) fetchedAt = parsed.toISOString();
    }
    return {
      cityId: city.id,
      snapshot: normalizeWeatherSnapshot(w.snapshot),
      fetchedAt: fetchedAt
    };
  }

  function isWeatherFresh(weatherInput, nowInput) {
    var w = normalizeWeatherState(weatherInput);
    if (!w.snapshot || !w.fetchedAt) return false;
    var now = nowInput instanceof Date ? nowInput : new Date(nowInput || Date.now());
    if (isNaN(now.getTime())) now = new Date();
    var fetched = new Date(w.fetchedAt);
    if (isNaN(fetched.getTime())) return false;
    if (toDateKey(fetched) !== toDateKey(now)) return false;
    var age = now.getTime() - fetched.getTime();
    return age >= -5 * 60 * 1000 && age <= 30 * 60 * 1000;
  }

  function weatherAdvice(snapshotInput) {
    var s = normalizeWeatherSnapshot(snapshotInput);
    if (!s) return null;
    var meta = weatherMetaFor(s.weatherCode);
    var indoorReasons = [];
    if (['clear', 'cloudy'].indexOf(meta.kind) < 0) {
      if (meta.kind === 'rain') indoorReasons.push('今天有' + meta.label + '，路面湿滑，户外训练也容易被天气打断。');
      else if (meta.kind === 'snow') indoorReasons.push('今天有' + meta.label + '，路面湿滑且气温偏低，户外运动风险较高。');
      else if (meta.kind === 'storm') indoorReasons.push('今天有' + meta.label + '，雷电天气不适合留在户外。');
      else if (meta.kind === 'fog') indoorReasons.push('今天有' + meta.label + '，能见度较低，户外运动不够安全。');
      else indoorReasons.push('天气情况不稳定，户外运动的不确定因素较多。');
    }
    if (s.rainChance !== null && s.rainChance >= 40) indoorReasons.push('降水概率约 ' + s.rainChance + '%，户外计划容易被天气打断。');
    if (s.windSpeed >= 30) indoorReasons.push('风速约 ' + s.windSpeed + ' km/h，户外体感会被明显放大。');
    if (s.maxTemp >= 34) indoorReasons.push('最高温约 ' + s.maxTemp + '°C，户外运动有中暑风险。');
    if (s.apparent <= -2) indoorReasons.push('体感约 ' + s.apparent + '°C，户外热身和呼吸都会受影响。');
    if (indoorReasons.length) {
      return {
        activity: 'indoor',
        label: '室内训练',
        title: '今天更建议室内训练',
        icon: 'home',
        tone: 'indoor',
        reason: indoorReasons.join(' '),
        reasons: indoorReasons,
        tips: [
          '居家徒手、瑜伽垫核心、弹力带或拉伸课程都能完成今天的训练；开窗通风，注意脚下防滑。',
          '如果仍要外出，缩短时间并做好防雨、防滑或保暖；出现头晕、胸闷等不适请立即停止。'
        ]
      };
    }
    var outdoorReasons = ['今天' + meta.label + '，体感约 ' + s.apparent + '°C。'];
    if (s.maxTemp >= 30) outdoorReasons.push('最高温约 ' + s.maxTemp + '°C，建议避开正午，选择清晨或傍晚并注意补水。');
    else if (s.apparent <= 8) outdoorReasons.push('气温偏凉，户外运动请充分热身，注意保暖。');
    else outdoorReasons.push('温度和风力比较友好，适合快走、慢跑、骑行或户外徒手训练。');
    if (s.rainChance !== null && s.rainChance >= 20) outdoorReasons.push('降水概率约 ' + s.rainChance + '%，出门建议带伞或准备室内备选。');
    if (s.windSpeed >= 20 && s.windSpeed < 30) outdoorReasons.push('风力稍大，注意防风。');
    return {
      activity: 'outdoor',
      label: '室外运动',
      title: '今天适合到户外动一动',
      icon: 'sun',
      tone: 'outdoor',
      reason: outdoorReasons.join(' '),
      reasons: outdoorReasons,
      tips: [
        '出门前做 5 分钟动态热身；高温天避开正午，及时补水，注意防晒。',
        '如天气突然变化，可以随时切回室内课程。'
      ]
    };
  }

  function buildMealPlan(profileInput, nutritionInput, date, options) {
    options = options || {};
    var p = normalizeProfile(profileInput);
    var n = normalizeNutrition(nutritionInput);
    var targets = calculateNutrition(p, n);
    var sleepInfo = options.sleep ? sleepSummary(options.sleep) : null;
    var key = toDateKey(date || new Date());
    var meals = MEAL_KEYS.map(function (mealKey) {
      var meta = D.MEAL_META[mealKey];
      var pool = D.DISHES.filter(function (dish) {
        return dish.meal === mealKey && dish.diets.indexOf(n.diet) >= 0;
      });
      if (!pool.length) {
        pool = D.DISHES.filter(function (dish) { return dish.meal === mealKey; });
      }
      var mealTarget = Math.round(targets.targetKcal * meta.share);
      var targetProteinDensity = targets.protein * meta.share * 4 / mealTarget;
      var targetFatDensity = targets.fat * meta.share * 9 / mealTarget;
      var ranked = pool.slice().sort(function (a, b) {
        var diffA = Math.abs(a.protein * 4 / a.kcal - targetProteinDensity) + Math.abs(a.fat * 9 / a.kcal - targetFatDensity);
        var diffB = Math.abs(b.protein * 4 / b.kcal - targetProteinDensity) + Math.abs(b.fat * 9 / b.kcal - targetFatDensity);
        if (Math.abs(diffA - diffB) > 0.0001) return diffA - diffB;
        return a.id.localeCompare(b.id);
      });
      var shortlist = ranked.slice(0, Math.min(3, ranked.length));
      var swapCount = Number(n.swaps[key] && n.swaps[key][mealKey]) || 0;
      var seed = hashString(key + '|' + mealKey + '|' + n.diet);
      var index = (seed + swapCount) % shortlist.length;
      var dish = shortlist[index];
      var portions = clamp(roundTo(mealTarget / dish.kcal, 2), 0.5, 4);
      portions = Math.round(portions * 20) / 20;
      var ingredients = dish.ingredients.map(function (item) {
        return { name: item.name, qty: roundTo(item.qty * portions, 2), unit: item.unit };
      });
      var actual = {
        kcal: Math.round(dish.kcal * portions),
        protein: roundTo(dish.protein * portions, 1),
        carbs: roundTo(dish.carbs * portions, 1),
        fat: roundTo(dish.fat * portions, 1),
        fiber: roundTo(dish.fiber * portions, 1)
      };
      return {
        key: mealKey,
        label: meta.label,
        en: meta.en,
        icon: meta.icon,
        time: meta.time,
        tagline: meta.tagline,
        share: meta.share,
        sharePct: Math.round(meta.share * 100),
        dish: dish,
        portions: portions,
        targetKcal: mealTarget,
        actual: actual,
        ingredients: ingredients,
        swapCount: swapCount,
        optionIndex: index + 1,
        poolSize: shortlist.length
      };
    });
    var totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
    meals.forEach(function (meal) {
      totals.kcal += meal.actual.kcal;
      totals.protein += meal.actual.protein;
      totals.carbs += meal.actual.carbs;
      totals.fat += meal.actual.fat;
      totals.fiber += meal.actual.fiber;
    });
    totals.kcal = Math.round(totals.kcal);
    totals.protein = roundTo(totals.protein, 1);
    totals.carbs = roundTo(totals.carbs, 1);
    totals.fat = roundTo(totals.fat, 1);
    totals.fiber = roundTo(totals.fiber, 1);
    var advice = nutritionAdvice(targets, totals);
    if (sleepInfo && sleepInfo.grade !== 'good') advice.unshift(sleepInfo.dietAdvice);
    return {
      date: key,
      targets: targets,
      nutrition: n,
      dietLabel: targets.dietLabel,
      meals: meals,
      totals: totals,
      sleep: sleepInfo,
      advice: advice,
      kcalDiff: Math.round(totals.kcal - targets.targetKcal)
    };
  }

  root.DK_ENGINE = {
    toDateKey: toDateKey,
    addDays: addDays,
    mondayIndex: mondayIndex,
    normalizeProfile: normalizeProfile,
    buildTimeline: buildTimeline,
    buildRuntime: buildRuntime,
    courseFit: courseFit,
    planFromCourse: planFromCourse,
    generateDaily: generateDaily,
    generateRecovery: generateRecovery,
    recommendCourses: recommendCourses,
    groupTimeline: groupTimeline,
    phaseStats: phaseStats,
    equipmentText: equipmentText,
    normalizeNutrition: normalizeNutrition,
    calculateNutrition: calculateNutrition,
    buildMealPlan: buildMealPlan,
    nutritionAdvice: nutritionAdvice,
    normalizeSleepEntry: normalizeSleepEntry,
    normalizeSleepLogs: normalizeSleepLogs,
    sleepSummary: sleepSummary,
    buildSleepTrend: buildSleepTrend,
    normalizeIntakeEntry: normalizeIntakeEntry,
    normalizeIntakeLogs: normalizeIntakeLogs,
    calculateIntake: calculateIntake,
    buildIntakeSummary: buildIntakeSummary,
    intakeAdvice: intakeAdvice,
    quickFoodById: quickFoodById,
    getCity: getCity,
    weatherMetaFor: weatherMetaFor,
    normalizeWeatherSnapshot: normalizeWeatherSnapshot,
    weatherFromApi: weatherFromApi,
    normalizeWeatherState: normalizeWeatherState,
    isWeatherFresh: isWeatherFresh,
    weatherAdvice: weatherAdvice,
    MEAL_KEYS: MEAL_KEYS,
    SEX_LABELS: SEX_LABELS,
    LEVEL_LABELS: LEVEL_LABELS,
    PHASE_LABELS: PHASE_LABELS
  };
})(typeof window !== 'undefined' ? window : globalThis);
