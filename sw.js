// 오프라인 실행용 서비스워커. 게임 파일을 고치면 VERSION도 바꿔야 새 버전이 배포됩니다.
const VERSION = 'v110-boss80';
const PREFIX = 'ggulhole-', CACHE = PREFIX + VERSION;
const FILES = ['./', './index.html', './manifest.webmanifest', './2026-12-25-three.min.js', './2026-12-25-logic.js', './2026-12-25-models.js', './2026-12-25-game.js',
  './fonts/jua-korean-400-normal.woff2', './fonts/jua-latin-400-normal.woff2',
  './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
// github.io 주소는 다른 프로젝트와 함께 쓰므로 이 게임의 옛 캐시만 지움
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
