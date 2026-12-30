/* 推荐引擎与内容完整性单元测试
 * 运行：node tests/engine.test.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await import('../assets/data.js');
await import('../assets/engine.js');
const D = globalThis.DK_DATA;
const E = globalThis.DK_ENGINE;
const EX = D.EXERCISES;
const COURSES = D.COURSES;
const results = [];
const check = (name, condition, detail = '') => {
  if (!condition) throw new Error(`断言失败：${name}${detail ? ' — ' + detail : ''}`);
  results.push(name);
};

const baseProfile = {
  name: '测试用户', goal: 'fatloss', level: 'beginner', frequency: 4,
  duration: 20, place: 'home', focus: ['全身'], weight: 62.6
};
const testDate = new Date(2026, 11, 30);
const allowedFor = (place) => D.PLACES[place].allowed;
const VALID_EQ = ['none', 'mat', 'dumbbell', 'band', 'gym'];
const VALID_ICONS_IN_DATA = ['run', 'jump', 'squat', 'lunge', 'pushup', 'core', 'plank', 'yoga', 'stretch', 'boxing', 'flame', 'dumbbell', 'bolt', 'moon', 'sun', 'leaf', 'heart'];

/* ---------- 内容完整性 ---------- */
const exerciseIds = Object.keys(EX);
check('动作库数量充足（≥ 40）', exerciseIds.length >= 40, String(exerciseIds.length));
for (const id of exerciseIds) {
  const ex = EX[id];
  check(`动作字段完整：${id}`, ex.name && ex.en && VALID_EQ.includes(ex.equipment) && [1, 2, 3].includes(ex.intensity) && ex.met > 1 && VALID_ICONS_IN_DATA.includes(ex.icon) && Array.isArray(ex.focus) && ex.focus.length > 0);
  check(`动作步骤与提示完整：${id}`, Array.isArray(ex.steps) && ex.steps.length === 3 && ex.steps.every((s) => typeof s === 'string' && s.length >= 8) && ex.cue && ex.mistake && ex.summary);
  check(`动作类别合法：${id}`, ['warmup', 'cardio', 'strength', 'core', 'stretch'].includes(ex.category));
  check(`动作默认时长合理：${id}`, ex.defaultWork >= 20 && ex.defaultWork <= 60 && ex.defaultRest >= 0 && ex.defaultRest <= 35);
}

check('目标配置完整', Object.keys(D.GOALS).length === 4 && Object.values(D.GOALS).every((g) => g.flavours.length >= 3 && g.planName && g.longDesc && g.coachNote));
check('场地配置完整', Object.keys(D.PLACES).length === 4 && Object.values(D.PLACES).every((p) => Array.isArray(p.allowed) && p.allowed.length));
check('频率日程配置完整', [2, 3, 4, 5, 6].every((n) => Array.isArray(D.SCHEDULES[n]) && D.SCHEDULES[n].length === n && D.SCHEDULES[n].every((d) => d >= 0 && d <= 6)));
check('课程数量为 11 节', COURSES.length === 11);
for (const course of COURSES) {
  check(`课程字段合法：${course.id}`, course.title && course.desc && course.note && 1 <= course.level && course.level <= 3 && D.COURSE_CATEGORIES.some((c) => c.key === course.category) && course.goals.every((g) => D.GOALS[g]));
  const timeline = E.buildTimeline(course.spec);
  check(`课程动作均存在：${course.id}`, timeline.length >= 8 && timeline.every((entry) => EX[entry.exerciseId]));
  check(`课程包含热身/主训练/拉伸：${course.id}`, timeline.some((e) => e.phase === 'warmup') && timeline.some((e) => e.phase === 'main') && timeline.some((e) => e.phase === 'cooldown'));
  const runtime = E.buildRuntime(course.spec, 62.6);
  check(`课程时长与热量合理：${course.id}`, runtime.durationMin >= 6 && runtime.durationMin <= 35 && runtime.kcal > 10 && runtime.kcal < 500 && runtime.totalSec > 300);
  const groups = E.groupTimeline(timeline);
  check(`课程分组完整：${course.id}`, groups.length === 3 && groups.find((g) => g.phase === 'main').rounds === course.spec.rounds);
  const stats = E.phaseStats(timeline);
  check(`阶段时长合计正确：${course.id}`, stats.warmup + stats.main + stats.cooldown === runtime.totalSec, `${stats.warmup}+${stats.main}+${stats.cooldown} vs ${runtime.totalSec}`);
}

/* ---------- 确定性 ---------- */
const p1 = E.generateDaily(baseProfile, [], testDate, 0);
const p2 = E.generateDaily(baseProfile, [], testDate, 0);
check('相同输入生成完全一致的推荐', JSON.stringify(p1) === JSON.stringify(p2));
const pOtherVariant = E.generateDaily(baseProfile, [], testDate, 1);
check('“换一个”产生不同的计划', p1.title !== pOtherVariant.title || JSON.stringify(p1.timeline) !== JSON.stringify(pOtherVariant.timeline));
check('换一个后匹配度仍在 90–98', pOtherVariant.match >= 90 && pOtherVariant.match <= 98);

/* ---------- 组合覆盖：目标 × 水平 × 场地 × 时长 × 频率 ---------- */
let generated = 0;
for (const goal of Object.keys(D.GOALS)) {
  for (const level of Object.keys(D.LEVELS)) {
    for (const place of Object.keys(D.PLACES)) {
      for (const duration of [10, 15, 20, 30, 45]) {
        for (const frequency of [2, 3, 4, 5, 6]) {
          const profile = Object.assign({}, baseProfile, {
            goal, level, place, duration, frequency,
            focus: goal === 'relax' && place === 'outdoor' ? ['肩颈', '背部'] : ['全身']
          });
          const plan = E.generateDaily(profile, [], testDate, generated % 2);
          generated += 1;
          const allowed = allowedFor(place);
          const maxIntensity = D.LEVELS[level].maxIntensity;
          const label = `${goal}/${level}/${place}/${duration}/${frequency}`;
          check(`组合生成成功：${label}`, plan.timeline.length >= 6 && plan.totalSec > 120 && plan.durationMin >= 4 && plan.kcal >= 5);
          check(`时间轴合法：${label}`, plan.timeline.every((e) => EX[e.exerciseId] && e.workSec > 0 && e.restSec >= 0 && allowed.includes(EX[e.exerciseId].equipment)));
          check(`总时长一致：${label}`, plan.timeline.reduce((s, e) => s + e.workSec + e.restSec, 0) === plan.totalSec);
          check(`时长取整一致：${label}`, plan.durationMin === Math.max(1, Math.round(plan.totalSec / 60)));
          check(`动作数一致：${label}`, plan.exerciseCount === new Set(plan.timeline.map((e) => e.exerciseId)).size);
          check(`轮数一致：${label}`, plan.timeline.filter((e) => e.phase === 'main').length === plan.spec.main.length * plan.rounds);
          check(`强度符合水平上限：${label}`, plan.spec.main.every((it) => EX[it.ex].intensity <= maxIntensity));
          if (goal === 'relax') {
            check(`舒缓计划主训练均为拉伸：${label}`, plan.spec.main.every((it) => EX[it.ex].category === 'stretch') && plan.levelLabel === '初级');
          } else {
            check(`非舒缓计划主训练不使用拉伸：${label}`, plan.spec.main.every((it) => ['cardio', 'strength', 'core'].includes(EX[it.ex].category)));
          }
          check(`热身与拉伸阶段各 2 个动作：${label}`, plan.spec.warmup.length === 2 && plan.spec.cooldown.length === 2);
          check(`主训练动作不重复：${label}`, new Set(plan.spec.main.map((it) => it.ex)).size === plan.spec.main.length);
          check(`匹配度范围：${label}`, plan.match >= 90 && plan.match <= 98);
          check(`方案文案完整：${label}`, plan.title.length > 3 && plan.desc.includes(String(plan.durationMin)) && plan.reason.length > 8 && plan.note.length > 10);
          if (plan.durationMin >= 10 && plan.durationMin <= 45) {
            check(`实际时长与目标偏差不大：${label}`, Math.abs(plan.totalSec / 60 - duration) <= 7, `${plan.totalSec / 60} vs ${duration}`);
          }
        }
      }
    }
  }
}
check('组合覆盖生成数量', generated === 4 * 3 * 4 * 5 * 5, String(generated));

