/* =====================================================================
   Nihongo Quest - CORE
   storage, settings, sound effects, music, Japanese voice, rewards, helpers
   ===================================================================== */

/* ---------------- tiny helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in (attrs || {})) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
}
function rnd(n) {
  if (window.crypto && crypto.getRandomValues) { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
  return Math.floor(Math.random() * n);
}
const pick = a => a[rnd(a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function sample(a, n) { return shuffle(a).slice(0, n); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

/* ---------------- storage (this browser only) ---------------- */
const Store = {
  key: 'nihongoQuest.v1',
  data: null,
  defaults() {
    return {
      name: '', avatar: '🦊', xp: 0, stars: 0, streak: 0, lastDay: '', days: 0, welcomed: false,
      settings: { kana: true, romaji: true, english: true, sfx: true, music: true, voice: true, autoplay: true, voiceMode: 'recorded', rate: 0.85, voiceName: '', subject: 'all', kanaGroups: ['k1'] },
      mastery: {}, seen: {}, badges: {},
      stats: { answered: 0, correct: 0, games: 0, perfect: 0, bestCombo: 0, byType: {} },
    };
  },
  load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) { d = null; }
    const def = this.defaults();
    if (d) { d = Object.assign(def, d); d.settings = Object.assign(def.settings, d.settings || {}); d.stats = Object.assign(def.stats, d.stats || {}); }
    this.data = d || def;
    return this.data;
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* storage may be blocked */ } },
  reset() { this.data = this.defaults(); this.save(); },
  get s() { return this.data.settings; },
};
Store.load();

/* ---------------- mastery & "never repeat" memory ---------------- */
const Mastery = {
  get(k) { return Store.data.mastery[k] || { c: 0, w: 0, l: 0, t: 0 }; },
  record(k, ok) {
    const m = Store.data.mastery[k] || (Store.data.mastery[k] = { c: 0, w: 0, l: 0, t: 0 });
    if (ok) { m.c++; m.l = Math.min(5, m.l + 1); } else { m.w++; m.l = Math.max(0, m.l - 1); }
    m.t = Date.now();
  },
  /* higher weight = needs more practice */
  weight(k) { const m = this.get(k); return 1 + (5 - m.l) * 1.2 + m.w * 0.6 + (m.c + m.w === 0 ? 2 : 0); },
  subjectPct(sid) {
    const ws = wordsOf(sid).filter(w => !w.vo);
    if (!ws.length) return 0;
    return Math.round(ws.reduce((a, w) => a + this.get('w:' + w.id).l, 0) / (ws.length * 5) * 100);
  },
  masteredWords() { return WORDS.filter(w => this.get('w:' + w.id).l >= 3).length; },
  masteredKana() { return KANA.filter(k => this.get('k:' + k.id).l >= 3).length; },
};
const Seen = {
  has(k) { return k in Store.data.seen; },
  mark(k) {
    Store.data.seen[k] = Date.now();
    const keys = Object.keys(Store.data.seen);
    if (keys.length > 4000) { keys.sort((a, b) => Store.data.seen[a] - Store.data.seen[b]).slice(0, 800).forEach(x => delete Store.data.seen[x]); }
  },
  ts(k) { return Store.data.seen[k] || 0; },
};
/* choose weighted by mastery */
function weightedPick(items, keyFn) {
  const ws = items.map(it => Mastery.weight(keyFn(it)));
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}

