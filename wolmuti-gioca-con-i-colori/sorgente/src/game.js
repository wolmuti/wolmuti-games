// ---------- Impostazioni e testi ----------
const $ = id => document.getElementById(id), VERSION = '0.1.7', N = 1000;
const KEY = 'wolmuti-colori';
const S = { lang: '', music: true, voice: true, sounds: true, inside: true, color: 0, tool: 'crayon', size: 1, stamp: 'star', theme: 'animals' };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* senza memoria si gioca lo stesso */ }
if (LANGS[document.documentElement.dataset.lang]) S.lang = document.documentElement.dataset.lang; // sul sito vale la lingua della pagina
if (!LANGS[S.lang]) S.lang = (navigator.languages || [navigator.language || 'en']).map(l => l.slice(0, 2).toLowerCase()).find(l => LANGS[l]) || 'en';
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* facoltativo */ } };
const tr = k => LANGS[S.lang][k];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const COLORS = ['#e5263e', '#ff8a1f', '#ffd21f', '#9bd93c', '#2f9e4f', '#1fbfae', '#5bbcff', '#2160c4', '#7a3fc0', '#c3a0f2', '#ff9cc2', '#e0359a', '#ffc79e', '#8f5630', '#9aa3b0', '#1d2230', '#ffffff', 'rainbow'];
const TOOLS = ['pencil', 'crayon', 'marker', 'brush', 'glitter', 'stamp', 'fill', 'rubber'];
const WIDTH = { pencil: [9, 16, 28], crayon: [30, 52, 84], marker: [22, 40, 68], brush: [44, 76, 120], glitter: [40, 70, 110], stamp: [80, 130, 200], fill: [1, 1, 1], rubber: [40, 72, 120] };
const ALPHA = { brush: .55, marker: .94 };
const STAMPS = {
  star: 'M0-1 .29-.4 .95-.31 .47.15 .59.81 0 .5-.59.81-.47.15-.95-.31-.29-.4Z',
  heart: 'M0 .85C-1.3 0-1-.85-.5-.85-.2-.85 0-.6 0-.42 0-.6.2-.85.5-.85 1-.85 1.3 0 0 .85Z',
  flower: 'M0-.25A.36.36 0 1 1 .24-.08 .36.36 0 1 1 .15.2 .36.36 0 1 1-.15.2 .36.36 0 1 1-.24-.08 .36.36 0 1 1 0-.25Z',
  paw: 'M0 0C.35 0 .7.4.55.7 .4.95.2.75 0 .75S-.4.95-.55.7C-.7.4-.35 0 0 0ZM-.72-.3a.2.27 0 1 0 .01 0ZM.72-.3a.2.27 0 1 0 .01 0ZM-.28-.8a.2.28 0 1 0 .01 0ZM.28-.8a.2.28 0 1 0 .01 0Z',
  drop: 'M0-1C.35-.4.65-.05.65.3A.65.65 0 0 1-.65.3C-.65-.05-.35-.4 0-1Z'
};
const stampPath = Object.fromEntries(Object.entries(STAMPS).map(([k, d]) => [k, new Path2D(d)]));

// ---------- Wolmuti: disegno ufficiale, lo stesso di «Wolmuti e il mondo al rovescio» ----------
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const oval = (g, x, y, a, b, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); g.fill(); };
const line = (g, w, col, pts) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
function wolmuti(g, x, y, r, o = {}) {
  const T = o.time, joy = o.joy, [lx, ly] = o.look || [0, .2], talk = o.talk || 0;
  g.save(); g.translate(x, y); g.scale(r, r); if (o.rot) g.rotate(o.rot); if (o.sq) g.scale(1 + o.sq, 1 - o.sq); g.lineCap = g.lineJoin = 'round';
  g.save(); g.rotate(-.35); g.lineWidth = .06; g.strokeStyle = '#8b97a9'; g.beginPath(); g.ellipse(0, 0, 1.24, .42, 0, Math.PI, 2 * Math.PI); g.stroke(); g.restore();
  for (const s of [-1, 1]) { line(g, .15, '#1c5f9c', [[s * .33, .85], [s * .36, 1.13]]); oval(g, s * .42, 1.17, .22, .12, INK); }
  g.save(); g.beginPath(); g.arc(0, 0, 1, 0, 7); g.clip(); g.fillStyle = '#8fd0ff'; g.fillRect(-1, -1, 2, 2);
  g.globalAlpha = .3; for (const q of [-.7, .1, .82]) oval(g, 0, q, 1.1, .13, '#2b84d6', -.12);
  g.globalAlpha = .2; g.fillStyle = INK; g.beginPath(); g.rect(-2, -2, 4, 4); g.moveTo(.78, -.22); g.arc(-.2, -.22, .98, 0, 6.2832); g.fill('evenodd');
  g.globalAlpha = .6; oval(g, -.46, -.66, .2, .1, '#fff', -.65); g.restore();
  const shut = joy || (T % 3.7) < .12;
  for (const s of [-1, 1]) {
    const ex = s * .33, ey = -.36, er = .23;
    if (shut) { g.lineWidth = .085; g.strokeStyle = INK; g.beginPath(); joy ? g.arc(ex, ey + .07, .17, Math.PI * 1.1, Math.PI * 1.9) : g.arc(ex, ey - .04, .17, .2, Math.PI - .2); g.stroke(); continue; }
    circ(g, ex, ey, er, '#fff'); circ(g, ex + lx * .09, ey + ly * .09, er * .6, INK); circ(g, ex + lx * .09 - .04, ey + ly * .09 - .05, er * .2, '#fff');
  }
  g.globalAlpha = .4; for (const s of [-1, 1]) oval(g, s * .64, -.08, .13, .08, '#ff5c7f'); g.globalAlpha = 1;
  const k = 1 - talk * .45, W = [[-.4, .06], [-.2, .06 + .54 * k], [0, .06 + .16 * k], [.2, .06 + .54 * k], [.4, .06]]; line(g, .25, INK, W); line(g, .15, '#fff', W);
  g.save(); g.rotate(-.35); const a = T * 1.3, X = Math.cos(a) * 1.24, Y = Math.sin(a) * .42; if (Y > -.1 || Math.abs(X) > .98) { circ(g, X, Y, .12, INK); circ(g, X, Y, .09, '#fff'); } g.restore();
  g.restore();
}
let look = [0, .2], joyUntil = 0, talking = false;
function frame(ms) {
  requestAnimationFrame(frame);
  if (document.hidden || document.querySelector('dialog[open]')) return;
  const cv = screen === 'home' ? $('wHome') : screen === 'play' ? $('wPlay') : null; if (!cv) return;
  const w = cv.clientWidth, q = Math.min(2, devicePixelRatio || 1); if (!w) return;
  if (cv.width !== Math.round(w * q)) cv.width = cv.height = Math.round(w * q);
  const t = calm.matches ? 1 : ms / 1000, g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  const bob = calm.matches ? 0 : Math.sin(t * 2.2) * .02, talk = talking && !calm.matches ? Math.abs(Math.sin(t * 9)) : 0;
  wolmuti(g, cv.width / 2, cv.height * .47, cv.width * .365, { time: t, look, talk, sq: bob + talk * .02, joy: ms < joyUntil, rot: calm.matches ? 0 : Math.sin(t * 1.1) * .05 });
}

