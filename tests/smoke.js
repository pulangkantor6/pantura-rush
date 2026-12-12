// Uji asap tanpa browser: memuat audio.js + game.js di lingkungan tiruan,
// memainkan game puluhan ribu frame dengan input acak, dan memastikan tidak ada error.
// Jalankan: npm test
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

// RNG deterministik supaya hasil uji bisa diulang
let seed = 1234567;
Math.random = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const P = () => new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : P()),
  set: () => true, apply: () => P(), construct: () => P()
});
const els = {}, ls = {}, created = [];
let oscCount = 0;
function on(n, f) { (ls[n] = ls[n] || []).push(f); }
function fire(n, e) { (ls[n] || []).forEach(f => f(e)); }
function EL(id) {
  const e = {
    id, style: {}, children: [], dataset: {}, _h: '', value: '30',
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener(n, f) { (e.l = e.l || {})[n] = f; }, removeEventListener() {},
    appendChild(c) { return c; }, remove() {}, setAttribute() {}, getAttribute() { return null; },
    querySelector() { return EL('q'); }, querySelectorAll() { return []; }, focus() {},
    play() { return Promise.resolve(); }, pause() {}, load() {}, paused: true,
    getBoundingClientRect() { return { left: 0, top: 0, width: 360, height: 640, right: 360, bottom: 640 }; },
    getContext() { return P(); }, setPointerCapture() {},
    offsetWidth: 360, offsetHeight: 640, clientWidth: 360, clientHeight: 640,
    set innerHTML(v) { e._h = v; }, get innerHTML() { return e._h; }
  };
  created.push(e);
  return e;
}
const node = () => ({
  gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} },
  frequency: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
  Q: { value: 0 }, connect() {}, disconnect() {}, start() {}, stop() {}, type: '', buffer: null, loop: false
});
class FakeAC {
  constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 44100; this.destination = node(); }
  resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); }
  createGain() { return node(); } createOscillator() { oscCount++; return node(); } createBufferSource() { return node(); }
  createBiquadFilter() { return node(); } createMediaElementSource() { return node(); }
  createBuffer() { return { getChannelData() { return new Float32Array(64); } }; }
  decodeAudioData(ab, ok, err) { if (err) err(); }
}
global.window = global;
global.__PR_TEST__ = {};
global.navigator = { userAgent: 'smoke', vibrate() {}, hardwareConcurrency: 8, serviceWorker: { register: () => Promise.resolve({ addEventListener() {} }), addEventListener() {}, controller: null } };
global.location = { href: 'https://example.com/pantura-rush/', reload() {} };
global.devicePixelRatio = 1; global.innerWidth = 360; global.innerHeight = 640;
global.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
global.document = { body: EL('body'), head: EL('head'), documentElement: EL('html'), hidden: false,
  getElementById: i => (els[i] = els[i] || EL(i)), createElement: t => EL(t),
  querySelector: () => EL('q'), querySelectorAll: () => [], addEventListener: on };
global.addEventListener = on; global.removeEventListener = () => {};
let raf = null; global.requestAnimationFrame = f => { raf = f; return 1; }; global.cancelAnimationFrame = () => {};
const lsMap = new Map();
global.localStorage = { getItem: k => (lsMap.has(k) ? lsMap.get(k) : null), setItem: (k, v) => lsMap.set(k, String(v)), removeItem: k => lsMap.delete(k) };
global.Image = function () { return EL('img'); };
global.Audio = function () { return EL('audio'); };
global.fetch = () => Promise.reject(new Error('offline'));
global.XMLHttpRequest = function () { return { open() {}, send() {} }; };
global.AudioContext = FakeAC;

const errors = new Set();
const guard = (label, fn) => { try { fn(); } catch (e) { const k = label + ': ' + e.message; if (!errors.has(k)) { errors.add(k); console.error('ERROR', k, '\n', (e.stack || '').split('\n').slice(1, 4).join('\n')); } } };
const ev = (f, o) => f && guard('event', () => f(Object.assign({ pointerId: 1, clientX: 100, clientY: 400, key: '', preventDefault() {}, stopPropagation() {} }, o || {})));

const scripts = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
if (scripts.length < 2) { errors.add('index.html tidak memuat skrip'); console.error('index.html tidak memuat skrip'); }
scripts.forEach(f => guard('load ' + f, () => (0, eval)(fs.readFileSync(path.join(root, f), 'utf8'))));
if (typeof PRAudio === 'undefined' || typeof PRAudio.ctx !== 'function') { errors.add('PRAudio.ctx tidak ada'); console.error('PRAudio.ctx tidak ada'); }

