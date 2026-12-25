// 게임 규칙 (화면과 무관). 브라우저에서는 window.Logic, Node에서는 globalThis.Logic
(function (g) {
'use strict';
// t: 크기 단계, r: 바닥 반지름, h: 높이, mv: 움직이는 속도, th: 테마
const KINDS = {
  candy:{n:'사탕',t:1,th:0,r:.36,h:.5}, cookie:{n:'쿠키',t:1,th:0,r:.4,h:.22}, berry:{n:'딸기',t:1,th:0,r:.36,h:.65},
  donut:{n:'도넛',t:2,th:0,r:.66,h:.42}, cupcake:{n:'컵케이크',t:2,th:0,r:.58,h:1.1}, icecream:{n:'아이스크림',t:2,th:0,r:.55,h:1.6,mv:.9},
  burger:{n:'햄버거',t:3,th:0,r:1,h:1.3}, popcorn:{n:'팝콘',t:3,th:0,r:.95,h:1.9},
  cake:{n:'케이크',t:4,th:0,r:1.5,h:2.2}, candyhouse:{n:'과자 집',t:5,th:0,r:2.2,h:3.6},
  cone:{n:'고깔',t:1,th:1,r:.36,h:.7}, hydrant:{n:'소화전',t:1,th:1,r:.34,h:.8}, flower:{n:'꽃',t:1,th:1,r:.36,h:.75},
  redcar:{n:'빨간 차',t:2,th:1,r:.72,h:.75,mv:1.8}, bluecar:{n:'파란 차',t:2,th:1,r:.72,h:.75,mv:1.8}, bench:{n:'벤치',t:2,th:1,r:.66,h:.7},
  tree:{n:'나무',t:3,th:1,r:.95,h:2.5}, bus:{n:'버스',t:3,th:1,r:1.15,h:1.3,mv:1.3},
  house:{n:'집',t:4,th:1,r:1.5,h:2.5}, tower:{n:'빌딩',t:5,th:1,r:2.1,h:6},
  shell:{n:'조개',t:1,th:2,r:.36,h:.3}, starfish:{n:'불가사리',t:1,th:2,r:.42,h:.22}, crab:{n:'게',t:1,th:2,r:.42,h:.42,mv:1.1},
  ball:{n:'비치볼',t:2,th:2,r:.6,h:1.2}, duck:{n:'오리 튜브',t:2,th:2,r:.68,h:1.1}, coconut:{n:'코코넛',t:2,th:2,r:.52,h:.95},
  parasol:{n:'파라솔',t:3,th:2,r:1.05,h:2.3}, turtle:{n:'거북이',t:3,th:2,r:1,h:.9,mv:.8},
  boat:{n:'돛단배',t:4,th:2,r:1.5,h:3.2}, lighthouse:{n:'등대',t:5,th:2,r:2,h:6},
  crystal:{n:'수정',t:1,th:3,r:.36,h:.85}, meteor:{n:'운석',t:1,th:3,r:.4,h:.6}, star:{n:'별',t:1,th:3,r:.42,h:.8},
  alien:{n:'외계인',t:2,th:3,r:.55,h:1.3,mv:1.2}, rover:{n:'탐사차',t:2,th:3,r:.72,h:.9,mv:1.5}, satellite:{n:'인공위성',t:2,th:3,r:.7,h:1},
  ufo:{n:'UFO',t:3,th:3,r:1.1,h:1.1,mv:1.6}, rocket:{n:'로켓',t:3,th:3,r:.95,h:3},
  dome:{n:'우주 돔',t:4,th:3,r:1.5,h:1.7}, observatory:{n:'천문대',t:5,th:3,r:2.1,h:4},
  bomb:{n:'폭탄',t:1,th:-1,r:.42,h:.85}
};
for (const k in KINDS) KINDS[k].id = k;
const PTS = [0, 1, 3, 8, 20, 50];
const THEMES = ['과자 마을', '초록 도시', '여름 바다', '우주 기지'];
const byTheme = [0, 1, 2, 3].map(t => Object.values(KINDS).filter(k => k.th === t));
const BOSS = ['젤리 대왕', '고철 로봇', '심술 문어', '외계 황제'];
const NAMES = ['꿀꺽이', '냠냠대장', '먹구름', '도넛킬러', '블랙콩', '회오리', '왕입', '쏙쏙이'];

function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const COUNT = [0, 46, 30, 15, 7, 2], NEED = [0, 22, 14, 8, 4, 1];

// 자동 플레이 봇으로 측정해 넣은 레벨별 제한 시간(초)
const TIMES = /*TIMES*/[40,40,40,55,45,45,105,45,45,45,50,50,50,75,50,50,75,55,55,55,55,60,60,60,70,65,125,65,75,65,80,80,65,130,65,70,130,90,70,110]/*END*/;

function makeSpec(theme, diff, type, seed) { // diff 0..1
  const R = rng(seed), ks = byTheme[theme], maxT = clamp(2 + Math.floor(diff * 3.6), 2, 5);
  const pool = ks.filter(k => k.t <= maxT), pick = a => a.splice(Math.floor(R() * a.length), 1)[0];
  const n = type === 'boss' ? 0 : type === 'order' ? 3 : diff < .15 ? 2 : 3;
  let cand = pool.slice(), goals = [];
  if (n && maxT > 2) goals.push(pick(cand = cand.filter(k => k.t === maxT)));
  cand = pool.filter(k => !goals.includes(k) && k.t < 5);
  while (goals.length < n) goals.push(pick(cand));
  goals.sort((a, b) => a.t - b.t);
  if (type === 'order' && diff > .3) { const x = goals[0]; goals[0] = goals[1]; goals[1] = x; }
  const forbid = type === 'avoid' ? pick(cand.filter(k => k.t <= 2)).id : null;
  goals = goals.map(k => ({ k: k.id, need: Math.max(1, Math.round(NEED[k.t] * (.8 + diff * .7))), got: 0 }));
  const counts = {};
  for (const k of pool) counts[k.id] = Math.round(COUNT[k.t] * (.55 + diff * .4)) || 1;
  for (const q of goals) counts[q.k] = Math.max(counts[q.k], q.need + (KINDS[q.k].t > 3 ? 1 : 4));
  if (forbid) counts[forbid] = Math.min(counts[forbid], 7);
  return { theme, type, seed, goals, forbid, counts, w: 10.5 + diff * 6, d: 13.5 + diff * 8, bombs: 0, walls: 0, moving: false, time: 60 };
}
function level(n) { // n: 0..39
  const theme = Math.floor(n / 10), i = n % 10;
  const type = i === 9 ? 'boss' : (i === 3 || i === 6) ? 'order' : (i === 4 || i === 7) ? 'avoid' : 'collect';
  const diff = n === 0 ? 0 : clamp(.05 + theme * .16 + i * .05, 0, 1);
  const s = makeSpec(theme, diff, type, 1000 + n * 77);
  s.n = n; s.mode = 'level';
  s.bombs = n < 5 ? 0 : Math.min(9, 2 + Math.floor(n / 5));
  s.walls = n < 12 ? 0 : Math.min(4, 1 + Math.floor((n - 12) / 7));
  s.moving = n >= 10;
  if (type === 'boss') s.bossHp = [230, 400, 560, 720][theme];
  s.time = TIMES[n] || 120;
  return s;
}
const MODS = [
  { n: '폭탄 주의보', d: '폭탄이 세 배로 늘어납니다' }, { n: '움직이는 세상', d: '물건이 두 배로 빠르게 움직입니다' },
  { n: '작은 시작', d: '구멍이 더 작게 시작합니다' }, { n: '거인의 날', d: '구멍이 더 크게 시작합니다' }, { n: '미로', d: '벽이 훨씬 많습니다' }];
function daily(date) { // date: 'YYYY-MM-DD'
  let h = 7; for (const c of date) h = Math.imul(h, 31) + c.charCodeAt(0) | 0;
  const R = rng(h), m = Math.floor(R() * MODS.length);
  const s = makeSpec(Math.floor(R() * 4), .5 + R() * .25, ['collect', 'order', 'avoid'][Math.floor(R() * 3)], h);
  s.mode = 'daily'; s.mod = m; s.time = 140; s.bombs = m === 0 ? 14 : 4; s.moving = true; s.fast = m === 1 ? 2 : 1;
  s.r0 = m === 2 ? -.12 : m === 3 ? .4 : 0; s.walls = m === 4 ? 6 : 1;
  return s;
}
function battle(theme, seed) {
  const s = makeSpec(theme, .85, 'boss', seed);
  Object.assign(s, { type: 'battle', mode: 'battle', time: 100, rivals: 5, moving: true, bombs: 4, w: 18, d: 22 });
  for (const k in s.counts) s.counts[k] = Math.round(s.counts[k] * 1.25);
  return s;
}
function endless(theme, seed) {
  const s = makeSpec(theme, .55, 'boss', seed);
  return Object.assign(s, { type: 'endless', mode: 'endless', time: 50, moving: true, bombs: 3, w: 14, d: 17 });
}

class World {
  constructor(spec, up = {}) {
    this.spec = spec; this.R = rng(spec.seed + 5); this.w = spec.w; this.d = spec.d;
    this.up = Object.assign({ size: 0, time: 0, speed: 0, power: 0 }, up);
    this.goals = spec.goals.map(q => ({ ...q })); this.gi = 0; this.hearts = 3; this.wave = 1;
    this.timeMax = this.time = spec.time + (spec.mode === 'battle' ? 0 : this.up.time * 2);
    this.t = 0; this.state = 'play'; this.ev = []; this.items = []; this.walls = []; this.strikes = [];
    this.combo = 0; this.comboT = 0; this.maxCombo = 0; this.score = 0; this.eaten = 0;
    this.fx = { magnet: 0, giant: 0, freeze: 0, fever: 0 };
    this.power = 0; this.shots = 0; this.strikeT = 4;
    this.holes = [this.hole('나', 0, 0, .9 + (spec.r0 || 0) + this.up.size * .05)]; this.me = this.holes[0];
    for (let i = 0; i < (spec.rivals || 0); i++) {
      const a = (i + .5) / spec.rivals * 6.283;
      const h = this.hole(NAMES[(i + spec.seed) % NAMES.length], Math.cos(a) * this.w * .7, Math.sin(a) * this.d * .7, .9);
      h.ai = .8 + i * .045; this.holes.push(h);
    }
    this.build();
    if (spec.type === 'endless') this.nextWave(true);
  }
  hole(name, x, z, r0) { return { name, x, z, vx: 0, vz: 0, r0, R: r0, xp: 0, lv: 0, dead: 0, kills: 0, eaten: 0 }; }
  build() {
    const s = this.spec, R = this.R;
    for (let i = 0, tries = 0; i < s.walls && tries < 200; tries++) {
      const hz = R() < .5, len = 1.6 + R() * 1.4, a = { x: (R() * 2 - 1) * (this.w - 6), z: (R() * 2 - 1) * (this.d - 6), hw: hz ? len : .4, hd: hz ? .4 : len };
      if (Math.hypot(a.x, a.z) < 5 || this.walls.some(b => Math.abs(a.x - b.x) < a.hw + b.hw + 4.6 && Math.abs(a.z - b.z) < a.hd + b.hd + 4.6)) continue;
      this.walls.push(a); i++;
    }
    const order = Object.keys(s.counts).sort((a, b) => KINDS[b].t - KINDS[a].t);
    for (const k of order) {
      const K = KINDS[k]; let left = s.counts[k];
      while (left > 0) {
        const n = Math.min(left, K.t >= 4 ? 1 : K.t === 3 ? 2 : 3 + Math.floor(R() * 5)); left -= n; this.cluster(k, n);
      }
    }
    for (let i = 0; i < s.bombs; i++) this.place('bomb');
  }
  free(x, z, r, gap = .1) {
    if (Math.abs(x) > this.w - r || Math.abs(z) > this.d - r) return false;
    for (const h of this.holes) if (Math.hypot(x - h.x, z - h.z) < r + h.R + .5) return false;
    for (const b of this.walls) if (Math.abs(x - b.x) < b.hw + r + .1 && Math.abs(z - b.z) < b.hd + r + .1) return false;
    for (const i of this.items) if (i.s < 2 && Math.hypot(x - i.x, z - i.z) < r + i.r + gap) return false;
    return true;
  }
  spot(r) {
    for (let i = 0; i < 300; i++) {
      const x = (this.R() * 2 - 1) * (this.w - r), z = (this.R() * 2 - 1) * (this.d - r);
      if (this.free(x, z, r, i < 200 ? .15 : -.25 * r)) return [x, z];
    }
    return [(this.R() * 2 - 1) * (this.w - r), (this.R() < .5 ? -1 : 1) * (this.d - r)];
  }
  add(k, x, z, y = 0, rot) {
    const K = KINDS[k], R = this.R;
    const it = { k, K, x, y, z, r: K.r, s: 0, vy: 0, rot: rot ?? R() * 6.283, tx: 0, tz: 0, wob: 0, below: null, home: [x, z],
      mv: this.spec.moving && K.mv && y === 0 ? K.mv * (this.spec.fast || 1) : 0, dir: R() * 6.283, id: this.items.length };
    const old = this.t > 0 ? this.items.findIndex(o => o.s === 2) : -1; // 사라진 자리를 재사용해 목록이 늘어나지 않게 함
    if (old >= 0) this.items[old] = it; else this.items.push(it);
    return it;
  }
  place(k) { const p = this.spot(KINDS[k].r); return this.add(k, p[0], p[1]); }
  cluster(k, n) {
    const K = KINDS[k], R = this.R, g = K.r * 2 + .16;
    if (K.t <= 2 && !K.mv && R() < .4) { // 탑 쌓기
      const p = this.spot(K.r); let b = null, y = 0;
      for (let i = 0; i < n; i++) {
        if (i && i % 4 === 0) { this.cluster(k, n - i); return; }
        const it = this.add(k, p[0], p[1], y); it.below = b; b = it; y += K.h;
      }
      return;
    }
    const a = R() * 6.283, ring = R() < .5 && n > 4;
    for (let t = 0; t < 40; t++) {
      const c = this.spot(K.r), pts = [];
      for (let i = 0; i < n; i++) {
        let x, z;
        if (ring) { const q = i / n * 6.283, rr = g / (2 * Math.sin(Math.PI / n)); x = Math.cos(q) * rr; z = Math.sin(q) * rr; }
        else { x = (i % 3) * g; z = Math.floor(i / 3) * g; }
        pts.push([c[0] + x * Math.cos(a) - z * Math.sin(a), c[1] + x * Math.sin(a) + z * Math.cos(a)]);
      }
      if (pts.every(p => this.free(p[0], p[1], K.r, .08))) { pts.forEach(p => this.add(k, p[0], p[1], 0, a)); return; }
    }
    for (let i = 0; i < n; i++) this.place(k);
  }
  emit(e, o) { this.ev.push(Object.assign({ e }, o)); }
  goalKinds() {
    if (this.spec.type === 'order') { const q = this.goals[this.gi]; return q ? [q.k] : []; }
    return this.goals.filter(q => q.got < q.need).map(q => q.k);
  }
  grow(h, xp) {
    h.xp = Math.max(0, h.xp + xp);
    const lv = Math.min(14, Math.floor(Math.sqrt(h.xp / 9)));
    if (lv !== h.lv) { if (h === this.me) this.emit(lv > h.lv ? 'grow' : 'shrink', { lv }); h.lv = lv; }
  }
  use(b) {
    if (this.state !== 'play') return false;
    if (b === 'time') { this.time += 15; this.timeMax = Math.max(this.timeMax, this.time); } else this.fx[b] = { magnet: 8, giant: 8, freeze: 8 }[b];
    this.emit('boost', { b }); return true;
  }
  revive() { this.state = 'play'; this.time = Math.max(this.time, 0) + 20; this.hearts = Math.max(this.hearts, 2); }
  end(st, why) { if (this.state === 'play') { this.state = st; this.why = why; this.emit(st, { why }); } }
  nextWave(first) {
    if (!first) { this.wave++; const b = Math.max(6, 15 - this.wave * .6); this.time += b; this.score += this.wave * 50; this.emit('wave', { b }); if (this.wave % 2 === 0) this.place('bomb'); }
    const cap = this.me.R / .92, R = this.R, ks = byTheme[this.spec.theme].filter(k => k.t < 5 && k.r <= cap && this.spec.counts[k.id]);
    this.goals = []; const n = this.wave < 3 ? 1 : 2;
    for (let i = 0; i < n && ks.length; i++) { const k = ks.splice(Math.floor(R() * ks.length), 1)[0]; this.goals.push({ k: k.id, need: Math.min(this.spec.counts[k.id] - 1, Math.round(NEED[k.t] * .5) + Math.floor(this.wave / 4)) || 1, got: 0 }); }
  }
  respawn(k, delay) { this.queue = this.queue || []; this.queue.push([this.t + delay, k]); }
  eat(it, h) {
    it.s = 1; it.vy = -1; it.by = h; it.spin = (this.R() - .5) * 6;
    const k = it.k, K = it.K, s = this.spec, pts = PTS[K.t], open = s.type === 'battle' || s.type === 'endless';
    if (open || (k !== 'bomb' && k !== s.forbid)) this.respawn(k, (open ? 3 : 9) + K.t * 2); // 리필: 물건이 바닥나 막히는 일을 막음
    if (k === 'bomb') {
      this.grow(h, -Math.max(6, h.xp * .3));
      if (h === this.me) { this.combo = 0; if (s.type !== 'battle') this.time -= 5; this.emit('bomb', { x: it.x, z: it.z }); }
      return;
    }
    h.eaten++; this.grow(h, pts);
    if (h !== this.me) return;
    this.eaten++; this.combo++; this.comboT = 1.5; this.maxCombo = Math.max(this.maxCombo, this.combo);
    if (this.combo % 15 === 0 && this.fx.fever <= 0) { this.fx.fever = 5; this.emit('fever'); }
    this.score += Math.round(pts * 10 * (1 + Math.min(this.combo, 30) * .05));
    let hit = false;
    if (s.type === 'boss') { this.power += pts * (1 + this.up.power * .08); hit = true; }
    if (k === s.forbid) { this.hearts--; this.combo = 0; this.emit('bad', { x: it.x, z: it.z, k }); if (this.hearts <= 0) this.end('lose', '금지 물건을 세 번 먹었어요'); return; }
    if (s.type === 'order') {
      const i = this.goals.findIndex(q => q.k === k);
      if (i === this.gi) { const q = this.goals[i]; q.got++; hit = true; if (q.got >= q.need) { this.gi++; this.emit('goal', { k }); } }
      else if (i > this.gi) { this.time -= 2; this.emit('early', { x: it.x, z: it.z, k }); return; }
    } else { const q = this.goals.find(q => q.k === k); if (q && q.got < q.need) { q.got++; hit = true; if (q.got >= q.need) this.emit('goal', { k }); } }
    this.emit('eat', { x: it.x, z: it.z, k, hit, c: this.combo });
    if (s.type === 'boss') { if (this.power >= s.bossHp) this.end('boss'); }
    else if (this.goals.length && this.goals.every(q => q.got >= q.need)) { if (s.type === 'endless') this.nextWave(); else this.end('win'); }
  }
  // 봇 조종: 라이벌과 자동 검증이 함께 사용
  steer(h, dt) {
    h.think = (h.think || 0) - dt; const me = h === this.me, cap = h.R * .92;
    if (h.think <= 0 || !h.tg || (h.tg.s !== 0 && !h.tg.name) || h.tg.dead > 0) {
      h.think = me ? .4 : .5 + this.R() * .6;
      const gk = me ? this.goalKinds() : null, later = me && this.spec.type === 'order' ? this.goals.slice(this.gi + 1).map(q => q.k) : [];
      let best = null, bs = -1;
      const can = me && gk.some(k => KINDS[k].r <= cap && this.items.some(i => i.s === 0 && i.k === k)) && gk.every(k => KINDS[k].r <= cap);
      for (const i of this.items) {
        if (i.s !== 0 || i.r > cap || i.k === 'bomb' || i.k === this.spec.forbid || later.includes(i.k)) continue;
        if (h.ban && h.ban[0] === i && h.ban[1] > this.t) continue;
        const g = me && gk.includes(i.k); if (can && !g) continue;
        const v = (PTS[i.K.t] + 1) * (g ? 3 : 1) / (1.2 + Math.hypot(i.x - h.x, i.z - h.z)) * (me ? 1 : .5 + this.R());
        if (v > bs) { bs = v; best = i; }
      }
      for (const o of this.holes) if (o !== h && !o.dead && h.R > o.R * 1.15) { const d = Math.hypot(o.x - h.x, o.z - h.z); if (d < 7 && 14 / (1 + d) > bs) { bs = 14 / (1 + d); best = o; } }
      if (best !== h.tg) { h.tg = best; h.stuck = 0; }
    }
    if (!h.tg) return [0, 0];
    let x = h.tg.x - h.x, z = h.tg.z - h.z, l = Math.hypot(x, z) || 1; x /= l; z /= l;
    const push = (o, r, f) => { const dx = h.x - o.x, dz = h.z - o.z, d = Math.hypot(dx, dz) || 1; if (d < r) { x += dx / d * f * (1 - d / r + .3); z += dz / d * f * (1 - d / r + .3); } };
    for (const i of this.items) if (i.s === 0 && (i.k === 'bomb' || (me && i.k === this.spec.forbid)) && i !== h.tg) push(i, h.R + .7, 1.3);
    for (const o of this.holes) if (o !== h && !o.dead && o.R > h.R * 1.1) push(o, o.R + h.R + 2, 2.4);
    const sp = Math.hypot(h.vx, h.vz);
    h.stuck = sp < 1.6 && l > .3 ? (h.stuck || 0) + dt : Math.max(0, (h.stuck || 0) - dt * .3);
    if (h.stuck > .5) { h.side = h.side || (this.R() < .5 ? -1 : 1); const a = x; x = -z * h.side + x * .2; z = a * h.side + z * .2; if (h.stuck > 2) { h.ban = [h.tg, this.t + 4]; h.tg = null; h.stuck = 0; h.side = -h.side; } }
    l = Math.hypot(x, z) || 1; const m = me ? 1 : h.ai; return [x / l * m, z / l * m];
  }
  moveHole(h, ix, iz, dt) {
    const sp = (4 + h.R * .65) * (h === this.me ? 1 + this.up.speed * .035 + (this.fx.fever > 0 ? .2 : 0) : 1), k = 1 - Math.exp(-dt * 12);
    h.vx += (ix * sp - h.vx) * k; h.vz += (iz * sp - h.vz) * k; const ox = h.x, oz = h.z;
    h.x += h.vx * dt; h.z += h.vz * dt; const q = h.R * .9;
    for (const b of this.walls) {
      const cx = clamp(h.x, b.x - b.hw, b.x + b.hw), cz = clamp(h.z, b.z - b.hd, b.z + b.hd), dx = h.x - cx, dz = h.z - cz, d = Math.hypot(dx, dz);
      if (d < q) { if (d > 1e-4) { h.x = cx + dx / d * q; h.z = cz + dz / d * q; } else { h.x = ox; h.z = oz; } }
    }
    h.x = clamp(h.x, -this.w + q, this.w - q); h.z = clamp(h.z, -this.d + q, this.d - q);
    if (dt > 0) { h.vx = (h.x - ox) / dt; h.vz = (h.z - oz) / dt; }
  }
  step(dt, ix, iz) {
    this.t += dt; const play = this.state === 'play', me = this.me;
    for (const h of this.holes) {
      if (h.dead > 0) { h.dead -= dt; if (h.dead <= 0) { h.dead = 0; const p = this.spot(1); h.x = p[0]; h.z = p[1]; h.tg = null; this.grow(h, -h.xp * .4); h.R = .3; h.safe = 2; } continue; }
      if (h.safe > 0) h.safe -= dt;
      const want = Math.min(h.r0 + h.lv * .28, 4.3) * (h === me && this.fx.giant > 0 ? 1.45 : 1);
      h.R += (want - h.R) * (1 - Math.exp(-dt * 7));
      if (!play) { h.vx = h.vz = 0; continue; }
      if (h === me) this.moveHole(h, ix, iz, dt); else { const v = this.steer(h, dt); this.moveHole(h, v[0], v[1], dt); }
    }
    if (play) {
      for (const k in this.fx) if (this.fx[k] > 0) this.fx[k] = Math.max(0, this.fx[k] - dt);
      if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0;
      if (this.fx.freeze <= 0) this.time -= dt;
      for (const a of this.holes) for (const b of this.holes) if (a !== b && !a.dead && !b.dead && !(b.safe > 0) && a.R > b.R * 1.1 && Math.hypot(a.x - b.x, a.z - b.z) < a.R - b.R * .4) {
        b.dead = 3; a.kills++; this.grow(a, 12 + b.xp * .3); this.emit('kill', { a, b, x: b.x, z: b.z }); if (b === me) this.combo = 0;
      }
      if (this.spec.type === 'boss') this.bossAttack(dt);
      if (this.queue) this.queue = this.queue.filter(q => { if (q[0] > this.t) return true; const i = this.place(q[1]); i.y = 7; return false; });
    }
    const mag = this.fx.magnet > 0 || this.fx.fever > 0 ? 3.6 : 0, later = this.spec.type === 'order' ? this.goals.slice(this.gi + 1).map(q => q.k) : [];
    for (const i of this.items) {
      if (i.s === 2) continue;
      if (i.s === 1) {
        const h = i.by, k = 1 - Math.exp(-dt * 6); i.vy -= 26 * dt; i.y += i.vy * dt; i.x += (h.x - i.x) * k; i.z += (h.z - i.z) * k; i.tx += i.spin * dt; i.tz += i.spin * .7 * dt;
        if (i.y < -7) i.s = 2; continue;
      }
      const base = i.below && i.below.s === 0 ? i.below.y + i.below.K.h : 0;
      if (i.y > base) { i.vy -= 22 * dt; i.y += i.vy * dt; if (i.y <= base) { i.y = base; i.vy = 0; } } else { i.y = base; i.vy = 0; }
      if (!play) continue;
      if (i.mv && this.fx.freeze <= 0 && i.y === 0) {
        i.x += Math.cos(i.dir) * i.mv * dt; i.z += Math.sin(i.dir) * i.mv * dt; i.rot = -i.dir;
        let turn = Math.hypot(i.x - i.home[0], i.z - i.home[1]) > 3.5 || Math.abs(i.x) > this.w - i.r || Math.abs(i.z) > this.d - i.r;
        for (const b of this.walls) if (Math.abs(i.x - b.x) < b.hw + i.r && Math.abs(i.z - b.z) < b.hd + i.r) turn = true;
        if (turn) i.dir = Math.atan2(i.home[1] - i.z, i.home[0] - i.x) + (this.R() - .5) * .8;
      }
      i.wob *= Math.exp(-dt * 6);
      for (const h of this.holes) {
        if (h.dead) continue; const dx = h.x - i.x, dz = h.z - i.z, reach = h.R + i.r + (h === me ? mag : 0), d2 = dx * dx + dz * dz;
        if (d2 > reach * reach) continue; const d = Math.sqrt(d2) || .001, fits = i.r <= h.R * .92;
        if (i.y < .35 && fits && d < h.R - i.r * .3) { this.eat(i, h); break; }
        if (d < h.R + i.r * .4) { i.wob = Math.min(1, i.wob + dt * 5); i.wa = Math.atan2(dz, dx); if (!fits && h === me && d < h.R) this.emit('big', { k: i.k }); }
        if (h === me && mag && fits && i.y < .35 && i.k !== 'bomb' && i.k !== this.spec.forbid && !later.includes(i.k)) {
          i.x += dx / d * 7 * dt; i.z += dz / d * 7 * dt;
          for (const b of this.walls) { // 벽 속으로 끌려 들어가지 않게 밀어냄
            const px = b.hw + i.r + .1 - Math.abs(i.x - b.x), pz = b.hd + i.r + .1 - Math.abs(i.z - b.z);
            if (px > 0 && pz > 0) { if (px < pz) i.x += i.x < b.x ? -px : px; else i.z += i.z < b.z ? -pz : pz; }
          }
        }
      }
      if (this.state !== 'play') break;
    }
    if (this.state === 'play' && this.time <= 0) { this.time = 0; this.end(this.spec.type === 'battle' || this.spec.type === 'endless' ? 'done' : 'lose', '시간이 다 됐어요'); }
  }
  bossAttack(dt) {
    if (this.fx.freeze > 0) return;
    this.strikeT -= dt; const me = this.me;
    if (this.strikeT <= 0) { this.strikeT = 4.2 - this.spec.theme * .45; this.strikes.push({ x: me.x + me.vx * .4, z: me.z + me.vz * .4, t: 1.5, r: 1.7 }); this.emit('warn'); }
    this.strikes = this.strikes.filter(s => {
      if ((s.t -= dt) > 0) return true;
      const hit = Math.hypot(s.x - me.x, s.z - me.z) < s.r + me.R * .35; if (hit) { this.time -= 3; this.grow(me, -Math.max(4, me.xp * .12)); this.combo = 0; }
      this.emit('strike', { x: s.x, z: s.z, hit }); return false;
    });
  }
  rank() { return this.holes.slice().sort((a, b) => b.xp - a.xp); }
  stars() { const f = this.time / this.timeMax; return f > .4 ? 3 : f > .2 ? 2 : 1; }
}
g.Logic = { KINDS, THEMES, BOSS, MODS, PTS, byTheme, World, level, daily, battle, endless, rng, clamp };
})(typeof window !== 'undefined' ? window : globalThis);