// ---------- Musica e suoni, composti per questo gioco ----------
let AC, bus, fx, vx, nextT = 0, beat = 0;
const hz = n => 440 * 2 ** ((n - 69) / 12);
function audio() {
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); bus = AC.createGain(); bus.gain.value = 0; bus.connect(AC.destination); fx = AC.createGain(); fx.gain.value = .5; fx.connect(AC.destination); vx = AC.createGain(); vx.connect(AC.destination); nextT = AC.currentTime + .15; }
    if (AC.state !== 'running') AC.resume().catch(() => {}); vol();
  } catch (e) { /* senza audio si gioca lo stesso */ }
}
const vol = () => { if (AC) bus.gain.setTargetAtTime(S.music ? (talking ? .13 : .34) : 0, AC.currentTime, .25); };
function note(out, f, t, d, type, v, soft = .012) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + soft); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); }
// Ninna-filastrocca in quattro frasi: numeri = semitoni sopra il do, punto = pausa
const TUNE = ['0 . 4 7 9 . 7 . 5 . 4 2 4 . . .', '5 . 9 12 9 . 7 . 4 . 7 4 2 . . .', '0 . 4 7 9 . 12 . 11 . 9 7 9 . . .', '5 . 4 2 7 . 4 . 2 . -1 2 0 . . .',
  '12 . 9 . 7 . 9 . 7 . 4 . 2 . 4 .', '9 . 7 . 5 . 4 . 2 . 5 . 7 . . .', '12 . 9 . 7 . 9 . 12 . 14 . 16 . . .', '14 . 12 . 7 . 9 . 11 . 7 . 12 . . .'].join(' ').split(' ').map(x => x === '.' ? null : +x);
const BASS = [[0, 4, 7], [5, 9, 12], [5, 9, 12], [7, 11, 14], [0, 4, 7], [9, 12, 16], [5, 9, 12], [0, 4, 7], [5, 9, 12], [0, 4, 7], [5, 9, 12], [7, 11, 14], [5, 9, 12], [9, 12, 16], [7, 11, 14], [0, 4, 7]];
const ROOT = { animals: 60, sea: 57, space: 62, tales: 65, wheels: 60, free: 64 };
function music() {
  if (!AC || AC.state !== 'running') return;
  if (document.hidden || !S.music) { nextT = AC.currentTime + .1; return; }
  const sp = .25; if (nextT < AC.currentTime) nextT = AC.currentTime + .05;
  while (nextT < AC.currentTime + .35) {
    const i = beat % 128, m = TUNE[i], c = BASS[i >> 3], r = ROOT[S.theme] || 60, t = nextT;
    if (m !== null) { note(bus, hz(r + 12 + m), t, .75, 'sine', .34); note(bus, hz(r + 24 + m), t, .22, 'sine', .09); }
    if (i % 8 === 0) note(bus, hz(r - 24 + c[0]), t, 1.1, 'triangle', .3);
    if (i % 4 === 2) for (const q of c.slice(1)) note(bus, hz(r - 12 + q), t, .4, 'triangle', .09);
    beat++; nextT += sp;
  }
}
setInterval(music, 90);
const pop = (n = 72, d = .14) => { if (AC && S.sounds && AC.state === 'running') note(fx, hz(n), AC.currentTime, d, 'sine', .3); };
const chime = () => [72, 76, 79, 84].forEach((n, i) => { if (AC && S.sounds && AC.state === 'running') note(fx, hz(n), AC.currentTime + i * .09, .4, 'sine', .22); });

