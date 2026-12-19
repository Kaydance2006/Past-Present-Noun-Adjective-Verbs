/* =====================================================================
   Nihongo Quest - GAME RUNNER
   Plays a list of questions: multiple choice, tile builder, finger writing.
   ===================================================================== */

const JP_FONT = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Noto Sans JP","Noto Sans CJK JP","IPAGothic",sans-serif';

/* ---------- audio buttons ---------- */
function audioBtn(text, big) {
  const wrap = h('div', { class: 'audio-row' + (big ? ' big' : '') });
  wrap.append(
    h('button', { class: 'audio-btn', 'aria-label': 'Listen', onclick: e => { e.stopPropagation(); Speech.speak(text); Sfx.play('pop'); } }, '🔊'),
    h('button', { class: 'audio-btn slow', 'aria-label': 'Listen slowly', title: 'Slowly', onclick: e => { e.stopPropagation(); Speech.speak(text, { slow: true }); Sfx.play('pop'); } }, '🐢'));
  return wrap;
}
function stimEl(s) {
  const d = h('div', { class: 'stim' });
  if (s.big && s.audio) d.append(audioBtn(s.audio, true));
  if (s.emoji) d.append(h('div', { class: 'stim-emoji ' + (s.emojiClass || '') }, s.emoji));
  if (s.chips) d.append(h('div', { class: 'chips' }, s.chips.map(c => h('span', { class: 'chip', style: { background: c.color }, html: c.html }))));
  const plainLen = (s.jp || '').replace(/<[^>]*>/g, '').length;
  const tb = h('div', { class: 'tb' + (s.bigText ? ' big' : '') + (s.bigKana ? ' bigkana' : '') + (plainLen > 8 ? ' long' : '') });
  if (s.jp && (Show.jp || s.forceJp)) tb.append(h('div', { class: 'tb-jp', html: s.jpRaw ? s.jp : esc(s.jp) }));
  if (s.rm && Show.rm) tb.append(h('div', { class: 'tb-rm' }, s.rm));
  if (s.en && Show.en) tb.append(h('div', { class: 'tb-en' }, s.en));
  if (s.goal && Show.en) tb.append(h('div', { class: 'tb-goal' }, '➜ “' + s.goal + '”'));
  if (tb.children.length) d.append(tb);
  if (s.audio && !s.big) d.append(audioBtn(s.audio));
  return d;
}
function choiceEl(c) {
  const b = h('button', { class: 'choice main-' + c.main, style: c.color ? { '--c': c.color } : null });
  if (c.main === 'emoji') b.append(h('span', { class: 'ch-emoji' }, c.emoji));
  else if (c.main === 'jp') {
    b.append(h('span', { class: 'ch-jp' }, c.jp));
    if (c.rm && Show.rm && !c.hideRm) b.append(h('span', { class: 'ch-rm' }, c.rm));
    if (c.text && c.showEn && Show.en) b.append(h('span', { class: 'ch-en' }, c.text));
  } else if (c.main === 'en') b.append(h('span', { class: 'ch-en big' }, c.text));
  else if (c.main === 'rm' || c.main === 'num') b.append(h('span', { class: 'ch-rm big' }, c.text));
  else if (c.main === 'team') b.append(h('span', { class: 'ch-team-emoji' }, c.team.emoji), h('span', { class: 'ch-team-name' }, c.team.short), h('span', { class: 'ch-team-jp' }, c.team.jp));
  return b;
}

