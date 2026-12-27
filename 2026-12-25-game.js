(function () {
'use strict';
const L = window.Logic, T = window.THREE, Md = window.Models, $ = i => document.getElementById(i), { KINDS, clamp } = L;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ── 저장 ── */
const KEY = 'gulkkeok-save-1';
const S = { stars: [], coins: 150, boost: { time: 3, magnet: 3, giant: 3, freeze: 3 }, up: { size: 0, time: 0, speed: 0, power: 0 }, skin: 'basic', skins: ['basic'], streak: 0, bestStreak: 0, endless: 0, endlessWave: 0, battleWins: 0, kills: 0, eaten: 0, bosses: 0, maxCombo: 0, claimed: [], daily: '', dailyRun: 0, dailyTotal: 0, snd: true, mus: true, shadow: true };
try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k in S) if (k in o) S[k] = S[k] && typeof S[k] === 'object' && !Array.isArray(S[k]) ? Object.assign(S[k], o[k]) : o[k]; } catch (e) { /* 저장소를 못 쓰는 환경 */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 무시 */ } };
const dayStr = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const LV = L.LEVELS; // 전체 레벨 수(80). 예전 저장(40개 클리어)은 그대로 41번이 열림
const reached = () => { let i = 0; while (i < LV && S.stars[i]) i++; return i; };
const starSum = () => S.stars.reduce((a, b) => a + (b || 0), 0);

/* ── 자료 ── */
const IC = {
  coin: '<circle cx="12" cy="12" r="10"/><path d="M12 6.5l1.7 3.5 3.8.5-2.8 2.7.7 3.8L12 15.200l-3.400 1.800.7-3.800-2.800-2.700 3.800-.5z" style="fill:var(--cs,#fff)"/>',
  star: '<path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18.100l-6.500 3.500 1.300-7.300L1.500 9.200l7.300-1z"/>',
  gear: '<path d="M10 1h4l.6 3 2 .9L19.300 3.200l2 2.800-1.700 2.500.4 2 2.900 1v2.600l-3 1-.8 1.900 1.500 2.700-2.500 2.200-2.600-1.500-2 .7L12.500 23h-3l-.9-3-2-.8-2.700 1.400-2-2.500 1.500-2.600-.6-1.900L0 12.500V9.700l3-.8.8-2L2.300 4.200 4.900 2.300l2.500 1.600L9.300 3z"/><circle cx="11.800" cy="11.600" r="3.700" fill="#fffdf8"/>',
  play: '<path d="M6 3.200c0-1.400 1.400-2.200 2.600-1.500l12 7.900c1.200.8 1.200 2.500 0 3.300l-12 8.300C7.400 22 6 21.200 6 19.800z"/>',
  pause: '<rect x="4" y="3" width="6" height="18" rx="2"/><rect x="14" y="3" width="6" height="18" rx="2"/>',
  back: '<path d="M14.500 3.500a2 2 0 012.900 2.900L11.800 12l5.600 5.600a2 2 0 01-2.900 2.900l-7-7a2 2 0 010-2.900z"/>',
  map: '<path d="M2 5l6-2.500 8 2.500 6-2.500V19l-6 2.500L8 19l-6 2.500z"/><path d="M8 3v16M16 5v16" stroke="#fffdf8" stroke-width="1.800"/>',
  swords: '<path d="M3 2l4 .5L17.500 14l2-2 1.500 1.500-2.500 2.500 3.500 3.500-2 2-3.500-3.500-2.500 2.500-1.500-1.500 2-2L3 6.500zM21 2l-4 .5-3.700 4 3 3.200L20.500 6zM10 13.200l-3-3.100-.5 4-2-2L3 13.500 5.500 16 2 19.500l2 2L7.500 18l2.500 2.500 1.500-1.500-2-2z"/>',
  loop: '<path d="M6.800 6.500C10 6.500 13 13.700 17.200 13.700a2.200 2.200 0 000-4.400c-1.200 0-2.300.8-3.300 1.900l-2.100-2.600c1.500-1.500 3.300-2.700 5.400-2.700a5.600 5.600 0 010 11.200C11.500 17.100 9 9.900 6.800 9.900a2.200 2.200 0 000 4.400c1.200 0 2.300-.8 3.300-2l2 2.700c-1.500 1.500-3.200 2.700-5.300 2.700a5.600 5.600 0 010-11.200z"/>',
  cal: '<path d="M6 1.500h3V4h6V1.500h3V4h2a2 2 0 012 2v14a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2h2z"/><path d="M5 9h14v10H5z" fill="#fffdf8"/><path d="M8 13.500l3 3 5-5" stroke="currentColor" stroke-width="2.500" fill="none"/>',
  bag: '<path d="M7 8V6.500a5 5 0 0110 0V8h3l1.300 12.200a2 2 0 01-2 2.300H4.700a2 2 0 01-2-2.300L4 8zm2.500 0h5V6.500a2.500 2.500 0 00-5 0z"/>',
  cup: '<path d="M6 2h12v2h4c0 5-1.500 8-5 8.500A6 6 0 0113.500 15v3H17v3.500H7V18h3.500v-3A6 6 0 017 12.500C3.500 12 2 9 2 4h4zm0 4.500H4.600c.3 1.700.9 2.800 1.900 3.300zm12 0L17.500 9.800c1-.5 1.600-1.600 1.900-3.300z"/>',
  lock: '<path d="M6 10V7.500a6 6 0 0112 0V10h1a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8a2 2 0 012-2zm3 0h6V7.500a3 3 0 00-6 0z"/>',
  time: '<path d="M9 0h6v2.500h-1.500v1.600a9.500 9.500 0 11-3 0V2.500H9z"/><path d="M12 8v5.500l3.500 2" stroke="#2f7bf0" stroke-width="2.600" fill="none" stroke-linecap="round"/>',
  magnet: '<path d="M2 3h6.500v9a3.500 3.500 0 007 0V3H22v9a10 10 0 01-20 0z"/><path d="M2 3h6.500v4H2zM15.500 3H22v4h-6.500z" fill="#ffe0e8"/>',
  giant: '<path d="M14 2h8v8l-3-3-4.500 4.500-2-2L17 5zM10 22H2v-8l3 3 4.500-4.500 2 2L7 19z"/>',
  freeze: '<path d="M12 1v22M2.500 6.500l19 11M21.500 6.500l-19 11M8.500 2.500L12 6l3.500-3.500M8.500 21.500L12 18l3.500 3.500M2.500 11l4.500-2-1-5M21.500 13L17 15l1 5M21.500 11L17 9l1-5M2.500 13L7 15l-1 5" stroke="currentColor" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  speed: '<path d="M14 1L4 13.500h6.500L8.500 23 20 9.500h-7z"/>',
  power: '<circle cx="10" cy="14" r="8.500"/><path d="M15 7l3-3.500M20 7l2.500-.5M17.500 2.500L18 0" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  heart: '<path d="M12 21.500C4 15.500 1.500 12 1.500 8A5.500 5.500 0 0112 5.500 5.500 5.500 0 0122.500 8c0 4-2.500 7.500-10.500 13.500z"/>',
  fire: '<path d="M13 1c1 5 7 7.500 7 14a8 8 0 01-16 0c0-3 1.500-5 3-6.500.3 2 1 3 2 3.500C9 7.500 10 3.500 13 1z"/>'
};
const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const BOOST = { time: { n: '시간 추가', d: '제한 시간 15초 추가', c: '#2f7bf0', p: 40 }, magnet: { n: '자석', d: '8초 동안 주변 물건을 끌어당겨요', c: '#f0386b', p: 50 }, giant: { n: '거대화', d: '8초 동안 구멍이 1.45배 커져요', c: '#19a870', p: 60 }, freeze: { n: '얼리기', d: '8초 동안 시간, 물건, 보스가 멈춰요', c: '#25a9d9', p: 50 } };
const UP = { size: { n: '시작 크기', d: '더 큰 구멍으로 시작', c: '#19a870', i: 'giant' }, time: { n: '시간', d: '레벨마다 2초 추가', c: '#2f7bf0', i: 'time' }, speed: { n: '속도', d: '구멍이 더 빨라짐', c: '#f08a1c', i: 'speed' }, power: { n: '화력', d: '보스에게 주는 피해 증가', c: '#f0386b', i: 'power' } };
const upCost = l => Math.round(50 * Math.pow(l + 1, 1.35) / 10) * 10;
const SKINS = [
  { id: 'basic', n: '기본', c: ['#33204f'], in: '#6a45b0' }, { id: 'donut', n: '도넛', c: ['#ff77ae', '#ffa3c9'], in: '#d99146', p: 200 },
  { id: 'cat', n: '고양이', c: ['#ff9d3c', '#ffb866'], in: '#f27f9d', d: 'cat', p: 400 }, { id: 'candy', n: '박하사탕', c: ['#fff', '#ee3340'], in: '#ffb3c0', p: 500 },
  { id: 'melon', n: '수박', c: ['#1f8a45', '#1f8a45', '#7fdc73'], in: '#f0384f', p: 600 }, { id: 'rainbow', n: '무지개', c: ['#ee3340', '#ff8a24', '#ffcf2e', '#3cc15c', '#2f7bf0', '#8a4fe0'], in: '#fff', p: 900 },
  { id: 'flower', n: '꽃', c: ['#ffcf2e'], in: '#a86b1c', d: 'petal', q: ['별 30개 모으기', () => starSum() >= 30] },
  { id: 'shark', n: '상어', c: ['#5e87ad', '#7ba4c9'], in: '#d64863', d: 'teeth', q: ['대결 5번 우승', () => S.battleWins >= 5] },
  { id: 'king', n: '왕관', c: ['#ffcf2e', '#ffb400'], in: '#c21d4e', d: 'crown', q: ['보스 4명 모두 격파', () => [9, 19, 29, 39].every(i => S.stars[i])] },
  { id: 'fire', n: '불꽃', c: ['#ff5a1f', '#ffb300'], in: '#ffe14d', d: 'fire', q: ['7연승 달성', () => S.bestStreak >= 7] },
  { id: 'galaxy', n: '은하', c: ['#4b2bd6', '#c04bff', '#33c7ff'], in: '#7f5cff', q: ['무한 모드 10단계', () => S.endlessWave >= 10] },
  { id: 'gold', n: '순금', c: ['#ffe27a', '#e8a80c'], in: '#fff3b8', d: 'crown', q: ['별 100개 모으기', () => starSum() >= 100] }];
