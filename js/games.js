/* =====================================================================
   Nihongo Quest - EXTRA GAMES & LEARNING SCREENS
   Memory Match, Flashcards (subject learning), Kana Chart, Pronunciation Lab
   ===================================================================== */

function subjectOf(id) { return SUBJECTS.find(s => s.id === id); }
function pageShell(title, emoji, color, onBack, extraClass) {
  const app = $('#app'); app.innerHTML = '';
  document.body.classList.remove('in-quiz'); document.body.classList.add('in-hub');
  const sec = h('section', { class: 'page ' + (extraClass || ''), style: { '--theme': color || '#4c6ef5' } },
    h('div', { class: 'page-head' }, h('button', { class: 'btn ghost back', onclick: onBack || (() => App.go('home')) }, '◀ Back'), h('h1', {}, `${emoji || ''} ${title}`)));
  app.append(sec); window.scrollTo(0, 0);
  return sec;
}

/* ================= MEMORY MATCH ================= */
const Memory = {
  start(subject) {
    const pool = wordsOf(subject).filter(w => !w.vo);
    let ids = null;
    for (let i = 0; i < 30; i++) {
      const pick6 = [];
      const bag = shuffle(pool);
      const emo = new Set(), kn = new Set();
      for (const w of bag) { if (pick6.length >= 6) break; if (emo.has(w.emoji) || kn.has(w.kana)) continue; emo.add(w.emoji); kn.add(w.kana); pick6.push(w); }
      const key = 'mm:' + pick6.map(w => w.id).sort().join(',');
      ids = pick6;
      if (!Seen.has(key)) { Seen.mark(key); break; }
      if (i === 29) Seen.mark(key);
    }
    const cards = shuffle(ids.flatMap(w => [{ w, side: 'pic' }, { w, side: 'word' }]));
    this.cards = cards; this.open = []; this.matched = 0; this.moves = 0; this.lock = false; this.misses = 0; this.ids = ids;
    this.subject = subject;
    const sub = subject !== 'all' ? subjectOf(subject) : null;
    const color = sub ? sub.color : '#12b886';
    const sec = pageShell('Memory Match', '🃏', color, () => { Speech.stop(); App.go('home'); });
    sec.append(h('p', { class: 'lead' }, 'Flip two cards. Match each picture with its Japanese word!'));
    sec.append(h('div', { class: 'mm-stats' }, h('span', { id: 'mm-moves' }, '👆 Moves: 0'), h('span', { id: 'mm-pairs' }, '💞 Pairs: 0/6')));
    const grid = h('div', { class: 'mm-grid' });
    cards.forEach((c, i) => {
      const face = c.side === 'pic'
        ? h('div', { class: 'mm-face' }, h('span', { class: 'mm-emoji' }, c.w.emoji), Show.en ? h('small', {}, c.w.en) : null)
        : h('div', { class: 'mm-face word' }, h('span', { class: 'mm-kana' }, c.w.kana), Show.rm ? h('small', {}, c.w.rm) : null);
      const el = h('button', { class: 'mm-card', 'aria-label': 'Card ' + (i + 1), onclick: () => this.flip(i, el) }, h('div', { class: 'mm-inner' }, h('div', { class: 'mm-back' }, '🌸'), face));
      c.el = el; grid.append(el);
    });
    sec.append(grid);
  },
  flip(i, el) {
    const c = this.cards[i];
    if (this.lock || el.classList.contains('open') || el.classList.contains('done')) return;
    el.classList.add('open'); Sfx.play('flip');
    if (c.side === 'word') Speech.speak(c.w.kana);
    this.open.push(c);
    if (this.open.length === 2) {
      this.moves++; $('#mm-moves').textContent = '👆 Moves: ' + this.moves;
      const [a, b] = this.open;
      if (a.w.id === b.w.id && a.side !== b.side) {
        this.matched++; $('#mm-pairs').textContent = `💞 Pairs: ${this.matched}/6`;
        setTimeout(() => { a.el.classList.add('done'); b.el.classList.add('done'); Sfx.play('match'); Confetti.burst(30, innerWidth / 2, innerHeight / 2); Mastery.record('w:' + a.w.id, true); Speech.speak(a.w.kana); }, 350);
        this.open = [];
        if (this.matched === 6) setTimeout(() => this.win(), 1300);
      } else {
        this.lock = true; this.misses++;
        setTimeout(() => { a.el.classList.remove('open'); b.el.classList.remove('open'); this.open = []; this.lock = false; }, 1000);
      }
    }
  },
  win() {
    const stars = this.moves <= 9 ? 3 : this.moves <= 13 ? 2 : 1;
    Quiz.cfg = { title: 'Memory Match', emoji: '🃏', color: '#12b886', restart: () => Memory.start(this.subject) };
    Quiz.results = Array(6).fill(true).concat(Array(this.misses).fill(false)); Quiz.correct = 6; Quiz.xp = 24; Quiz.bestCombo = 6 - Math.min(this.misses, 5); Quiz.wrongs = [];
    Store.data.stats.byType.memory = (Store.data.stats.byType.memory || 0) + 6;
    Quiz.finish(stars);
  },
};