/* ---------- 重点部位与户外场景 ---------- */
const shoulderPlan = E.generateDaily(Object.assign({}, baseProfile, { goal: 'relax', focus: ['肩颈'], place: 'home', duration: 15 }), [], testDate, 0);
check('舒缓 + 肩颈会优先选择肩颈相关拉伸', shoulderPlan.spec.main.concat(shoulderPlan.spec.cooldown).some((it) => EX[it.ex].focus.includes('肩颈')));
const outdoorRelax = E.generateDaily(Object.assign({}, baseProfile, { goal: 'relax', place: 'outdoor', focus: ['全身'], duration: 10 }), [], testDate, 0);
check('户外舒缓只使用徒手动作', outdoorRelax.timeline.every((e) => EX[e.exerciseId].equipment === 'none'));
const outdoorMuscle = E.generateDaily(Object.assign({}, baseProfile, { goal: 'muscle', place: 'outdoor', focus: ['全身'], duration: 20 }), [], testDate, 0);
check('户外增肌不会引入器械', outdoorMuscle.timeline.every((e) => EX[e.exerciseId].equipment === 'none'));
const gymPlan = E.generateDaily(Object.assign({}, baseProfile, { goal: 'fatloss', place: 'gym', focus: ['全身'], duration: 30 }), [], testDate, 0);
check('健身房 30 分钟计划体能覆盖训练', gymPlan.durationMin >= 24 && gymPlan.timeline.length >= 12);

/* ---------- 恢复判断 ---------- */
const yesterday = { date: E.toDateKey(E.addDays(testDate, -1)), title: '测试训练' };
const withHistory = E.generateDaily(baseProfile, [yesterday], testDate, 0);
check('昨日有训练时推荐理由会提及恢复节奏', withHistory.reason.includes('昨天已完成训练') && withHistory.reason.includes('恢复空间'), withHistory.reason);
const relaxWithHistory = E.generateDaily(Object.assign({}, baseProfile, { goal: 'relax' }), [yesterday], testDate, 0);
check('舒缓目标昨日有训练时强调放松恢复', relaxWithHistory.reason.includes('舒缓拉伸帮助身体恢复'), relaxWithHistory.reason);
const oldHistory = E.generateDaily(baseProfile, [{ date: E.toDateKey(E.addDays(testDate, -3)), title: '更早训练' }], testDate, 0);
check('更早的训练不会误触发昨日恢复提示', !oldHistory.reason.includes('昨天'), oldHistory.reason);

/* ---------- 课程匹配 ---------- */
const fatPlan = E.planFromCourse(COURSES.find((c) => c.id === 'fat_burn_no_jump'), baseProfile);
const hiitPlan = E.planFromCourse(COURSES.find((c) => c.id === 'hiit_blast'), baseProfile);
const gymCourse = E.planFromCourse(COURSES.find((c) => c.id === 'gym_fullbody'), baseProfile);
const upperCourse = E.planFromCourse(COURSES.find((c) => c.id === 'upper_dumbbell'), baseProfile);
check('减脂新手居家更匹配无跳跃燃脂课', fatPlan.match > hiitPlan.match && fatPlan.match > gymCourse.match, `${fatPlan.match}/${hiitPlan.match}/${gymCourse.match}`);
check('缺少器械的课程会降低匹配并说明原因', upperCourse.fit.equipmentFit === false && upperCourse.reason.includes('需要') && upperCourse.match < fatPlan.match, upperCourse.reason);
const gymProfile = Object.assign({}, baseProfile, { place: 'gym' });
const gymCourseAtGym = E.planFromCourse(COURSES.find((c) => c.id === 'gym_fullbody'), gymProfile);
check('健身房档案会提升器械课程匹配', gymCourseAtGym.match > gymCourse.match && gymCourseAtGym.fit.equipmentFit === true, `${gymCourseAtGym.match} vs ${gymCourse.match}`);
const relaxProfile = Object.assign({}, baseProfile, { goal: 'relax', focus: ['肩颈'] });
const shoulderCourse = E.planFromCourse(COURSES.find((c) => c.id === 'shoulder_relief'), relaxProfile);
const sleepCourse = E.planFromCourse(COURSES.find((c) => c.id === 'sleep_stretch'), relaxProfile);
check('舒缓档案更匹配肩颈课程', shoulderCourse.match >= sleepCourse.match && shoulderCourse.fit.goalFit && shoulderCourse.reason.includes('肩颈'), `${shoulderCourse.match}/${sleepCourse.match}`);
check('课程匹配度均在 62–98', COURSES.every((c) => {
  const s = E.planFromCourse(c, baseProfile).match;
  return s >= 62 && s <= 98;
}));
const recovery = E.generateRecovery(relaxProfile, testDate, 0);
check('休息日恢复课程为低强度拉伸', recovery.isRecovery === true && recovery.title.includes('肩颈') && recovery.timeline.every((e) => ['warmup', 'stretch'].includes(EX[e.exerciseId].category)));
const recoveryAlt = E.generateRecovery(relaxProfile, testDate, 1);
check('恢复日“换一个”会切换到另一款低强度课程', recoveryAlt.id !== recovery.id && recoveryAlt.title !== recovery.title && recoveryAlt.timeline.every((e) => ['warmup', 'stretch'].includes(EX[e.exerciseId].category)), recoveryAlt.title);

/* ---------- 推荐排序 ---------- */
const recs = E.recommendCourses(baseProfile, { limit: 6 });
check('推荐课程返回指定数量', recs.length === 6);
check('推荐按匹配度降序排列', recs.every((item, i) => i === 0 || recs[i - 1].match >= item.match));
check('推荐结果不重复', new Set(recs.map((p) => p.courseId)).size === recs.length);
const excluded = E.recommendCourses(baseProfile, { limit: 11, excludeIds: ['fat_burn_no_jump'] });
check('排除指定课程生效', excluded.length === 10 && excluded.every((p) => p.courseId !== 'fat_burn_no_jump'));
const rotated = E.recommendCourses(baseProfile, { limit: 6, variant: 1 });
check('“换一个”会轮换推荐课程', rotated.map((p) => p.courseId).join(',') !== recs.map((p) => p.courseId).join(','));