const ACH = [['first', '첫 꿀꺽', '레벨 1 클리어', 1, () => reached(), 50], ['eat1', '먹보', '물건 500개 삼키기', 500, () => S.eaten, 80], ['eat2', '대식가', '물건 5,000개 삼키기', 5000, () => S.eaten, 300], ['combo', '쉴 틈 없이', '40콤보 달성', 40, () => S.maxCombo, 120], ['streak', '연승 행진', '5연승 달성', 5, () => S.bestStreak, 150], ['boss', '보스 사냥꾼', '보스 4번 격파', 4, () => S.bosses, 250], ['battle', '골목대장', '대결 3번 우승', 3, () => S.battleWins, 200], ['kill', '포식자', '라이벌 30번 삼키기', 30, () => S.kills, 200], ['wave', '끝없는 식욕', '무한 모드 8단계', 8, () => S.endlessWave, 200], ['daily', '개근상', '오늘의 도전 7번 완료', 7, () => S.dailyTotal, 300], ['star', '별 수집가', '별 60개 모으기', 60, starSum, 300], ['all', '꿀꺽 마스터', '40레벨 모두 클리어', 40, reached, 1000], ['boss8', '보스 정복자', '보스 8번 격파', 8, () => S.bosses, 600], ['all2', '꿀꼭 전설', '80레벨 모두 클리어', 80, reached, 3000]];
const THEME = [
  { bg: '#ff7d95', g1: '#ffd3dc', g2: '#ffc3d0', side: '#c9793a', wall: '#a8612d', ui: '#d9466a' }, { bg: '#41aee6', g1: '#9ad873', g2: '#8bcd64', side: '#8a5a38', wall: '#75798c', ui: '#23874a' },
  { bg: '#16b3c4', g1: '#ffe5a8', g2: '#fbd993', side: '#d9a45c', wall: '#8b5a34', ui: '#0d8696' }, { bg: '#33226e', g1: '#8c7be0', g2: '#7f6dd6', side: '#4b3b98', wall: '#3fd0d8', ui: '#5a43b8' },
  { bg: '#7fb8e6', g1: '#f2f8ff', g2: '#dfeaf7', side: '#9fb8d0', wall: '#6f8fb0', ui: '#3d7fc0' }, { bg: '#3f9e5a', g1: '#b5d98a', g2: '#a6cf7a', side: '#7a5a38', wall: '#6b5a40', ui: '#2f7a3e' },
  { bg: '#2e2448', g1: '#8a8499', g2: '#7d778c', side: '#4a4060', wall: '#3b3550', ui: '#5a4878' }, { bg: '#3a1a14', g1: '#5a4650', g2: '#4d3b44', side: '#3b2a2a', wall: '#2a2025', ui: '#b8321f' }];
const RIVAL = ['#ee3340', '#2f7bf0', '#19a870', '#f08a1c', '#d13fc0'];

/* ── 소리 ── */
let ac, master, musicT = 0, note = 0;
const audio = () => { if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } catch (e) { ac = null; } };
const tone = (f, f2, d, v, type = 'sine', at = 0) => { if (!ac || ac.state !== 'running') return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .02); };
const PEN = [0, 2, 4, 7, 9]; const deg = i => Math.pow(2, (PEN[i % 5] + 12 * Math.floor(i / 5)) / 12);
const sfx = (n, a = 0) => { if (!S.snd) return; ({
  eat: () => { const f = 300 * deg(Math.min(a, 14)); tone(f * 1.5, f * .7, .13, .35); tone(f * 2, f * 2.1, .07, .12, 'triangle', .03); }, grow: () => [0, 2, 4].forEach((q, i) => tone(400 * deg(q), 420 * deg(q), .16, .2, 'triangle', i * .06)),
  bad: () => { tone(220, 90, .3, .35, 'square'); }, bomb: () => { tone(160, 35, .5, .7, 'sawtooth'); tone(90, 30, .6, .7); }, tap: () => tone(620, 760, .06, .2, 'triangle'), goal: () => [0, 2, 3, 5].forEach((q, i) => tone(520 * deg(q), 520 * deg(q), .2, .2, 'triangle', i * .07)),
  win: () => [0, 2, 3, 5, 7, 8, 10].forEach((q, i) => tone(392 * deg(q), 392 * deg(q), .35, .22, 'triangle', i * .1)), lose: () => [5, 3, 1, 0].forEach((q, i) => tone(260 * deg(q), 240 * deg(q), .3, .25, 'triangle', i * .16)),
  boost: () => { tone(300, 1200, .3, .25, 'triangle'); }, warn: () => tone(880, 700, .16, .16, 'square'), shot: () => tone(500, 180, .1, .2, 'square'), tick: () => tone(1000, 1000, .05, .15, 'square') })[n](); };
const TUNE = [0, 2, 4, 2, 5, 4, 2, -1, 1, 3, 5, 3, 6, 5, 3, -1, 0, 2, 4, 5, 7, 5, 4, -1, 6, 5, 3, 1, 2, 1, 0, -1], BASS = [0, 3, 0, 4];
const music = dt => { if (!ac || !S.mus || document.hidden) return; musicT -= dt; if (musicT > 0) return; musicT = W && W.time < 10 && mode === 'play' ? .15 : .2; const root = [262, 294, 247, 220, 277, 233, 208, 196][theme] || 262, q = TUNE[note % 32]; if (q >= 0) tone(root * deg(q), root * deg(q), .22, .055, 'triangle'); if (note % 4 === 0) tone(root / 2 * deg(BASS[(note >> 3) % 4]), root / 2 * deg(BASS[(note >> 3) % 4]), .4, .09); note++; };