/* ---------------- Sound effects (WebAudio, no files needed) ---------------- */
const Sfx = {
  ctx: null, master: null, musicGain: null,
  init() {
    if (this.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = 0.5; this.musicGain.connect(this.master);
    } catch (e) { return false; }
    return true;
  },
  /* iPhone/iPad mute WebAudio when the silent switch is on; a looping silent <audio> makes it count as "media" */
  unlockIOS() {
    if (this._ios) return; this._ios = true;
    try { const a = new Audio(silentWavUrl()); a.loop = true; a.setAttribute('playsinline', ''); const pr = a.play(); if (pr && pr.catch) pr.catch(() => { this._ios = false; }); this._silent = a; } catch (e) { /* ok */ }
  },
  ensure() {
    this.unlockIOS();
    if (!this.init()) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  },
  tone(f, t0, dur, type = 'sine', vol = 0.18, dest, slideTo) {
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || this.master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  },
  play(name) {
    if (!Store.s.sfx || !this.ensure()) return;
    const c = this.ctx, t = c.currentTime;
    const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568 };
    switch (name) {
      case 'tap': this.tone(660, t, 0.07, 'triangle', 0.12); break;
      case 'pop': this.tone(420, t, 0.09, 'sine', 0.2, null, 820); break;
      case 'correct': [N.C5, N.E5, N.G5].forEach((f, i) => this.tone(f, t + i * 0.07, 0.22, 'triangle', 0.2)); this.tone(N.C6, t + 0.21, 0.35, 'sine', 0.15); break;
      case 'wrong': this.tone(260, t, 0.28, 'sawtooth', 0.09, null, 150); this.tone(196, t + 0.1, 0.3, 'triangle', 0.1, null, 120); break;
      case 'combo': [N.E5, N.G5, N.C6, N.E6].forEach((f, i) => this.tone(f, t + i * 0.05, 0.18, 'square', 0.07)); break;
      case 'star': this.tone(N.G6, t, 0.3, 'sine', 0.12); this.tone(N.E6, t + 0.08, 0.3, 'sine', 0.1); break;
      case 'flip': this.tone(300, t, 0.06, 'square', 0.05, null, 600); break;
      case 'match': [N.G5, N.C6].forEach((f, i) => this.tone(f, t + i * 0.09, 0.25, 'triangle', 0.18)); break;
      case 'whoosh': this.tone(200, t, 0.25, 'sine', 0.08, null, 1200); break;
      case 'tick': this.tone(1000, t, 0.04, 'square', 0.06); break;
      case 'drum': this.tone(140, t, 0.16, 'sine', 0.35, null, 60); break;
      case 'fanfare': [N.C5, N.E5, N.G5, N.C6, N.G5, N.C6, N.E6, N.G6].forEach((f, i) => this.tone(f, t + i * 0.11, 0.3, i > 3 ? 'triangle' : 'square', 0.12)); break;
      case 'tada': [N.C5, N.G5, N.C6].forEach((f, i) => this.tone(f, t + i * 0.12, 0.5, 'triangle', 0.16)); break;
    }
  },
};
/* a gentle Japanese-scale tune (yō scale) played with soft plucks */
const Music = {
  timer: null, step: 0,
  scale: [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 784.0],
  start() {
    if (!Store.s.music || this.timer || !Sfx.ensure()) return;
    this.timer = setInterval(() => this.tick(), 480);
  },
  stop() { clearInterval(this.timer); this.timer = null; },
  tick() {
    if (document.hidden || !Sfx.ctx) return;
    const t = Sfx.ctx.currentTime;
    this.step++;
    if (this.step % 8 === 1) Sfx.tone(146.83, t, 1.8, 'sine', 0.05, Sfx.musicGain);
    if (this.step % 16 === 9) Sfx.tone(196, t, 1.8, 'sine', 0.04, Sfx.musicGain);
    if (Math.random() < 0.62) {
      const f = pick(this.scale);
      Sfx.tone(f, t, 1.1, 'triangle', 0.045, Sfx.musicGain);
      if (Math.random() < 0.2) Sfx.tone(f * 1.5, t + 0.24, 0.8, 'sine', 0.02, Sfx.musicGain);
    }
  },
  sync() { if (Store.s.music) this.start(); else this.stop(); },
};