/* ---------- 科学配餐：菜库与营养引擎 ---------- */
const DISHES = D.DISHES;
const mealKeys = ['breakfast', 'lunch', 'dinner'];
const dietKeys = ['balanced', 'high_protein', 'vegetarian'];
check('每日三餐与饮食偏好配置完整', Object.keys(D.MEAL_META).join(',') === 'breakfast,lunch,dinner' && Object.keys(D.DIET_META).join(',') === dietKeys.join(',') && Object.values(D.ACTIVITY_META).length === 5);
check('三餐热量占比合计为 100%', mealKeys.reduce((sum, meal) => sum + D.MEAL_META[meal].share, 0) === 1);
check('菜库数量充足（≥ 27）', DISHES.length >= 27, String(DISHES.length));
const dishIds = new Set();
for (const dish of DISHES) {
  check(`菜品编号唯一且名称完整：${dish.id}`, !!dish.id && !dishIds.has(dish.id) && dish.name.length >= 4 && dish.summary.length >= 12);
  dishIds.add(dish.id);
  check(`菜品餐次、偏好与标签合法：${dish.id}`, mealKeys.includes(dish.meal) && dish.diets.length > 0 && dish.diets.every((d) => dietKeys.includes(d)) && dish.tags.length >= 2 && Array.isArray(dish.allergens));
  check(`菜品营养数值合理：${dish.id}`, dish.kcal >= 350 && dish.kcal <= 800 && dish.protein > 0 && dish.carbs > 0 && dish.fat > 0 && dish.fiber >= 0);
  const macroKcal = dish.protein * 4 + dish.carbs * 4 + dish.fat * 9;
  check(`菜品宏量营养与热量基本一致：${dish.id}`, Math.abs(macroKcal - dish.kcal) <= dish.kcal * 0.1, `${macroKcal} vs ${dish.kcal}`);
  check(`菜品食材、步骤与提示完整：${dish.id}`, dish.ingredients.length >= 4 && dish.ingredients.every((it) => it.name && Number(it.qty) > 0 && it.unit) && dish.steps.length === 3 && dish.steps.every((s) => s.length >= 10) && dish.tip.length >= 10);
}
for (const meal of mealKeys) {
  for (const diet of dietKeys) {
    const pool = DISHES.filter((dish) => dish.meal === meal && dish.diets.includes(diet));
    check(`每餐每类偏好至少 3 种选择：${meal}/${diet}`, pool.length >= 3, String(pool.length));
  }
}
const vegetarianPool = DISHES.filter((dish) => dish.meal === 'breakfast' && dish.diets.includes('vegetarian'));
const meatPattern = /鸡胸|鸡腿|鸡胸肉馅|牛肉|猪里脊|猪肉|虾仁|鲈鱼|鳕鱼|三文鱼|金枪鱼/;
for (const dish of DISHES.filter((d) => d.diets.includes('vegetarian'))) {
  const ingredientsText = dish.ingredients.map((it) => it.name).join(' ');
  check(`素食搭配不含肉鱼虾：${dish.id}`, !meatPattern.test(dish.name + ' ' + ingredientsText));
}
check('素食早餐池确实存在', vegetarianPool.length >= 3);

const nutritionDefault = { diet: 'balanced', sex: 'unspecified', age: 28, height: 168, activity: 'auto', swaps: {} };
const baseNutrition = E.calculateNutrition(baseProfile, nutritionDefault);
check('默认营养目标计算覆盖基础代谢与每日消耗', baseNutrition.bmr > 1200 && baseNutrition.tdee > baseNutrition.bmr && baseNutrition.targetKcal >= 1400 && baseNutrition.targetKcal <= 2200, JSON.stringify(baseNutrition));
check('默认活动量自动估算在合理范围', baseNutrition.activityFactor >= 1.3 && baseNutrition.activityFactor <= 1.65 && baseNutrition.autoActivity === true);
check('三大营养素目标与热量目标基本一致', Math.abs(baseNutrition.protein * 4 + baseNutrition.carbs * 4 + baseNutrition.fat * 9 - baseNutrition.targetKcal) <= 12, `${baseNutrition.protein * 4 + baseNutrition.carbs * 4 + baseNutrition.fat * 9} vs ${baseNutrition.targetKcal}`);
check('膳食纤维目标按每 1000 千卡 14 克计算', baseNutrition.fiber === Math.round(baseNutrition.targetKcal / 1000 * 14));
check('目标蛋白与脂肪有安全上下限', baseNutrition.protein * 4 <= baseNutrition.targetKcal * 0.32 + 4 && baseNutrition.fat * 9 <= baseNutrition.targetKcal * 0.35 + 9 && baseNutrition.carbs > 0);

const lowFemale = E.calculateNutrition(Object.assign({}, baseProfile, { weight: 40, frequency: 2, duration: 10 }), Object.assign({}, nutritionDefault, { sex: 'female', age: 60, height: 150, activity: 'sedentary' }));
const lowMale = E.calculateNutrition(Object.assign({}, baseProfile, { weight: 40, frequency: 2, duration: 10 }), Object.assign({}, nutritionDefault, { sex: 'male', age: 60, height: 150, activity: 'sedentary' }));
const lowUnspecified = E.calculateNutrition(Object.assign({}, baseProfile, { weight: 40, frequency: 2, duration: 10 }), Object.assign({}, nutritionDefault, { age: 60, height: 150, activity: 'sedentary' }));
check('减脂热量下限按性别保护', lowFemale.targetKcal === 1200 && lowMale.targetKcal === 1500 && lowUnspecified.targetKcal === 1350, `${lowFemale.targetKcal}/${lowMale.targetKcal}/${lowUnspecified.targetKcal}`);
check('减脂目标会安全下调且注明已触发下限', lowFemale.floored === true && lowFemale.goalAdjustPct === -15);

const relaxTarget = E.calculateNutrition(Object.assign({}, baseProfile, { goal: 'relax' }), nutritionDefault);
const fatTarget = E.calculateNutrition(Object.assign({}, baseProfile, { goal: 'fatloss' }), nutritionDefault);
const muscleTarget = E.calculateNutrition(Object.assign({}, baseProfile, { goal: 'muscle' }), nutritionDefault);
const enduranceTarget = E.calculateNutrition(Object.assign({}, baseProfile, { goal: 'endurance' }), nutritionDefault);
check('不同目标的热量系数方向正确', fatTarget.targetKcal < relaxTarget.targetKcal && muscleTarget.targetKcal > relaxTarget.targetKcal && enduranceTarget.targetKcal > relaxTarget.targetKcal, `${fatTarget.targetKcal}/${relaxTarget.targetKcal}/${muscleTarget.targetKcal}/${enduranceTarget.targetKcal}`);
const femaleTarget = E.calculateNutrition(baseProfile, Object.assign({}, nutritionDefault, { sex: 'female' }));
const maleTarget = E.calculateNutrition(baseProfile, Object.assign({}, nutritionDefault, { sex: 'male' }));
check('性别会影响基础代谢估算', maleTarget.bmr > relaxTarget.bmr && relaxTarget.bmr > femaleTarget.bmr, `${maleTarget.bmr}/${relaxTarget.bmr}/${femaleTarget.bmr}`);
const highActivity = E.calculateNutrition(baseProfile, Object.assign({}, nutritionDefault, { activity: 'high' }));
const lowActivity = E.calculateNutrition(baseProfile, Object.assign({}, nutritionDefault, { activity: 'sedentary' }));
check('手动活动水平会影响每日消耗', highActivity.activityFactor === 1.725 && lowActivity.activityFactor === 1.2 && highActivity.targetKcal > lowActivity.targetKcal, `${highActivity.activityFactor}/${lowActivity.activityFactor}`);
const highAuto = E.calculateNutrition(Object.assign({}, baseProfile, { frequency: 6, duration: 45 }), nutritionDefault);
const lowAuto = E.calculateNutrition(Object.assign({}, baseProfile, { frequency: 2, duration: 10 }), nutritionDefault);
check('自动活动系数随训练量变化并受限', highAuto.activityFactor > lowAuto.activityFactor && highAuto.activityFactor >= 1.3 && highAuto.activityFactor <= 1.65 && lowAuto.activityFactor >= 1.3, `${highAuto.activityFactor}/${lowAuto.activityFactor}`);

const balancedP = E.calculateNutrition(baseProfile, nutritionDefault);
const highProteinP = E.calculateNutrition(baseProfile, Object.assign({}, nutritionDefault, { diet: 'high_protein' }));
const vegetarianP = E.calculateNutrition(baseProfile, Object.assign({}, nutritionDefault, { diet: 'vegetarian' }));
check('饮食偏好会调整蛋白质目标', highProteinP.protein > balancedP.protein && balancedP.protein > vegetarianP.protein, `${highProteinP.protein}/${balancedP.protein}/${vegetarianP.protein}`);
check('高蛋白与素食目标均不超过 32% 热量上限', highProteinP.protein * 4 <= highProteinP.targetKcal * 0.32 + 4 && vegetarianP.protein * 4 <= vegetarianP.targetKcal * 0.32 + 4);