/* ── 3D 화면 ── */
let ren; try { ren = new T.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { $('lm').textContent = '이 기기에서는 3D 화면(WebGL)을 켤 수 없어요.'; return; }
const mat = new T.MeshLambertMaterial({ vertexColors: true }), thumbs = {}, V = new T.Vector3(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E3 = new T.Euler(), P3 = new T.Vector3(), S3 = new T.Vector3(), CO = new T.Color();
const lights = sc => { sc.add(new T.HemisphereLight('#ffffff', '#c9a9c9', 1.75)); const d = new T.DirectionalLight('#fff4e0', 2.3); sc.add(d, d.target); return d; };
(function thumb() {
  const sc = new T.Scene(), d = lights(sc), c = new T.PerspectiveCamera(28, 1, .1, 60); d.position.set(3, 6, 4); ren.setPixelRatio(1); ren.setSize(132, 132, false); ren.setClearColor(0, 0);
  for (const k in KINDS) { const g = Md.get(k), m = new T.Mesh(g, mat); g.computeBoundingSphere(); const b = g.boundingSphere; m.rotation.y = -.7; b.center.applyAxisAngle(new T.Vector3(0, 1, 0), -.7); const q = b.radius * 4.15; c.position.set(b.center.x, b.center.y + q * .45, b.center.z + q * .9); c.lookAt(b.center); sc.add(m); ren.render(sc, c); thumbs[k] = ren.domElement.toDataURL(); sc.remove(m); }
})();
ren.shadowMap.enabled = S.shadow; ren.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), sun = lights(scene), cam = new T.PerspectiveCamera(38, 1, 1, 160);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.002; sun.shadow.normalBias = .04;
const uH = { value: Array.from({ length: 8 }, () => new T.Vector3(0, 0, 0)) };
const groundMat = new T.MeshLambertMaterial();
groundMat.onBeforeCompile = s => { // 구멍 자리의 바닥을 뚫어 보이게 함
  s.uniforms.uH = uH; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=(modelMatrix*vec4(position,1.)).xz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;uniform vec3 uH[8];').replace('void main() {', 'void main() {\nfor(int i=0;i<8;i++){if(distance(vG,uH[i].xy)<uH[i].z)discard;}');
};
function groundTex(t, w, d) {
  const c = document.createElement('canvas'), H = THEME[t], n = 1024; c.width = n; c.height = n; const x = c.getContext('2d'), u = n / (w * 2), v = n / (d * 2), R = L.rng(t + 3);
  x.fillStyle = H.g1; x.fillRect(0, 0, n, n); x.fillStyle = H.g2;
  if (t === 0 || t === 1 || t === 5 || t === 6) { for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) if ((i + j) % 2) x.fillRect(i * 2 * u, j * 2 * v, 2 * u, 2 * v); }
  if (t === 1) { x.fillStyle = '#6d7285'; const a = 1.5; x.fillRect((w - a) * u, 0, a * 2 * u, n); x.fillRect(0, (d - a) * v, n, a * 2 * v); x.fillStyle = '#fff'; for (let i = 0; i < d * 2; i += 2) if (Math.abs(i - d) > 2) x.fillRect((w - .07) * u, i * v, .14 * u, v); for (let i = 0; i < w * 2; i += 2) if (Math.abs(i - w) > 2) x.fillRect(i * u, (d - .07) * v, u, .14 * v); }
  if (t === 2) { x.strokeStyle = H.g2; x.lineWidth = .28 * v; for (let j = 1; j < d * 2; j += 1.5) { x.beginPath(); for (let i = 0; i <= n; i += 16) x.lineTo(i, j * v + Math.sin(i / 55 + j) * .22 * v); x.stroke(); } }
  if (t === 7) { x.strokeStyle = '#ff5a1f'; x.lineWidth = .14 * u; for (let i = 0; i < 26; i++) { let px = R() * n, py = R() * n; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (R() - .5) * 3 * u; py += (R() - .5) * 3 * v; x.lineTo(px, py); } x.stroke(); } }
  if (t === 3 || t === 4 || t === 7) for (let i = 0; i < 60; i++) { const r = .25 + R() * 1.1; x.fillStyle = H.g2; x.beginPath(); x.ellipse(R() * n, R() * n, r * u, r * v, 0, 0, 7); x.fill(); }
  x.strokeStyle = '#ffffffb0'; x.lineWidth = 12; x.strokeRect(6, 6, n - 12, n - 12);
  const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 4; return q;
}
/* 구멍 모양 */
const wellGeo = new T.CylinderGeometry(1, 1, 8, 40, 6, true), discGeo = new T.CircleGeometry(1, 40);
function holeMesh(sk) {
  const g = new T.Group(), wg = wellGeo.clone(), n = wg.attributes.position.count, c = new Float32Array(n * 3), a = new T.Color(sk.in), b = new T.Color('#0c0518');
  for (let i = 0; i < n; i++) { const f = clamp((4 - wg.attributes.position.getY(i)) / 4, 0, 1); CO.copy(a).lerp(b, Math.pow(f, .55)).toArray(c, i * 3); }
  wg.setAttribute('color', new T.BufferAttribute(c, 3)); const well = new T.Mesh(wg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })); well.position.y = -4; g.add(well);
  const fl = new T.Mesh(discGeo, new T.MeshBasicMaterial({ color: '#0c0518' })); fl.rotation.x = -Math.PI / 2; fl.position.y = -7.9; g.add(fl);
  const seg = sk.c.length * (sk.c.length > 3 ? 2 : 6), deco = new T.Group(); g.userData.deco = deco; g.add(deco);
  for (let i = 0; i < seg; i++) { const r = new T.Mesh(new T.RingGeometry(.985, 1.15, Math.ceil(60 / seg), 1, i / seg * 6.2832, 6.2832 / seg + .002), new T.MeshBasicMaterial({ color: sk.c[i % sk.c.length] })); r.rotation.x = -Math.PI / 2; r.position.y = .03; deco.add(r); }
  const add = l => { const m = new T.Mesh(Md.merge(l), mat); m.castShadow = true; deco.add(m); return m; }, cone = (r, h, c, x, y, z, rx = 0, rz = 0, n = 4) => Md.part(new T.ConeGeometry(r, h, n), c, x, y, z, rx, 0, rz), around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 6.283)).flat();
  if (sk.d === 'cat') { deco.userData.still = true; add([-1, 1].flatMap(s => [cone(.38, .85, '#ff9d3c', s * .74, .36, -.86, 0, -s * .2), cone(.22, .58, '#ffc3d2', s * .74, .32, -.72, 0, -s * .2)])); }
  if (sk.d === 'petal') add(around(9, a => Md.part(new T.SphereGeometry(.27, 10, 6), '#ff8fbf', Math.cos(a) * 1.27, .05, Math.sin(a) * 1.27, 0, -a, 0, [1.1, .25, .9])));
  if (sk.d === 'teeth') add(around(14, a => Md.part(new T.ConeGeometry(.1, .3, 4), '#fff', Math.cos(a) * .93, .04, Math.sin(a) * .93, Math.PI / 2, 0, a + Math.PI / 2 - Math.PI)));
  if (sk.d === 'crown') add(around(8, a => [cone(.14, .42, '#ffd84a', Math.cos(a) * 1.1, .22, Math.sin(a) * 1.1), Md.part(new T.SphereGeometry(.07, 8, 6), '#ee3340', Math.cos(a) * 1.1, .46, Math.sin(a) * 1.1)]));
  if (sk.d === 'fire') add(around(12, a => cone(.15, .3 + (Math.sin(a * 5) + 1) * .16, Math.sin(a * 6) > 0 ? '#ffb300' : '#ff5a1f', Math.cos(a) * 1.12, .18, Math.sin(a) * 1.12, 0, 0, 5)));
  return g;
}
let W = null, theme = 0, mode = 'home', stage = null, inst = {}, holes = [], marks, warn, wring, lanes, laneO, balls, shotM, boss = null, bf = null, shake = 0, cx = 0, cz = 0, cd = 15, tags = [], after = 0, reviveUsed = false, lowT = 99;
const parts = Array.from({ length: 130 }, () => ({ l: 0 })); let pi = 0;
const pMesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), 130); pMesh.frustumCulled = false; scene.add(pMesh);
for (let i = 0; i < 130; i++) { pMesh.setColorAt(i, CO.set('#fff')); pMesh.setMatrixAt(i, M4.makeScale(0, 0, 0)); }
const burst = (x, y, z, n, c, p = 5) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = parts[pi], v = p * (.4 + Math.random() * .6); Object.assign(q, { l: .7, x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: p * (.6 + Math.random() * .7), s: .1 + Math.random() * .14 }); pMesh.setColorAt(pi, CO.set(c[i % c.length])); pi = (pi + 1) % 130; } pMesh.instanceColor.needsUpdate = true; };
function dispose(o) { o.traverse(m => { if (m.isInstancedMesh) m.dispose(); if (m.userData.own) { m.geometry.dispose(); } }); }
function build(spec, up) {
  W = new L.World(spec, up); theme = spec.theme; const H = THEME[theme]; if (stage) { scene.remove(stage); dispose(stage); if (groundMat.map) groundMat.map.dispose(); } stage = new T.Group(); scene.add(stage);
  document.body.style.background = H.bg; document.documentElement.style.setProperty('--bg', H.bg);
  groundMat.map = groundTex(theme, W.w, W.d); groundMat.needsUpdate = true;
  const own = (g, m) => { const q = new T.Mesh(g, m); q.userData.own = true; stage.add(q); return q; };
  const gr = own(new T.PlaneGeometry(W.w * 2, W.d * 2), groundMat); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true;
  const sm = new T.MeshLambertMaterial({ color: H.side }), tr = own(new T.PlaneGeometry(W.w * 2, 14), sm); tr.position.set(0, -7, W.d);
  for (const s of [-1, 1]) { const q = own(new T.PlaneGeometry(W.d * 2, 14), sm); q.rotation.y = s * Math.PI / 2; q.position.set(s * W.w, -7, 0); }
  for (const b of W.walls) { const q = own(new T.BoxGeometry(b.hw * 2, 1.1, b.hd * 2), new T.MeshLambertMaterial({ color: H.wall })); q.position.set(b.x, .55, b.z); q.castShadow = q.receiveShadow = true; const c = own(new T.BoxGeometry(b.hw * 2 + .14, .18, b.hd * 2 + .14), new T.MeshLambertMaterial({ color: '#fff' })); c.position.set(b.x, 1.15, b.z); }
  inst = {}; const cnt = {}; for (const i of W.items) cnt[i.k] = (cnt[i.k] || 0) + 1; cnt.bomb = (cnt.bomb || 0) + 25;
  for (const k in cnt) { const m = new T.InstancedMesh(Md.get(k), mat, cnt[k] + 4); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = KINDS[k].t > 3; stage.add(m); inst[k] = m; }
  const ring = new T.RingGeometry(.92, 1.12, 24); ring.rotateX(-Math.PI / 2); marks = new T.InstancedMesh(ring, new T.MeshBasicMaterial({ transparent: true, opacity: .9 }), 200); marks.frustumCulled = false; marks.setColorAt(0, CO.set('#fff')); stage.add(marks);
  const im = (g, m, n) => { const q = new T.InstancedMesh(g, m, n); q.frustumCulled = false; q.count = 0; stage.add(q); return q; }, red = o => new T.MeshBasicMaterial({ color: '#f0102c', transparent: true, opacity: o, depthWrite: false });
  const dg = discGeo.clone(); dg.rotateX(-Math.PI / 2); warn = im(dg, red(.42), 30);
  const rg = new T.RingGeometry(.9, 1, 32); rg.rotateX(-Math.PI / 2); wring = im(rg, red(.9), 30);
  const lg = new T.PlaneGeometry(1, 1); lg.rotateX(-Math.PI / 2); lg.translate(.5, 0, 0); lanes = im(lg, red(.45), 8); laneO = im(lg, red(.2), 8);
  balls = im(new T.SphereGeometry(.5, 12, 8), new T.MeshLambertMaterial({ color: '#ff5a1f' }), 40);
  shotM = im(new T.SphereGeometry(.35, 10, 7), new T.MeshLambertMaterial({ color: '#ffe14d' }), 40);
  boss = null; bf = null; if (W.boss && mode !== 'home') { boss = new T.Mesh(Md.get('boss' + theme), mat); boss.scale.setScalar(1.1); boss.position.set(W.boss.x, 0, W.boss.z); boss.castShadow = true; stage.add(boss); }
  for (const h of holes) scene.remove(h); const my = SKINS.find(s => s.id === S.skin) || SKINS[0];
  holes = W.holes.map((h, i) => { const m = holeMesh(i ? { c: [RIVAL[(i - 1) % 5]], in: RIVAL[(i - 1) % 5] } : my); scene.add(m); return m; });
  tags.forEach(t => t.remove()); tags = W.holes.slice(1).map(h => { const e = document.createElement('div'); e.className = 'tag'; e.textContent = h.name; document.body.insertBefore(e, $('modal')); return e; });
  parts.forEach(p => { p.l = 0; }); cx = cz = 0; cd = 20; after = 0; reviveUsed = false; lowT = 99;
}
function resize() { const w = $('gl').clientWidth, h = $('gl').clientHeight; if (!w || !h) return; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); if (window.ResizeObserver) { const ro = new ResizeObserver(resize); ro.observe($('gl')); }
const put = (m, i, x, y, z, rx, ry, rz, sx, sy, sz) => m.setMatrixAt(i, M4.compose(P3.set(x, y, z), Q.setFromEuler(E3.set(rx, ry, rz)), S3.set(sx, sy, sz)));
function draw(dt) {
  const me = W.me, now = W.t, n = {}; for (const k in inst) n[k] = 0; let mk = 0; const gk = mode === 'home' ? [] : W.goalKinds();
  for (const i of W.items) {
    if (i.s === 2) continue; const m = inst[i.k]; if (!m || n[i.k] >= m.instanceMatrix.count) continue; let tx = i.tx, tz = i.tz, y = i.y;
    if (i.wob > .01) { const a = Math.sin(now * 30 + i.id) * .1 * i.wob; tx = Math.sin(i.wa) * i.wob * .14 + a * .4; tz = -Math.cos(i.wa) * i.wob * .14 + a; }
    if (i.k === 'bomb') y += Math.abs(Math.sin(now * 4 + i.id)) * .1; else if (i.mv) y += Math.abs(Math.sin(now * 9 + i.id)) * .06;
    put(m, n[i.k]++, i.x, y, i.z, tx, i.rot, tz, 1, 1, 1);
    if (i.s === 0 && i.y < .3 && mk < 200) { const f = i.k === W.spec.forbid && mode !== 'home', g = gk.includes(i.k); if (f || g || i.k === 'bomb') { const s = i.r * (1.05 + Math.sin(now * 5) * .06) + .08; put(marks, mk, i.x, .035, i.z, 0, 0, 0, s, 1, s); marks.setColorAt(mk++, CO.set(g ? '#ffe600' : '#f0102c')); } }
  }
  for (const k in inst) { inst[k].count = n[k]; inst[k].instanceMatrix.needsUpdate = true; } marks.count = mk; marks.instanceMatrix.needsUpdate = true; marks.instanceColor.needsUpdate = true;
  W.holes.forEach((h, i) => { const g = holes[i], r = h.dead ? 0 : h.R; uH.value[i].set(h.x, h.z, r); g.visible = r > 0; g.position.set(h.x, 0, h.z); g.scale.set(r, 1, r); const d = g.userData.deco; d.scale.y = Math.max(r, .01); if (!d.userData.still) d.rotation.y += dt * .8; });
  for (let i = W.holes.length; i < 8; i++) uH.value[i].z = 0;
  // 보스 공격 예고(빨간 원·길), 떨어지는 공, 내가 발사한 공
  let wi = 0, li = 0, bi = 0, si = 0; const BS = W.boss;
  for (const s of W.strikes) {
    const f = clamp(1 - s.t / s.T, 0, 1);
    if (s.lane) { if (li < 8) { put(laneO, li, s.x, .05, s.z, 0, -s.a, 0, s.len, 1, s.w * 2); put(lanes, li++, s.x, .06, s.z, 0, -s.a, 0, s.len, 1, s.w * 2 * (.25 + f * .75)); } continue; }
    if (wi < 30) { const q = s.r * (.25 + f * .75); put(warn, wi, s.x, .05, s.z, 0, 0, 0, q, 1, q); put(wring, wi++, s.x, .06, s.z, 0, 0, 0, s.r, 1, s.r); }
    if ((s.k === 'slam' || s.k === 'rain') && bi < 40 && s.t < 1) { const q = s.k === 'slam' ? 1.7 : 1.1; put(balls, bi++, s.x, s.t * 13 + .5, s.z, 0, 0, 0, q, q, q); }
  }
  if (BS) for (const s of W.shots) { if (si >= 40) break; const f = s.t, q = .7 + Math.min(1.3, s.dmg / 15); put(shotM, si++, s.x + (BS.x - s.x) * f, .4 + Math.sin(f * Math.PI) * 5 + f * 2.5, s.z + (BS.z - s.z) * f, 0, 0, 0, q, q, q); }
  warn.count = wring.count = wi; lanes.count = laneO.count = li; balls.count = bi; shotM.count = si;
  for (const m of [warn, wring, lanes, laneO, balls, shotM]) m.instanceMatrix.needsUpdate = true;
  parts.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy -= 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const s = Math.max(0, p.s * Math.min(1, p.l * 3)); put(pMesh, i, p.x, p.y, p.z, p.l * 9, p.l * 7, 0, s, s, s); } else put(pMesh, i, 0, -50, 0, 0, 0, 0, 0, 0, 0); }); pMesh.instanceMatrix.needsUpdate = true;
  if (boss && BS) {
    let sc = 1.1 * [1, 1.06, 1.12][BS.ph - 1]; if (BS.flash > 0) { BS.flash -= dt; sc *= 1.07; } if (BS.pull > 0) sc *= 1 + Math.sin(now * 22) * .03; if (BS.rest > 0) sc *= 1 + Math.sin(now * 30) * .04;
    if (bf) sc *= Math.max(0, 1 - Math.max(0, bf.t - .9) * 1.1);
    boss.scale.setScalar(Math.max(.001, sc)); boss.position.set(BS.x, Math.abs(Math.sin(now * 2.6)) * .25 + (BS.dash ? .4 : 0), BS.z); boss.rotation.set(0, -BS.face, bf ? Math.sin(bf.t * 40) * .12 : 0);
  }
  const a = cam.aspect, wide = a < .75 ? .75 / a : 1, k = 1 - Math.exp(-dt * 6); let tx = me.x, tz = me.z, td = (10.5 + me.R * 3.6) * Math.min(wide, 1.45), hi = .84;
  if (BS && mode !== 'home') { tx += (BS.x - me.x) * .3; tz += (BS.z - me.z) * .3; td *= 1.22; }
  if (bf) { tx = BS.x; tz = BS.z; td = 18 * Math.min(wide, 1.35); hi = .7; }
  cx += (tx - cx) * k; cz += (tz - cz) * k; cd += (td - cd) * k; shake = Math.max(0, shake - dt * 2.4); const sh = calm ? 0 : shake * .5, ox = (Math.random() - .5) * sh, oz = (Math.random() - .5) * sh;
  cam.position.set(cx + ox, cd * hi, cz + cd * .6 + oz); cam.lookAt(cx + ox, bf ? 1.5 : 0, cz + oz); sun.position.set(cx - 9, 22, cz + 7); sun.target.position.set(cx, 0, cz); const sc = sun.shadow.camera, e = Math.min(26, cd * .85); if (Math.abs(sc.right - e) > 1) { sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 60; sc.updateProjectionMatrix(); }
  ren.render(scene, cam);
  tags.forEach((t, i) => { const h = W.holes[i + 1]; const p = toScreen(h.x, .3, h.z - h.R); t.style.display = h.dead || mode === 'home' ? 'none' : ''; t.style.transform = `translate(${p[0]}px,${p[1] - 16}px) translate(-50%,-50%)`; });
}
const toScreen = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * $('gl').clientWidth, (1 - V.y) / 2 * $('gl').clientHeight]; };