/* ---------------- Recorded Japanese voice (ships with the game, works on every device) ---------------- */
function silentWavUrl() {
  const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
const Clips = {
  banks: {}, loading: {}, failed: {}, active: [], token: 0, gain: null,
  get ok() { return typeof AUDIO_INDEX !== 'undefined'; },
  lookup(part, slow) { const I = AUDIO_INDEX; part = ({ 'づ': 'ず', 'ぢ': 'じ' })[part] || part; return (slow && I.slow[part]) || I.clips[part] || null; },
  parts(text) { return String(text).replace(/[。、！？!?,.]/g, ' ').split(/\s+/).filter(Boolean); },
  can(text) { return this.ok && this.parts(text).length > 0 && this.parts(text).every(p => this.lookup(p)); },
  load(bank) {
    if (this.banks[bank]) return Promise.resolve(this.banks[bank]);
    if (this.loading[bank]) return this.loading[bank];
    if (!Sfx.init()) return Promise.reject(new Error('no audio'));
    this.loading[bank] = fetch('audio/' + bank + '.mp3').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(ab => new Promise((res, rej) => Sfx.ctx.decodeAudioData(ab, res, rej)))
      .then(buf => { this.banks[bank] = buf; return buf; })
      .catch(e => { delete this.loading[bank]; this.failed[bank] = String(e && e.message || e); throw e; });
    return this.loading[bank];
  },
  preload() { return this.load('core').then(() => this.load('chunks')).then(() => this.load('lab')).then(() => this.load('forms')).catch(() => { }); },
  stop() { this.token++; this.active.forEach(s => { try { s.stop(); } catch (e) { /* ended */ } }); this.active = []; },
  async play(text, slow) {
    const parts = this.parts(text), token = ++this.token;
    this.active.forEach(s => { try { s.stop(); } catch (e) { /* ended */ } }); this.active = [];
    const slots = parts.map(p => this.lookup(p, slow));
    const need = [...new Set(slots.map(x => x[0]))];
    const bufs = await Promise.all(need.map(b => this.load(b)));
    if (token !== this.token) return;                       // a newer sound took over
    const bank = {}; need.forEach((b, i) => bank[b] = bufs[i]);
    const c = Sfx.ctx; Sfx.ensure();
    if (!this.gain) { this.gain = c.createGain(); this.gain.gain.value = 1.35; this.gain.connect(Sfx.master); }
    let t = c.currentTime + 0.03;
    const gap = slow ? (parts.length > 1 ? 0.55 : 0) : 0.07;
    slots.forEach(([b, start, dur]) => {
      const src = c.createBufferSource(); src.buffer = bank[b]; src.connect(this.gain);
      const from = Math.max(0, start - 0.03), len = dur + 0.07;
      src.start(t, from, len); this.active.push(src); t += dur + gap;
    });
    const ms = (t - c.currentTime) * 1000;
    return new Promise(res => setTimeout(() => res(), Math.max(0, ms)));
  },
};

/* ---------------- Speech: recorded voice first, the device's own voice as a backup ---------------- */
const Speech = {
  supported: 'speechSynthesis' in window,
  voices: [], voice: null, warned: false, current: null,
  init() {
    if (!this.supported) return;
    const load = () => { this.voices = speechSynthesis.getVoices().filter(v => /^ja/i.test((v.lang || '').replace('_', '-'))); this.choose(); };
    load();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', load); else speechSynthesis.onvoiceschanged = load;
  },
  choose() {
    if (!this.voices.length) { this.voice = null; return; }
    const want = Store.s.voiceName;
    let v = want && this.voices.find(x => x.name === want);
    if (!v) {
      const rank = x => (/premium|enhanced|natural|nanami|kyoko|o-ren|google/i.test(x.name) ? 0 : 1) + (x.localService ? 0.1 : 0);
      v = this.voices.slice().sort((a, b) => rank(a) - rank(b))[0];
    }
    this.voice = v;
  },
  get ok() { return this.supported && this.voices.length > 0; },
  speak(text, opts = {}) {
    if (!Store.s.voice || !text) return Promise.resolve();
    text = String(text).trim();
    if (/^[っッー]+$/.test(text)) return Promise.resolve();     // a silent beat has no sound of its own
    Sfx.ensure();
    this.stop();
    if (Store.s.voiceMode !== 'device' && Clips.can(text)) {
      return Clips.play(text, opts.slow).catch(() => this.tts(text, opts));
    }
    return this.tts(text, opts);
  },
  tts(text, opts = {}) {
    text = text.replace(/\s+/g, '');
    if (!this.supported) return Promise.resolve();
    if (!this.voices.length) { this.init(); }
    if (!this.ok && !this.warned) { this.warned = true; toast('🔇 Could not play the sound. Turn your volume up, switch off silent mode, or try Chrome, Edge or Safari.', 6000); }
    return new Promise(res => {
      try {
        const busy = speechSynthesis.speaking || speechSynthesis.pending;
        if (busy) speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ja-JP'; if (this.voice) u.voice = this.voice;
        u.rate = Math.max(0.3, Math.min(1.3, Store.s.rate * (opts.slow ? 0.55 : 1)));
        u.pitch = 1.05;
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin;
        this.current = u; // keep a reference (some browsers garbage-collect it)
        if (busy) setTimeout(() => speechSynthesis.speak(u), 90); else speechSynthesis.speak(u); // Chrome drops a speak() right after cancel()
        setTimeout(fin, 1800 + text.length * 420 / (opts.slow ? 0.6 : 1));
      } catch (e) { res(); }
    });
  },
  stop() { Clips.stop(); try { if (this.supported) speechSynthesis.cancel(); } catch (e) { /* ignore */ } },
};
Speech.init();
/* what to say for a particle on its own */
function say(text) { return Speech.speak(text); }

/* ---------------- Toasts, modals, confetti ---------------- */
function toast(msg, ms = 2600) {
  const box = $('#toasts'); if (!box) return;
  const t = h('div', { class: 'toast', html: msg }); box.append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, ms);
}
function modal({ title, html, buttons }) {
  const root = $('#modal');
  root.innerHTML = '';
  const box = h('div', { class: 'modal-box' }, h('h2', { html: title || '' }), h('div', { class: 'modal-body', html: html || '' }));
  const row = h('div', { class: 'modal-btns' });
  (buttons || [{ label: 'OK' }]).forEach(b => row.append(h('button', { class: 'btn ' + (b.cls || ''), onclick: () => { root.classList.remove('show'); root.innerHTML = ''; b.onclick && b.onclick(); } }, b.label)));
  box.append(row); root.append(box); root.classList.add('show');
  return box;
}
const Confetti = {
  cv: null, ctx: null, parts: [], run: false,
  init() { this.cv = $('#confetti'); this.ctx = this.cv.getContext('2d'); const fit = () => { this.cv.width = innerWidth; this.cv.height = innerHeight; }; fit(); addEventListener('resize', fit); },
  burst(n = 90, x, y, emojis) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!this.cv) this.init();
    const cols = ['#ff6b6b', '#ffd23f', '#2ec4b6', '#4cc9f0', '#7b5cff', '#ff9f1c', '#ff6fb5'];
    const cx = x == null ? innerWidth / 2 : x, cy = y == null ? innerHeight * 0.35 : y;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 9;
      this.parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6, g: 0.28 + Math.random() * 0.1, r: 5 + Math.random() * 7, c: pick(cols), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, life: 90 + Math.random() * 50, e: emojis && Math.random() < 0.35 ? pick(emojis) : null });
    }
    if (!this.run) { this.run = true; requestAnimationFrame(() => this.frame()); }
  },
  frame() {
    const c = this.ctx; c.clearRect(0, 0, this.cv.width, this.cv.height);
    this.parts = this.parts.filter(p => p.life > 0 && p.y < this.cv.height + 30);
    for (const p of this.parts) {
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.99; p.rot += p.vr; p.life--;
      c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.min(1, p.life / 30);
      if (p.e) { c.font = '22px serif'; c.fillText(p.e, -10, 8); } else { c.fillStyle = p.c; c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); }
      c.restore();
    }
    if (this.parts.length) requestAnimationFrame(() => this.frame()); else { this.run = false; c.clearRect(0, 0, this.cv.width, this.cv.height); }
  },
};
function floatText(text, el, cls) {
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
  const f = h('div', { class: 'float-text ' + (cls || ''), style: { left: (r.left + r.width / 2) + 'px', top: r.top + 'px' } }, text);
  document.body.append(f); setTimeout(() => f.remove(), 1200);
}

