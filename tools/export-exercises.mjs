/* 把 assets/data.js 中的动作数据导出为视频生成脚本所需的 JSON。
 * 运行：node tools/export-exercises.mjs
 * 输出：.tmp-video/exercises.json（临时文件，不随应用发布）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await import('../assets/data.js');
const exercises = globalThis.DK_DATA.EXERCISES;
const exported = {};
for (const [id, ex] of Object.entries(exercises)) {
  exported[id] = {
    name: ex.name,
    en: ex.en,
    category: ex.category,
    intensity: ex.intensity,
    steps: ex.steps,
    cue: ex.cue,
    equipment: ex.equipment,
    focus: ex.focus
  };
}
const outDir = path.join(root, '.tmp-video');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'exercises.json'), JSON.stringify(exported, null, 2) + '\n', 'utf8');
console.log(`已导出 ${Object.keys(exported).length} 个动作到 .tmp-video/exercises.json`);