/* ── 짧은 알림 ── */
const pops = Array.from({ length: 10 }, () => { const e = document.createElement('div'); e.className = 'pop'; document.body.insertBefore(e, $('modal')); return e; }); let po = 0;
const pop = (x, z, t, c = '#fff') => { const e = pops[po = (po + 1) % 10], p = toScreen(x, .6, z); e.textContent = t; e.style.color = c; if (e.animate) e.animate([{ opacity: 1, transform: `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%) scale(.6)` }, { opacity: 1, transform: `translate(${p[0]}px,${p[1] - 34}px) translate(-50%,-50%) scale(1.15)`, offset: .35 }, { opacity: 0, transform: `translate(${p[0]}px,${p[1] - 70}px) translate(-50%,-50%) scale(1)` }], { duration: 800, easing: 'ease-out' }); };
let toastT; const toast = t => { $('toast').firstChild.textContent = t; $('toast').style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').style.opacity = 0; }, 1700); };
const flash = c => { $('flash').style.background = c; if ($('flash').animate) $('flash').animate([{ opacity: .45 }, { opacity: 0 }], 350); };

/* ── 화면 전환 ── */
const show = id => { pops.forEach(e => e.getAnimations && e.getAnimations().forEach(a => a.cancel())); $('combo').style.opacity = 0; for (const s of ['home', 'page', 'hud']) $(s).classList.toggle('on', s === id); };
const modal = h => { $('box').innerHTML = h; $('modal').classList.add('on'); $('box').scrollTop = 0; }, closeM = () => $('modal').classList.remove('on');
const btn = (a, t, c = '', v = '') => `<button class="btn ${c}" data-a="${a}" data-v="${v}">${t}</button>`;
const starRow = n => [1, 2, 3].map(i => `<span class="${i <= n ? 'y' : ''}">${I('star')}</span>`).join('');
const claimable = () => ACH.filter(a => !S.claimed.includes(a[0]) && a[4]() >= a[3]).length;
function home() {
  mode = 'home'; closeM(); show('home'); $('joy').style.display = 'none'; const n = Math.min(reached(), LV - 1), t = Math.floor(n / 10);
  const s = L.endless(t, 11); s.time = 9999; build(s, {}); W.demo = true;
  $('hc').innerHTML = I('coin') + S.coins.toLocaleString(); $('hs').innerHTML = I('star') + starSum(); $('b-set').innerHTML = I('gear');
  $('b-next').innerHTML = I('play') + (reached() >= LV ? '모두 클리어! 다시 하기' : `레벨 ${n + 1} 시작`);
  $('modes').innerHTML = btn('battle', I('swords') + '대결') + btn('endless', I('loop') + '무한') + btn('dailyCard', I('cal') + (S.daily === dayStr() ? '내일 또 만나요' : '오늘의 도전'));
  $('links').innerHTML = btn('map', I('map') + '레벨') + btn('shop', I('bag') + '상점', '', 'boost') + `<button class="btn sq ${claimable() ? 'dot' : ''}" style="height:auto;width:100%;display:flex" data-a="ach">${I('cup')}업적</button>`;
}
function page(title, h, keep) { const y = $('pb').scrollTop; mode = 'page'; closeM(); show('page'); $('b-back').innerHTML = I('back'); $('pt').textContent = title; $('pc').innerHTML = I('coin') + S.coins.toLocaleString(); $('pb').innerHTML = h; $('pb').scrollTop = keep ? y : 0; }
function map() {
  const r = reached();
  page('레벨', L.THEMES.map((t, k) => `<div class="world" style="background:${THEME[k].ui}"><h3>${t}<span>${I('star')} ${S.stars.slice(k * 10, k * 10 + 10).reduce((a, b) => a + (b || 0), 0)}/30</span></h3><div class="lvs">${Array.from({ length: 10 }, (_, i) => { const n = k * 10 + i, lock = n > r; const tr = L.TIER(n), cls = i === 9 ? 'boss' : n === r ? 'cur' : ['', 'hard', 'xhard'][tr]; return `<button class="lv ${cls}" data-a="lv" data-v="${n}" ${lock ? 'disabled' : ''} aria-label="레벨 ${n + 1}${TIERN[tr] ? ' ' + TIERN[tr] : ''}${lock ? ' 잠김' : ''}">${lock ? I('lock') : `${tr === 1 || tr === 2 ? `<em>${TIERN[tr]}</em>` : ''}${i === 9 ? '보스' : n + 1}`}${lock ? '' : `<span class="st">${starRow(S.stars[n] || 0)}</span>`}</button>`; }).join('')}</div></div>`).join(''));
  const c = $('pb').querySelector('.cur'); if (c && r > 9) c.scrollIntoView({ block: 'center' });
}
function shop(tab, keep) {
  let h = `<div class="tabs">${[['boost', '부스터'], ['up', '업그레이드'], ['skin', '스킨']].map(t => `<button data-a="shop" data-v="${t[0]}" class="${t[0] === tab ? 'on' : ''}">${t[1]}</button>`).join('')}</div>`;
  if (tab === 'boost') h += Object.entries(BOOST).map(([k, b]) => `<div class="card"><span class="ic" style="background:${b.c}">${I(k)}</span><div class="t"><b>${b.n} · ${S.boost[k]}개</b><small>${b.d}</small></div>${btn('buyB', I('coin') + b.p, 'go" style="font-size:18px;min-height:48px', k)}</div>`).join('');
  if (tab === 'up') h += Object.entries(UP).map(([k, u]) => { const l = S.up[k], max = l >= 10; return `<div class="card"><span class="ic" style="background:${u.c}">${I(u.i)}</span><div class="t"><b>${u.n} ${l}/10</b><small>${u.d}</small><div class="bar"><i style="width:${l * 10}%"></i></div></div>${max ? '<button class="btn" disabled>최고</button>' : btn('buyU', I('coin') + upCost(l), 'go" style="font-size:18px;min-height:48px', k)}</div>`; }).join('');
  if (tab === 'skin') h += `<div class="skins">${SKINS.map(s => { const own = S.skins.includes(s.id), on = S.skin === s.id, ok = s.q && s.q[1](), st = 360 / (s.c.length * (s.c.length > 3 ? 2 : 6)); const cg = Array.from({ length: Math.round(360 / st) }, (_, i) => `${s.c[i % s.c.length]} ${i * st}deg ${(i + 1) * st}deg`).join(); return `<button class="skin ${on ? 'on' : ''}" data-a="skin" data-v="${s.id}"><div class="h" style="border:0;background:radial-gradient(circle,#0c0518 28%,${s.in} 60%,transparent 61%),conic-gradient(${cg})"></div>${s.n}<small>${on ? '사용 중' : own || ok ? '눌러서 사용' : s.q ? s.q[0] : I('coin') + s.p}</small></button>`; }).join('')}</div>`;
  page('상점', h, keep);
}
const achP = keep => page('업적', ACH.map(a => { const v = Math.min(a[4](), a[3]), done = S.claimed.includes(a[0]); return `<div class="card"><div class="t"><b>${a[1]}</b><small>${a[2]} · ${v.toLocaleString()}/${a[3].toLocaleString()}</small><div class="bar"><i style="width:${v / a[3] * 100}%"></i></div></div>${done ? '<button class="btn" disabled>완료</button>' : v >= a[3] ? btn('claim', I('coin') + a[5], 'ok', a[0]) : `<button class="btn" disabled>${I('coin')}${a[5]}</button>`}</div>`; }).join(''), keep);
const RULE = { collect: ['골라 먹기', '노란 표시가 있는 물건만 모으면 돼요. 다른 물건은 먹으면서 구멍을 키우세요.'], order: ['순서대로 먹기', '왼쪽부터 차례대로! 뒤 순서를 먼저 먹으면 2초를 잃어요.'], avoid: ['피해서 먹기', '빨간 표시의 물건을 세 번 먹으면 실패해요.'], boss: ['보스전', '삼킨 물건이 보스에게 자동 발사돼요. 큰 물건일수록 세게! 체력 50%, 25%에서 더 사나워져요. 빨간 예고는 피하세요.'] };
const TIERN = ['', '어려움', '매우 어려움', '보스'];
const atkHtml = t => `<div class="atk">${L.bossAtk(t).map(a => `<div>${a[0]}<small>${a[1]}</small></div>`).join('')}</div>`;
const goalsHtml = (s, card) => s.goals.map((q, i) => `<div class="g" data-k="${q.k}"><img src="${thumbs[q.k]}" alt="${KINDS[q.k].n}">${card ? `<small>${KINDS[q.k].n}</small>${s.type === 'order' ? `${i + 1}번째 · ` : ''}${q.need}` : `<span>${q.need}</span>`}</div>`).join('') + (s.forbid ? `<div class="g no"><img src="${thumbs[s.forbid]}" alt="${KINDS[s.forbid].n}">${card ? `<small>${KINDS[s.forbid].n}</small>금지` : '<span>금지</span>'}</div>` : '');
let spec = null, again = null;
function card(s, title, extra = '') { spec = s; const r = RULE[s.type], bo = s.type === 'boss'; modal(`<h2>${title}</h2><p>${bo ? L.BOSS[s.theme] : r[0]}<br><span style="color:var(--dim)">${r[1]}</span></p>${bo ? atkHtml(s.theme) : `<div class="goals">${goalsHtml(s, true)}</div>`}${extra}<div class="facts"><div>${s.time + S.up.time * 2}초<small>제한 시간</small></div>${bo ? `<div>${s.hearts}번<small>맞아도 되는 횟수</small></div>` : ''}<div>${S.streak}연승<small>코인 +${Math.min(S.streak, 5) * 10}%</small></div></div>${btn('go', I('play') + '시작', 'go')}${btn('home', '나중에')}`); }
const TIPS = { 5: '새로 등장: 폭탄! 삼키면 작아지고 5초를 잃어요.', 9: '진짜 보스전! 삼킨 물건이 보스에게 날아가요. 빨간 원은 피하세요.', 10: '새로 등장: 이제 물건들이 움직여요.', 12: '새로 등장: 벽! 돌아서 가야 해요.',
  40: '새 지역! 여기부터는 시간이 짧고 폭탄과 벽이 많아요.', 44: '새로 등장: 굴러다니는 폭탄! 보라색 칸은 어려운 판이에요.', 48: '매우 어려움! 부스터를 아끼지 마세요.', 52: '새로 등장: 라이벌 구멍! 나보다 커지면 나를 삼켜요.' };
function openLevel(n) { if (n > reached() || n > LV - 1) return; const tip = TIPS[n], tr = L.TIER(n); again = () => openLevel(n); card(L.level(n), `레벨 ${n + 1}${tr === 1 || tr === 2 ? ' · ' + TIERN[tr] : ''}`, tip ? `<p style="background:#fff0bd;border-radius:16px;padding:10px">${tip}</p>` : ''); }
function openDaily() { if (S.daily === dayStr()) { toast('오늘 도전은 이미 깼어요. 내일 새 도전이 열려요!'); return; } const s = L.daily(dayStr()), m = L.MODS[s.mod]; again = openDaily; card(s, '오늘의 도전', `<p style="background:#fff0bd;border-radius:16px;padding:10px">${m.n}: ${m.d}<br>보상 코인 ${120 + Math.min(S.dailyRun, 6) * 20}</p>`); }
function start(s) {
  mode = 'play'; closeM(); show('hud'); build(s, S.up); $('b-pause').innerHTML = I('pause'); hudInit(); note = 0;
  $('hint').style.display = s.n === 0 ? 'block' : 'none'; if (s.type === 'battle') toast('100초 동안 가장 많이 삼키세요. 작은 라이벌도 먹을 수 있어요!'); if (s.type === 'endless') toast('미션을 깨면 시간이 늘어나요');
}
const seed = () => Math.floor(Math.random() * 1e6), openT = () => Math.floor(Math.random() * (Math.min(L.THEMES.length - 1, Math.floor(reached() / 10)) + 1));
/* ── 게임 중 정보 ── */
let hudK = '';
function hudInit() {
  const s = W.spec; hudK = '';
  $('gl2').innerHTML = s.type === 'boss' ? `<div class="bossbar">${L.BOSS[theme]}<b id="bp">1페이즈</b><div class="bar"><i id="bh" style="width:100%"></i></div></div>` : s.type === 'battle' ? '<div class="rank" id="rank"></div>' : '<div class="goals" id="goals"></div>';
  $('bs').innerHTML = Object.entries(BOOST).filter(([k]) => !(s.type === 'battle' && k === 'time')).map(([k, b]) => `<button data-a="use" data-v="${k}" id="b-${k}" aria-label="${b.n}" style="background:${b.c}">${I(k)}<em></em></button>`).join('');
}
function hud() {
  const s = W.spec, t = Math.ceil(W.time), c = $('clock'); if (c.textContent !== String(t)) { c.textContent = t; if (t <= 5 && t > 0 && t < lowT) sfx('tick'); lowT = t; } c.className = 'clock' + (W.fx.freeze > 0 ? ' ice' : t <= 10 ? ' low' : '');
  const r = s.forbid || s.type === 'boss' ? I('heart') + W.hearts : s.type === 'endless' ? `${W.wave}단계` : s.type === 'battle' ? `${W.rank().indexOf(W.me) + 1}위` : s.n != null ? `Lv.${s.n + 1}` : '도전'; if ($('hr').dataset.v !== r) { $('hr').innerHTML = r; $('hr').dataset.v = r; }
  if (s.type === 'boss') { const B = W.boss, p = `${B.ph}페이즈${B.mad ? ' 광폭화' : ''}`; $('bh').style.width = B.hp / B.max * 100 + '%'; if ($('bp').textContent !== p) $('bp').textContent = p; }
  else if (s.type === 'battle') { const h = W.rank().map((h, i) => `<div class="${h === W.me ? 'me' : ''}"><span>${i + 1}. ${h.name}</span><span>${Math.round(h.xp)}</span></div>`).join(''); if (h !== hudK) $('rank').innerHTML = hudK = h; }
  else { const k = W.gi + W.goals.map(q => q.k + q.got + '/' + q.need).join(); if (k !== hudK) { hudK = k; const g = $('goals'), key = W.goals.map(q => q.k).join() + W.wave; if (g.dataset.k !== key) { g.dataset.k = key; g.innerHTML = goalsHtml({ goals: W.goals, forbid: s.forbid, type: s.type }); } W.goals.forEach((q, i) => { const e = g.children[i], d = q.got >= q.need; e.className = 'g' + (d ? ' done' : s.type === 'order' ? (i === W.gi ? ' now' : ' wait') : ''); e.lastChild.textContent = d ? '완료' : q.need - q.got; }); } }
  for (const k in BOOST) { const b = $('b-' + k); if (!b) continue; const v = S.boost[k] + (W.fx[k] > 0 ? 'a' : ''); if (b.dataset.s !== v) { b.dataset.s = v; b.lastChild.textContent = S.boost[k]; b.className = (S.boost[k] ? '' : 'z ') + (W.fx[k] > 0 ? 'act' : ''); } }
}
let bigT = 0, hitT = 0, comboH; const ATKN = { slam: '내려찍기', rain: '폭격', lane: '돌진', nova: '충격파', summon: '졸개 소환', pull: '빨아들이기', blink: '순간이동' };
function events() {
  const demo = mode === 'home', evs = W.ev; W.ev = []; if (demo) return;
  for (const e of evs) switch (e.e) {
    case 'eat': S.eaten++; sfx('eat', e.c); if (e.hit) { pop(e.x, e.z, '+1', '#ffe600'); burst(e.x, .3, e.z, 5, ['#ffe600', '#fff'], 4); } if (e.c >= 5) { const c = $('combo'); c.textContent = `${e.c}콤보!`; c.style.opacity = 1; clearTimeout(comboH); comboH = setTimeout(() => { c.style.opacity = 0; }, 800); } $('hint').style.display = 'none'; break;
    case 'grow': sfx('grow'); pop(W.me.x, W.me.z - W.me.R, '커졌어요!', '#9dffcb'); burst(W.me.x, .2, W.me.z, 12, ['#9dffcb', '#fff'], 6); break;
    case 'shrink': pop(W.me.x, W.me.z - W.me.R, '작아졌어요', '#ffc3d0'); break;
    case 'bomb': sfx('bomb'); shake = 1; flash('#f0386b'); burst(e.x, .5, e.z, 26, ['#ff5a1f', '#ffcf2e', '#33204f'], 9); pop(e.x, e.z, W.spec.type === 'battle' ? '펑!' : '펑! -5초', '#ffb3c0'); break;
    case 'bad': sfx('bad'); shake = .6; flash('#f0386b'); pop(e.x, e.z, '금지 물건!', '#ffb3c0'); break;
    case 'early': sfx('bad'); shake = .4; pop(e.x, e.z, '순서가 아니에요 -2초', '#ffb3c0'); break;
    case 'goal': sfx('goal'); toast(`${KINDS[e.k].n} 완료!`); break;
    case 'wave': sfx('goal'); toast(`${W.wave}단계! 시간 +${Math.round(e.b)}초`); break;
    case 'fever': sfx('boost'); toast('피버 타임! 물건이 저절로 끌려와요'); flash('#ffcf2e'); break;
    case 'boost': sfx('boost'); flash(BOOST[e.b].c); break;
    case 'warn': { sfx('warn'); const B = W.boss, D = L.BOSSES[theme]; pop(B.x, B.z - 3, (D.nm[e.a] || ATKN[e.a]) + '!', '#ffb3c0'); break; }
    case 'strike':
      if (e.lane) { sfx('bomb'); shake = Math.max(shake, .5); for (let q = 2; q < e.len; q += 3) burst(e.x + Math.cos(e.a) * q, .3, e.z + Math.sin(e.a) * q, 3, ['#ff5a1f', '#ffcf2e'], 4); }
      else { sfx('bomb'); shake = Math.max(shake, e.r > 4 ? .7 : .35); burst(e.x, .3, e.z, e.r > 4 ? 30 : 12, ['#ff5a1f', '#ffcf2e'], e.r > 4 ? 12 : 7); }
      break;
    case 'hurt': shake = 1; flash('#f0386b'); sfx('bad'); pop(e.x, e.z, '맞았어요! -3초', '#ffb3c0'); break;
    case 'bhit': if (W.t > hitT) { hitT = W.t + .08; sfx('shot'); } pop(e.x + (Math.random() - .5) * 2, e.z, '-' + Math.round(e.d), '#ffe14d'); burst(e.x, 3, e.z, 4, ['#ffe14d', '#fff'], 5); break;
    case 'phase': sfx('bomb'); sfx('grow'); shake = 1; flash('#f0386b'); toast(`${L.BOSS[theme]} ${e.ph}페이즈! ${e.ph === 3 ? '마지막 발악이에요' : '화가 났어요. 더 빨라져요'}`); break;
    case 'enrage': toast('광폭화! 시간이 얼마 없어요'); flash('#f0386b'); break;
    case 'blink': sfx('boost'); burst(e.x, 2, e.z, 24, ['#e6e0ff', '#9d7bd8'], 8); break;
    case 'poof': burst(e.x, .3, e.z, 6, ['#fff', '#bbb'], 3); break;
    case 'big': if (W.t > bigT) { bigT = W.t + 5; toast(`${KINDS[e.k].n}: 아직 구멍이 작아요. 더 키우세요!`); } break;
    case 'kill': if (e.a === W.me) { S.kills++; sfx('goal'); toast(`${e.b.name} 꿀꺽!`); burst(e.x, .3, e.z, 20, ['#ffe600', '#fff'], 8); } else if (e.b === W.me) { sfx('lose'); shake = 1; flash('#33204f'); toast(`${e.a.name}에게 먹혔어요. 3초 뒤 부활!`); } break;
    case 'win': sfx('win'); burst(W.me.x, .5, W.me.z, 60, ['#ffe600', '#ff5d8f', '#35bdf2', '#4ecb71'], 11); after = 1.1; break;
    case 'boss': { bf = { t: 0 }; $('bh').style.width = '0'; $('bs').innerHTML = ''; toast(`${L.BOSS[theme]} 격파!`); sfx('bomb'); break; }
    case 'lose': case 'done': sfx(e.e === 'lose' ? 'lose' : 'win'); after = .9; break;
  }
}
function bossFight(dt) { // 보스 쓰러지는 장면
  const o = bf.t, B = W.boss; bf.t += dt; if (Math.floor(o * 6) !== Math.floor(bf.t * 6) && bf.t < 1.2) { shake = .6; burst(B.x + (Math.random() - .5) * 3, 2 + Math.random() * 2, B.z + (Math.random() - .5) * 3, 8, ['#ff5a1f', '#ffcf2e'], 6); sfx('shot'); }
  if (bf.t > 1.3 && !bf.dead) { bf.dead = true; sfx('bomb'); sfx('win'); shake = 1; flash('#fff'); burst(B.x, 3, B.z, 90, ['#ffe600', '#ff5d8f', '#35bdf2', '#4ecb71'], 14); }
  if (bf.t > 2.6) { W.state = 'win'; S.bosses++; finish(); }
}
function finish() {
  after = 0; mode = 'end'; const s = W.spec, win = W.state === 'win'; S.maxCombo = Math.max(S.maxCombo, W.maxCombo); $('joy').style.display = 'none';
  const facts = a => `<div class="facts">${a.map(f => `<div>${f[0]}<small>${f[1]}</small></div>`).join('')}</div>`;
  if (s.type === 'battle') { const r = W.rank().indexOf(W.me) + 1, c = [100, 60, 40, 20, 10, 10][r - 1]; if (r === 1) S.battleWins++; S.coins += c; save(); again = () => start(L.battle(openT(), seed())); modal(`<h2>${r === 1 ? '우승!' : r + '위로 마쳤어요'}</h2>${facts([[Math.round(W.me.xp), '점수'], [W.me.kills, '삼킨 라이벌'], ['+' + c, '코인']])}${btn('again', '한 판 더', 'go')}${btn('home', '홈으로')}`); return; }
  if (s.type === 'endless') { const c = W.wave * 8, best = W.score > S.endless; S.endless = Math.max(S.endless, W.score); S.endlessWave = Math.max(S.endlessWave, W.wave); S.coins += c; save(); again = () => start(L.endless(openT(), seed())); modal(`<h2>${best ? '최고 기록!' : W.wave + '단계까지 갔어요'}</h2>${facts([[W.score.toLocaleString(), '점수'], [S.endless.toLocaleString(), '최고 점수'], ['+' + c, '코인']])}${btn('again', '한 판 더', 'go')}${btn('home', '홈으로')}`); return; }
  if (!win) { save(); const can = !reviveUsed, ok = S.coins >= 60; modal(`<h2>아쉬워요!</h2><p>${W.why}</p>${s.type === 'boss' ? `<p style="color:var(--dim)">${L.BOSS[s.theme]} 체력 ${Math.max(1, Math.round(W.boss.hp / W.boss.max * 100))}% 남았어요</p>` : `<div class="goals">${W.goals.map(q => `<div class="g ${q.got >= q.need ? 'done' : ''}"><img src="${thumbs[q.k]}" alt="${KINDS[q.k].n}">${q.got}/${q.need}</div>`).join('')}</div>`}${can ? `<button class="btn ok" data-a="revive" ${ok ? '' : 'disabled'}>${I('coin')}60 내고 20초 더</button>` : ''}${btn('giveup', '다시 도전', 'go')}${btn('quit', '홈으로')}`); return; }
  const st = W.stars(); S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); let c, gift = '';
  if (s.mode === 'daily') { c = 120 + Math.min(S.dailyRun, 6) * 20; S.dailyRun = S.daily === dayStr(-1) ? S.dailyRun + 1 : 1; S.daily = dayStr(); S.dailyTotal++; gift = `연속 출석 ${S.dailyRun}일째!`; }
  else { const first = !S.stars[s.n]; c = Math.round((20 + s.n * 2 + st * 10) * (first ? 1 : .4)); S.stars[s.n] = Math.max(S.stars[s.n] || 0, st); if (first && (s.n % 3 === 2 || s.type === 'boss')) { const k = Object.keys(BOOST)[s.n % 4], q = s.type === 'boss' ? 3 : 1; S.boost[k] += q; gift = `선물: ${BOOST[k].n} ${q}개`; } }
  c = Math.round(c * (1 + Math.min(S.streak - 1, 5) * .1)); S.coins += c; save(); const last = s.n === LV - 1;
  modal(`<h2>${s.type === 'boss' ? L.BOSS[s.theme] + ' 격파!' : '꿀꺽 성공!'}</h2><div class="big">${starRow(st)}</div>${facts([['+' + c, '코인'], [W.maxCombo, '최고 콤보'], [S.streak, '연승']])}${gift ? `<p style="background:#fff0bd;border-radius:16px;padding:10px">${gift}</p>` : ''}${s.mode === 'daily' ? btn('home', '홈으로', 'go') : last ? btn('home', '모든 레벨 클리어! 홈으로', 'go') : btn('lv', `레벨 ${s.n + 2}`, 'go', s.n + 1)}${s.mode === 'daily' ? '' : `<div class="two">${btn('lv', '다시 하기', '', s.n)}${btn('home', '홈으로')}</div>`}`);
}
const setBox = game => modal(`<h2>${game ? '일시정지' : '설정'}</h2>${game ? btn('resume', I('play') + '계속하기', 'go') : ''}${[['snd', '효과음'], ['mus', '배경 음악'], ['shadow', '그림자']].map(o => btn('tog', `${o[1]}<span class="gap"></span>${S[o[0]] ? '켜짐' : '꺼짐'}`, S[o[0]] ? 'ok' : '', o[0] + (game ? '1' : ''))).join('')}${game ? btn('quit', '그만두고 홈으로') : btn('close', '닫기', 'go')}`);
const pause = () => { if (mode === 'play' && W.state === 'play') { mode = 'pause'; keysClear(); setBox(true); } };
const lost = () => { if (W && ['level', 'daily'].includes(W.spec.mode)) { S.streak = 0; save(); } };
const pay = c => { if (S.coins < c) { toast('코인이 모자라요'); sfx('bad'); return false; } S.coins -= c; sfx('goal'); return true; };
const A = {
  home, map, next: () => openLevel(reached() >= LV ? 0 : reached()), lv: v => openLevel(+v), dailyCard: openDaily, go: () => start(spec), again: () => again(), ach: () => achP(), shop: v => shop(v), set: () => setBox(false), close: closeM, pause,
  battle: () => start(L.battle(openT(), seed())), endless: () => start(L.endless(openT(), seed())), resume: () => { closeM(); mode = 'play'; }, quit: () => { lost(); home(); }, giveup: () => { lost(); again(); },
  revive: () => { if (pay(60)) { reviveUsed = true; save(); W.revive(); closeM(); mode = 'play'; } },
  use: v => { if (mode !== 'play' || W.state !== 'play' || W.me.dead) return; if (!S.boost[v]) { toast(`${BOOST[v].n}이 없어요. 상점에서 살 수 있어요`.replace('화이 ', '화가 ').replace('기이 ', '기가 ').replace('가이 ', '가가 ')); return; } if (W.fx[v] > 0) return; if (W.use(v)) { S.boost[v]--; save(); } },
  tog: v => { const g = v.endsWith('1'), k = g ? v.slice(0, -1) : v; S[k] = !S[k]; if (k === 'shadow') { ren.shadowMap.enabled = S.shadow; sun.castShadow = S.shadow; } save(); setBox(g); },
  buyB: v => { if (pay(BOOST[v].p)) { S.boost[v]++; save(); shop('boost', true); } }, buyU: v => { if (S.up[v] < 10 && pay(upCost(S.up[v]))) { S.up[v]++; save(); shop('up', true); } },
  skin: v => { const s = SKINS.find(x => x.id === v); if (!S.skins.includes(v)) { if (s.q) { if (!s.q[1]()) { toast(`조건: ${s.q[0]}`); return; } } else if (!pay(s.p)) return; S.skins.push(v); } S.skin = v; save(); shop('skin', true); },
  claim: v => { const a = ACH.find(x => x[0] === v); if (S.claimed.includes(v) || a[4]() < a[3]) return; S.claimed.push(v); S.coins += a[5]; sfx('goal'); save(); achP(true); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; audio(); if (b.dataset.a !== 'use') sfx('tap'); A[b.dataset.a](b.dataset.v); });