/* ---------- finger-writing box ---------- */
function drawGlyph(ctx, ch, S, small, color) {
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const fs = small ? S * 0.5 : S * 0.8;
  ctx.font = `500 ${fs}px ${JP_FONT}`;
  ctx.fillText(ch, small ? S * 0.3 : S * 0.5, small ? S * 0.72 : S * 0.53);
}
function dilate(g, N, r) {
  const tmp = new Uint8Array(N * N), out = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!g[y * N + x]) continue;
    for (let dx = -r; dx <= r; dx++) { const xx = x + dx; if (xx >= 0 && xx < N) tmp[y * N + xx] = 1; }
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!tmp[y * N + x]) continue;
    for (let dy = -r; dy <= r; dy++) { const yy = y + dy; if (yy >= 0 && yy < N) out[yy * N + x] = 1; }
  }
  return out;
}
function gridOf(source, N) {
  const t = document.createElement('canvas'); t.width = t.height = N;
  const c = t.getContext('2d', { willReadFrequently: true }); c.drawImage(source, 0, 0, N, N);
  const d = c.getImageData(0, 0, N, N).data, g = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) g[i] = d[i * 4 + 3] > 40 ? 1 : 0;
  return g;
}
/* how well does the drawing cover the model character (and stay inside it)? */
/* Used for TRACING only (the guide is visible, so "did you follow it?" is a fair question).
   Pixel overlap cannot reliably tell similar kana apart (あ contains め), so writing from
   memory is always self-checked against the model instead.                                  */