// ---------- Wolmuti racconta ----------
// Nell'app Android la voce e il salvataggio passano da window.WolmutiApp (app/src/Gioco.java); nel browser non c'è.
const APP = window.WolmutiApp; let said = null, saidN = 0; const voicesReady = [];
class AppTalk { constructor(t) { this.text = t; } }
const Talk = APP ? AppTalk : window.SpeechSynthesisUtterance;
const appVoice = { getVoices: () => JSON.parse(APP.voices()), speak(u) { said = u; APP.speak(String(++saidN), u.text, u.voice.name, u.rate, u.pitch); }, cancel() { said = null; APP.hush(); }, addEventListener(n, f) { voicesReady.push(f); } };
window.__app = (what, x) => {
  if (what === 'voices') voicesReady.forEach(f => f());
  else if ((what === 'end' || what === 'error') && said && x === String(saidN)) { const u = said; said = null; const f = what === 'end' ? u.onend : u.onerror; if (f) f(); }
  else if (what === 'saved' || what === 'failed') { $('saveMsg').textContent = tr(what === 'saved' ? 'appSaved' : 'appFail'); $('aDown').hidden = what === 'saved'; }
};
// Tasto Indietro di Android: chiude la finestra, poi torna ai disegni, poi all'inizio; false = si esce.
window.__back = () => { const d = [...document.querySelectorAll('dialog[open]')].pop(); if (d) d.close(); else if (screen === 'play') goPick(); else if (screen === 'pick') goHome(); else return false; return true; };
const synth = APP ? appVoice : window.speechSynthesis, ORDER = THEMES.flatMap(t => t.list);
let tale = { id: 'cat', i: 0, on: false }, timer = 0, utter = null;
// Storie registrate: un file per storia in voci/<lingua>/. TIMES = inizio e durata di ogni frase, in centesimi di secondo.
const VOCI = document.querySelector('meta[name=voci]').content, clips = new Map(); let heard = null, turn = 0;
function recorded(id) {
  const k = S.lang + '/' + id; if (clips.has(k)) return clips.get(k);
  const p = Promise.race([fetch(`${VOCI}${k}.mp3?v=${VERSION}`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)), new Promise((ok, no) => setTimeout(no, 9000))]);
  clips.set(k, p); p.catch(() => { if (clips.get(k) === p) clips.delete(k); }); if (clips.size > 2) clips.delete(clips.keys().next().value); return p;
}
// Riserva se una registrazione non si carica. Solo voci che stanno sul dispositivo: nessun testo parte verso internet.
function voice() {
  if (!synth) return null; const all = synth.getVoices().filter(v => v.localService && v.lang.slice(0, 2).toLowerCase() === S.lang), want = { it: 'it-IT', en: 'en-GB', fr: 'fr-FR', pt: 'pt-PT', es: 'es-ES' }[S.lang];
  return all.find(v => v.lang.replace('_', '-') === want && v.default) || all.find(v => v.lang.replace('_', '-') === want) || all[0] || null;
}
function hush() { turn++; clearTimeout(timer); if (heard) { heard.onended = null; try { heard.stop(); } catch (e) { /* non ancora partita */ } heard = null; } if (utter) { utter.onend = utter.onerror = null; utter = null; if (synth) synth.cancel(); } talking = false; vol(); }
function taleShow() {
  const s = tr('stories')[tale.id]; $('taleName').textContent = s[0]; $('taleText').textContent = s[Math.max(1, tale.i)]; $('bubble').scrollTop = 0;
  $('bTale').classList.toggle('off', !tale.on); $('bTale').setAttribute('aria-label', tr(tale.on ? 'pause' : 'resume')); $('bTale').title = tr(tale.on ? 'pause' : 'resume');
}
function say() {
  hush(); const s = tr('stories')[tale.id]; if (!tale.on || screen !== 'play') return taleShow();
  taleShow(); const text = s[tale.i], read = 1800 + text.length * 75; talking = true; vol();
  const after = () => { talking = false; vol(); clearTimeout(timer); timer = setTimeout(() => { if (tale.i < s.length - 1) { tale.i++; say(); } else if ((tale.n || 0) < 3) { const n = (tale.n || 0) + 1; joyUntil = performance.now() + 1500; timer = setTimeout(() => { const on = tale.on; if (on) { tale = { id: ORDER[(ORDER.indexOf(tale.id) + 1) % (ORDER.length - 1)], i: 1, on, n }; say(); } }, 5000); } else { tale.on = false; tale.i = 1; $('bTale').classList.add('off'); $('bTale').setAttribute('aria-label', tr('resume')); joyUntil = performance.now() + 1500; } }, 1300); };
  const t = TIMES[S.lang][tale.id], now = turn;
  if (!S.voice) { timer = setTimeout(after, read); return; }
  if (!AC || !t) return device(text, after, read);
  recorded(tale.id).then(b => {
    if (now !== turn) return; $('noVoice').hidden = true; const c = heard = AC.createBufferSource(), j = (tale.i - 1) * 2; c.buffer = b; c.connect(vx);
    c.onended = () => { if (heard === c) { heard = null; after(); } }; c.start(0, t[j] / 100, t[j + 1] / 100);
  }, () => { if (now === turn) device(text, after, read); });
}
function device(text, after, read) {
  const v = voice(); $('noVoice').hidden = !!v;
  if (!v) { timer = setTimeout(after, read); return; }
  const u = utter = new Talk(text); u.voice = v; u.lang = v.lang; u.rate = .9; u.pitch = 1.25;
  u.onend = () => { if (utter === u) { utter = null; after(); } };
  u.onerror = () => { if (utter === u) { utter = null; timer = setTimeout(after, read); } };
  synth.speak(u);
}
function tell(id) { tale = { id, i: 1, on: true }; say(); }