const normalizedNutrition = E.normalizeNutrition({ diet: 'not-real', sex: 'not-real', age: 'abc', height: -5, activity: 'not-real', swaps: { bad: { breakfast: 1 }, '2026-12-30': { breakfast: -3, lunch: '2', dinner: 1.9 } } });
check('异常营养设置会回退到安全值', normalizedNutrition.diet === 'balanced' && normalizedNutrition.sex === 'unspecified' && normalizedNutrition.age === 28 && normalizedNutrition.height === 168 && normalizedNutrition.activity === 'auto');
check('轮换次数只保留合法日期与整数', normalizedNutrition.swaps['bad'] === undefined && normalizedNutrition.swaps['2026-12-30'].breakfast === undefined && normalizedNutrition.swaps['2026-12-30'].lunch === 2 && normalizedNutrition.swaps['2026-12-30'].dinner === 1);

const mealPlan = E.buildMealPlan(baseProfile, nutritionDefault, testDate);
check('每日配餐固定为早餐、午餐、晚餐', mealPlan.meals.length === 3 && mealPlan.meals.map((m) => m.key).join(',') === 'breakfast,lunch,dinner');
check('配餐日期与输入一致', mealPlan.date === '2026-12-30');
check('每餐目标热量合计接近每日目标', Math.abs(mealPlan.meals.reduce((sum, m) => sum + m.targetKcal, 0) - baseNutrition.targetKcal) <= 2);
check('每餐份量在 0.5–4 份且保留两位小数', mealPlan.meals.every((m) => m.portions >= 0.5 && m.portions <= 4 && Math.abs(m.portions * 100 - Math.round(m.portions * 100)) < 0.001));
for (const meal of mealPlan.meals) {
  check(`餐次搭配符合当前饮食偏好：${meal.key}`, meal.dish.diets.includes('balanced') && meal.dish.meal === meal.key && meal.dish.id);
  check(`餐次份量缩放后营养计算正确：${meal.key}`, meal.actual.kcal === Math.round(meal.dish.kcal * meal.portions) && Math.abs(meal.actual.protein - meal.dish.protein * meal.portions) <= 0.06 && Math.abs(meal.actual.fat - meal.dish.fat * meal.portions) <= 0.06);
  check(`餐次食材按份量换算：${meal.key}`, meal.ingredients.length === meal.dish.ingredients.length && meal.ingredients.every((it, i) => it.name === meal.dish.ingredients[i].name && it.unit === meal.dish.ingredients[i].unit && Math.abs(it.qty - meal.dish.ingredients[i].qty * meal.portions) <= 0.06));
}
check('每日营养合计等于三餐之和', mealPlan.totals.kcal === mealPlan.meals.reduce((sum, m) => sum + m.actual.kcal, 0) && Math.abs(mealPlan.totals.protein - mealPlan.meals.reduce((sum, m) => sum + m.actual.protein, 0)) <= 0.1 && Math.abs(mealPlan.totals.fiber - mealPlan.meals.reduce((sum, m) => sum + m.actual.fiber, 0)) <= 0.1);
check('每日总热量与目标偏差小于 8%', Math.abs(mealPlan.totals.kcal / baseNutrition.targetKcal - 1) < 0.08, `${mealPlan.totals.kcal} vs ${baseNutrition.targetKcal}`);
check('配餐结果中包含营养提示', Array.isArray(mealPlan.advice) && mealPlan.advice.length >= 2);
const mealPlanAgain = E.buildMealPlan(baseProfile, nutritionDefault, testDate);
check('相同档案与日期得到相同配餐', JSON.stringify(mealPlan) === JSON.stringify(mealPlanAgain));

const swapNutrition = E.normalizeNutrition(Object.assign({}, nutritionDefault, { swaps: { '2026-12-30': { breakfast: 1 } } }));
const swappedPlan = E.buildMealPlan(baseProfile, swapNutrition, testDate);
check('换一份只改变指定餐次', swappedPlan.meals[0].dish.id !== mealPlan.meals[0].dish.id && swappedPlan.meals[1].dish.id === mealPlan.meals[1].dish.id && swappedPlan.meals[2].dish.id === mealPlan.meals[2].dish.id);
const swappableCount = new Set([0, 1, 2].map((n) => E.buildMealPlan(baseProfile, E.normalizeNutrition(Object.assign({}, nutritionDefault, { swaps: { '2026-12-30': { breakfast: n } } })), testDate).meals[0].dish.id)).size;
check('同一餐在三种轮换后仍不重复', swappableCount === 3, String(swappableCount));

let nutritionPlans = 0;
const badSelection = [];
const badKcal = [];
const badTotals = [];
const badPortions = [];
const badMealCount = [];
for (const diet of dietKeys) {
  for (const goal of Object.keys(D.GOALS)) {
    for (const sex of ['unspecified', 'female', 'male']) {
      for (const weight of [45, 62.6, 85, 110]) {
        for (const dayOffset of [0, 1, 7, 31]) {
          const profile = Object.assign({}, baseProfile, { goal, weight });
          const nutrition = Object.assign({}, nutritionDefault, { diet, sex });
          const plan = E.buildMealPlan(profile, nutrition, E.addDays(testDate, dayOffset));
          nutritionPlans += 1;
          if (plan.meals.length !== 3 || new Set(plan.meals.map((m) => m.key)).size !== 3) badMealCount.push({ diet, goal, sex, weight, dayOffset });
          if (plan.meals.some((m) => !m.dish.diets.includes(diet) || m.portions < 0.5 || m.portions > 4)) badSelection.push({ diet, goal, sex, weight, dayOffset, meals: plan.meals.map((m) => m.dish.id) });
          if (plan.meals.some((m) => m.portions < 0.5 || m.portions > 4)) badPortions.push({ diet, goal, sex, weight, dayOffset });
          if (Math.abs(plan.totals.kcal / plan.targets.targetKcal - 1) > 0.08) badKcal.push({ diet, goal, sex, weight, dayOffset, target: plan.targets.targetKcal, actual: plan.totals.kcal });
          const sumKcal = plan.meals.reduce((sum, m) => sum + m.actual.kcal, 0);
          if (Math.abs(plan.totals.kcal - sumKcal) > 0 || Math.abs(plan.totals.fat - plan.meals.reduce((sum, m) => sum + m.actual.fat, 0)) > 0.1) badTotals.push({ diet, goal, sex, weight, dayOffset });
        }
      }
    }
  }
}
check('全部配餐组合均生成固定三餐', badMealCount.length === 0, JSON.stringify(badMealCount.slice(0, 2)));
check('全部配餐组合份量合法且符合饮食偏好', badSelection.length === 0 && badPortions.length === 0, JSON.stringify(badSelection.slice(0, 2)));
check('全部配餐组合热量与目标偏差不超过 8%', badKcal.length === 0, JSON.stringify(badKcal.slice(0, 3)));
check('全部配餐组合每日合计与三餐相加一致', badTotals.length === 0, JSON.stringify(badTotals.slice(0, 2)));
check(`配餐组合覆盖数量：${nutritionPlans} 份`, nutritionPlans === 3 * 4 * 3 * 4 * 4);