let ts = 0;
const step = n => { for (let i = 0; i < n; i++) { ts += 16; if (raf) guard('frame', () => raf(ts)); } };
const check = (ok, msg) => { if (!ok) { errors.add(msg); console.error('GAGAL:', msg); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pauseBtn = () => created.find(e => e.id === 'btn_pause');
const click = n => els[n] && els[n].onclick && ev(els[n].onclick);

(async () => {
  step(10);
  guard('start', () => els.main_screen.onclick());
  const zl = els.zone.l || {}, gl = els.bg.l || {}, rl = els.br.l || {}, hl = els.bh.l || {};
  const FRAMES = Number(process.env.FRAMES || 40000);
  let shopChecks = 0;
  for (let i = 0; i < FRAMES; i++) {
    if (i % 500 === 0) ev(zl.pointerdown);
    if (i % 500 === 100) ev(zl.pointermove, { clientX: 150 });
    if (i % 500 === 300) ev(zl.pointermove, { clientX: 60 });
    if (i % 500 === 450) ev(zl.pointerup);
    if (i % 900 === 0) ev(gl.pointerdown, { pointerId: 2 });
    if (i % 900 === 400) ev(gl.pointerup, { pointerId: 2 });
    if (i % 1100 === 200) ev(rl.pointerdown, { pointerId: 3 });
    if (i % 1100 === 500) ev(rl.pointerup, { pointerId: 3 });
    if (i % 70 === 0) ev(hl.pointerdown, { pointerId: 4 });
    if (i % 90 === 0) ev(hl.pointerup, { pointerId: 4 });
    if (i % 1200 === 0) guard('key', () => {   // tahan satu arah cukup lama agar mobil bisa masuk lajur pom/bengkel
      ['ArrowLeft', 'ArrowRight'].forEach(k => fire('keyup', { key: k }));
      fire('keydown', { key: (i / 1200) % 2 ? 'ArrowRight' : 'ArrowLeft', preventDefault() {} });
    });
    if (i === 15000) { document.hidden = true; guard('hide', () => fire('visibilitychange', {})); document.hidden = false; guard('show', () => fire('visibilitychange', {})); }
    if (i % 150 === 0) {
      const shopOpen = els.m._h.includes('id="lv"');
      ['p_res', 'go', 'fb', 'b1', 'b2', 'b3', 'b4', 'b5', 'share', 'to_home', 'st_q', 'st_fl'].forEach(click);
      if (shopOpen) {
        click('lv'); step(2);
        shopChecks++;
        check(pauseBtn() && pauseBtn().style.display === 'flex', 'tombol pause hilang setelah menutup toko');
      }
    }
    step(1);
  }
  // --- skenario: tombol pause harus kembali setelah menutup toko (ketiga jenis layanan)
  const freshGame = async () => {              // pastikan ada game yang sedang berjalan
    if (!els.m._h.includes('main_screen')) {
      if (pauseBtn() && pauseBtn().style.display === 'flex') { ev(pauseBtn().l.pointerdown); click('p_hom'); }
      else { click('to_home'); }
    }
    await sleep(600);
    ev(els.main_screen.onclick); step(5);
  };
  await freshGame();
  for (const kind of ['pom', 'pertamini', 'restarea', 'bengkel']) {
    check(__PR_TEST__.shop(kind), 'game tidak sedang berjalan untuk uji toko ' + kind);
    check(els.m._h.includes('id="lv"'), 'toko ' + kind + ' tidak terbuka');
    check(pauseBtn() && pauseBtn().style.display === 'none', 'tombol pause seharusnya tersembunyi saat toko terbuka');
    click('lv'); step(3);
    check(pauseBtn() && pauseBtn().style.display === 'flex', 'tombol pause hilang setelah menutup toko ' + kind);
    shopChecks++;
  }
  console.log('  toko ditutup & tombol pause dicek:', shopChecks, 'kali');

  // --- skenario: pengaturan dari menu utama tidak boleh langsung memulai game
  await freshGame();
  ev(pauseBtn() && pauseBtn().l && pauseBtn().l.pointerdown); click('p_hom');
  check(els.m._h.includes('main_screen'), 'menu utama tidak tampil');
  click('main_cfg');
  check(els.m._h.includes('PENGATURAN'), 'pengaturan tidak terbuka dari menu utama');
  click('st_ctrl');                                  // ganti ke Full Joystick
  click('st_tut');
  check(els.m._h.includes('TUTORIAL 1/'), 'tutorial tidak terbuka');
  let pages = 1;
  while (!els.m._h.includes('tut_reset') && pages < 30) { click('tut_next'); pages++; }
  check(pages >= 8 && els.m._h.includes('TUTORIAL ' + pages + '/' + pages), 'navigasi tutorial gagal (halaman: ' + pages + ')');
  click('tut_next');                                 // halaman terakhir -> kembali ke pengaturan
  check(els.m._h.includes('PENGATURAN'), 'tutorial tidak kembali ke pengaturan');
  els.st_back.l.pointerdown({ preventDefault() {}, stopPropagation() {} });
  ev(els.main_screen.onclick);                       // klik susulan setelah pointerdown
  check(els.zone.style.display !== 'block', 'tombol Selesai di pengaturan langsung memulai game');
  await sleep(600);
  ev(els.main_screen.onclick);
  check(els.zone.style.display === 'block', 'layar utama tidak bisa memulai game setelah jeda singkat');
  step(30);

  // --- fungsi bantu kestabilan state game (kebocoran memori / angka rusak)
  const lx2 = i => 56 + 62 * i + 31;
  const stable = label => {
    const g = __PR_TEST__.state();
    if (!g || !g.on) return;
    ['px', 'py', 'speed', 'fuel', 'dist', 'tx', 'leak', 'coins'].forEach(k => check(Number.isFinite(g[k]), label + ': ' + k + ' bukan angka (' + g[k] + ')'));
    const lim = { obs: 60, pt: 900, pop: 60, haz: 60, cn: 160, dec: 120, rg: 30 };
    Object.keys(lim).forEach(k => check(g[k].length <= lim[k], label + ': array ' + k + ' membesar (' + g[k].length + ')'));
    check(g.fuel <= g.cap + 0.001, label + ': BBM melebihi kapasitas');
  };
  const toMain = async () => {
    if (pauseBtn() && pauseBtn().style.display === 'flex') { ev(pauseBtn().l.pointerdown); click('p_hom'); }
    await sleep(600);
  };
  const startFromMain = async () => { await sleep(600); ev(els.main_screen.onclick); step(5); };

  // --- skenario: garasi (kunci koin, anggaran koin, bank koin) dan kestabilan tiap mobil
  await toMain();
  __PR_TEST__.setWallet(0);
  click('main_garage');
  check(els.m._h.includes('GARASI'), 'garasi tidak terbuka');
  click('car_suv');                                  // masih terkunci
  click('gar_ok');
  await startFromMain();
  let g0 = __PR_TEST__.state();
  check(g0 && g0.cap === 100 && g0.ar === 0, 'mobil terkunci seharusnya jatuh ke MPV Merah (cap ' + (g0 && g0.cap) + ')');
  const w0 = __PR_TEST__.wallet();
  g0.ct = 200; step(300);                            // bank koin tiap beberapa detik
  check(__PR_TEST__.wallet() >= w0 + 200, 'koin tidak masuk ke total permanen');
  for (const car of ['sport', 'suv', 'travel', 'patroli', 'merah']) {
    await toMain();
    __PR_TEST__.setWallet(5000);
    click('main_garage'); click('car_' + car); click('gar_ok');
    await startFromMain();
    const g = __PR_TEST__.state();
    check(g && g.on, 'game tidak berjalan untuk mobil ' + car);
    if (car === 'suv') check(g.cap === 115 && g.ar === 1, 'status SUV salah (cap ' + g.cap + ', ar ' + g.ar + ')');
    if (car === 'travel') check(g.cap === 130 && g.cb === Math.ceil((130 + 100) / 3), 'Travel: kapasitas/anggaran koin salah (cap ' + g.cap + ', cb ' + g.cb + ')');
    if (car === 'patroli') check(g.hl === 1, 'Patroli seharusnya klakson Lv 1');
    for (let k = 0; k < 40; k++) {
      ev(zl.pointerdown); ev(zl.pointermove, { clientX: 40 + (k % 3) * 60 }); ev(gl.pointerdown, { pointerId: 2 });
      step(60); stable('mobil ' + car);
      ev(gl.pointerup, { pointerId: 2 }); ev(zl.pointerup);
    }
  }
  await toMain();
  __PR_TEST__.setWallet(0);
  await startFromMain();

  // --- skenario: gapura Selamat Jalan / Selamat Datang antar kota (jarak sekitar 3 detik)
  {
    const gs = __PR_TEST__.state(), C = __PR_TEST__.cities;
    check(gs && gs.on, 'game tidak berjalan untuk uji gapura');
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(k => fire('keyup', { key: k }));   // lepas tombol sisa skenario lain
    ev(zl.pointerup); ev(gl.pointerup, { pointerId: 2 }); ev(rl.pointerup, { pointerId: 3 });
    gs.sv = null; gs.svT = 1e9; gs.am = null; gs.amT = 1e9;                                          // tanpa pom/ambulance selama uji
    for (const ci of [0, 1, 2]) {
      gs.ci = ci; gs.gfs = false; gs.gws = false; gs.glog = []; gs.gates = [];
      gs.dist = C[ci][1] / 40 * 1000 - 450;           // 450 m sebelum checkpoint
      for (let k = 0; k < 4000 && gs.ci === ci; k++) { gs.fuel = gs.cap; gs.inv = 5; step(1); }
      const out = gs.glog.find(e => e.k === 'out'), inn = gs.glog.find(e => e.k === 'in');
      check(out && inn, 'gapura tidak muncul untuk kota ' + C[ci][0]);
      if (out && inn) {
        check(out.city === (ci === 0 ? 'Jakarta' : C[ci - 1][0]), 'nama gapura Selamat Jalan salah: ' + out.city);
        check(inn.city === C[ci][0], 'nama gapura Selamat Datang salah: ' + inn.city);
        const dt = inn.t - out.t;
        check(out.t < inn.t && dt >= 1.8 && dt <= 4.5, 'jarak antar gapura bukan sekitar 3 detik: ' + dt.toFixed(2) + ' detik (' + C[ci][0] + ')');
      }
      check(gs.ci === ci + 1, 'checkpoint kota tidak maju setelah gapura (ci ' + gs.ci + ')');
    }
    check(gs.gates.length <= 4, 'gapura menumpuk (' + gs.gates.length + ')');
    stable('setelah gapura');
  }

  // --- skenario: klakson ketuk 2x pada mode Full Joystick
  const wl = els.w.l || {};
  const tap = () => { ev(wl.pointerdown, { pointerId: 9, clientX: 250, clientY: 300 }); ev(wl.pointerup, { pointerId: 9, clientX: 250, clientY: 300 }); };
  check(els.bh.style.display === 'none', 'tombol klakson masih tampil pada mode Full Joystick');
  step(120);
  let before = oscCount; tap(); step(2);
  check(oscCount === before, 'satu ketukan tidak boleh membunyikan klakson');
  step(60);
  before = oscCount; tap(); tap(); step(2);
  check(oscCount > before, 'ketuk 2x tidak membunyikan klakson');

  // ===== Fase 1: mode Rush Hour =====
  const keyDown = k => fire('keydown', { key: k, preventDefault() {} }), keyUp = k => fire('keyup', { key: k });
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(keyUp);
  ev(zl.pointerup); ev(gl.pointerup, { pointerId: 2 }); ev(rl.pointerup, { pointerId: 3 });
  await toMain();
  click('main_mode');
  check(els.m._h.includes('PILIH MODE'), 'layar pilih mode tidak terbuka');
  click('mode_story');                                   // Story masih terkunci: tidak boleh mengubah mode
  click('mode_rush');
  check(els.m._h.includes('PENGATURAN RUSH HOUR'), 'pengaturan Rush Hour tidak tampil');
  for (let k = 0; k < 20; k++) click('rh_dn');
  check(els.m._h.includes('05:00'), 'jam mulai tidak berhenti di 05:00');
  for (let k = 0; k < 30; k++) click('rh_up');
  check(els.m._h.includes('22:00'), 'jam mulai tidak berhenti di 22:00');
  for (let k = 0; k < 5; k++) click('rh_dn');            // 17:00
  click('rd_1');
  check(els.m._h.includes('17:00'), 'jam mulai 17:00 tidak tampil');
  click('mode_ok');
  check(els.m._h.includes('Rush Hour'), 'label mode di layar utama tidak berubah');
  await startFromMain();
  let rs = __PR_TEST__.state();
  check(rs && rs.gm === 'rush' && rs.on, 'Rush Hour tidak berjalan');
  check(Math.abs(rs.rt - 60) < 0.5, 'waktu awal bukan 60 detik: ' + rs.rt);
  check(Math.floor(rs.clock) === 17, 'jam mulai tidak sesuai: ' + rs.clock);
  check(rs.cb === 0 && rs.svT > 1e6, 'Rush Hour seharusnya tanpa koin, pom, dan bengkel');
  rs.am = null; rs.amT = 1e9; rs.rlT = 1e9;
  step(300);
  check(rs.fuel === rs.cap, 'bensin berkurang di Rush Hour');
  check(rs.rt < 60 && rs.rt > 54, 'timer tidak berjalan (rt ' + rs.rt + ')');
  check(rs.coins === 0, 'koin muncul di Rush Hour');
  // stopwatch menambah waktu
  rs.rt = 30; rs.it.push({ k: 'sw', x: rs.px, y: rs.py, v: 4 }); step(2);
  check(rs.rt > 33.5 && rs.sws === 1, 'stopwatch tidak menambah waktu (rt ' + rs.rt + ', sws ' + rs.sws + ')');
  // NOS: kecepatan melonjak, mobil terkunci di bawah, gas/rem tidak berpengaruh, ada efek blur
  rs.spawn = 1e9; rs.hz = 1e9; rs.obs = [];
  step(120);
  const sp0 = rs.speed;
  keyDown('ArrowUp');                                    // tahan gas selama NOS
  rs.it.push({ k: 'nos', x: rs.px, y: rs.py, v: 0 }); step(2);
  check(rs.nos > 2.5, 'NOS tidak aktif (nos ' + rs.nos + ')');
  step(100);
  check(rs.speed > sp0 * 1.5, 'NOS tidak menaikkan kecepatan (' + Math.round(sp0) + ' -> ' + Math.round(rs.speed) + ')');
  check(Math.abs(rs.py - 520) < 20, 'mobil tidak terkunci di bawah saat NOS (py ' + rs.py + ')');
  check(Math.abs(rs.thr) < .2, 'gas masih berpengaruh saat NOS (thr ' + rs.thr + ')');
  check(rs.nosK > .8, 'efek blur NOS tidak menyala (nosK ' + rs.nosK + ')');
  step(150);                                             // NOS selesai (3 detik)
  check(rs.nos === 0, 'NOS tidak berhenti setelah 3 detik');
  keyUp('ArrowUp');
  // tabrakan mengurangi detik (Normal = 3 detik) dan menghentikan NOS
  rs.rt = 40; rs.nos = 2; rs.inv = 0; const tp0 = rs.tpen;
  rs.obs.push({ t: 'mobil', lane: 1, x: rs.px, y: rs.py, w: 34, h: 60, v: 100, v0: 100, c: '#d62828', n: 0, br: 0, ch: 2 }); step(2);
  check(rs.tpen - tp0 >= 2.9 && rs.rt < 38, 'tabrakan tidak mengurangi 3 detik (tpen +' + (rs.tpen - tp0) + ', rt ' + rs.rt + ')');
  check(rs.nos === 0, 'NOS tidak berhenti saat tabrakan');
  step(200); stable('rush');

  // ----- palang kereta: menerobos = tabrakan satu kali
  rs.obs = []; rs.rt = 99; rs.inv = 0; rs.rl = null; rs.rlT = 0; rs.sv = null; rs.am = null; rs.auto = 0;
  step(2);
  check(rs.rl && rs.rl.st === 'warn', 'palang kereta tidak muncul');
  const tp1 = rs.tpen; let hitSeen = false;
  for (let k = 0; k < 1500 && rs.rl; k++) { rs.rt = 99; rs.spawn = 1e9; rs.hz = 1e9; step(1); if (rs.rl && rs.rl.hit) hitSeen = true; }
  check(hitSeen && rs.tpen - tp1 >= 2.9, 'menerobos palang tidak memberi penalti (+' + (rs.tpen - tp1) + ')');
  check(rs.tpen - tp1 <= 6.1, 'penalti palang berulang (+' + (rs.tpen - tp1) + ')');

  // ----- palang kereta: dengan mengerem mobil bisa berhenti, NPC antre, lalu lanjut tanpa penalti
  step(120); rs.obs = []; rs.rt = 99; rs.inv = 0; rs.rl = null; rs.rlT = 0;
  step(2);
  const tp2 = rs.tpen, seen = new Set(); let minSpeed = 1e9, npc = null, npcBreach = false, braking = false, tapAt = -1, gasOn = false, heldMax = 0, resumed = false, minPy = 1e9;
  for (let k = 0; k < 4000 && rs.rl; k++) {
    rs.rt = 99; rs.spawn = 1e9; rs.hz = 1e9;
    const R = rs.rl; seen.add(R.st);
    const closed = R.st === 'closed' || R.st === 'train' || R.st === 'opening';
    if (closed && !braking && tapAt < 0 && rs.py - R.y < 300) { keyDown('ArrowDown'); braking = true; tapAt = k; }   // cukup KETUK rem sekali
    if (braking && k > tapAt + 4) { keyUp('ArrowDown'); braking = false; }
    if (tapAt >= 0 && closed && k === tapAt + 60) keyDown('ArrowUp');                                            // GAS saat palang tertutup harus diabaikan
    if (tapAt >= 0 && closed && k === tapAt + 66) keyUp('ArrowUp');
    if (tapAt >= 0 && k > tapAt + 100 && closed) heldMax = Math.max(heldMax, rs.speed);
    if (tapAt >= 0 && k > tapAt + 60 && k < tapAt + 110 && closed) minPy = Math.min(minPy, rs.py);
    if (R.st === 'open' && !gasOn) { keyDown('ArrowUp'); gasOn = true; }                                          // palang terbuka: tekan GAS
    if (gasOn && !rs.rhold && rs.speed > 100) resumed = true;
    if (closed && !npc && R.y > 20 && R.y < 200) { npc = { t: 'mobil', lane: 2, x: lx2(2), y: R.y + 150, w: 34, h: 60, v: 260, v0: 260, c: '#2a9d8f', n: 0, br: 0, ch: 2 }; rs.obs.push(npc); }
    if (closed && R.y < rs.py - 5) minSpeed = Math.min(minSpeed, rs.speed);
    if (npc && closed && npc.y < R.y + npc.h / 2 - 3) npcBreach = true;
    step(1);
  }
  keyUp('ArrowDown'); keyUp('ArrowUp');
  check(heldMax < 15, 'mobil bergerak lagi sebelum palang terbuka (kecepatan ' + Math.round(heldMax) + ')');
  check(minPy > 468, 'posisi mobil bergeser ke atas saat GAS ditekan di palang tertutup (py ' + Math.round(minPy) + ')');
  check(resumed, 'setelah palang terbuka dan GAS ditekan, mobil tidak jalan normal');
  check(!rs.rhold, 'status tahan masih aktif setelah jalan');
  check(seen.has('closed') && seen.has('train') && seen.has('opening') && seen.has('open'), 'tahapan palang tidak lengkap: ' + [...seen].join(','));
  check(rs.tpen - tp2 < 0.01, 'mengerem sebelum palang tetap kena penalti (+' + (rs.tpen - tp2) + ')');
  check(minSpeed < 60, 'mobil tidak bisa berhenti di depan palang (kecepatan terendah ' + Math.round(minSpeed) + ')');
  check(npc && !npcBreach, 'kendaraan lain menerobos palang yang tertutup');
  check(rs.rl === null, 'palang tidak hilang setelah dilewati');
  step(300); stable('rush setelah palang');

  // ----- waktu habis -> layar tamat, rekor Rush Hour tersimpan terpisah
  rs.rt = 0.3; step(60);
  check(!rs.on && els.m._h.includes('Waktu habis') && els.m._h.includes('stopwatch'), 'layar tamat Rush Hour salah');

  // ===== kembali ke Endless: koin aktif lagi, palang hanya setelah bengkel pertama =====
  click('to_home'); await sleep(600);
  click('main_mode'); click('mode_endless'); click('mode_ok');
  await startFromMain();
  rs = __PR_TEST__.state();
  check(rs && rs.gm === 'endless' && rs.cb > 0 && rs.rt === 60 && rs.svT < 100, 'mode Endless tidak pulih setelah Rush Hour');
  rs.sv = null; rs.svT = 1e9; rs.am = null; rs.amT = 1e9; rs.tb = -1; rs.rlT = 0; step(10);
  check(!rs.rl, 'palang kereta muncul di Endless sebelum bengkel pertama');
  rs.tb = 0; step(3);
  check(rs.rl && rs.rl.st === 'warn', 'palang kereta tidak muncul di Endless setelah bengkel pertama');
  check(rs.fuel < rs.cap, 'bensin tidak berkurang di Endless');

  // ===== Fase 2: event jalan (perempatan, bundaran, jalan diperbaiki) =====
  const isolate = g => { g.rl = null; g.rlT = 1e9; g.sv = null; g.svT = 1e9; g.am = null; g.amT = 1e9; g.evT = 1e9; g.spawn = 1e9; g.hz = 1e9; g.obs = []; g.auto = 0; g.rhold = false; g.xg = null; g.rb = null; g.wk = null; g.inv = 0; g.leak = 0; g.cn = []; g.cb = 0; };
  const holdLane = (g, l) => { g.tx = g.px = lx2(l); g.bend = 0; g.bT = 0; g.bTimer = 1e9; };
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(keyUp);
  rs = __PR_TEST__.state();
  isolate(rs); holdLane(rs, 1); rs.fuel = rs.cap;

  // --- perempatan: ketuk rem sekali -> berhenti di garis henti; GAS saat hijau -> jalan lagi, tanpa tabrakan
  __PR_TEST__.event('xing');
  check(rs.xg && rs.xg.st === 'warn', 'perempatan tidak muncul');
  { const seenX = new Set(); let tappedX = false, tapKx = -1, gasX = false, minSp = 1e9, maxCars = 0, resumedX = false, npcX = null, npcBreach = false, braking2 = false;
    for (let k = 0; k < 4000 && rs.xg; k++) {
      rs.fuel = rs.cap; rs.spawn = 1e9; rs.hz = 1e9; holdLane(rs, 1);
      const Z = rs.xg; seenX.add(Z.st); maxCars = Math.max(maxCars, Z.cars.length);
      if (Z.block && !tappedX && rs.py - Z.y < 330) { keyDown('ArrowDown'); tappedX = true; tapKx = k; braking2 = true; }
      if (braking2 && k > tapKx + 4) { keyUp('ArrowDown'); braking2 = false; }
      if (Z.st === 'red' && !npcX && Z.y > 20) { npcX = { t: 'mobil', lane: 2, x: lx2(2), y: Z.y + 170, w: 34, h: 60, v: 260, v0: 260, c: '#2a9d8f', n: 0, br: 0, ch: 2 }; rs.obs.push(npcX); }
      if (npcX && Z.block && npcX.y - npcX.h / 2 < Z.y + Z.off - 8) npcBreach = true;
      if (Z.st === 'red' && tappedX && k > tapKx + 100 && Z.y < rs.py - 5) minSp = Math.min(minSp, rs.speed);
      if (Z.st === 'open' && !gasX) { keyDown('ArrowUp'); gasX = true; }
      if (gasX && !rs.rhold && rs.speed > 100) resumedX = true;
      step(1);
    }
    keyUp('ArrowDown'); keyUp('ArrowUp');
    check(['green', 'yellow', 'red', 'clear', 'open'].every(s => seenX.has(s)), 'tahap lampu perempatan tidak lengkap: ' + [...seenX].join(','));
    check(tappedX, 'rem tidak terpicu di perempatan');
    check(maxCars >= 2, 'kendaraan tidak melintas saat lampu merah (' + maxCars + ')');
    check(minSp < 15, 'mobil tidak berhenti di lampu merah (kecepatan ' + Math.round(minSp) + ')');
    check(npcX && !npcBreach, 'kendaraan lain menerobos lampu merah');
    check(rs.leak === 0, 'ada tabrakan padahal mobil berhenti di lampu merah (bocor ' + rs.leak + ')');
    check(resumedX && !rs.rhold, 'mobil tidak jalan normal setelah lampu hijau dan GAS');
  }
  // --- perempatan: menerobos -> ditabrak kendaraan dari samping (satu kali)
  isolate(rs); holdLane(rs, 1); step(100); rs.speed = 217;
  __PR_TEST__.event('xing');
  { let injected = false;
    for (let k = 0; k < 2500 && rs.xg; k++) {
      rs.fuel = rs.cap; rs.spawn = 1e9; rs.hz = 1e9; holdLane(rs, 1);
      const Z = rs.xg;
      if (Z.st === 'red' && !injected && Math.abs(Z.y - rs.py) < 60) { injected = true; Z.cars.push({ t: 'mobil', w: 34, h: 60, c: '#d62828', dir: 1, lx: rs.px - 180, dy: 0, vx: 5, hit: false }); }
      step(1);
    }
    check(injected && rs.leak > 0, 'menerobos lampu merah tidak berakibat tabrakan (bocor ' + rs.leak + ')');
    check(rs.leak < 6, 'tabrakan perempatan berulang (bocor ' + rs.leak + ')');
  }

  // --- bundaran: NPC di jalur tengah pindah ke tepi; pemain di jalur tengah menabrak pulau, di jalur tepi aman
  for (const lane of [1, 0]) {
    isolate(rs); holdLane(rs, lane); step(60); rs.speed = 217;
    rs.obs.push({ t: 'mobil', lane: 1, x: lx2(1), y: -120, w: 34, h: 60, v: 150, v0: 150, c: '#2a9d8f', n: 0, br: 0, ch: 2 });
    rs.obs.push({ t: 'mobil', lane: 2, x: lx2(2), y: -260, w: 34, h: 60, v: 150, v0: 150, c: '#e9c46a', n: 0, br: 0, ch: 2 });
    __PR_TEST__.event('round');
    check(rs.rb && rs.rb.st === 'warn', 'bundaran tidak muncul');
    let npcInside = false, sawSide = false, hitIsland = false;
    for (let k = 0; k < 2500 && rs.rb; k++) {
      rs.fuel = rs.cap; rs.spawn = 1e9; rs.hz = 1e9; holdLane(rs, lane);
      const B = rs.rb; if (B.hit) hitIsland = true;
      if (B.st === 'on') rs.obs.forEach(o => { if (!o.fl && Math.abs(o.x - 180) < B.rx - 12 && Math.abs(o.y - B.y) < B.ry - 14) npcInside = true; if (o.x < 0 || o.x > 360) sawSide = true; });
      step(1);
    }
    check(!npcInside, 'kendaraan NPC berada di atas pulau bundaran');
    check(sawSide, 'tidak ada kendaraan yang masuk dari sisi bundaran');
    if (lane === 1) check(hitIsland && rs.leak > 0, 'menabrak pulau bundaran tidak berakibat tabrakan'); else check(!hitIsland, 'jalur tepi bundaran tidak boleh menabrak pulau');
  }

  // --- jalan diperbaiki: 1-3 lajur tertutup, minimal satu terbuka; menabrak barikade = tabrakan
  { const sizes = new Set();
    for (let k = 0; k < 80; k++) {
      isolate(rs); __PR_TEST__.event('works');
      const c = rs.wk.closed;
      sizes.add(c.length);
      check(c.length >= 1 && c.length <= 3 && c.every((l, i) => i === 0 || l === c[i - 1] + 1) && c[0] >= 0 && c[c.length - 1] <= 3, 'lajur tertutup tidak valid: ' + c.join(','));
    }
    check(sizes.has(1) && sizes.has(2) && sizes.has(3), 'variasi 1, 2, dan 3 lajur tidak muncul (' + [...sizes].join(',') + ')');
  }
  for (const lane of [1, 3]) {
    isolate(rs); holdLane(rs, lane); step(60); rs.speed = 217;
    rs.obs.push({ t: 'mobil', lane: 1, x: lx2(1), y: -100, w: 34, h: 60, v: 160, v0: 160, c: '#2a9d8f', n: 0, br: 0, ch: 2 });
    __PR_TEST__.event('works'); rs.wk.closed = [1, 2];
    let npcOnClosed = false;
    for (let k = 0; k < 2500 && rs.wk; k++) {
      rs.fuel = rs.cap; rs.spawn = 1e9; rs.hz = 1e9; holdLane(rs, lane);
      const K = rs.wk;
      if (K.st === 'on') rs.obs.forEach(o => { if (!o.fl && K.closed.indexOf(o.lane) >= 0 && Math.abs(o.y - K.y) < K.len / 2 - 20 && Math.abs(o.x - lx2(o.lane)) < 8) npcOnClosed = true; });
      step(1);
    }
    check(!npcOnClosed, 'kendaraan NPC berada di lajur yang ditutup');
    if (lane === 1) check(rs.leak > 0, 'menabrak barikade tidak berakibat tabrakan'); else check(rs.leak === 0, 'lajur terbuka seharusnya aman (bocor ' + rs.leak + ')');
  }
  isolate(rs); holdLane(rs, 1); step(10); stable('setelah event jalan');

  // ===== Fase 2: mode Story =====
  await toMain();
  click('main_mode'); click('mode_story');
  check(els.m._h.includes('PILIH STAGE') && els.m._h.includes('Stage 1') && els.m._h.includes('segera'), 'panel stage Story tidak tampil');
  click('mode_ok');
  check(els.m._h.includes('Story'), 'label mode Story tidak tampil di layar utama');
  await sleep(600); ev(els.main_screen.onclick);
  check(els.m._h.includes('BERANGKAT KERJA') && els.m._h.includes('sy_next'), 'cuplikan cerita tidak tampil');
  check(!__PR_TEST__.state() || !__PR_TEST__.state().on || __PR_TEST__.state().gm !== 'story', 'game Story mulai sebelum cuplikan selesai');
  click('sy_next'); click('sy_next'); click('sy_next'); step(5);
  rs = __PR_TEST__.state();
  check(rs && rs.on && rs.gm === 'story', 'Story tidak mulai setelah cuplikan');
  check(Math.floor(rs.clock) === 6 && rs.cb === 0 && Math.abs(rs.fuel - Math.round(rs.cap * .45)) <= 1, 'kondisi awal Story salah (jam ' + rs.clock + ', bensin ' + rs.fuel + ')');
  isolate(rs); rs.fuel = rs.cap * .5;
  { const c0 = rs.clock; step(300); const d = rs.clock - c0;
    check(d > .045 && d < .062, 'skala waktu Story salah: +' + d.toFixed(4) + ' jam dalam 4,8 detik (seharusnya 0,0533)');
    check(rs.coins === 0 && rs.cn.length === 0, 'koin muncul di Story');
  }

  // --- antrean pom: waktu tetap berjalan, bisa maju, isi BBM memakan waktu; atau keluar antrean
  isolate(rs); holdLane(rs, 1); rs.fuel = rs.cap * .3;
  check(__PR_TEST__.pump(3), 'antrean pom tidak bisa dibuat');
  { let ok = false;
    for (let k = 0; k < 900; k++) { rs.fuel = Math.max(rs.fuel, rs.cap * .3); step(1); if (rs.auto === 2) { ok = true; break; } }
    check(ok, 'mobil tidak masuk antrean (auto ' + rs.auto + ')');
    check(!rs.pause && els.sq_exit, 'antrean memakai layar jeda atau tombol keluar tidak ada');
    const c1 = rs.clock; step(120);
    check(rs.clock > c1 && !rs.pause, 'waktu tidak berjalan saat antre');
    check(rs.inv >= 0 && rs.leak === 0, 'ada kerusakan saat di jalur pom');
    rs.sv.qt = .01;                                  // layani mobil di depan satu per satu
    for (let k = 0; k < 1500 && !(rs.sv && rs.sv.n === 0 && rs.sv.ph === 1); k++) { rs.fuel = Math.max(rs.fuel, rs.cap * .3); rs.sv.qt = Math.min(rs.sv.qt, .05); step(1); }
    check(rs.sv && rs.sv.n === 0 && rs.sv.ph === 1, 'antrean tidak maju sampai giliran pemain');
    check(els.sq_f0 && els.sq_f0.onclick, 'pilihan jumlah BBM tidak tampil saat giliran');
    const f0 = rs.fuel, c2 = rs.clock; click('sq_f1');
    check(rs.sv.ph === 2, 'pengisian tidak dimulai');
    for (let k = 0; k < 900 && rs.auto === 2; k++) { rs.sv && (rs.sv.qt = 1e9); step(1); }
    check(rs.fuel > f0 + 15, 'BBM tidak bertambah setelah mengisi (' + Math.round(f0) + ' -> ' + Math.round(rs.fuel) + ')');
    check(rs.clock - c2 > .04, 'mengisi BBM tidak memakan waktu');
    check(rs.auto === 3 || rs.auto === 0, 'mobil tidak keluar setelah mengisi (auto ' + rs.auto + ')');
    for (let k = 0; k < 2500 && rs.auto !== 0; k++) { rs.fuel = Math.max(rs.fuel, rs.cap * .3); step(1); }
    check(rs.auto === 0, 'mobil tidak kembali ke jalan setelah pom (auto ' + rs.auto + ')');
  }
  isolate(rs); holdLane(rs, 1); rs.fuel = rs.cap * .3;
  __PR_TEST__.pump(5);
  { for (let k = 0; k < 900 && rs.auto !== 2; k++) { rs.fuel = Math.max(rs.fuel, rs.cap * .3); step(1); }
    check(rs.auto === 2 && rs.sv.ph === 0 && rs.sv.n === 5, 'antrean 5 mobil tidak terbentuk');
    const f0 = rs.fuel; click('sq_exit');
    check(rs.auto === 3, 'keluar antrean tidak melepas mobil');
    for (let k = 0; k < 2500 && rs.auto !== 0; k++) { rs.fuel = Math.max(rs.fuel, f0); step(1); }
    check(rs.auto === 0 && rs.fuel <= f0 + 1, 'keluar antrean tidak boleh menambah BBM');
  }
  isolate(rs); holdLane(rs, 1); step(10); stable('Story');

  // --- akhir stage: bintang sesuai jam tiba, simpan progres, terlambat, bensin habis
  const finish = async (clock, expect, label) => {
    isolate(rs); rs.clock = clock; rs.dist = 1899.95; rs.fuel = rs.cap; step(6);
    check(!rs.on && expect.every(s => els.m._h.includes(s)), label + ' (layar akhir tidak sesuai)');
    click('sy_retry'); step(5); rs = __PR_TEST__.state();
    check(rs && rs.on && rs.gm === 'story' && !rs.sdone, 'Ulangi Stage tidak memulai game baru');
    isolate(rs);
  };
  await finish(7.5, ['TIBA DI KANTOR', '★★★'], '3 bintang');
  check(JSON.parse(lsMap.get('pr_story') || '{}').s1 === 3, 'progres bintang tidak tersimpan');
  await finish(7.7, ['TIBA DI KANTOR', '★★☆'], '2 bintang');
  await finish(7.9, ['TIBA DI KANTOR', '★☆☆'], '1 bintang');
  check(JSON.parse(lsMap.get('pr_story') || '{}').s1 === 3, 'bintang tertinggi tertimpa hasil yang lebih buruk');
  { isolate(rs); rs.clock = 7.9996; rs.dist = 10; step(40);
    check(!rs.on && els.m._h.includes('TERLAMBAT'), 'terlambat jam 08:00 tidak menggagalkan stage');
    click('sy_retry'); step(5); rs = __PR_TEST__.state(); isolate(rs);
    rs.fuel = 0; rs.speed = 0; step(30);
    check(!rs.on && els.m._h.includes('GAGAL'), 'bensin habis di Story tidak menggagalkan stage');
    click('sy_home'); await sleep(50);
    check(els.m._h.includes('main_screen') && els.m._h.includes('BINTANG: ★★★'), 'layar utama tidak menampilkan bintang Story');
  }
  // kembali ke Endless supaya tes berikutnya konsisten
  click('main_mode'); click('mode_endless'); click('mode_ok');

  console.log(errors.size ? `GAGAL: ${errors.size} masalah` : `OK: ${FRAMES} frame + skenario menu/tutorial/klakson tanpa error`);
  process.exit(errors.size ? 1 : 0);
})();