function inkScore(userCanvas, ch, small, r) {
  const N = 48, gl = document.createElement('canvas'); gl.width = gl.height = N;
  drawGlyph(gl.getContext('2d'), ch, N, small, '#000');
  const T = gridOf(gl, N), U = gridOf(userCanvas, N);
  const Td = dilate(T, N, r || 3), Ud = dilate(U, N, r || 3);
  let t = 0, u = 0, tc = 0, up = 0;
  for (let i = 0; i < N * N; i++) { if (T[i]) { t++; if (Ud[i]) tc++; } if (U[i]) { u++; if (Td[i]) up++; } }
  const cov = t ? tc / t : 0, prec = u ? up / u : 0;
  return { cov, prec, ink: u, pass: u > 14 && cov >= 0.7 && prec >= 0.7 };
}
function WriteBox(ch, ghost) {
  const small = SMALL.includes(ch);
  const wrap = h('div', { class: 'wbox' + (small ? ' small' : '') });
  const under = h('canvas', { width: 240, height: 240, class: 'wc-under' });
  const cv = h('canvas', { width: 240, height: 240, class: 'wc-draw' });
  wrap.append(under, cv);
  const uc = under.getContext('2d'), dc = cv.getContext('2d');
  const strokes = []; let cur = null, showGhost = ghost, ghostColor = '#c7d0f8';
  function paintUnder() {
    uc.clearRect(0, 0, 240, 240);
    uc.save(); uc.strokeStyle = '#e3e8ff'; uc.lineWidth = 2; uc.setLineDash([8, 8]);
    uc.beginPath(); uc.moveTo(120, 8); uc.lineTo(120, 232); uc.moveTo(8, 120); uc.lineTo(232, 120); uc.stroke(); uc.restore();
    if (showGhost) drawGlyph(uc, ch, 240, small, ghostColor);
  }
  function redraw() {
    dc.clearRect(0, 0, 240, 240); dc.lineCap = 'round'; dc.lineJoin = 'round'; dc.lineWidth = 15; dc.strokeStyle = '#3b3f9e';
    strokes.forEach(s => { dc.beginPath(); s.forEach((p, i) => i ? dc.lineTo(p[0], p[1]) : dc.moveTo(p[0], p[1])); if (s.length === 1) dc.lineTo(s[0][0] + 0.1, s[0][1]); dc.stroke(); });
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 240 / r.width, (e.clientY - r.top) * 240 / r.height]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); Sfx.ensure(); cur = [pos(e)]; strokes.push(cur); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } redraw(); });
  cv.addEventListener('pointermove', e => { if (!cur) return; cur.push(pos(e)); redraw(); });
  const up = () => { if (cur) { cur = null; Sfx.play('tap'); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  paintUnder();
  return {
    el: wrap, ch, small, strokes,
    clear() { strokes.length = 0; redraw(); wrap.classList.remove('bad', 'good'); },
    undo() { strokes.pop(); redraw(); },
    setGhost(on, color) { showGhost = on; ghostColor = color || '#c7d0f8'; paintUnder(); },
    score() { return inkScore(cv, ch, small, 3); },
    mark(ok) { wrap.classList.toggle('good', ok); wrap.classList.toggle('bad', !ok); },
  };
}

/* ---------- the runner ---------- */
const Quiz = {
  cfg: null, S: null, q: null, idx: 0, total: 0, correct: 0, combo: 0, bestCombo: 0, xp: 0, wrongs: [], pending: [], answered: false,
  cycle: [], timer: null, timeLeft: 0, attempts: 0, startLevel: 1, results: [],

  start(cfg) {
    Speech.stop(); Sfx.ensure(); Music.sync();
    this.cfg = cfg; this.S = { subject: cfg.subject || 'all', keys: new Set(), last: {} };
    this.idx = 0; this.total = cfg.timed ? 999 : (cfg.count || 10); this.correct = 0; this.combo = 0; this.bestCombo = 0; this.xp = 0; this.wrongs = []; this.pending = []; this.cycle = [];
    this.startLevel = Level.of(Store.data.xp); this.results = [];
    clearInterval(this.timer);
    if (cfg.timed) { this.timeLeft = cfg.timed; this.timer = setInterval(() => this.tick(), 100); }
    this.shell(); this.next();
  },
  tick() {
    this.timeLeft -= 0.1;
    const bar = $('#q-timer i'); if (bar) bar.style.width = Math.max(0, this.timeLeft / this.cfg.timed * 100) + '%';
    const lbl = $('#q-time'); if (lbl) lbl.textContent = Math.max(0, Math.ceil(this.timeLeft));
    if (this.timeLeft <= 0) { clearInterval(this.timer); this.timer = null; this.finish(); }
  },
  genQ() {
    if (this.cfg.make) return unique(() => this.cfg.make(this.S), this.S);
    if (!this.cycle.length) this.cycle = shuffle(this.cfg.gens);
    const g = this.cycle.pop();
    return unique(() => g(this.S), this.S);
  },
  shell() {
    const app = $('#app'); app.innerHTML = '';
    document.body.classList.add('in-quiz'); document.body.classList.remove('in-hub');
    const c = this.cfg;
    app.append(h('section', { class: 'quiz', style: { '--theme': c.color || '#4c6ef5' } },
      h('div', { class: 'q-top' },
        h('button', { class: 'icon-btn', 'aria-label': 'Leave game', onclick: () => this.confirmExit() }, '✕'),
        h('div', { class: 'q-progress', id: 'q-progress' }, h('i')),
        h('div', { class: 'q-stat', id: 'q-score' }, '⭐ 0'),
        h('div', { class: 'q-stat combo', id: 'q-combo' }, '')),
      c.timed ? h('div', { class: 'q-timerrow' }, h('div', { class: 'q-timer', id: 'q-timer' }, h('i')), h('b', { id: 'q-time' }, c.timed)) : null,
      h('div', { class: 'q-title' }, h('span', {}, `${c.emoji || ''} ${c.title || ''}`),
        h('div', { class: 'mascot', id: 'mascot' }, h('div', { class: 'mascot-bubble', id: 'mascot-bubble' }), h('div', { class: 'mascot-face', id: 'mascot-face' }, Store.data.avatar || '🦊'))),
      h('div', { class: 'q-body', id: 'q-body' }),
      h('div', { class: 'fb', id: 'fb' })));
  },
  confirmExit() {
    modal({ title: 'Leave this game?', html: 'Your progress so far will be saved.', buttons: [{ label: 'Keep playing', cls: 'primary' }, { label: 'Leave', onclick: () => { clearInterval(this.timer); this.timer = null; Speech.stop(); App.go('home'); } }] });
  },
  say(lines, mood) {
    const b = $('#mascot-bubble'), f = $('#mascot-face'); if (!b) return;
    const [jp, rm, en] = lines;
    let html = '';
    if (Show.jp) html += `<b>${esc(jp)}</b>`;
    if (Show.rm) html += `<small>${esc(rm)}</small>`;
    if (Show.en || (!Show.jp && !Show.rm)) html += `<small>${esc(en)}</small>`;
    b.innerHTML = html; b.classList.add('show');
    f.className = 'mascot-face ' + (mood || ''); void f.offsetWidth; f.classList.add('react');
    clearTimeout(this._mt); this._mt = setTimeout(() => b.classList.remove('show'), 2600);
  },
  next() {
    $('#fb').className = 'fb'; $('#fb').innerHTML = '';
    if (!this.cfg.timed && this.idx >= this.total) {
      if (this.pending.length) { this.total++; const p = this.pending.shift(); this.q = this.regen(p); }
      else return this.finish();
    } else if (this.pending.length && this.idx > 0 && this.idx % 4 === 0 && !this.cfg.timed) {
      const p = this.pending.shift(); this.q = this.regen(p);
    } else this.q = this.genQ();
    this.S.keys.add(this.q.key); Seen.mark(this.q.key);
    this.answered = false; this.attempts = 0; this.placed = []; this._draw = null;
    this.progress();
    this.render();
  },
  regen(p) { try { const q = p.gen(this.S, p.force); q.isRetry = true; return q; } catch (e) { return this.genQ(); } },
  progress() {
    const bar = $('#q-progress i'); if (bar) bar.style.width = (this.cfg.timed ? 100 : (this.idx / this.total * 100)) + '%';
    const sc = $('#q-score'); if (sc) sc.textContent = '⭐ ' + this.correct;
    const cb = $('#q-combo'); if (cb) { cb.textContent = this.combo >= 2 ? `🔥 ×${this.combo}` : ''; cb.classList.toggle('hot', this.combo >= 3); }
  },
  render() {
    const q = this.q, body = $('#q-body'); body.innerHTML = '';
    body.classList.remove('enter'); void body.offsetWidth; body.classList.add('enter');
    body.append(h('div', { class: 'q-instr' + (q.isRetry ? ' retry' : '') }, (q.isRetry ? '🔁 Second chance! ' : '') + q.instr));
    const card = h('div', { class: 'stim-card' }, stimEl(q.stim));
    body.append(card);
    if (q.kind === 'mc') this.renderMC(body);
    if (q.kind === 'build') this.renderBuild(body);
    if (q.kind === 'write') this.renderWrite(body);
    const sp = q.speak || (q.stim && q.stim.auto && q.stim.audio);
    if (sp && Store.s.autoplay && Store.s.voice) setTimeout(() => { if (this.q === q && !this.answered) Speech.speak(sp); }, 350);
  },

  /* ---- multiple choice ---- */
  renderMC(body) {
    const q = this.q;
    const kinds = new Set(q.choices.map(c => c.main));
    const longest = Math.max(...q.choices.map(c => c.main === 'jp' ? c.jp.length : (c.main === 'en' ? c.text.length / 1.6 : 0)));
    const wrap = h('div', { class: 'choices ch-' + [...kinds].join(' ch-') + ' n' + q.choices.length + (longest >= 8 ? ' one-col' : longest >= 6 ? ' long' : '') });
    q.choices.forEach((c, i) => {
      const b = choiceEl(c); b.dataset.i = i; b.style.setProperty('--d', (i * 60) + 'ms');
      b.addEventListener('click', () => this.choose(i, b));
      wrap.append(b);
    });
    body.append(wrap);
    this._keyh && removeEventListener('keydown', this._keyh);
    this._keyh = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= q.choices.length && !this.answered && !e.target.closest('input,textarea')) { const bs = $$('.choice'); if (bs[n - 1]) bs[n - 1].click(); } else if ((e.key === 'Enter') && this.answered) { const nb = $('#fb .next'); if (nb) nb.click(); } };
    addEventListener('keydown', this._keyh);
  },
  choose(i, btn) {
    if (this.answered) return;
    const q = this.q, c = q.choices[i];
    $$('.choice').forEach((b, j) => { b.disabled = true; if (q.choices[j].correct) b.classList.add('right'); });
    if (!c.correct) btn.classList.add('wrong');
    this.result(c.correct, { why: c.why, chosen: c });
  },

  /* ---- tile builder ---- */
  renderBuild(body) {
    const q = this.q;
    const slots = h('div', { class: 'slots' }), bank = h('div', { class: 'bank' });
    const checkBtn = h('button', { class: 'btn primary check', disabled: true, onclick: () => this.checkBuild() }, 'Check ✔');
    const hint = h('div', { class: 'build-hint', id: 'build-hint' });
    const draw = () => {
      slots.innerHTML = ''; bank.innerHTML = '';
      for (let i = 0; i < q.slots; i++) {
        const id = this.placed[i];
        if (id) { const t = q.tiles.find(x => x.id === id); slots.append(h('button', { class: 'slot filled tile role-' + t.role + (q.wordMode ? ' kana' : ''), html: t.html, onclick: () => { if (this.answered) return; this.placed.splice(i, 1); Sfx.play('tap'); draw(); } })); }
        else slots.append(h('div', { class: 'slot' + (i === this.placed.length ? ' next' : '') }));
      }
      q.tiles.filter(t => !this.placed.includes(t.id)).forEach(t => bank.append(h('button', { class: 'tile role-' + t.role + (q.wordMode ? ' kana' : ''), html: t.html, onclick: () => {
        if (this.answered || this.placed.length >= q.slots) return;
        this.placed.push(t.id); Sfx.play('tap'); if (q.wordMode) Speech.speak(t.jp); draw();
      } })));
      checkBtn.disabled = this.placed.length !== q.slots || this.answered;
    };
    this._draw = draw; draw();
    body.append(slots, bank, hint, h('div', { class: 'build-actions' }, h('button', { class: 'btn ghost', onclick: () => { if (this.answered) return; this.placed = []; draw(); } }, '↺ Clear'), checkBtn));
  },
  checkBuild() {
    if (this.answered) return;
    const q = this.q, res = q.check(this.placed);
    if (res.ok) { $$('.slot').forEach(s => s.classList.add('right')); return this.result(true, { second: this.attempts > 0 }); }
    this.attempts++;
    const slots = $('.slots'); slots.classList.remove('shake'); void slots.offsetWidth; slots.classList.add('shake'); Sfx.play('wrong');
    if (this.attempts >= 2) { $$('.slot').forEach(s => s.classList.add('wrong')); return this.result(false, { why: res.why }); }
    $('#build-hint').innerHTML = '💡 ' + esc(res.why || 'Try again!');
    this.say(OOPS[rnd(OOPS.length)], 'sad');
  },

  /* ---- finger writing ---- */
  renderWrite(body) {
    const q = this.q; this.boxes = [];
    const row = h('div', { class: 'wrow n' + q.chars.length });
    q.chars.forEach(ch => { const b = WriteBox(ch, q.mode === 'trace'); this.boxes.push(b); row.append(b.el); });
    const note = h('div', { class: 'build-hint', id: 'build-hint' }, q.chars.some(c => SMALL.includes(c)) ? '✏️ Tiny kana (っ ゃ ゅ ょ) are written small, in the lower-left corner.' : (q.mode === 'trace' ? '✏️ Follow the light letters with your finger.' : '✏️ Use the dotted cross to keep your letters neat.'));
    const acts = h('div', { class: 'build-actions' },
      h('button', { class: 'btn ghost', onclick: () => this.boxes.forEach(b => b.undo()) }, '↶ Undo'),
      h('button', { class: 'btn ghost', onclick: () => this.boxes.forEach(b => { b.clear(); }) }, '🗑 Clear'),
      h('button', { class: 'btn ghost', onclick: e => { this._peek = !this._peek; this.boxes.forEach(b => b.setGhost(this._peek || q.mode === 'trace')); e.target.textContent = this._peek ? '🙈 Hide' : '👁 Peek'; } }, '👁 Peek'),
      h('button', { class: 'btn primary check', onclick: () => this.checkWrite() }, 'Check ✔'));
    this._peek = false;
    body.append(row, note, acts, h('div', { id: 'self-grade' }));
  },
  checkWrite() {
    if (this.answered) return;
    const q = this.q, res = this.boxes.map(b => b.score());
    if (res.some(r => r.ink < 15)) { toast('✏️ Write in every box first!'); return; }
    const tracing = q.mode === 'trace';
    if (tracing) {
      res.forEach((r, i) => this.boxes[i].mark(r.pass));
      if (res.every(r => r.pass)) { Sfx.play('star'); return this.result(true, {}); }
    }
    this.attempts++;
    // writing from memory (or a loose trace): show the model in green and let the child judge honestly
    this.boxes.forEach((b, i) => { if (!tracing || !res[i].pass) b.setGhost(true, '#69db7c'); });
    Sfx.play(tracing ? 'wrong' : 'flip');
    const sg = $('#self-grade'); sg.innerHTML = '';
    sg.append(h('div', { class: 'build-hint' }, tracing ? '👀 Not quite on the lines — compare with the green model.' : '👀 Compare your writing with the green model. Is it the same?'),
      h('div', { class: 'build-actions' },
        h('button', { class: 'btn good', onclick: () => this.result(true, { self: true }) }, '✅ Mine is right!'),
        h('button', { class: 'btn', onclick: () => { if (this.attempts >= 2) return this.result(false, {}); this.boxes.forEach(b => { b.clear(); b.setGhost(q.mode === 'trace'); }); sg.innerHTML = ''; } }, this.attempts >= 2 ? 'Show me ➜' : '🔁 Try again')));
  },

  /* ---- scoring an answer ---- */
  result(ok, info) {
    if (this.answered) return;
    this.answered = true; if (this._draw) $$('.tile').forEach(t => t.disabled = true);
    const q = this.q; info = info || {};
    (q.mk || []).forEach(k => Mastery.record(k, ok));
    const st = Store.data.stats; st.answered++; if (ok) { st.correct++; st.byType[q.type] = (st.byType[q.type] || 0) + 1; }
    let gain = 0;
    if (ok) {
      this.correct++; this.combo++; this.bestCombo = Math.max(this.bestCombo, this.combo); st.bestCombo = Math.max(st.bestCombo, this.bestCombo);
      gain = (info.second || info.self ? 6 : 10) + Math.min(this.combo - 1, 5) * 2;
      this.xp += gain; this.progress();
      Sfx.play(this.combo >= 3 ? 'combo' : 'correct');
      Confetti.burst(this.combo >= 5 ? 70 : 26, null, innerHeight * 0.45);
      floatText('+' + gain, $('#q-score'), 'good');
      this.say(CHEERS[rnd(CHEERS.length)], 'happy');
    } else {
      this.combo = 0; this.progress(); Sfx.play('wrong');
      this.say(OOPS[rnd(OOPS.length)], 'sad');
      this.wrongs.push(q);
      if (q.again && this.pending.length < 3 && !q.isRetry && !this.cfg.timed) this.pending.push(q.again);
    }
    this.results.push(ok);
    Store.save();
    if (q.say && Store.s.voice) setTimeout(() => Speech.speak(q.say), ok ? 450 : 700);
    if (this.cfg.timed) {
      setTimeout(() => { if (this.timeLeft > 0) { this.idx++; this.next(); } }, ok ? 650 : 1500);
      if (!ok) this.showFB(ok, info, gain, true);
      return;
    }
    this.showFB(ok, info, gain);
  },
  showFB(ok, info, gain, quick) {
    const q = this.q, fb = $('#fb');
    const cheer = ok ? CHEERS[rnd(CHEERS.length)] : OOPS[rnd(OOPS.length)];
    fb.className = 'fb show ' + (ok ? 'ok' : 'bad');
    const head = h('div', { class: 'fb-head' }, h('span', { class: 'fb-icon' }, ok ? '✅' : '💪'), h('div', { class: 'fb-title' }, ok ? 'Correct!' : 'Not quite — now you know!'), ok ? h('span', { class: 'xp-chip' }, '+' + gain + ' XP') : null);
    const body = h('div', { class: 'fb-body' });
    if (!ok && info.why) body.append(h('div', { class: 'why', html: '💡 ' + esc(info.why) }));
    if (!ok && info.chosen && info.chosen.jp && q.type !== 'conj') { /* keep it light */ }
    body.append(h('div', { html: q.explain || '' }));
    const acts = h('div', { class: 'fb-actions' });
    if (q.say) acts.append(h('button', { class: 'btn ghost', onclick: () => Speech.speak(q.say) }, '🔊 Hear it'), h('button', { class: 'btn ghost', onclick: () => Speech.speak(q.say, { slow: true }) }, '🐢'));
    if (!quick) acts.append(h('button', { class: 'btn primary next', onclick: () => { Speech.stop(); Sfx.play('whoosh'); this.idx++; this.next(); } }, (this.idx + 1 >= this.total && !this.pending.length) ? 'Finish 🎉' : 'Next ▶'));
    fb.innerHTML = ''; fb.append(head, body, acts);
    setTimeout(() => { const nb = $('#fb .next'); if (nb) nb.focus({ preventScroll: true }); }, 50);
  },

  /* ---- results screen ---- */
  finish(forceStars) {
    clearInterval(this.timer); this.timer = null; Speech.stop();
    this._keyh && removeEventListener('keydown', this._keyh);
    const n = this.results.length, acc = n ? this.correct / n : 0, cfg = this.cfg;
    const stars = forceStars != null ? forceStars : cfg.timed ? (this.correct >= 18 ? 3 : this.correct >= 10 ? 2 : this.correct >= 4 ? 1 : 0) : (acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.4 ? 1 : 0);
    const bonus = 20 + stars * 10; this.xp += bonus;
    const st = Store.data.stats; st.games++; if (!cfg.timed && n >= 5 && this.wrongs.length === 0) st.perfect++;
    Store.data.stars += stars;
    Rewards.touchDay();
    const lv = Rewards.addXP(this.xp);
    const newBadges = Rewards.checkBadges();
    Store.save();
    document.body.classList.remove('in-quiz');
    const app = $('#app'); app.innerHTML = '';
    const sc = h('section', { class: 'results', style: { '--theme': cfg.color || '#4c6ef5' } });
    sc.append(h('div', { class: 'res-emoji' }, stars === 3 ? '🏆' : stars === 2 ? '🎉' : stars === 1 ? '👍' : '🌱'));
    sc.append(h('h1', {}, stars === 3 ? 'Amazing!' : stars === 2 ? 'Great job!' : stars === 1 ? 'Nice try!' : 'Keep going!'));
    sc.append(h('div', { class: 'res-stars' }, [1, 2, 3].map(i => h('span', { class: 'rstar' + (i <= stars ? ' on' : ''), style: { '--d': (i * 250) + 'ms' } }, '⭐'))));
    sc.append(h('div', { class: 'res-stats' },
      h('div', {}, h('b', {}, `${this.correct}/${n}`), h('span', {}, cfg.timed ? 'answers right' : 'correct')),
      h('div', {}, h('b', {}, '+' + this.xp), h('span', {}, 'XP earned')),
      h('div', {}, h('b', {}, '🔥' + this.bestCombo), h('span', {}, 'best streak'))));
    if (lv) sc.append(h('div', { class: 'levelup' }, `⬆️ LEVEL UP! You are now level ${lv}: ${Level.title(lv)}`));
    if (newBadges.length) sc.append(h('div', { class: 'newbadges' }, h('h3', {}, 'New badges!'), h('div', { class: 'badge-row' }, newBadges.map(b => h('div', { class: 'badge got' }, h('span', {}, b.emoji), h('small', {}, b.name))))));
    if (this.wrongs.length) {
      const seen = new Set();
      const list = h('div', { class: 'review' }, h('h3', {}, '🔁 Let’s remember these'));
      this.wrongs.forEach(q => { if (!q.say || seen.has(q.say)) return; seen.add(q.say); list.append(h('button', { class: 'review-item', onclick: () => Speech.speak(q.say) }, h('span', { class: 'ri-jp' }, q.say), h('span', {}, '🔊'))); });
      if (list.children.length > 1) sc.append(list);
    }
    sc.append(h('div', { class: 'res-actions' },
      h('button', { class: 'btn primary big', onclick: () => (cfg.restart ? cfg.restart() : Quiz.start(cfg)) }, '🔄 Play again (new questions!)'),
      h('button', { class: 'btn', onclick: () => App.go('home') }, '🏠 Home')));
    app.append(sc);
    if (App.refreshHud) App.refreshHud();
    Sfx.play(stars >= 2 ? 'fanfare' : 'tada');
    if (stars >= 1) Confetti.burst(160, null, innerHeight * 0.3, ['⭐', '🌸', '✨', '🎉']);
    if (lv) setTimeout(() => { Sfx.play('fanfare'); Confetti.burst(200, null, innerHeight * 0.3, ['👑', '🌟']); }, 700);
  },
};