/* ================= FLASHCARDS (learn a subject) ================= */
const Learn = {
  filter: 'all', slideshow: false,
  open(subject) {
    Store.s.subject = subject; Store.save();
    const sub = subjectOf(subject);
    const sec = pageShell(sub.en, sub.emoji, sub.color, () => { Learn.stopShow(); App.go('home'); });
    const ws = wordsOf(subject);
    sec.append(h('p', { class: 'lead' }, 'Tap a card to hear it. Tap again to flip it over!'));
    const tabs = h('div', { class: 'tabs' });
    [['all', 'All'], ['n', '🧸 Things'], ['v', '🏃 Actions'], ['i', '🌡️ い-words'], ['na', '🎀 な-words']].forEach(([id, label]) => {
      if (id !== 'all' && !ws.some(w => w.type === id)) return;
      tabs.append(h('button', { class: 'tab' + (this.filter === id ? ' on' : ''), onclick: () => { this.filter = id; this.open(subject); } }, label));
    });
    sec.append(tabs);
    sec.append(h('div', { class: 'learn-actions' },
      h('button', { class: 'btn primary', onclick: () => this.play(subject) }, '▶️ Play & Quiz this subject'),
      h('button', { class: 'btn', id: 'show-btn', onclick: () => this.toggleShow(ws) }, '🎬 Listen to all'),
      h('button', { class: 'btn', onclick: () => Memory.start(subject) }, '🃏 Memory Match')));
    const grid = h('div', { class: 'cards' });
    ws.filter(w => this.filter === 'all' || w.type === this.filter).forEach(w => {
      const m = Mastery.get('w:' + w.id);
      const card = h('button', { class: 'wcard t-' + w.type, 'data-id': w.id, style: { '--c': TEAMS[w.type].color }, onclick: () => { card.classList.toggle('flip'); Sfx.play('pop'); Speech.speak(w.kana); } },
        h('div', { class: 'wc-inner' },
          h('div', { class: 'wc-front' }, h('span', { class: 'wc-emoji' }, w.emoji), h('span', { class: 'wc-kana' }, w.kana), Show.rm ? h('small', {}, w.rm) : null, h('i', { class: 'dots' }, '●'.repeat(m.l) + '○'.repeat(5 - m.l))),
          h('div', { class: 'wc-back' }, h('span', { class: 'wc-en' }, w.en), h('small', {}, TEAMS[w.type].short), h('span', { class: 'wc-emoji sm' }, w.emoji))));
      grid.append(card);
    });
    sec.append(grid);
  },
  play(subject) { Store.s.subject = subject; Store.save(); App.startGame(GAMES[0], subject); },
  toggleShow(ws) {
    if (this.slideshow) return this.stopShow();
    this.slideshow = true; $('#show-btn').textContent = '⏹ Stop';
    const token = this.token = Math.random();
    (async () => {
      for (const w of ws.filter(x => this.filter === 'all' || x.type === this.filter)) {
        if (this.token !== token) return;
        const el = $(`.wcard[data-id="${w.id}"]`); if (el) { el.classList.add('spot'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
        await Speech.speak(w.kana); await sleep(500);
        if (el) el.classList.remove('spot');
      }
      this.stopShow();
    })();
  },
  stopShow() { this.slideshow = false; this.token = null; Speech.stop(); $$('.spot').forEach(e => e.classList.remove('spot')); const b = $('#show-btn'); if (b) b.textContent = '🎬 Listen to all'; },
};

/* ================= KANA CHART ================= */
const Chart = {
  group: 'k1',
  open() {
    const sec = pageShell('Hiragana Chart', '🈁', '#e64980');
    sec.append(h('p', { class: 'lead' }, 'Tap any kana to hear it. The dots show how well you know it.'));
    const tabs = h('div', { class: 'tabs' });
    KANA_GROUPS.forEach(g => tabs.append(h('button', { class: 'tab' + (this.group === g.id ? ' on' : ''), onclick: () => { this.group = g.id; this.open(); } }, `${g.emoji} ${g.name}`)));
    sec.append(tabs);
    const g = KANA_GROUPS.find(x => x.id === this.group);
    const chart = h('div', { class: 'kchart' });
    g.rows.forEach(r => { const row = h('div', { class: 'krow' + (g.id === 'k4' ? ' three' : '') }); r.forEach(([k, rm]) => {
      const m = Mastery.get('k:' + k);
      row.append(h('button', { class: 'kcell lv' + m.l, onclick: () => { Sfx.play('pop'); Speech.speak(k); const old = $('.kcell.sel'); if (old) old.classList.remove('sel'); } },
        h('span', { class: 'kk' }, k), Show.rm ? h('small', {}, rm) : null)); });
      chart.append(row); });
    sec.append(chart);
    sec.append(h('div', { class: 'learn-actions' },
      h('button', { class: 'btn primary', onclick: () => { Store.s.kanaGroups = [this.group]; Store.save(); App.startGame(GAMES.find(x => x.id === 'kana'), 'all'); } }, '🎯 Practice this group (Kana Dojo)'),
      h('button', { class: 'btn', onclick: () => { Store.s.kanaGroups = [this.group]; Store.save(); App.startGame(GAMES.find(x => x.id === 'write'), 'all'); } }, '✍️ Write this group'),
      h('button', { class: 'btn', onclick: () => { const i = KANA_GROUPS.findIndex(x => x.id === this.group); Store.s.kanaGroups = KANA_GROUPS.slice(0, i + 1).map(x => x.id); Store.save(); toast('✅ Kana games now use every group up to this one.'); } }, '➕ Use all groups up to here')));
    sec.append(h('div', { class: 'legend' }, h('span', { class: 'kcell lv0 mini' }, '○'), ' new  ', h('span', { class: 'kcell lv2 mini' }, '◐'), ' learning  ', h('span', { class: 'kcell lv5 mini' }, '●'), ' mastered'));
  },
};

/* ================= PRONUNCIATION LAB ================= */
const LAB_COLORS = ['#e8590c', '#4c6ef5', '#7048e8', '#f03e3e', '#ae3ec9', '#0ca678', '#d6336c', '#f59f00'];
let clapToken = 0;
async function clapBeats(word, host) {
  const token = ++clapToken, units = moraList(word);
  host.innerHTML = ''; host.classList.add('show');
  const boxes = units.map((u, i) => h('span', { class: 'beat' }, u, h('i', {}, i + 1))); boxes.forEach(b => host.append(b));
  host.append(h('span', { class: 'beat-count' }, units.length + ' beats'));
  for (let i = 0; i < boxes.length; i++) {
    if (clapToken !== token) return;
    boxes[i].classList.add('on'); Sfx.play('drum'); await sleep(540);
    boxes[i].classList.remove('on'); boxes[i].classList.add('done');
  }
  if (clapToken === token) await Speech.speak(word);
}
const Lab = {
  open() {
    const sec = pageShell('Pronunciation Lab', '🎤', '#ae3ec9');
    sec.append(h('p', { class: 'lead' }, 'Learn the sound rules of Japanese. Listen, clap the beats, then try the quiz!'));
    sec.append(h('div', { class: 'lab-top' },
      h('button', { class: 'btn', onclick: () => Chart.open() }, '🈁 Kana Chart (tap to hear)'),
      h('button', { class: 'btn primary', onclick: () => App.startGame(GAMES.find(g => g.id === 'sound'), 'all') }, '🎧 Mix of all sound quizzes')));
    const grid = h('div', { class: 'lab-grid' });
    PRON_LESSONS.forEach((l, i) => grid.append(h('button', { class: 'lab-card', style: { '--c': LAB_COLORS[i % LAB_COLORS.length] }, onclick: () => this.lesson(l, i) },
      h('span', { class: 'lab-emoji' }, l.emoji), h('b', {}, l.title), Show.jp ? h('small', {}, l.jp) : null)));
    sec.append(grid);
  },
  lesson(l, i) {
    clapToken++;
    const color = LAB_COLORS[i % LAB_COLORS.length];
    const sec = pageShell(l.title, l.emoji, color, () => Lab.open());
    sec.append(h('div', { class: 'rule-card' }, h('div', { class: 'rule-jp' }, Show.jp ? l.jp : ''), h('p', {}, l.rule)));
    sec.append(h('ul', { class: 'tips' }, l.tips.map(t => h('li', {}, t))));
    sec.append(h('h3', { class: 'ex-h' }, '👂 Listen & repeat'));
    const exs = h('div', { class: 'examples' });
    l.examples.forEach(([jp, rm, en]) => {
      const host = h('div', { class: 'beats-host' });
      exs.append(h('div', { class: 'ex' },
        h('div', { class: 'ex-row' },
          h('div', { class: 'ex-text' }, h('span', { class: 'ex-jp' }, jp), Show.rm ? h('small', { class: 'ex-rm' }, rm) : null, Show.en ? h('small', { class: 'ex-en' }, en) : null),
          h('div', { class: 'ex-btns' },
            h('button', { class: 'audio-btn', onclick: () => { Sfx.play('pop'); Speech.speak(jp); } }, '🔊'),
            h('button', { class: 'audio-btn slow', onclick: () => { Sfx.play('pop'); Speech.speak(jp, { slow: true }); } }, '🐢'),
            h('button', { class: 'audio-btn drum', title: 'Clap the beats', onclick: () => clapBeats(jp.replace(/[ー]/g, ''), host) }, '🥁'))),
        host));
    });
    sec.append(exs);
    sec.append(h('div', { class: 'learn-actions' },
      h('button', { class: 'btn primary big', onclick: () => App.startGame({ id: 'lab-' + l.id, emoji: l.emoji, name: l.title, color, make: S => qLesson(S, l), count: 6 }, 'all') }, '🎯 Try the quiz!'),
      h('button', { class: 'btn', onclick: () => { const nxt = PRON_LESSONS[(i + 1) % PRON_LESSONS.length]; Lab.lesson(nxt, (i + 1) % PRON_LESSONS.length); } }, 'Next rule ▶')));
  },
};