/* ---------- 睡眠质量与训练 / 配餐联动 ---------- */
check('睡眠因素与质量标签配置完整', D.SLEEP_FACTORS.length === 8 && D.SLEEP_QUALITY_LABELS.length === 5 && D.SLEEP_QUALITY_LABELS[0] === '很差' && D.SLEEP_QUALITY_LABELS[4] === '很好');
const goodSleep = E.sleepSummary({ hours: 7.5, quality: 4, factors: [] });
const poorSleep = E.sleepSummary({ hours: 5.5, quality: 2, factors: ['精神压力', '未知因素', '精神压力'] });
const fairSleep = E.sleepSummary({ hours: 6.5, quality: 4, factors: [] });
const lowQualitySleep = E.sleepSummary({ hours: 10.5, quality: 1, factors: [] });
const longSleep = E.sleepSummary({ hours: 11, quality: 5, factors: [] });
check('良好睡眠评分与分级正确', goodSleep.recorded && goodSleep.score === 89 && goodSleep.grade === 'good' && goodSleep.gradeLabel === '恢复充足' && goodSleep.trainingMode === 'normal' && goodSleep.dietMode === 'maintain', JSON.stringify(goodSleep));
check('短时低质量睡眠评分与分级正确', poorSleep.score === 35 && poorSleep.grade === 'poor' && poorSleep.gradeLabel === '需要恢复' && poorSleep.trainingMode === 'recover' && poorSleep.dietMode === 'stabilize', JSON.stringify(poorSleep));
check('睡眠不足的建议与饮食提醒包含具体方向', poorSleep.trainingAdvice.includes('舒缓') && poorSleep.dietAdvice.includes('高糖高脂') && poorSleep.dietLabel.includes('稳定能量'));
check('睡眠一般时给出降档建议', fairSleep.score === 76 && fairSleep.grade === 'fair' && fairSleep.trainingMode === 'easy' && fairSleep.dietMode === 'regular', JSON.stringify(fairSleep));
check('睡眠长但质量差时仍归为需要恢复', lowQualitySleep.grade === 'poor' && lowQualitySleep.durationStatus === '偏长' && lowQualitySleep.qualityScore === 0, JSON.stringify(lowQualitySleep));
check('长睡眠不会被奖励为无限高分', longSleep.score === 93 && longSleep.durationScore === 87 && longSleep.grade === 'good', JSON.stringify(longSleep));
check('睡眠因素只保留合法项且去重', poorSleep.factors.length === 1 && poorSleep.factors[0] === '精神压力');
check('异常睡眠输入会返回空结果', E.normalizeSleepEntry(null) === null && E.normalizeSleepEntry({}) === null && E.normalizeSleepEntry({ hours: 'abc', quality: 3 }) === null && E.normalizeSleepEntry({ hours: 7, quality: 6 }) === null);
const clampedSleep = E.normalizeSleepEntry({ hours: 18, quality: 5, factors: ['酒精', '酒精', '不存在'], updatedAt: 123 });
check('睡眠记录会规范时长、影响因素与更新时间', clampedSleep.hours === 16 && clampedSleep.quality === 5 && clampedSleep.factors.join(',') === '酒精' && clampedSleep.updatedAt === '');
const normalizedSleepLogs = E.normalizeSleepLogs({
  '2026-12-31': { hours: 7.5, quality: 4 },
  '2026-12-30': { hours: 5.5, quality: 2 },
  'bad-key': { hours: 8, quality: 5 },
  '2026-12-29': { hours: 0, quality: 5 }
});
check('睡眠日志会过滤非法日期与记录', Object.keys(normalizedSleepLogs).join(',') === '2026-12-31,2026-12-30');
const sleepTrendDate = new Date(2026, 11, 31);
const sleepTrend = E.buildSleepTrend({
  '2026-12-31': { hours: 7.5, quality: 4 },
  '2026-12-30': { hours: 5.5, quality: 2 },
  '2026-12-29': { hours: 7.5, quality: 4 }
}, sleepTrendDate);
check('7 天睡眠趋势固定为 7 天', sleepTrend.days.length === 7 && sleepTrend.days[sleepTrend.days.length - 1].key === '2026-12-31');
check('睡眠趋势会汇总有记录的日期', sleepTrend.recordedCount === 3 && sleepTrend.avgScore === 71 && sleepTrend.avgHours === 6.8 && sleepTrend.latest.score === 89, JSON.stringify(sleepTrend));
let sleepScoreRangeOk = true;
for (let hours = 3; hours <= 12; hours += 0.5) {
  for (let quality = 1; quality <= 5; quality++) {
    const s = E.sleepSummary({ hours, quality });
    if (!s || s.score < 0 || s.score > 100 || !['poor', 'fair', 'good'].includes(s.grade)) { sleepScoreRangeOk = false; break; }
  }
}
check('睡眠评分在所有时长与质量组合下保持 0–100 且分级合法', sleepScoreRangeOk);
const sleepMealGood = E.buildMealPlan(baseProfile, nutritionDefault, testDate, { sleep: { hours: 7.5, quality: 4 } });
const sleepMealPoor = E.buildMealPlan(baseProfile, nutritionDefault, testDate, { sleep: { hours: 5.5, quality: 2 } });
check('配餐结果会携带睡眠状态', sleepMealGood.sleep && sleepMealGood.sleep.grade === 'good' && sleepMealPoor.sleep && sleepMealPoor.sleep.grade === 'poor');
check('睡眠不足会在配餐提示中前置饮食建议', sleepMealPoor.advice[0].includes('高糖高脂') && sleepMealPoor.advice[0].includes('规律吃三餐'));
check('睡眠状态不会擅自改变营养目标', JSON.stringify(sleepMealGood.targets) === JSON.stringify(sleepMealPoor.targets));
check('睡眠充足不额外堆叠饮食建议', sleepMealGood.advice[0].includes('三餐整体') && !sleepMealGood.advice.some((line) => line.includes('高糖高脂')));