// ---------- Foglio ----------
const paint = $('cPaint').getContext('2d', { willReadFrequently: true }), live = $('cLive').getContext('2d');
let screen = 'home', pic = 'cat', labels = new Int32Array(N * N), undo = [], redo = [], stroke = null, mask = null, maskId = -1, loading = 0;
const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const maskCv = mk(N), maskTmp = mk(N);
function image(src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); }
const art = (id, col, size) => image('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(id, col, `width="${size}" height="${size}"`)));
// Le linee diventano trasparenti dove sono bianche, così il colore passa sotto.
async function lines(id) {
  const Z = 1600, cv = $('cLine'); cv.width = cv.height = Z; const g = cv.getContext('2d', { willReadFrequently: true });
  const im = ART[id] ? await art(id, false, Z) : null; if (pic !== id) return false;
  g.fillStyle = '#fff'; g.fillRect(0, 0, Z, Z); if (im) g.drawImage(im, 0, 0, Z, Z);
  const d = g.getImageData(0, 0, Z, Z), p = d.data; for (let i = 0; i < p.length; i += 4) { p[i + 3] = 255 - (p[i] - 11) * 255 / 244; p[i] = 11; p[i + 1] = 31; p[i + 2] = 58; } g.putImageData(d, 0, 0);
  const t = mk(N), h = t.getContext('2d', { willReadFrequently: true }); h.drawImage(cv, 0, 0, N, N); segment(h.getImageData(0, 0, N, N).data); return true;
}
// Ogni zona chiusa dalle linee riceve un numero.
function segment(px) {
  labels.fill(0); const wall = new Uint8Array(N * N), q = new Int32Array(N * N); for (let i = 0; i < wall.length; i++) wall[i] = px[i * 4 + 3] > 110 ? 1 : 0;
  let id = 0; for (let s = 0; s < wall.length; s++) {
    if (wall[s] || labels[s]) continue; id++; let a = 0, b = 0; q[b++] = s; labels[s] = id;
    while (a < b) { const c = q[a++], x = c % N; for (const n of [x ? c - 1 : -1, x < N - 1 ? c + 1 : -1, c - N, c + N]) if (n >= 0 && n < wall.length && !wall[n] && !labels[n]) { labels[n] = id; q[b++] = n; } }
  }
  maskId = -1;
}
function zone(x, y) {
  x = Math.round(x); y = Math.round(y);
  for (let r = 0; r < 34; r += 2) for (let k = 0; k < (r ? 12 : 1); k++) { const a = k * .5236, u = Math.round(x + Math.cos(a) * r), v = Math.round(y + Math.sin(a) * r); if (u >= 0 && v >= 0 && u < N && v < N && labels[v * N + u]) return labels[v * N + u]; }
  return 0;
}
function maskFor(id) {
  if (id === maskId) return maskCv; maskId = id;
  const g = maskTmp.getContext('2d'), d = g.createImageData(N, N), p = new Uint32Array(d.data.buffer); for (let i = 0; i < p.length; i++) if (labels[i] === id) p[i] = 0xff000000; g.putImageData(d, 0, 0);
  const m = maskCv.getContext('2d'); m.clearRect(0, 0, N, N); for (const [x, y] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]]) m.drawImage(maskTmp, x, y); return maskCv;
}
// Grana della carta: matita e pastello lasciano puntini bianchi, una seconda passata li riempie.
const grain = {};
function texture(kind, col) {
  const k = kind + col; if (grain[k]) return grain[k]; const Z = 256, c = mk(Z), g = c.getContext('2d'), d = g.createImageData(Z, Z), p = d.data, n = parseInt(col.slice(1), 16), base = new Float32Array(Z * Z);
  for (let i = 0; i < base.length; i++) base[i] = Math.random();
  const cut = kind === 'pencil' ? .44 : .36, at = (x, y) => base[((y + Z) % Z) * Z + (x + Z) % Z];
  for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) { const v = (at(x, y) * 2 + at(x + 1, y) + at(x, y + 1) + at(x - 1, y) + at(x, y - 1)) / 6, i = (y * Z + x) * 4; p[i] = n >> 16; p[i + 1] = n >> 8 & 255; p[i + 2] = n & 255; p[i + 3] = v > cut ? Math.min(255, 130 + (v - cut) * 900) : kind === 'pencil' ? 20 : 45; }
  g.putImageData(d, 0, 0); const keys = Object.keys(grain); if (keys.length > 24) delete grain[keys[0]]; return grain[k] = live.createPattern(c, 'repeat');
}
const hsl = h => { const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (.55 - .42 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
const colorNow = () => COLORS[S.color] !== 'rainbow' ? COLORS[S.color] : hsl(Math.round((stroke ? stroke.hue : Math.random() * 360) / 12) * 12 % 360);

function snap(list) { list.push(paint.getImageData(0, 0, N, N)); if (list.length > 10) list.shift(); }
function buttons() { $('bUndo').disabled = !undo.length; $('bRedo').disabled = !redo.length; $('bClear').disabled = !undo.length && blankPaint; }
let blankPaint = true;
function down(x, y) {
  if (loading || stroke) return; const id = zone(x, y), t = S.tool; if (t === 'fill' && !id) return;
  snap(undo); redo = []; blankPaint = false; joyUntil = 0;
  stroke = { x, y, t, id, hue: Math.random() * 360, t0: performance.now(), m: S.inside && id ? maskFor(id) : null, ox: Math.random() * 256, oy: Math.random() * 256, far: 0 };
  if (t === 'fill') { const m = maskFor(id), c = mk(N), g = c.getContext('2d'); if (COLORS[S.color] === 'rainbow') { const r = g.createLinearGradient(x - 260, y - 260, x + 260, y + 260); for (let i = 0; i <= 6; i++) r.addColorStop(i / 6, hsl(i * 50)); g.fillStyle = r; } else g.fillStyle = COLORS[S.color]; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); paint.drawImage(c, 0, 0); stroke = null; pop(67); pop(74, .25); saveSoon(); buttons(); return; }
  live.globalAlpha = 1; live.clearRect(0, 0, N, N); $('cLive').style.opacity = ALPHA[t] || 1; $('cLive').style.mixBlendMode = t === 'brush' ? 'multiply' : 'normal';
  if (t === 'stamp') { stamp(x, y); pop(76); } else seg(x, y, x + .1, y);
}
function rub(g, x0, y0, x1, y1, w) { g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function clip(x0, y0, x1, y1, pad) { // tiene solo la parte dentro la zona, e solo dove si è appena disegnato
  if (!stroke.m) return; const x = Math.max(0, Math.floor(Math.min(x0, x1) - pad)), y = Math.max(0, Math.floor(Math.min(y0, y1) - pad)), w = Math.min(N, Math.ceil(Math.max(x0, x1) + pad)) - x, h = Math.min(N, Math.ceil(Math.max(y0, y1) + pad)) - y; if (w <= 0 || h <= 0) return;
  live.save(); live.beginPath(); live.rect(x, y, w, h); live.clip(); live.globalCompositeOperation = 'destination-in'; live.drawImage(stroke.m, 0, 0); live.restore();
}
function seg(x0, y0, x1, y1) {
  const t = stroke.t, w = WIDTH[t][S.size], len = Math.hypot(x1 - x0, y1 - y0); stroke.hue += len * .35; stroke.far += len; const c = colorNow();
  if (t === 'rubber') {
    if (!stroke.m) { paint.save(); paint.globalCompositeOperation = 'destination-out'; paint.strokeStyle = '#000'; rub(paint, x0, y0, x1, y1, w); paint.restore(); return; }
    live.strokeStyle = '#fff'; rub(live, x0, y0, x1, y1, w); clip(x0, y0, x1, y1, w); return;
  }
  if (t === 'pencil' || t === 'crayon') { const p = texture(t, c); if (p.setTransform) p.setTransform(new DOMMatrix().translate(stroke.ox, stroke.oy)); live.strokeStyle = p; rub(live, x0, y0, x1, y1, w); }
  else if (t === 'marker') { live.strokeStyle = c; rub(live, x0, y0, x1, y1, w); }
  else if (t === 'brush') { const n = Math.max(1, Math.ceil(len / (w * .12))), r = w / 2, a = parseInt(c.slice(1), 16), q = [a >> 16, a >> 8 & 255, a & 255].join(); for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, g = live.createRadialGradient(x, y, r * .35, x, y, r); g.addColorStop(0, `rgba(${q},.5)`); g.addColorStop(1, `rgba(${q},0)`); live.fillStyle = g; live.fillRect(x - r, y - r, w, w); } }
  else if (t === 'glitter') { const n = Math.max(2, Math.round(len * w / 190)); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * w / 2, k = Math.random(), s = 2.5 + Math.random() * 6.5; live.save(); live.translate(x0 + (x1 - x0) * k + Math.cos(a) * d, y0 + (y1 - y0) * k + Math.sin(a) * d); live.rotate(a); live.scale(s, s); live.fillStyle = Math.random() < .22 ? '#fff6c2' : c; live.fill(stampPath.star); live.restore(); } }
  clip(x0, y0, x1, y1, w);
}
function stamp(x, y) { const r = WIDTH.stamp[S.size] / 2, c = colorNow(); live.save(); live.translate(x, y); live.rotate((Math.random() - .5) * .5); live.scale(r, r); live.fillStyle = c; live.fill(stampPath[S.stamp]); live.lineWidth = .07; live.lineJoin = 'round'; live.strokeStyle = '#0b1f3a55'; live.stroke(stampPath[S.stamp]); live.restore(); clip(x, y, x, y, r * 1.5); stroke.hue += 47; stroke.x = x; stroke.y = y; }
function move(x, y) {
  if (!stroke) return; if (stroke.t === 'stamp') { if (Math.hypot(x - stroke.x, y - stroke.y) > WIDTH.stamp[S.size] * 1.05) { stamp(x, y); pop(74 + Math.random() * 6 | 0); } return; }
  if (Math.hypot(x - stroke.x, y - stroke.y) < 1.5) return; seg(stroke.x, stroke.y, x, y); stroke.x = x; stroke.y = y;
}
function up(cancel) {
  if (!stroke) return; const t = stroke.t;
  if (cancel && performance.now() - stroke.t0 < 220) { live.clearRect(0, 0, N, N); paint.putImageData(undo.pop(), 0, 0); stroke = null; buttons(); return; } // due dita: era uno zoom
  paint.save(); if (t === 'rubber') paint.globalCompositeOperation = 'destination-out'; else { paint.globalAlpha = ALPHA[t] || 1; if (t === 'brush') paint.globalCompositeOperation = 'multiply'; }
  paint.drawImage($('cLive'), 0, 0); paint.restore(); live.clearRect(0, 0, N, N);
  if (stroke.far > 1500 && !talking) joyUntil = performance.now() + 900;
  stroke = null; saveSoon(); buttons();
}
const paper = $('paper'); let finger = null;
const at = e => { const r = paper.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N]; };
paper.addEventListener('pointerdown', e => { audio(); if (finger !== null || e.button) return; finger = e.pointerId; try { paper.setPointerCapture(finger); } catch (x) { /* facoltativo */ } $('pen').hidden = true; e.preventDefault(); paper.focus({ preventScroll: true, focusVisible: false }); down(...at(e)); gaze(e); });
paper.addEventListener('pointermove', e => { if (e.pointerId !== finger) return; for (const p of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) move(...at(p)); gaze(e); });
for (const k of ['pointerup', 'pointercancel']) paper.addEventListener(k, e => { if (e.pointerId !== finger) return; finger = null; up(k === 'pointercancel'); });
function gaze(e) { const r = $('wPlay').getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1; look = [x / d, y / d]; }
// Tastiera: frecce per muovere, Spazio per appoggiare o alzare
let cur = [500, 500];
const pen = () => { const p = $('pen'); p.hidden = false; p.style.left = cur[0] / 10 + '%'; p.style.top = cur[1] / 10 + '%'; p.classList.toggle('down', !!stroke); };
paper.addEventListener('keydown', e => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], k = e.shiftKey ? 6 : 20;
  if (d) { e.preventDefault(); cur = cur.map((v, i) => Math.max(0, Math.min(N - 1, v + d[i] * k))); move(...cur); pen(); }
  else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); audio(); if (stroke) up(); else { down(...cur); if (stroke && stroke.t === 'stamp') up(); } pen(); }
});
paper.addEventListener('blur', () => { $('pen').hidden = true; if (finger === null) up(); });
function swap(a, b) { if (!a.length || stroke) return; snap(b); paint.putImageData(a.pop(), 0, 0); blankPaint = false; pop(64); saveSoon(); buttons(); }
addEventListener('keydown', e => { if (screen === 'play' && !document.querySelector('dialog[open]') && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? swap(redo, undo) : swap(undo, redo); } });

