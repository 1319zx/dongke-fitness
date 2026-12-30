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

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => caches.open(CACHE_NAME))
      .then((cache) => cache.addAll(MEDIA_FILES).catch(() => {}))
      .then(() => caches.open(CACHE_NAME))
      .then((cache) => cache.addAll(AUDIO_FILES).catch(() => {}))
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