/* ── 조작: 끌기 + 키보드 ── */
let ix = 0, iz = 0, pid = null, jx = 0, jy = 0; const keys = {}, gl = $('gl'), joy = $('joy');
const keysClear = () => { for (const k in keys) keys[k] = 0; ix = iz = 0; pid = null; joy.style.display = 'none'; };
gl.addEventListener('pointerdown', e => { audio(); if (mode !== 'play' || pid !== null) return; pid = e.pointerId; jx = e.clientX; jy = e.clientY; try { gl.setPointerCapture(pid); } catch (x) { /* 무시 */ } joy.style.display = 'block'; joy.style.left = jx + 'px'; joy.style.top = jy + 'px'; joy.firstChild.style.transform = ''; });
gl.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; let x = e.clientX - jx, y = e.clientY - jy, d = Math.hypot(x, y); if (d > 70) { jx += x * (1 - 70 / d); jy += y * (1 - 70 / d); joy.style.left = jx + 'px'; joy.style.top = jy + 'px'; x = e.clientX - jx; y = e.clientY - jy; d = 70; } const m = d < 5 ? 0 : Math.min(1, d / 42); ix = d ? x / d * m : 0; iz = d ? y / d * m : 0; const s = Math.min(1, 44 / (d || 1)); joy.firstChild.style.transform = `translate(${x * s}px,${y * s}px)`; });
const up = e => { if (e.pointerId === pid) { pid = null; ix = iz = 0; joy.style.display = 'none'; } }; gl.addEventListener('pointerup', up); gl.addEventListener('pointercancel', up);
gl.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault()); gl.addEventListener('contextmenu', e => e.preventDefault());
const KM = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd' };
addEventListener('keydown', e => { if (e.key === 'Escape') { if (mode === 'pause') A.resume(); else pause(); } if (KM[e.key] && mode === 'play') { keys[KM[e.key]] = 1; e.preventDefault(); } }); addEventListener('keyup', e => { if (KM[e.key]) keys[KM[e.key]] = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); save(); } else if (ac) ac.resume().catch(() => {}); }); addEventListener('pagehide', save);

/* ── 반복 실행 ── */
let last = 0, acc = 0; const DT = 1 / 60;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; music(dt); if (mode === 'page') return;
  if (mode === 'pause' || mode === 'end') { draw(dt); return; }
  acc += dt; while (acc >= DT) {
    acc -= DT; let x = ix, z = iz; if (keys.l || keys.r || keys.u || keys.d) { x = (keys.r || 0) - (keys.l || 0); z = (keys.d || 0) - (keys.u || 0); const q = Math.hypot(x, z) || 1; x /= q; z /= q; }
    if (W.demo || window.__bot) { const v = W.steer(W.me, DT); x = v[0]; z = v[1]; if (W.demo) { x *= .7; z *= .7; if (W.me.lv > 6) W.grow(W.me, -W.me.xp); } }
    W.step(DT, x, z);
  }
  events(); if (mode === 'play') hud(); draw(dt);
  if (bf) bossFight(dt); else if (after > 0 && (after -= dt) <= 0) finish();
}
resize(); home(); $('load').remove(); requestAnimationFrame(frame);
window.__game = { S, get W() { return W; }, get mode() { return mode; }, A, info: ren.info, get boss() { return boss; }, cam };
})();