// ---------- Disegni salvati sul dispositivo ----------
const mem = {}, urls = {}; let dbp = null, saveT = 0, dirty = false, saving = Promise.resolve();
const db = () => dbp || (dbp = new Promise(ok => { try { const r = indexedDB.open(KEY, 1); r.onupgradeneeded = () => r.result.createObjectStore('fogli'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); r.onblocked = () => ok(null); setTimeout(() => ok(null), 2500); } catch (e) { ok(null); } }));
const ask = (mode, f) => db().then(d => d && new Promise(ok => { try { const r = f(d.transaction('fogli', mode).objectStore('fogli')); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch (e) { ok(null); } }));
async function load(id) { if (id in mem) return mem[id]; const b = await ask('readonly', s => s.get(id)); if (!(id in mem)) mem[id] = b ? new Blob([b], { type: 'image/png' }) : null; return mem[id]; }
function keep() {
  clearTimeout(saveT); if (!dirty) return saving; dirty = false; const id = pic, c = mk(N); c.getContext('2d').drawImage($('cPaint'), 0, 0);
  return saving = new Promise(ok => c.toBlob(async b => { if (b) { mem[id] = b; if (urls[id]) { URL.revokeObjectURL(urls[id]); delete urls[id]; } const a = await b.arrayBuffer(); await ask('readwrite', s => s.put(a, id)); } ok(); }, 'image/png'));
}
const saveSoon = () => { dirty = true; clearTimeout(saveT); saveT = setTimeout(keep, 700); };
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) { keep(); hush(); if (AC) AC.suspend().catch(() => {}); } else { if (AC) AC.resume().catch(() => {}); if (screen === 'play' && tale.on) say(); } });

