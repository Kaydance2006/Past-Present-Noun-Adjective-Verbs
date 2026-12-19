/* =====================================================================
   Nihongo Quest - APP SHELL
   home, subjects, settings, progress, navigation
   ===================================================================== */

const AVATARS = ['🦊', '🐱', '🐶', '🐼', '🦄', '🐯', '🐸', '🐙', '🐰', '🐻', '🦉', '🐲'];
const EXTRA_GAMES = [
  { id: 'memory', emoji: '🃏', name: 'Memory Match', jp: 'しんけいすいじゃく', desc: 'Flip cards to match pictures and words.', color: '#12b886' },
  { id: 'lightning', emoji: '⚡', name: 'Lightning Round', jp: 'でんこうせっか', desc: '60 seconds. How many can you get?', color: '#fab005', gens: [qVocab, qKana, qConj, qPron], timed: 60 },
];

const App = {
  screen: 'home',
  go(screen) {
    Speech.stop(); Learn.stopShow && Learn.stopShow(); clapToken++;
    Quiz._keyh && removeEventListener('keydown', Quiz._keyh);
    clearInterval(Quiz.timer); Quiz.timer = null;
    this.screen = screen;
    document.body.classList.remove('in-quiz'); document.body.classList.add('in-hub');
    ({ home: () => this.home(), settings: () => this.settings(), progress: () => this.progress(), lab: () => Lab.open(), chart: () => Chart.open() }[screen] || (() => this.home()))();
    window.scrollTo(0, 0); this.refreshHud();
  },
  startGame(game, subject) {
    const sub = subject || Store.s.subject || 'all';
    if (game.id === 'memory') return Memory.start(sub);
    const s = sub !== 'all' ? subjectOf(sub) : null;
    const isSubjectGame = !['kana', 'write', 'sound'].includes(game.id) && !(game.id || '').startsWith('lab-');
    Quiz.start(Object.assign({}, game, { subject: sub, count: game.count || 10, title: game.name + (s && isSubjectGame ? ' · ' + s.en : ''), color: s && isSubjectGame ? s.color : game.color }));
  },

  /* ---------- HUD (top bar) ---------- */
  refreshHud() {
    const d = Store.data, p = Level.progress(d.xp);
    const hud = $('#hud'); if (!hud) return;
    hud.innerHTML = '';
    hud.append(
      h('div', { class: 'hud-left', onclick: () => this.go('home') }, h('span', { class: 'logo-jp' }, 'にほんご'), h('span', { class: 'logo-en' }, 'Quest')),
      h('div', { class: 'hud-mid' },
        h('div', { class: 'lvl-pill', title: Level.title(p.level), onclick: () => this.go('progress') }, h('span', { class: 'lvl-num' }, 'Lv ' + p.level), h('div', { class: 'xp-bar' }, h('i', { style: { width: Math.round(p.pct * 100) + '%' } }))),
        h('div', { class: 'hud-chip' }, '⭐ ' + d.stars), h('div', { class: 'hud-chip' }, '🔥 ' + d.streak)),
      h('div', { class: 'hud-right' },
        h('button', { class: 'icon-btn' + (Store.s.sfx ? '' : ' off'), 'aria-label': 'Sound effects', onclick: () => { Store.s.sfx = !Store.s.sfx; Store.save(); Sfx.play('pop'); this.refreshHud(); } }, Store.s.sfx ? '🔔' : '🔕'),
        h('button', { class: 'icon-btn' + (Store.s.music ? '' : ' off'), 'aria-label': 'Music', onclick: () => { Store.s.music = !Store.s.music; Store.save(); Music.sync(); this.refreshHud(); } }, Store.s.music ? '🎵' : '🔇'),
        h('button', { class: 'icon-btn', 'aria-label': 'Settings', onclick: () => this.go('settings') }, '⚙️')));
  },

  /* ---------- HOME ---------- */
  home() {
    const d = Store.data, app = $('#app'); app.innerHTML = '';
    const p = Level.progress(d.xp), name = d.name || 'Friend';
    const cur = Store.s.subject || 'all', curSub = cur !== 'all' ? subjectOf(cur) : null;
    const root = h('section', { class: 'home' });

    /* hero */
    const greet = textBlock({ jp: `こんにちは、${esc(name)}！`, rm: `konnichiwa, ${name}!`, en: `Hello, ${name}!`, cls: 'greet' });
    if (!greet.children.length) greet.append(h('div', { class: 'tb-en' }, `Hello, ${name}!`));
    root.append(h('div', { class: 'hero' },
      h('div', { class: 'hero-mascot', onclick: () => { Sfx.play('pop'); Speech.speak('こんにちは'); this.mascotHop(); } }, d.avatar, h('span', { class: 'hero-bubble' }, '🔊')),
      h('div', { class: 'hero-text' }, greet,
        h('div', { class: 'hero-level' }, `${Level.title(p.level)} · Level ${p.level}`),
        h('div', { class: 'hero-xp' }, h('i', { style: { width: Math.round(p.pct * 100) + '%' } }), h('span', {}, `${p.into} / ${p.need} XP`)))));

    /* big adventure button */
    const adv = GAMES[0];
    root.append(h('button', { class: 'adventure', onclick: () => this.startGame(adv, cur) },
      h('span', { class: 'adv-emoji' }, '🗺️'), h('span', { class: 'adv-text' }, h('b', {}, 'Start Adventure!'), h('small', {}, curSub ? `A new mix of games about ${curSub.en}` : 'A brand-new mix of every game')), h('span', { class: 'adv-go' }, '▶')));

    /* subjects */
    root.append(h('h2', { class: 'sec-h' }, '🌍 Pick a subject ', h('small', {}, 'Every game focuses on the subject you choose')));
    const grid = h('div', { class: 'subjects' });
    const tile = (id, emoji, en, jp, rm, color, pct) => h('button', { class: 'subj' + (cur === id ? ' on' : ''), style: { '--c': color }, onclick: () => { Store.s.subject = id; Store.save(); Sfx.play('pop'); this.home(); } },
      h('span', { class: 'subj-emoji' }, emoji), h('b', {}, en), (Show.jp ? h('small', {}, jp) : null), h('div', { class: 'subj-bar' }, h('i', { style: { width: pct + '%' } })));
    grid.append(tile('all', '🌟', 'All subjects', 'ぜんぶ', 'zenbu', '#495057', Math.round(SUBJECTS.reduce((a, s) => a + Mastery.subjectPct(s.id), 0) / SUBJECTS.length)));
    SUBJECTS.forEach(s => grid.append(tile(s.id, s.emoji, s.en, s.jp, s.rm, s.color, Mastery.subjectPct(s.id))));
    root.append(grid);
    if (curSub) root.append(h('div', { class: 'subj-actions' },
      h('button', { class: 'btn primary', onclick: () => Learn.open(cur) }, `📖 Study ${curSub.en} cards`),
      h('button', { class: 'btn', onclick: () => Memory.start(cur) }, '🃏 Memory Match')));

    /* games */
    root.append(h('h2', { class: 'sec-h' }, '🎮 Games ', h('small', {}, 'New questions every time you play!')));
    const gg = h('div', { class: 'games' });
    [...GAMES.slice(1), ...EXTRA_GAMES].forEach(g => gg.append(h('button', { class: 'game', style: { '--c': g.color }, onclick: () => this.startGame(g, cur) },
      h('span', { class: 'g-emoji' }, g.emoji), h('b', {}, g.name), Show.jp ? h('em', {}, g.jp) : null, h('small', {}, g.desc))));
    root.append(gg);

    /* learn */
    root.append(h('h2', { class: 'sec-h' }, '🎤 Sounds & Characters'));
    root.append(h('div', { class: 'games two' },
      h('button', { class: 'game', style: { '--c': '#ae3ec9' }, onclick: () => this.go('lab') }, h('span', { class: 'g-emoji' }, '🎤'), h('b', {}, 'Pronunciation Lab'), Show.jp ? h('em', {}, 'はつおん') : null, h('small', {}, 'Learn the sound rules, clap the beats, take quizzes.')),
      h('button', { class: 'game', style: { '--c': '#e64980' }, onclick: () => this.go('chart') }, h('span', { class: 'g-emoji' }, '🈁'), h('b', {}, 'Hiragana Chart'), Show.jp ? h('em', {}, 'ひらがな') : null, h('small', {}, 'Tap any kana to hear it and practise.'))));

    root.append(h('div', { class: 'home-foot' },
      h('button', { class: 'btn', onclick: () => this.go('progress') }, '🏅 My Progress & Badges'),
      h('button', { class: 'btn', onclick: () => this.go('settings') }, '⚙️ Settings')));
    app.append(root);
    if (!Speech.ok && Speech.supported) setTimeout(() => { if (!Speech.ok && !this._voiceNote) { this._voiceNote = true; } }, 1500);
  },
  mascotHop() { const m = $('.hero-mascot'); if (m) { m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop'); } },

  /* ---------- SETTINGS ---------- */
  settings() {
    const app = $('#app'); app.innerHTML = '';
    const S = Store.s, d = Store.data;
    const sec = h('section', { class: 'page settings', style: { '--theme': '#495057' } }, h('div', { class: 'page-head' }, h('button', { class: 'btn ghost back', onclick: () => this.go('home') }, '◀ Back'), h('h1', {}, '⚙️ Settings')));
    const card = (title, ...kids) => h('div', { class: 'set-card' }, h('h2', {}, title), ...kids);
    const sw = (label, key, desc, after) => h('label', { class: 'switch-row' }, h('span', { class: 'sw-text' }, h('b', {}, label), desc ? h('small', {}, desc) : null),
      h('input', { type: 'checkbox', checked: S[key] ? true : null, onchange: e => { S[key] = e.target.checked; Store.save(); Sfx.play('pop'); if (key === 'music') Music.sync(); after && after(); } }), h('span', { class: 'sw' }));

    /* profile */
    const nameIn = h('input', { type: 'text', id: 'name-in', maxlength: 14, value: d.name, placeholder: 'Your name', oninput: e => { d.name = e.target.value.trim(); Store.save(); } });
    const av = h('div', { class: 'avatars' }, AVATARS.map(a => h('button', { class: 'avatar' + (d.avatar === a ? ' on' : ''), onclick: () => { d.avatar = a; Store.save(); Sfx.play('pop'); this.settings(); } }, a)));
    sec.append(card('👤 About you', h('label', { class: 'name-row' }, h('span', {}, 'My name'), nameIn), av));

    /* display */
    const preset = (label, k, r, e, desc) => h('button', { class: 'preset' + (S.kana === k && S.romaji === r && S.english === e ? ' on' : ''), onclick: () => { S.kana = k; S.romaji = r; S.english = e; Store.save(); Sfx.play('pop'); this.settings(); } }, h('b', {}, label), h('small', {}, desc));
    sec.append(card('👀 What do I see?',
      h('p', { class: 'note' }, 'Turn helpers on or off. With fewer helpers you must read, look and listen harder!'),
      sw('🈁 Japanese spelling', 'kana', 'Shows Japanese in questions & cards. Off = listening mode (answer buttons still use Japanese).'),
      sw('🔤 Romaji (English letters)', 'romaji', 'Shows how to read it: tabemasu, gakusei…'),
      sw('🇬🇧 English words', 'english', 'Shows the meaning in English.'),
      h('div', { class: 'presets' },
        preset('🌱 Beginner', true, true, true, 'See everything'), preset('📘 Practice', true, false, true, 'No romaji'),
        preset('🔥 Challenge', true, false, false, 'Japanese only'), preset('🥷 Listening Ninja', false, false, false, 'Pictures + sound'))));

    /* sound */
    const rate = h('input', { type: 'range', min: 0.5, max: 1.1, step: 0.05, value: S.rate, oninput: e => { S.rate = parseFloat(e.target.value); Store.save(); $('#rate-lbl').textContent = S.rate.toFixed(2) + '×'; } });
    const vs = Speech.voices.length ? h('select', { onchange: e => { S.voiceName = e.target.value; Store.save(); Speech.choose(); Speech.speak('こんにちは'); } }, Speech.voices.map(v => h('option', { value: v.name, selected: (Speech.voice && Speech.voice.name === v.name) ? true : null }, v.name))) : null;
    const recOk = Clips.ok;
    const mode = h('select', { onchange: e => { S.voiceMode = e.target.value; Store.save(); Speech.speak('こんにちは'); } },
      h('option', { value: 'recorded', selected: S.voiceMode !== 'device' ? true : null }, 'Built-in game voice (works everywhere)'),
      h('option', { value: 'device', selected: S.voiceMode === 'device' ? true : null }, 'My device’s own Japanese voice'));
    const status = h('p', { class: 'note', id: 'audio-status' }, recOk ? '⏳ Checking the sound…' : '⚠️ The sound files did not load.');
    sec.append(card('🔊 Sounds',
      sw('🔔 Sound effects', 'sfx', 'Dings, whooshes and cheers'),
      sw('🎵 Background music', 'music', 'Soft Japanese-style tune'),
      sw('🗣️ Japanese voice', 'voice', 'Reads words & sentences out loud'),
      sw('▶️ Auto-play sound in questions', 'autoplay', 'Plays the word when a question opens'),
      recOk ? h('label', { class: 'name-row' }, h('span', {}, 'Voice source'), mode) : null,
      S.voiceMode === 'device' || !recOk ? h('label', { class: 'name-row' }, h('span', {}, 'Device voice speed ', h('b', { id: 'rate-lbl' }, S.rate.toFixed(2) + '×')), rate) : null,
      S.voiceMode === 'device' && vs ? h('label', { class: 'name-row' }, h('span', {}, 'Device voice'), vs) : null,
      h('div', { class: 'row-btns' },
        h('button', { class: 'btn', onclick: () => { Sfx.ensure(); Sfx.play('correct'); } }, '🔔 Test sound effect'),
        h('button', { class: 'btn', onclick: () => Speech.speak('こんにちは') }, '▶️ Test the voice'),
        h('button', { class: 'btn', onclick: () => Speech.speak('にほんご', { slow: true }) }, '🐢 Slow')),
      status,
      h('p', { class: 'note' }, '📱 No sound on an iPhone or iPad? Switch off Silent mode (the little side switch) and turn the volume up.')));
    if (recOk) Clips.load('core').then(() => { const n = $('#audio-status'); if (n) n.textContent = '✅ Built-in Japanese voice is ready.'; })
      .catch(e => { const n = $('#audio-status'); if (n) n.textContent = '⚠️ Could not load the voice file (' + (Clips.failed.core || e) + '). Use “My device’s own Japanese voice” instead.'; });

    /* kana sets */
    sec.append(card('🈁 Which kana for Kana Dojo & Write It?',
      h('div', { class: 'checks' }, KANA_GROUPS.map(g => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: S.kanaGroups.includes(g.id) ? true : null, onchange: e => {
        const set = new Set(S.kanaGroups); e.target.checked ? set.add(g.id) : set.delete(g.id); if (!set.size) set.add('k1'); S.kanaGroups = [...set]; Store.save(); this.settings();
      } }), h('span', {}, `${g.emoji} ${g.name}`))))));

    /* reset */
    sec.append(card('💾 Your progress', h('p', { class: 'note' }, 'Your stars, levels, badges and learning are saved in this browser on this device.'),
      h('button', { class: 'btn danger', onclick: () => modal({ title: 'Start over?', html: 'This erases all stars, levels and badges on this device.', buttons: [{ label: 'Keep my progress', cls: 'primary' }, { label: 'Erase everything', cls: 'danger', onclick: () => { Store.reset(); this.welcome(); } }] }) }, '🗑 Reset all progress')));
    app.append(sec); this.refreshHud();
  },

  /* ---------- PROGRESS ---------- */
  progress() {
    const app = $('#app'); app.innerHTML = '';
    const d = Store.data, p = Level.progress(d.xp), st = d.stats;
    const sec = h('section', { class: 'page progress', style: { '--theme': '#f59f00' } }, h('div', { class: 'page-head' }, h('button', { class: 'btn ghost back', onclick: () => this.go('home') }, '◀ Back'), h('h1', {}, '🏅 My Progress')));
    sec.append(h('div', { class: 'prog-hero' }, h('div', { class: 'ph-avatar' }, d.avatar), h('div', {}, h('h2', {}, d.name || 'Friend'), h('div', { class: 'hero-level' }, `${Level.title(p.level)} · Level ${p.level}`), h('div', { class: 'hero-xp' }, h('i', { style: { width: Math.round(p.pct * 100) + '%' } }), h('span', {}, `${p.into} / ${p.need} XP`)))));
    const acc = st.answered ? Math.round(st.correct / st.answered * 100) : 0;
    sec.append(h('div', { class: 'stat-grid' },
      [['⭐', d.stars, 'stars'], ['🔥', d.streak, 'day streak'], ['📚', Mastery.masteredWords(), 'words mastered'], ['🈁', Mastery.masteredKana(), 'kana mastered'], ['🎮', st.games, 'games played'], ['🎯', acc + '%', 'accuracy'], ['🧠', Object.keys(d.seen).length, 'different questions seen'], ['⚡', st.bestCombo, 'best streak']]
        .map(([e, v, l]) => h('div', { class: 'stat' }, h('span', {}, e), h('b', {}, v), h('small', {}, l)))));
    sec.append(h('h2', { class: 'sec-h' }, 'Subjects'));
    const sg = h('div', { class: 'subj-prog' });
    SUBJECTS.forEach(s => { const pct = Mastery.subjectPct(s.id); sg.append(h('div', { class: 'sp-row', style: { '--c': s.color } }, h('span', { class: 'sp-e' }, s.emoji), h('div', { class: 'sp-m' }, h('b', {}, s.en), h('div', { class: 'subj-bar' }, h('i', { style: { width: pct + '%' } }))), h('span', { class: 'sp-p' }, pct + '%'))); });
    sec.append(sg);
    sec.append(h('h2', { class: 'sec-h' }, 'Badges'));
    sec.append(h('div', { class: 'badge-grid' }, BADGES.map(b => h('div', { class: 'badge' + (d.badges[b.id] ? ' got' : '') }, h('span', {}, d.badges[b.id] ? b.emoji : '🔒'), h('b', {}, b.name), h('small', {}, b.desc)))));
    const weak = WORDS.filter(w => { const m = Mastery.get('w:' + w.id); return m.w > 0 && m.l < 3; }).sort((a, b) => Mastery.get('w:' + b.id).w - Mastery.get('w:' + a.id).w).slice(0, 8);
    if (weak.length) {
      sec.append(h('h2', { class: 'sec-h' }, '🔁 Words to practise'));
      sec.append(h('div', { class: 'weak' }, weak.map(w => h('button', { class: 'weak-item', onclick: () => Speech.speak(w.kana) }, h('span', {}, w.emoji), h('b', {}, w.kana), Show.rm ? h('small', {}, w.rm) : null, Show.en ? h('small', {}, w.en) : null))));
    }
    app.append(sec);
  },

  /* ---------- WELCOME ---------- */
  welcome() {
    let name = '', av = Store.data.avatar || '🦊';
    const box = modal({ title: 'ようこそ! Welcome!', html: `<p>Let’s learn Japanese together! What’s your name?</p><input id="w-name" type="text" maxlength="14" placeholder="Your name" /><p style="margin-top:12px">Pick your buddy:</p><div class="avatars" id="w-av">${AVATARS.map(a => `<button class="avatar${a === av ? ' on' : ''}" data-a="${a}">${a}</button>`).join('')}</div>`,
      buttons: [{ label: "Let's go! 🚀", cls: 'primary', onclick: () => { Store.data.name = (name || '').trim(); Store.data.avatar = av; Store.data.welcomed = true; Store.save(); Sfx.play('fanfare'); Confetti.burst(100); this.go('home'); } }] });
    $('#w-name', box).addEventListener('input', e => name = e.target.value);
    $$('#w-av .avatar', box).forEach(b => b.addEventListener('click', () => { av = b.dataset.a; $$('#w-av .avatar', box).forEach(x => x.classList.toggle('on', x === b)); Sfx.play('pop'); }));
    this.go('home');
  },
  init() {
    if (Clips.ok && Sfx.init()) Clips.load('core').then(() => Clips.preload()).catch(() => { });
    const bg = $('#bg');
    for (let i = 0; i < 12; i++) bg.append(h('span', { class: 'petal', style: { left: (i * 8.5 + rnd(6)) + '%', animationDelay: (-rnd(14)) + 's', animationDuration: (12 + rnd(10)) + 's', fontSize: (14 + rnd(14)) + 'px' } }, '🌸'));
    addEventListener('pointerdown', function first() { Sfx.ensure(); Music.sync(); if (Clips.ok) Clips.preload(); removeEventListener('pointerdown', first); }, { once: true });
    document.fonts && document.fonts.load('500 40px "Zen Maru Gothic"', 'あ').catch(() => { });
    this.go('home');
    if (!Store.data.welcomed) this.welcome();
  },
};
window.addEventListener('DOMContentLoaded', () => App.init());