/* ---------- 实际摄入：只按用户记录的食物计算 ---------- */
check('常见食物库包含 18 种食物且字段完整', D.QUICK_FOODS.length === 18 && D.QUICK_FOODS.every((f) => f.id && f.name && f.group && f.serving && f.kcal > 0 && f.protein >= 0 && f.carbs >= 0 && f.fat >= 0 && f.fiber >= 0));
check('常见食物库覆盖主食、蛋白、蔬果与饮品零食', new Set(D.QUICK_FOODS.map((f) => f.group)).size === 4 && new Set(D.QUICK_FOODS.map((f) => f.id)).size === 18);
const oatDish = D.DISHES.find((dish) => dish.id === 'oat_blueberry_bowl');
check('实际摄入测试菜品存在且数值可核对', oatDish && oatDish.kcal === 485 && oatDish.protein === 29 && oatDish.carbs === 53 && oatDish.fat === 17 && oatDish.fiber === 8);
const intakeNormalized = E.normalizeIntakeEntry({ mainDishId: 'oat_blueberry_bowl', servings: 1.6, extras: { egg: 2, rice: 0.3, milk: 0, unknown_food: 4 }, updatedAt: 123 });
check('实际摄入会按 0.25 份步进规范化并过滤未知食物', intakeNormalized && intakeNormalized.mainDishId === 'oat_blueberry_bowl' && intakeNormalized.servings === 1.5 && intakeNormalized.extras.egg === 2 && intakeNormalized.extras.rice === 0.25 && intakeNormalized.extras.milk === undefined && intakeNormalized.extras.unknown_food === undefined && intakeNormalized.updatedAt === '', JSON.stringify(intakeNormalized));
const intakeClamped = E.normalizeIntakeEntry({ mainDishId: 'oat_blueberry_bowl', servings: 9, extras: { egg: 12, rice: -2 } });
check('实际摄入会限制主餐和额外食物上限', intakeClamped && intakeClamped.servings === 4 && intakeClamped.extras.egg === 10 && intakeClamped.extras.rice === undefined, JSON.stringify(intakeClamped));
check('没有实际食物或只有非法主餐时不会保存空记录', E.normalizeIntakeEntry(null) === null && E.normalizeIntakeEntry({}) === null && E.normalizeIntakeEntry({ mainDishId: 'no_such_dish', servings: 1, extras: {} }) === null && E.normalizeIntakeEntry({ mainDishId: 'oat_blueberry_bowl', servings: 0, extras: {} }) === null && E.normalizeIntakeEntry({ mainDishId: 'none', servings: 2, extras: { egg: 0.1 } }) === null);
const intakeMainCalc = E.calculateIntake({ mainDishId: 'oat_blueberry_bowl', servings: 1.5, extras: { egg: 2, milk: 1 } });
check('实际摄入按实际主餐份量加额外食物计算', intakeMainCalc && intakeMainCalc.totals.kcal === 1004 && intakeMainCalc.totals.protein === 64.1 && intakeMainCalc.totals.carbs === 92.7 && intakeMainCalc.totals.fat === 41.1 && intakeMainCalc.totals.fiber === 12, JSON.stringify(intakeMainCalc && intakeMainCalc.totals));
check('实际摄入会列出所吃食物、份量与热量来源', intakeMainCalc && intakeMainCalc.items.length === 3 && intakeMainCalc.mainDish.id === 'oat_blueberry_bowl' && intakeMainCalc.summary.includes('燕麦蓝莓酸奶碗配水煮蛋 1.5 份') && intakeMainCalc.summary.includes('鸡蛋 2 份') && intakeMainCalc.summary.includes('牛奶 1 份'), intakeMainCalc && intakeMainCalc.summary);
const intakeExtrasOnly = E.calculateIntake({ mainDishId: 'none', servings: 3, extras: { egg: 2 } });
check('未吃主餐时只计算额外食物，不把份量算进主餐', intakeExtrasOnly && intakeExtrasOnly.mainDish === null && intakeExtrasOnly.items.length === 1 && intakeExtrasOnly.totals.kcal === 156 && intakeExtrasOnly.totals.protein === 12.6, JSON.stringify(intakeExtrasOnly && intakeExtrasOnly.totals));
check('实际摄入计算会拒绝空记录', E.calculateIntake(null) === null && E.calculateIntake({ mainDishId: 'none', extras: {} }) === null);
const intakeLogsInput = {
  '2026-12-31': {
    breakfast: { mainDishId: 'oat_blueberry_bowl', servings: 1, extras: { egg: 1 } },
    lunch: { mainDishId: 'none', servings: 0, extras: { tofu: 1 } },
    snack: { mainDishId: 'none', servings: 0, extras: { egg: 1 } },
    dinner: { mainDishId: 'no_such_dish', servings: 1, extras: {} }
  },
  bad_key: { breakfast: { mainDishId: 'none', extras: { egg: 1 } } },
  '2026-12-30': { breakfast: { mainDishId: 'no_such_dish', servings: 1, extras: {} } }
};
const normalizedIntakeLogs = E.normalizeIntakeLogs(intakeLogsInput);
check('实际摄入日志只保留合法日期与三餐', Object.keys(normalizedIntakeLogs).join(',') === '2026-12-31' && Object.keys(normalizedIntakeLogs['2026-12-31']).join(',') === 'breakfast,lunch' && normalizedIntakeLogs['2026-12-31'].dinner === undefined && normalizedIntakeLogs['2026-12-31'].snack === undefined);
const fullIntakeLogs = {
  '2026-12-31': {
    breakfast: { mainDishId: 'oat_blueberry_bowl', servings: 1.5, extras: { egg: 2, milk: 1 } },
    lunch: { mainDishId: 'none', servings: 0, extras: { rice: 1, chicken: 1, vegetables: 1 } },
    dinner: { mainDishId: 'none', servings: 0, extras: { tofu: 1, sweet_potato: 1, vegetables: 1 } }
  }
};
const fullIntake = E.buildIntakeSummary(fullIntakeLogs, '2026-12-31');
check('三餐实际摄入汇总与各餐明细一致', fullIntake.complete && fullIntake.hasAny && fullIntake.recordedMeals === 3 && fullIntake.totalMeals === 3 && fullIntake.emptyMeals.length === 0 && fullIntake.mealList.map((m) => m.label).join(',') === '早餐,午餐,晚餐', JSON.stringify({ recorded: fullIntake.recordedMeals, empty: fullIntake.emptyMeals }));
check('实际摄入合计只由实际食物相加得出', fullIntake.totals.kcal === 1744 && fullIntake.totals.protein === 122.9 && fullIntake.totals.carbs === 190.7 && fullIntake.totals.fat === 53.3 && fullIntake.totals.fiber === 25.1, JSON.stringify(fullIntake.totals));
check('各餐实际摄入明细正确', fullIntake.meals.breakfast.totals.kcal === 1004 && fullIntake.meals.lunch.totals.kcal === 420 && fullIntake.meals.dinner.totals.kcal === 320);
const partialIntake = E.buildIntakeSummary(fullIntakeLogs, '2026-12-31');
const partialOnlyLogs = { '2026-12-31': { breakfast: fullIntakeLogs['2026-12-31'].breakfast } };
const partialSummary = E.buildIntakeSummary(partialOnlyLogs, '2026-12-31');
check('只记录一餐时只汇总该餐并标明缺失餐次', partialSummary.recordedMeals === 1 && !partialSummary.complete && partialSummary.emptyMeals.join(',') === 'lunch,dinner' && partialSummary.totals.kcal === 1004 && partialSummary.totals.kcal !== fullIntake.totals.kcal, JSON.stringify(partialSummary.totals));
check('没有实际记录时不会凭空生成摄入数据', E.buildIntakeSummary({}, '2026-12-31').hasAny === false && E.buildIntakeSummary({}, '2026-12-31').totals.kcal === 0 && E.buildIntakeSummary(fullIntakeLogs, '2026-12-30').hasAny === false && partialIntake.complete === true);
const intakeTargets = E.calculateNutrition(baseProfile, nutritionDefault);
const emptyAdvice = E.intakeAdvice(intakeTargets, E.buildIntakeSummary({}, '2026-12-31'));
const partialAdvice = E.intakeAdvice(intakeTargets, partialSummary);
const lowActualLogs = {
  '2026-12-31': {
    breakfast: { mainDishId: 'none', servings: 0, extras: { egg: 2 } },
    lunch: { mainDishId: 'none', servings: 0, extras: { vegetables: 1 } },
    dinner: { mainDishId: 'none', servings: 0, extras: { tofu: 1 } }
  }
};
const lowActual = E.buildIntakeSummary(lowActualLogs, '2026-12-31');
const completeAdvice = E.intakeAdvice(intakeTargets, lowActual);
check('未记录与未齐全时不会给出误导性的偏低判断', emptyAdvice.join(' ').includes('还没有记录实际摄入') && partialAdvice.join(' ').includes('1 / 3 餐') && partialAdvice.join(' ').includes('只包含已记录餐次') && partialAdvice.join(' ').includes('暂不判断') && !partialAdvice.some((line) => line.includes('三餐合计比目标')), JSON.stringify({ emptyAdvice, partialAdvice }));
check('三餐齐全后才根据实际摄入与目标给出建议', lowActual.complete && completeAdvice.some((line) => line.includes('三餐合计比目标低约 1374 千卡')) && completeAdvice.some((line) => line.includes('蛋白质比目标少约')));
check('实际摄入建议与配餐计划相互独立', fullIntake.totals.kcal !== E.buildMealPlan(baseProfile, nutritionDefault, testDate).totals.kcal && fullIntake.totals.kcal === 1744 && JSON.stringify(fullIntakeLogs['2026-12-31'].breakfast.servings) === '1.5');