// ---------- Schermate ----------
function show(s) { screen = s; for (const k of ['home', 'pick', 'play']) $(k).hidden = k !== s; }
const themeOf = id => THEMES.find(t => t.list.includes(id));
const nameOf = id => id === 'blank' ? tr('themes').free : tr('stories')[id][0];
function skin(t) { document.documentElement.style.setProperty('--t', t.c); document.documentElement.style.setProperty('--d', t.d); }
function goHome() { hush(); show('home'); look = [.4, .1]; }
async function goPick() {
  hush(); up(); const wait = keep(); show('pick'); const t = THEMES.find(x => x.id === S.theme) || THEMES[0]; skin(t);
  $('themes').innerHTML = THEMES.map(x => `<button data-id="${x.id}" aria-pressed="${x === t}">${x.id === 'free' ? '<svg viewBox="0 0 24 24"><path d="M5 2h10l4 4v16H5z" fill="#fff" stroke="#0b1f3a" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 17c3-8 4 2 8-6" fill="none" stroke="#e8415f" stroke-width="2" stroke-linecap="round"/></svg>' : svg(x.list[0], true, 'aria-hidden="true"')}${esc(tr('themes')[x.id])}</button>`).join('');
  const on = $('themes').querySelector('[aria-pressed=true]'); if (on.offsetLeft + on.offsetWidth > $('themes').clientWidth + $('themes').scrollLeft) $('themes').scrollLeft = on.offsetLeft - 20;
  $('cards').innerHTML = t.list.map(id => `<button data-id="${id}"><span class="pic" style="display:block"><img alt="" hidden>${ART[id] ? svg(id, false, 'aria-hidden="true" style="mix-blend-mode:multiply"') : ''}</span>${esc(nameOf(id))}<small></small></button>`).join('');
  await wait; for (const id of t.list) { const b = await load(id), el = $('cards').querySelector(`[data-id="${id}"]`); if (b && el) { const i = el.querySelector('img'); i.src = urls[id] || (urls[id] = URL.createObjectURL(b)); i.hidden = false; el.querySelector('small').textContent = '✓ ' + tr('done'); } }
}
async function open(id, silent) {
  pic = id; S.theme = themeOf(id).id; store(); skin(themeOf(id)); show('play'); const my = ++loading; undo = []; redo = []; blankPaint = true; stroke = null;
  paint.clearRect(0, 0, N, N); live.clearRect(0, 0, N, N); $('cLine').width = $('cLine').height = 1; paper.setAttribute('aria-label', tr('paper').replace('{name}', nameOf(id))); buttons();
  if (silent) { tale = { id, i: 1, on: false }; taleShow(); } else tell(id);
  try { await lines(id); const b = await load(id); if (b && pic === id) { const u = URL.createObjectURL(b), im = await image(u); URL.revokeObjectURL(u); if (pic === id) { paint.drawImage(im, 0, 0); blankPaint = false; } } } finally { if (my === loading) loading = 0; buttons(); }
}
// ---------- Astuccio ----------
const TIP = 'var(--pc)', o = 'stroke="#0b1f3a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const ICON = {
  pencil: `<path d="M12 34 22 6l10 28v60H12z" fill="#ffd23f" ${o}/><path d="M12 34 22 6l10 28q-5-4-10 0-5-4-10 0z" fill="#ffe9c9" ${o}/><path d="M18 17 22 6l4 11z" fill="${TIP}" ${o}/><path d="M22 34v60" ${o}/>`,
  crayon: `<path d="M16 8h12l4 20v66H12V28z" fill="${TIP}" ${o}/><path d="M12 40h20v54H12z" fill="#fff" fill-opacity=".72" ${o}/><path d="M12 48h20" ${o}/>`,
  marker: `<path d="M17 20 20 6h6l1 14z" fill="${TIP}" ${o}/><path d="M13 20h18v12H13z" fill="#dce3ec" ${o}/><path d="M9 32h26v62H9z" fill="${TIP}" ${o}/><path d="M9 46h26" ${o}/>`,
  brush: `<path d="M22 4c9 11 10 18 7 26H15c-3-8-2-15 7-26z" fill="${TIP}" ${o}/><path d="M14 30h16v14H14z" fill="#b9c4d3" ${o}/><path d="M16 44h12l-2 50h-8z" fill="#c98a5a" ${o}/>`,
  glitter: `<path d="M17 8h10v12H17z" fill="#dce3ec" ${o}/><path d="M9 30q0-10 13-10t13 10v64H9z" fill="${TIP}" ${o}/><path d="m22 32 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#fff6c2"/><circle cx="14" cy="28" r="2" fill="#fff"/><circle cx="31" cy="31" r="2" fill="#fff"/>`,
  stamp: `<circle cx="22" cy="16" r="11" fill="#c98a5a" ${o}/><path d="M17 26h10l3 18H14z" fill="#c98a5a" ${o}/><path d="M6 44h32v12H6z" fill="${TIP}" ${o}/><path d="M6 56h32v40H6z" fill="#c98a5a" ${o}/>`,
  fill: `<path d="M9 22Q22-4 35 22" fill="none" ${o}/><path d="M5 22h34l-4 50H9z" fill="#dce3ec" ${o}/><path d="M5 22h34l-1 12q-5 10-9 1t-8 3-9-1-7-2z" fill="${TIP}" ${o}/>`,
  rubber: `<path d="M8 12q0-5 5-5h18q5 0 5 5v24H8z" fill="#ff9cb8" ${o}/><path d="M8 34h28v60H8z" fill="#5bb8ff" ${o}/><path d="M8 48h28" stroke="#fff" stroke-width="5"/>`
};
const RAIN = 'conic-gradient(#e5263e,#ff8a1f,#ffd21f,#2f9e4f,#2160c4,#7a3fc0,#e5263e)';
function bars() {
  const radio = (on, label, extra, inner) => `<button role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" aria-label="${esc(label)}" title="${esc(label)}" ${extra}>${inner}</button>`;
  $('colors').innerHTML = COLORS.map((c, i) => radio(i === S.color, tr('colors')[i], `data-i="${i}" style="--c:${c === 'rainbow' ? RAIN : c}"`, '')).join('');
  $('tools').innerHTML = TOOLS.map(t => radio(t === S.tool, tr('tools')[t], `data-i="${t}"`, `<svg viewBox="0 0 44 88" aria-hidden="true">${ICON[t]}</svg><span>${esc(tr('tools')[t])}</span>`)).join('');
  $('sizes').innerHTML = [10, 18, 28].map((d, i) => radio(i === S.size, tr('sizes')[i], `data-i="${i}"`, `<i style="width:${d}px;height:${d}px"></i>`)).join('');
  $('stamps').innerHTML = Object.keys(STAMPS).map(k => radio(k === S.stamp, tr('stamps')[k], `data-i="${k}"`, `<svg viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true"><path d="${STAMPS[k]}" fill="#0b1f3a"/></svg>`)).join('');
  $('colors').setAttribute('aria-label', tr('colorBar')); $('tools').setAttribute('aria-label', tr('toolBar')); $('sizes').setAttribute('aria-label', tr('size')); $('stamps').setAttribute('aria-label', tr('tools').stamp); marks();
}
function marks() {
  for (const [box, v] of [['colors', S.color], ['tools', S.tool], ['sizes', S.size], ['stamps', S.stamp]]) for (const b of $(box).children) { const on = b.dataset.i === String(v); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
  $('stamps').hidden = S.tool !== 'stamp'; $('sizes').style.visibility = S.tool === 'fill' ? 'hidden' : ''; const c = COLORS[S.color]; document.documentElement.style.setProperty('--pc', c === 'rainbow' ? '#e0359a' : c);
}
for (const [box, k, num] of [['colors', 'color', 1], ['tools', 'tool'], ['sizes', 'size', 1], ['stamps', 'stamp']]) {
  const set = b => { if (!b) return; S[k] = num ? +b.dataset.i : b.dataset.i; if (k === 'color' && S.tool === 'rubber') S.tool = 'crayon'; store(); marks(); audio(); pop(k === 'color' ? 64 + S.color : 70); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  $(box).addEventListener('click', e => { let b = e.target.closest('button'); if (box === 'sizes' && b && b.dataset.i === String(S.size)) b = $(box).children[(S.size + 1) % 3]; set(b); });
  $(box).addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = [...$(box).children], n = l[(l.indexOf(document.activeElement) + d + l.length) % l.length]; set(n); n.focus(); });
}
// ---------- Testi, menu, finestre ----------
if (APP) { $('saveInfo').dataset.t = 'appInfo'; $('aDown').dataset.t = 'appSave'; }
function texts() {
  const L = LANGS[S.lang]; document.documentElement.lang = S.lang; document.title = L.title;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = L[e.dataset.t]; }); document.querySelectorAll('[data-l]').forEach(e => { e.setAttribute('aria-label', L[e.dataset.l]); e.title = L[e.dataset.l]; });
  $('h1').innerHTML = `<b>${esc(L.h1[0])}</b> ${esc(L.h1[1])}`; $('shot').alt = L.saveAlt;
  $('sets').innerHTML = ['music', 'voice', 'sounds', 'inside'].map(k => `<button class="set" role="switch" data-k="${k}" aria-checked="${S[k]}"><span>${esc(L[k])}${k === 'inside' ? `<small>${esc(L.insideInfo)}</small>` : ''}</span><i></i></button>`).join('');
  $('man').innerHTML = L.man.map(([a, b]) => `<h3>${esc(a)}</h3><p>${esc(b)}</p>`).join(''); $('lic').textContent = LEGAL[S.lang]; $('ofl').textContent = LEGAL.ofl; $('ver').textContent = 'v' + VERSION;
  if (APP) $('aSite').href = 'https://wolmuti.com/' + { it: 'it/giochi/', en: 'en/games/', fr: 'fr/jeux/', pt: 'pt/jogos/', es: 'es/juegos/' }[S.lang];
  for (const a of document.querySelectorAll('.toSite')) a.href = `https://wolmuti.com/${S.lang}/`;
  const info = `${L.title} ${VERSION}\n${navigator.userAgent}\n${innerWidth}x${innerHeight} · ${S.lang}`; $('bugData').textContent = info; $('aMail').href = `mailto:support@wolmuti.com?subject=${encodeURIComponent(L.title)}&body=${encodeURIComponent('\n\n' + info)}`; $('msg').textContent = '';
  bars(); if (screen === 'play') { taleShow(); paper.setAttribute('aria-label', L.paper.replace('{name}', nameOf(pic))); }
}
$('lang').innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join(''); $('lang').value = S.lang;
$('lang').onchange = () => { S.lang = $('lang').value; store(); hush(); texts(); if (screen === 'pick') goPick(); };
$('sets').onclick = e => { const b = e.target.closest('.set'); if (!b) return; const k = b.dataset.k; S[k] = !S[k]; b.setAttribute('aria-checked', S[k]); store(); audio(); vol(); if (k === 'voice') hush(); pop(); };
// «Torna al sito» (policy 40): solo nel browser. Prima di uscire si salva il disegno, al massimo in 4 secondi.
if (APP) document.querySelectorAll('.toSite').forEach(a => { (a.closest('.out') || a).remove(); }); else $('aSite').remove();
let leaving = false;
document.querySelectorAll('.toSite').forEach(a => { a.onclick = async e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (leaving) return; leaving = true; up(); hush(); await Promise.race([keep(), new Promise(ok => setTimeout(ok, 4000))]); leaving = false; location.href = a.href; }; });
const menu = () => { up(); hush(); audio(); texts(); $('dMenu').showModal(); };
document.querySelectorAll('.bGrown').forEach(b => { b.onclick = menu; });
document.querySelectorAll('[data-x]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });
for (const d of document.querySelectorAll('dialog')) { d.addEventListener('close', () => { if (screen === 'play' && tale.on) say(); }); d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }); }
$('bCopy').onclick = async () => { try { await navigator.clipboard.writeText($('bugData').textContent); $('msg').textContent = tr('copied'); } catch (e) { const r = document.createRange(); r.selectNodeContents($('bugData')); getSelection().removeAllRanges(); getSelection().addRange(r); } };
$('bPlay').onclick = () => { audio(); pop(72); goPick(); }; $('bHome').onclick = () => { pop(60); goHome(); }; $('bBack').onclick = () => { pop(60); goPick(); };
$('themes').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.theme = b.dataset.id; store(); audio(); pop(69); goPick().then(() => { const n = $('themes').querySelector('[aria-pressed=true]'); if (n && e.detail === 0) n.focus(); }); };
$('cards').onclick = e => { const b = e.target.closest('button'); if (b) { audio(); pop(76); open(b.dataset.id); } };
$('bUndo').onclick = () => swap(undo, redo); $('bRedo').onclick = () => swap(redo, undo);
$('bTale').onclick = () => { audio(); if (tale.on) { tale.on = false; hush(); taleShow(); } else { tale.on = true; say(); } };
$('bNext').onclick = () => { audio(); pop(70); tell(ORDER[(ORDER.indexOf(tale.id) + 1) % ORDER.length]); };
$('bClear').onclick = () => { hush(); $('dClear').showModal(); }; $('bNo').onclick = () => $('dClear').close();
$('bYes').onclick = () => { snap(undo); redo = []; paint.clearRect(0, 0, N, N); blankPaint = true; saveSoon(); buttons(); $('dClear').close(); };
$('bSave').onclick = () => {
  up(); hush(); const Z = 1600, c = mk(Z), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, Z, Z); g.drawImage($('cPaint'), 0, 0, Z, Z); g.drawImage($('cLine'), 0, 0, Z, Z);
  const u = c.toDataURL('image/png'); $('shot').src = u; let top = false; try { top = window.top === window; } catch (e) { /* in una cornice */ } $('aDown').hidden = !top; $('aDown').href = u; $('aDown').download = `wolmuti-${pic}.png`; chime(); joyUntil = performance.now() + 2500; $('saveMsg').textContent = ''; $('dSave').showModal();
};
if (APP) $('aDown').onclick = e => { e.preventDefault(); APP.save($('shot').src.split(',')[1], `wolmuti-${pic}.png`); };
// ---------- Avvio ----------
document.querySelector('.half.a').innerHTML = svg('dragon', false); document.querySelector('.half.b').innerHTML = svg('dragon', true);
$('sky').innerHTML = '<svg viewBox="0 0 1000 400" preserveAspectRatio="none"><path d="M0 120Q250 10 520 110T1000 70V400H0Z" fill="#8ed9a0"/><path d="M0 220Q300 110 600 220T1000 190V400H0Z" fill="#58c676"/></svg>';
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => { keep(); return { screen, pic }; });
function start(d) { texts(); if (d && d.screen === 'play' && ART[d.pic] !== undefined) open(d.pic, true); else if (d && d.screen === 'pick') goPick(); else goHome(); requestAnimationFrame(frame); }
window.__game = { S, get undo() { return undo.length; }, get loading() { return loading; }, get talking() { return talking; }, get heard() { return !!heard; }, get tale() { return tale; }, get audio() { return AC && { state: AC.state, beat }; }, zone, labels: () => labels };
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
// Doppio tocco (policy 39). Su un iPad vero touch-action non basta: Safari lo legge dai livelli grafici e lo dimentica quando il dito si alza.
// Sul foglio c'è pinch-zoom, che in Safari ferma lo scorrimento ma non il doppio tocco.
// Perciò ogni tocco fermo viene tolto al browser, pulsanti compresi, e il clic lo fa il gioco. Trascinare, scorrere e ingrandire con due dita restano al browser.
const taps = new Map(); let scrollT = -1e9;
document.addEventListener('scroll', () => { scrollT = performance.now(); }, { capture: true, passive: true });
document.addEventListener('touchstart', e => {
  const now = performance.now(); if (e.touches.length === e.changedTouches.length) taps.clear();
  for (const q of e.changedTouches) taps.set(q.identifier, { t: now, x: q.clientX, y: q.clientY, moved: now - scrollT < 80, paper: paper.contains(q.target) });
}, { capture: true, passive: true });
document.addEventListener('touchmove', e => { for (const q of e.changedTouches) { const k = taps.get(q.identifier); if (k && Math.hypot(q.clientX - k.x, q.clientY - k.y) > 12) k.moved = true; } }, { capture: true, passive: true });
paper.addEventListener('touchmove', e => { if (e.touches.length === 1 && e.cancelable) e.preventDefault(); }, { passive: false }); // con un dito si colora: il browser non deve farne un gesto suo
document.addEventListener('touchcancel', e => { for (const q of e.changedTouches) taps.delete(q.identifier); }, { capture: true, passive: true });
document.addEventListener('touchend', e => {
  for (const q of e.changedTouches) {
    const k = taps.get(q.identifier); taps.delete(q.identifier); if (!k || !e.cancelable) continue;
    if (k.moved) { if (k.paper) e.preventDefault(); continue; } // anche due trattini veloci sul foglio sembrano un doppio tocco
    const el = q.target.nodeType === 1 ? q.target : q.target.parentElement; if (!el || el.closest('select,input,label,#shot')) continue; // scelte del telefono e «tieni premuto» per salvare
    if (performance.now() - k.t > 500 && el.closest('a')) continue; // tenere premuto un collegamento apre il suo menu
    e.preventDefault(); if (!el.isConnected || paper.contains(el) || e.changedTouches.length > 1) continue;
    if ([...taps.values()].some(o => Math.abs(o.t - k.t) < 300)) { for (const o of taps.values()) o.moved = true; continue; } // due dita insieme non sono un clic; una mano già appoggiata non disturba
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: q.clientX, clientY: q.clientY }));
  }
}, { capture: true, passive: false });
document.addEventListener('dblclick', e => e.preventDefault());
