/* 动刻 DONGKE · Service Worker
 * 对应用外壳采用网络优先、缓存兜底策略：在线时总能拿到最新版本，离线时仍可打开与训练。
 */
const CACHE_NAME = 'dongke-shell-v1.4.0';
const VIDEO_IDS = [
  'arm_swings', 'band_row', 'band_walk', 'bird_dog', 'bodyweight_squat', 'burpee', 'cat_cow', 'chest_opener',
  'child_pose', 'cobra', 'dead_bug', 'down_dog', 'dumbbell_deadlift', 'dumbbell_fly', 'dumbbell_press', 'dumbbell_row',
  'dumbbell_squat', 'figure_four', 'glute_bridge', 'high_knees', 'hip_circles', 'hip_flexor_stretch', 'jog_in_place', 'jump_rope',
  'jump_squat', 'jumping_jack', 'knee_pushup', 'leg_press', 'leg_swings', 'lunge', 'machine_row', 'march_in_place',
  'mountain_climbers', 'neck_stretch', 'plank', 'pushup', 'quad_stretch', 'russian_twist', 'shadow_boxing', 'shoulder_circles',
  'side_bend', 'side_plank', 'skater', 'supine_twist', 'treadmill_incline', 'wall_sit'
];
const SHELL_FILES = [
  './',
  './index.html',
  './assets/styles.css',
  './assets/data.js',
  './assets/engine.js',
  './assets/app.js',
  './assets/manifest.webmanifest',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
];
const MEDIA_FILES = VIDEO_IDS.reduce((files, id) => {
  files.push('./assets/videos/' + id + '.mp4', './assets/videos/posters/' + id + '.jpg');
  return files;
}, []);
const AUDIO_FILES = VIDEO_IDS.map((id) => './assets/audio/' + id + '.mp3');

/* 小批量逐文件预缓存：单个文件失败不会让整批（尤其是 46 段语音）全部落空。
 * 每批最多 8 个并发请求，失败的文件在队列末尾重试一次。 */
async function precacheFiles(cache, files, label) {
  const batchSize = 8;
  const failed = [];
  for (let i = 0; i < files.length; i += batchSize) {
    const batch = files.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map((file) => cache.add(file)));
    results.forEach((result, index) => {
      if (result.status === 'rejected') failed.push(batch[index]);
    });
  }
  if (failed.length) {
    const retry = await Promise.allSettled(failed.map((file) => cache.add(file)));
    const stillFailed = [];
    retry.forEach((result, index) => {
      if (result.status === 'rejected') stillFailed.push(failed[index]);
    });
    if (stillFailed.length) {
      console.warn('[dongke sw] 仍有 ' + stillFailed.length + ' 个 ' + label + ' 文件未能预缓存，将在实际播放 / 观看时按需缓存');
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(SHELL_FILES);
        await precacheFiles(cache, MEDIA_FILES, '视频 / 海报');
        await precacheFiles(cache, AUDIO_FILES, '语音');
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

/* 若某段音频 / 视频在安装阶段未成功预缓存，首次以 Range 请求播放时，
 * 后台补抓一份完整文件存入缓存，后续离线也能直接使用。 */
async function cacheFullMedia(request) {
  try {
    const cache = await caches.open(CACHE_NAME);
    const fullRequest = new Request(request.url, { method: 'GET' });
    if (await cache.match(fullRequest)) return;
    const full = await fetch(fullRequest);
    if (full && full.status === 200) await cache.put(fullRequest, full);
  } catch (err) {
    /* 离线或网络波动时忽略，不影响当前播放尝试 */
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && !request.headers.has('range')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        if (response && response.status === 206 && request.headers.has('range') && /\/assets\/(audio|videos)\//.test(url.pathname)) {
          event.waitUntil(cacheFullMedia(request));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
        }
        return new Response('离线状态下暂时无法加载该资源，请联网后重试。', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })
  );
});