/* ---------- 城市与实时天气建议 ---------- */
check('城市库包含 40 个城市且坐标字段完整', D.CITIES.length === 40 && new Set(D.CITIES.map((c) => c.id)).size === 40 && D.CITIES.every((c) => c.id && c.name && c.region && typeof c.lat === 'number' && c.lat >= 18 && c.lat <= 54 && typeof c.lon === 'number' && c.lon >= 73 && c.lon <= 135));
check('城市库覆盖八大地区', new Set(D.CITIES.map((c) => c.region)).size === 8 && ['华北', '东北', '华东', '华中', '华南', '西南', '西北', '港澳台'].every((region) => D.CITIES.some((c) => c.region === region)));
check('城市查询和非法城市回退到默认城市', E.getCity('shanghai').name === '上海' && E.getCity('not-real').id === 'beijing' && E.getCity('not-real').name === '北京');
const weatherStateDefault = E.normalizeWeatherState({});
check('天气状态默认以北京、无快照开始', weatherStateDefault.cityId === 'beijing' && weatherStateDefault.snapshot === null && weatherStateDefault.fetchedAt === '', JSON.stringify(weatherStateDefault));
const weatherStateInvalid = E.normalizeWeatherState({ cityId: 'mars', snapshot: { temperature: 'abc' }, fetchedAt: 'not-a-date' });
check('天气状态会清洗非法城市、快照与时间', weatherStateInvalid.cityId === 'beijing' && weatherStateInvalid.snapshot === null && weatherStateInvalid.fetchedAt === '', JSON.stringify(weatherStateInvalid));
const weatherApiPayload = {
  current: { time: '2026-12-31T01:15', temperature_2m: -0.3, relative_humidity_2m: 36, apparent_temperature: -6.7, is_day: 0, precipitation: 0, weather_code: 3, wind_speed_10m: 19.9 },
  daily: { weather_code: [3], temperature_2m_max: [2.4], temperature_2m_min: [-7.1], precipitation_probability_max: [10] }
};
const weatherSnap = E.weatherFromApi(weatherApiPayload);
check('Open-Meteo 返回会转换成天气快照', weatherSnap && weatherSnap.temperature === -0.3 && weatherSnap.apparent === -6.7 && weatherSnap.humidity === 36 && weatherSnap.windSpeed === 19.9 && weatherSnap.weatherCode === 3 && weatherSnap.isDay === false && weatherSnap.maxTemp === 2.4 && weatherSnap.minTemp === -7.1 && weatherSnap.rainChance === 10 && weatherSnap.observedAt === '2026-12-31T01:15', JSON.stringify(weatherSnap));
check('缺失每日数据时会用当前温度补齐', E.weatherFromApi({ current: { temperature_2m: 19, weather_code: 1 } }).maxTemp === 19 && E.weatherFromApi({ current: { temperature_2m: 19 } }).rainChance === null);
check('天气快照拒绝缺失温度并限制异常取值', E.weatherFromApi({}) === null && E.weatherFromApi({ current: { temperature_2m: 'abc' } }) === null && E.normalizeWeatherSnapshot({ temperature: 20, apparent: null, humidity: 300, windSpeed: 500, weatherCode: 61, rainChance: 300 }).humidity === 100 && E.normalizeWeatherSnapshot({ temperature: 20, apparent: null, humidity: 300, windSpeed: 500, weatherCode: 61, rainChance: 300 }).windSpeed === 300 && E.normalizeWeatherSnapshot({ temperature: 20, apparent: null, humidity: 300, windSpeed: 500, weatherCode: 61, rainChance: 300 }).rainChance === 100);
const weatherMetaCases = [[0, '晴', 'sun', 'clear'], [1, '晴间多云', 'cloud', 'clear'], [2, '多云', 'cloud', 'cloudy'], [3, '阴', 'cloud', 'cloudy'], [45, '雾', 'fog', 'fog'], [51, '毛毛雨', 'rain', 'rain'], [61, '小雨', 'rain', 'rain'], [71, '小雪', 'snow', 'snow'], [80, '阵雨', 'rain', 'rain'], [95, '雷暴', 'storm', 'storm'], [96, '雷暴伴冰雹', 'storm', 'storm']];
check('WMO 天气码会映射为中文、图标与类别', weatherMetaCases.every(([code, label, icon, kind]) => { const m = E.weatherMetaFor(code); return m.label === label && m.icon === icon && m.kind === kind; }) && E.weatherMetaFor(999).label === '天气信息');
const wsBase = { temperature: 20, apparent: 20, humidity: 50, windSpeed: 10, precipitation: 0, weatherCode: 0, isDay: true, maxTemp: 24, minTemp: 16, rainChance: 10 };
const ws = (overrides) => Object.assign({}, wsBase, overrides);
const adviceMild = E.weatherAdvice(ws({}));
const adviceCold = E.weatherAdvice(ws({ temperature: -0.3, apparent: -6.7, weatherCode: 3, maxTemp: 2.4, minTemp: -7.1, windSpeed: 19.9 }));
const adviceRain = E.weatherAdvice(ws({ weatherCode: 61, rainChance: 80 }));
const adviceSnow = E.weatherAdvice(ws({ weatherCode: 71 }));
const adviceStorm = E.weatherAdvice(ws({ weatherCode: 95 }));
const adviceFog = E.weatherAdvice(ws({ weatherCode: 45 }));
const adviceWind = E.weatherAdvice(ws({ weatherCode: 2, windSpeed: 30 }));
const adviceHot = E.weatherAdvice(ws({ temperature: 35, apparent: 36, maxTemp: 36, weatherCode: 0, rainChance: 0 }));
const adviceColdEdge = E.weatherAdvice(ws({ temperature: -2, apparent: -2, weatherCode: 0, maxTemp: 5, rainChance: 0 }));
const adviceCoolEdge = E.weatherAdvice(ws({ temperature: -1, apparent: -1.9, weatherCode: 2, maxTemp: 10, rainChance: 0 }));
const adviceRainEdge = E.weatherAdvice(ws({ weatherCode: 2, rainChance: 40, windSpeed: 29 }));
const adviceRainLow = E.weatherAdvice(ws({ weatherCode: 0, rainChance: 39 }));
const adviceWarmTip = E.weatherAdvice(ws({ temperature: 30, apparent: 31, maxTemp: 32, weatherCode: 0, rainChance: 0 }));
const adviceWindTip = E.weatherAdvice(ws({ weatherCode: 2, windSpeed: 20, rainChance: 0 }));
check('温和晴朗天气推荐室外运动', adviceMild.activity === 'outdoor' && adviceMild.label === '室外运动' && adviceMild.title.includes('户外') && adviceMild.reasons.some((line) => line.includes('快走、慢跑')));
check('体感严寒时推荐室内训练并说明原因', adviceCold.activity === 'indoor' && adviceCold.label === '室内训练' && adviceCold.title.includes('室内训练') && adviceCold.reason.includes('体感约 -6.7°C') && adviceCold.tips.length === 2);
check('雨、雪、雷暴、雾天气均推荐室内', [adviceRain, adviceSnow, adviceStorm, adviceFog].every((a) => a.activity === 'indoor') && adviceRain.reason.includes('小雨') && adviceRain.reason.includes('降水概率约 80%') && adviceSnow.reason.includes('小雪') && adviceStorm.reason.includes('雷暴') && adviceFog.reason.includes('能见度较低'));
check('大风与高温达到阈值时推荐室内', adviceWind.activity === 'indoor' && adviceWind.reason.includes('风速约 30 km/h') && adviceHot.activity === 'indoor' && adviceHot.reason.includes('最高温约 36°C') && adviceHot.reason.includes('中暑'));
check('体感 -2°C 是室内外边界：更冷进室内，略高仍可户外', adviceColdEdge.activity === 'indoor' && adviceCoolEdge.activity === 'outdoor' && adviceCoolEdge.reason.includes('注意保暖'));
check('降水概率 40% 触发室内，39% 保留户外并提示带伞', adviceRainEdge.activity === 'indoor' && adviceRainEdge.reason.includes('降水概率约 40%') && !adviceRainEdge.reason.includes('风速约') && adviceRainLow.activity === 'outdoor' && adviceRainLow.reason.includes('降水概率约 39%') && adviceRainLow.reason.includes('带伞'));
check('高温但未达 34°C 时保留户外并提醒避开正午', adviceWarmTip.activity === 'outdoor' && adviceWarmTip.reason.includes('避开正午') && adviceWindTip.activity === 'outdoor' && adviceWindTip.reason.includes('风力稍大'));
check('无天气快照时不生成运动建议', E.weatherAdvice(null) === null && E.weatherAdvice({}) === null);
const fetchAt = new Date(2026, 11, 31, 9, 0, 0);
const freshBase = { cityId: 'shanghai', snapshot: weatherSnap, fetchedAt: fetchAt.toISOString() };
check('30 分钟内且同日认为天气快照新鲜', E.isWeatherFresh(freshBase, new Date(2026, 11, 31, 9, 20, 0)) === true && E.isWeatherFresh(freshBase, new Date(2026, 11, 31, 9, 31, 0)) === false);
const lateFetch = { cityId: 'shanghai', snapshot: weatherSnap, fetchedAt: new Date(2026, 11, 30, 23, 50, 0).toISOString() };
check('超时、跨日、缺失时间或异常未来时间都会重新获取天气', E.isWeatherFresh(freshBase, new Date(2026, 11, 31, 9, 31, 0)) === false && E.isWeatherFresh(freshBase, new Date(2026, 11, 31, 23, 59, 0)) === false && E.isWeatherFresh(lateFetch, new Date(2026, 11, 31, 0, 5, 0)) === false && E.isWeatherFresh({ cityId: 'shanghai', snapshot: weatherSnap, fetchedAt: '' }, fetchAt) === false && E.isWeatherFresh({ cityId: 'shanghai', snapshot: null, fetchedAt: fetchAt.toISOString() }, fetchAt) === false && E.isWeatherFresh(freshBase, new Date(2026, 11, 31, 8, 54, 0)) === false);