/* ---------------- Display settings: Japanese / romaji / English ---------------- */
const Show = {
  get jp() { return Store.s.kana; }, get rm() { return Store.s.romaji; }, get en() { return Store.s.english; },
};
/* A text block that respects the three switches. Pass pieces you have; hidden ones disappear. */
function textBlock({ jp, rm, en, cls }) {
  const d = h('div', { class: 'tb ' + (cls || '') });
  if (jp && Show.jp) d.append(h('div', { class: 'tb-jp', html: jp }));
  if (rm && Show.rm) d.append(h('div', { class: 'tb-rm' }, rm));
  if (en && Show.en) d.append(h('div', { class: 'tb-en' }, en));
  return d;
}

/* ---------------- Levels, XP and badges ---------------- */
const LEVEL_TITLES = ['Seedling 🌱', 'Little Tanuki 🦝', 'Kitsune 🦊', 'Sakura Scout 🌸', 'Ninja 🥷', 'Samurai ⚔️', 'Dragon Rider 🐉', 'Word Wizard 🧙', 'Grand Sensei 🎓', 'Legend 👑'];
const Level = {
  xpFor(l) { return 60 * (l - 1) * (l - 1); },
  of(xp) { let l = 1; while (xp >= this.xpFor(l + 1)) l++; return l; },
  title(l) { return LEVEL_TITLES[Math.min(l - 1, LEVEL_TITLES.length - 1)]; },
  progress(xp) { const l = this.of(xp), a = this.xpFor(l), b = this.xpFor(l + 1); return { level: l, pct: (xp - a) / (b - a), into: xp - a, need: b - a }; },
};
const BADGES = [
  { id: 'first', emoji: '🌟', name: 'First Steps', desc: 'Finish your first game', test: s => s.stats.games >= 1 },
  { id: 'perfect', emoji: '💯', name: 'Perfect Game', desc: 'Answer every question right', test: s => s.stats.perfect >= 1 },
  { id: 'combo5', emoji: '🔥', name: 'On Fire', desc: '5 right answers in a row', test: s => s.stats.bestCombo >= 5 },
  { id: 'combo10', emoji: '⚡', name: 'Unstoppable', desc: '10 right answers in a row', test: s => s.stats.bestCombo >= 10 },
  { id: 'words25', emoji: '📚', name: 'Word Collector', desc: 'Master 25 words', test: () => Mastery.masteredWords() >= 25 },
  { id: 'words75', emoji: '🏆', name: 'Word Champion', desc: 'Master 75 words', test: () => Mastery.masteredWords() >= 75 },
  { id: 'kana20', emoji: '🈁', name: 'Kana Star', desc: 'Master 20 kana', test: () => Mastery.masteredKana() >= 20 },
  { id: 'kana60', emoji: '🎌', name: 'Kana Master', desc: 'Master 60 kana', test: () => Mastery.masteredKana() >= 60 },
  { id: 'past', emoji: '⏪', name: 'Past Tense Pro', desc: '30 correct past-tense answers', test: s => (s.stats.byType.conj || 0) >= 30 },
  { id: 'sent', emoji: '🧩', name: 'Sentence Sensei', desc: 'Build 20 sentences', test: s => (s.stats.byType.sentence || 0) >= 20 },
  { id: 'write', emoji: '✍️', name: 'Little Artist', desc: 'Write 15 characters', test: s => (s.stats.byType.write || 0) >= 15 },
  { id: 'pron', emoji: '🎤', name: 'Sound Star', desc: '20 pronunciation answers', test: s => (s.stats.byType.pron || 0) >= 20 },
  { id: 'streak3', emoji: '📅', name: '3-Day Streak', desc: 'Play 3 days in a row', test: s => s.streak >= 3 },
  { id: 'streak7', emoji: '🗓️', name: 'Week Warrior', desc: 'Play 7 days in a row', test: s => s.streak >= 7 },
  ...SUBJECTS.map(sub => ({ id: 'sub_' + sub.id, emoji: sub.emoji, name: sub.en + ' Expert', desc: 'Reach 50% mastery in ' + sub.en, test: () => Mastery.subjectPct(sub.id) >= 50 })),
];
const Rewards = {
  addXP(n) {
    const before = Level.of(Store.data.xp);
    Store.data.xp += n;
    const after = Level.of(Store.data.xp);
    return after > before ? after : 0;
  },
  touchDay() {
    const d = today();
    if (Store.data.lastDay === d) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yd = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    Store.data.streak = Store.data.lastDay === yd ? Store.data.streak + 1 : 1;
    Store.data.lastDay = d; Store.data.days++;
  },
  checkBadges() {
    const got = [];
    BADGES.forEach(b => { if (!Store.data.badges[b.id] && b.test(Store.data)) { Store.data.badges[b.id] = Date.now(); got.push(b); } });
    return got;
  },
};

/* the cheerful fox says things in Japanese, too */
const CHEERS = [
  ['すごい！', 'sugoi!', 'Awesome!'], ['やったね！', 'yatta ne!', 'You did it!'], ['かんぺき！', 'kanpeki!', 'Perfect!'],
  ['いいね！', 'ii ne!', 'Nice!'], ['じょうず！', 'jōzu!', 'Great job!'], ['さすが！', 'sasuga!', 'As expected of you!'], ['よくできました！', 'yoku dekimashita!', 'Well done!'],
];
const OOPS = [
  ['だいじょうぶ！', 'daijōbu!', "It's okay!"], ['もういちど！', 'mō ichido!', 'One more time!'], ['がんばれ！', 'ganbare!', 'Keep going!'], ['おしい！', 'oshii!', 'So close!'],
];