/* ---------- 输入容错 ---------- */
const weird = E.generateDaily({ goal: 'not-real', level: 'x', place: 'moon', frequency: 99, duration: 7, focus: [], weight: 'abc' }, null, 'bad-date', 99);
const normalized = E.normalizeProfile({ goal: 'not-real', level: 'x', place: 'moon', frequency: 99, duration: 7, focus: [], weight: 'abc' });
check('异常档案会回退到安全默认值', normalized.goal === 'fatloss' && normalized.level === 'beginner' && normalized.place === 'home' && normalized.frequency === 4 && normalized.duration === 20 && normalized.focus[0] === '全身' && normalized.weight === 62);
check('异常档案仍可生成计划', weird.timeline.length > 0 && weird.totalSec > 0);
const dateKey = E.toDateKey(new Date(2026, 0, 5));
check('日期键格式正确', dateKey === '2026-01-05');
check('周一索引正确', E.mondayIndex(new Date(2026, 11, 30)) === 2 && E.mondayIndex(new Date(2027, 0, 3)) === 6);

/* ---------- 静态资源一致性 ---------- */
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
check('index.html 加载了数据、引擎与应用脚本', html.includes('assets/data.js') && html.includes('assets/engine.js') && html.includes('assets/app.js') && html.includes('assets/styles.css'));
const appJs = fs.readFileSync(path.join(root, 'assets', 'app.js'), 'utf8');
const usedIcons = new Set();
for (const src of [JSON.stringify(EX), JSON.stringify(D.GOALS), JSON.stringify(D.TIPS)]) {
  for (const m of src.matchAll(/"icon":"([a-zA-Z]+)"/g)) usedIcons.add(m[1]);
}
const missingIcons = [...usedIcons].filter((name) => !new RegExp(`\\b${name}:\\s*'`).test(appJs));
check('数据中用到的图标均已在 app.js 中定义', missingIcons.length === 0, missingIcons.join(','));
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
check('Service Worker 预缓存了全部核心资源', ['index.html', 'styles.css', 'data.js', 'engine.js', 'app.js', 'manifest.webmanifest'].every((f) => sw.includes(f)));
check('每个动作都有本地指导视频与海报', exerciseIds.every((id) => {
  const video = path.join(root, 'assets', 'videos', id + '.mp4');
  const poster = path.join(root, 'assets', 'videos', 'posters', id + '.jpg');
  return fs.existsSync(video) && fs.statSync(video).size > 20000 && fs.existsSync(poster) && fs.statSync(poster).size > 8000;
}));
const videoFiles = fs.readdirSync(path.join(root, 'assets', 'videos')).filter((name) => name.endsWith('.mp4'));
check('视频文件与动作库一一对应', videoFiles.length === exerciseIds.length && exerciseIds.every((id) => videoFiles.includes(id + '.mp4')), `${videoFiles.length} vs ${exerciseIds.length}`);
check('Service Worker 预缓存全部动作视频与海报', exerciseIds.every((id) => sw.includes(`'${id}'`)) && sw.includes("'./assets/videos/' + id + '.mp4'") && sw.includes("'./assets/videos/posters/' + id + '.jpg'"));
check('每个动作都有本地语音讲解 MP3', exerciseIds.every((id) => {
  const audio = path.join(root, 'assets', 'audio', id + '.mp3');
  return fs.existsSync(audio) && fs.statSync(audio).size > 20000;
}));
const audioFiles = fs.existsSync(path.join(root, 'assets', 'audio'))
  ? fs.readdirSync(path.join(root, 'assets', 'audio')).filter((name) => name.endsWith('.mp3'))
  : [];
check('语音讲解文件与动作库一一对应', audioFiles.length === exerciseIds.length && exerciseIds.every((id) => audioFiles.includes(id + '.mp3')), `${audioFiles.length} vs ${exerciseIds.length}`);
check('Service Worker 预缓存全部语音讲解并支持失败重试', sw.includes('AUDIO_FILES') && sw.includes("'./assets/audio/' + id + '.mp3'") && /precacheFiles\(cache,\s*AUDIO_FILES/.test(sw) && /precacheFiles\(cache,\s*MEDIA_FILES/.test(sw) && sw.includes("result.status === 'rejected'") && sw.includes('cacheFullMedia'));
check('应用包含 Open-Meteo 实时天气接口与来源声明', appJs.includes('api.open-meteo.com') && appJs.includes('Open-Meteo') && appJs.includes('current=temperature_2m') && appJs.includes('precipitation_probability_max') && appJs.includes('timezone=auto'));
check('城市天气请求携带所选城市的经纬度', appJs.includes("encodeURIComponent(city.lat)") && appJs.includes("encodeURIComponent(city.lon)") && appJs.includes('function weatherApiUrl'));
const packageMeta = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const appVersion = (appJs.match(/APP_VERSION = '([^']+)'/) || [])[1] || '';
check('应用、Service Worker 与包版本保持一致', !!appVersion && appVersion === packageMeta.version && sw.includes('dongke-shell-v' + appVersion) && sw.includes("const CACHE_NAME = 'dongke-shell-v" + appVersion + "'"), `${appVersion} / ${packageMeta.version}`);

console.log(`通过 ${results.length} 项引擎与内容测试（其中组合计划 ${generated} 份）`);
fs.writeFileSync(path.join(root, 'tests', 'engine-result.json'), JSON.stringify({ passed: results.length, generated, at: new Date().toISOString() }, null, 2));
