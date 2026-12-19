/* =====================================================================
   Nihongo Quest - QUESTION GENERATORS
   Every generator builds a fresh question from a huge pool, avoids anything
   the child has already seen (remembered in this browser), and rotates
   between many different question styles.
   ===================================================================== */

/* ---------------- shared helpers ---------------- */
function pickVariant(S, tag, ids) {
  S.last = S.last || {};
  const opts = ids.length > 1 ? ids.filter(v => v !== S.last[tag]) : ids;
  const v = pick(opts); S.last[tag] = v; return v;
}
function unique(gen, S) {
  let best = null;
  for (let i = 0; i < 45; i++) {
    const q = gen(); if (!q) continue;
    if (S.keys.has(q.key)) continue;
    if (!Seen.has(q.key)) return q;
    if (!best || Seen.ts(q.key) < Seen.ts(best.key)) best = q;
  }
  return best || gen();
}
function distractWords(t, pool, n = 3, uniqEmoji = false) {
  const kana = new Set([t.kana]), ens = new Set([t.en]), emo = new Set([t.emoji]), out = [];
  const take = list => {
    for (const w of list) {
      if (out.length >= n) break;
      if (w.id === t.id || kana.has(w.kana) || ens.has(w.en) || (uniqEmoji && emo.has(w.emoji))) continue;
      out.push(w); kana.add(w.kana); ens.add(w.en); emo.add(w.emoji);
    }
  };
  take(shuffle(pool.filter(w => w.type === t.type && w.vo === t.vo)));
  if (out.length < n) take(shuffle(pool));
  if (out.length < n) take(shuffle(WORDS));
  return out;
}
const poolOf = S => wordsOf(S.subject);
const pickTarget = (pool, force) => force && force.w ? force.w : weightedPick(pool, w => 'w:' + w.id);
function fbHTML(jp, rm, en, emoji) {
  return `<div class="fb-word">${emoji ? `<span class="fb-emoji">${emoji}</span>` : ''}<span class="fb-jp">${jp}</span>${Show.rm && rm ? `<span class="fb-rm">${esc(rm)}</span>` : ''}${Show.en && en ? `<span class="fb-en">${esc(en)}</span>` : ''}</div>`;
}
const wordFB = w => fbHTML(esc(w.kana), w.rm, w.en, w.emoji);
const FORM_CHIP = f => ({ color: FORMS[f].color, html: `${FORMS[f].emoji} ${FORMS[f].label}` });
/* build a choice object for a word */
const wChoice = (w, t, main) => ({ main, jp: w.kana, rm: w.rm, emoji: w.emoji, text: w.en, correct: w.id === t.id, speak: w.kana });

/* ---------------- 1. WORD QUEST (vocabulary) ---------------- */
function qVocab(S, force) {
  const pool = poolOf(S);
  const vs = ['A', 'B', 'C'];
  if (Show.jp || Show.rm) vs.push('D', 'D');
  if (Show.en) vs.push('E');
  if (Show.jp && Show.en) vs.push('F');
  if (Show.rm) vs.push('G');
  const v = pickVariant(S, 'vocab', vs);
  const t = pickTarget(pool, force);
  const ds = distractWords(t, pool, 3, v === 'B' || v === 'D');
  const opts = shuffle([t, ...ds]);
  const q = { type: 'vocab', kind: 'mc', key: `vq:${v}:${t.id}`, mk: ['w:' + t.id], speak: t.kana, say: t.kana, explain: wordFB(t), again: { gen: qVocab, force: { w: t } } };
  if (v === 'A') { q.instr = 'Which word matches the picture?'; q.stim = { emoji: t.emoji, en: t.en, audio: t.kana, auto: true }; q.choices = opts.map(w => wChoice(w, t, 'jp')); }
  if (v === 'B') { q.instr = 'Listen! Which picture is it?'; q.stim = { audio: t.kana, auto: true, big: true }; q.choices = opts.map(w => wChoice(w, t, 'emoji')); }
  if (v === 'C') { q.instr = 'Listen! Which word did you hear?'; q.stim = { audio: t.kana, auto: true, big: true }; q.choices = opts.map(w => wChoice(w, t, 'jp')); }
  if (v === 'D') { q.instr = 'Read it! Which picture matches?'; q.stim = { jp: t.kana, rm: t.rm, audio: t.kana, bigText: true }; q.choices = opts.map(w => wChoice(w, t, 'emoji')); q.speak = null; }
  if (v === 'E') { q.instr = 'Which Japanese word means this?'; q.stim = { en: t.en, emoji: t.emoji, bigText: true }; q.choices = opts.map(w => wChoice(w, t, 'jp')); q.speak = null; }
  if (v === 'F') { q.instr = 'What does this word mean?'; q.stim = { jp: t.kana, rm: t.rm, audio: t.kana, bigText: true }; q.choices = opts.map(w => wChoice(w, t, 'en')); q.speak = null; }
  if (v === 'G') { q.instr = 'Which kana spell this word?'; q.stim = { rm: t.rm, bigText: true }; q.choices = opts.map(w => Object.assign(wChoice(w, t, 'jp'), { hideRm: true })); q.speak = null; }
  return q;
}

/* ---------------- 2. KANA DOJO (reading + sound) ---------------- */
function kanaPool() {
  const ids = Store.s.kanaGroups && Store.s.kanaGroups.length ? Store.s.kanaGroups : ['k1'];
  return KANA.filter(k => ids.includes(k.group));
}
const FIRST_INDEX = {};
WORDS.forEach(w => { const u = kanaUnits(w.kana)[0]; (FIRST_INDEX[u] = FIRST_INDEX[u] || []).push(w); });
function kanaDistract(t, pool, n = 3) {
  const out = [], used = new Set([t.id]);
  const look = LOOKALIKES.find(g => g.includes(t.id));
  const cand = [];
  if (look) [...look].forEach(c => { if (KANA_BY[c] && c !== t.id) cand.push(KANA_BY[c]); });
  shuffle(cand).forEach(k => { if (out.length < n && !used.has(k.id) && (pool.includes(k) || Math.random() < 0.6)) { out.push(k); used.add(k.id); } });
  const same = shuffle(pool.filter(k => !used.has(k.id) && k.rm !== t.rm));
  same.forEach(k => { if (out.length < n) { out.push(k); used.add(k.id); } });
  shuffle(KANA).forEach(k => { if (out.length < n && !used.has(k.id) && k.rm !== t.rm) { out.push(k); used.add(k.id); } });
  return out;
}
function qKana(S, force) {
  const pool = kanaPool();
  const t = force && force.k ? force.k : weightedPick(pool, k => 'k:' + k.id);
  const vs = ['K3', 'K3'];
  if (Show.rm) vs.push('K1', 'K2');
  if (FIRST_INDEX[t.id]) vs.push('K4', 'K4');
  const v = pickVariant(S, 'kana', vs);
  const ds = kanaDistract(t, pool);
  const opts = shuffle([t, ...ds]);
  const kc = (k, main) => ({ main, jp: k.kana, text: k.rm, correct: k.id === t.id, speak: k.kana, hideRm: true });
  const q = { type: 'kana', kind: 'mc', key: `kq:${v}:${t.id}`, mk: ['k:' + t.id], say: t.kana, again: { gen: qKana, force: { k: t } },
    explain: `<div class="fb-word"><span class="fb-jp big">${t.kana}</span>${Show.rm ? `<span class="fb-rm">${t.rm}</span>` : ''}</div>` };
  if (v === 'K1') { q.instr = 'How do you say this kana?'; q.stim = { jp: t.kana, bigKana: true, audio: t.kana, forceJp: true }; q.choices = shuffle([t, ...ds.filter(k => k.rm !== t.rm)]).slice(0, 4).map(k => kc(k, 'rm')); }
  if (v === 'K2') { q.instr = 'Which kana says this?'; q.stim = { rm: t.rm, bigText: true }; q.choices = opts.map(k => kc(k, 'jp')); }
  if (v === 'K3') { q.instr = 'Listen! Which kana did you hear?'; q.stim = { audio: t.kana, auto: true, big: true }; q.choices = opts.map(k => kc(k, 'jp')); q.speak = t.kana; }
  if (v === 'K4') {
    const ws = FIRST_INDEX[t.id];
    const w = pick(ws);
    const others = shuffle(WORDS.filter(x => kanaUnits(x.kana)[0] !== t.id && x.id !== w.id));
    const seenE = new Set([w.emoji]); const wrong = [];
    for (const x of others) { if (wrong.length >= 3) break; if (seenE.has(x.emoji)) continue; seenE.add(x.emoji); wrong.push(x); }
    q.instr = `Which picture starts with this kana?`; q.stim = { jp: t.kana, bigKana: true, audio: t.kana, forceJp: true };
    q.choices = shuffle([w, ...wrong]).map(x => Object.assign(wChoice(x, w, 'emoji'), { correct: x.id === w.id }));
    q.explain = `<div class="fb-word"><span class="fb-jp big">${t.kana}</span></div>` + wordFB(w); q.say = w.kana; q.speak = null;
  }
  return q;
}

/* ---------------- 3. PAST-TENSE DOJO (from the study sheet) ---------------- */
const TRANSITIONS = [['now', 'neg'], ['now', 'past'], ['now', 'pastneg'], ['neg', 'pastneg'], ['past', 'pastneg'], ['pastneg', 'past'], ['pastneg', 'neg']];
const RULE_TEXT = {
  n: 'THINGS: PAST です➜でした · NO です➜じゃないです · PAST NO じゃない➜じゃなかった',
  na: 'な-words act just like THINGS: でした · じゃないです · じゃなかったです',
  v: 'ACTIONS: PAST ます➜ました · NO ます➜ません · PAST NO ません＋でした',
  i: 'い-words: PAST last い➜かった · NO last い➜くない · PAST NO くない➜くなかった',
};
const conjPool = S => poolOf(S).filter(w => !w.vo);
function ruleBox(w) { return `<div class="rule-box" style="--c:${TEAMS[w.type].color}">${TEAMS[w.type].emoji} ${RULE_TEXT[w.type]}</div>`; }
function qConj(S, force) {
  const pool = conjPool(S);
  const w = force && force.w ? force.w : weightedPick(pool, x => 'w:' + x.id);
  const vs = ['C1', 'C1', 'C1', 'C2', 'C2', 'C3', 'C4'];
  const v = pickVariant(S, 'conj', vs);
  const [from, to] = pick(TRANSITIONS);
  const base = conj(w, from), target = conj(w, to);
  const q = { type: 'conj', kind: 'mc', mk: ['w:' + w.id], again: { gen: qConj, force: { w } }, say: target.jp };
  const baseEl = { emoji: w.emoji, jp: base.jp, rm: base.rm, en: w.en + ' — ' + formGloss(w, from), audio: base.jp };
  const timeChip = (f) => ({ color: '#868e96', html: (f === 'past' || f === 'pastneg') ? '⏪ きのう yesterday' : '▶️ きょう today' });
  if (v === 'C1') {
    q.key = `cq:C1:${w.id}:${from}>${to}`;
    q.instr = 'Change it! Make the new form.';
    q.stim = { emoji: w.emoji, jp: base.jp, rm: base.rm, en: formGloss(w, from), audio: base.jp, chips: [FORM_CHIP(from), { color: '#495057', html: '➜' }, FORM_CHIP(to), timeChip(to)], goal: formGloss(w, to), bigText: true };
    const wrongs = mistakes(w, to);
    const otherValid = ['now', 'neg', 'past', 'pastneg'].filter(f => f !== to && f !== from).map(f => ({ jp: conj(w, f).jp, why: `That one is ${FORMS[f].label}.` }));
    const wr = [];
    if (wrongs[0]) wr.push(wrongs[0]); if (wrongs[1]) wr.push(wrongs[1]);
    if (otherValid.length) wr.push(pick(otherValid));
    const seenJ = new Set([target.jp]); const fin = [];
    [...wr, ...otherValid, ...wrongs].forEach(x => { if (fin.length < 3 && !seenJ.has(x.jp)) { seenJ.add(x.jp); fin.push(x); } });
    q.choices = shuffle([{ main: 'jp', jp: target.jp, correct: true, speak: target.jp, hideRm: true }, ...fin.map(x => ({ main: 'jp', jp: x.jp, correct: false, why: x.why, hideRm: true, speak: null }))]);
    q.explain = fbHTML(esc(target.jp), target.rm, formGloss(w, to), w.emoji) + ruleBox(w);
  }
  if (v === 'C2') {
    const form = pick(['neg', 'past', 'pastneg']);
    const tg = conj(w, form);
    q.key = `cq:C2:${w.id}:${form}`;
    q.instr = 'Pick the ending that makes it right!';
    q.stim = { emoji: w.emoji, jp: `<span class="stem">${esc(tg.stem)}</span><span class="blank">＿＿＿</span>`, rm: w.rm, en: formGloss(w, form), chips: [FORM_CHIP(form), timeChip(form)], audio: null, bigText: true };
    const ends = new Set([tg.end]); const pool2 = ['でした', 'じゃないです', 'じゃなかったです', 'ました', 'ません', 'ませんでした', 'かった', 'かったです', 'くないです', 'くなかったです', 'いでした', 'ませんかった'];
    const wrongE = shuffle(pool2.filter(e => !ends.has(e)));
    // make sure no "wrong" ending accidentally also works for this word
    const valid = new Set(['now', 'neg', 'past', 'pastneg'].map(f => conj(w, f).stem + conj(w, f).end));
    const picks = [];
    for (const e of wrongE) { if (picks.length >= 3) break; if (valid.has(tg.stem + e) && tg.stem + e !== tg.jp) continue; picks.push(e); }
    q.choices = shuffle([{ main: 'jp', jp: tg.end, correct: true, hideRm: true }, ...picks.map(e => ({ main: 'jp', jp: e, correct: false, hideRm: true, why: 'That ending belongs to a different kind of word.' }))]);
    q.explain = fbHTML(esc(tg.jp), tg.rm, formGloss(w, form), w.emoji) + ruleBox(w);
    q.say = tg.jp;
  }
  if (v === 'C3') {
    q.key = `cq:C3:${w.id}`;
    q.instr = 'Which team is this word on?';
    q.stim = { emoji: w.emoji, jp: w.kana, rm: w.rm, en: w.en, audio: w.kana, bigText: true };
    q.choices = ['n', 'v', 'i', 'na'].map(t => ({ main: 'team', team: TEAMS[t], correct: t === w.type, color: TEAMS[t].color }));
    const trick = w.id === 'kirei' ? '<br>Sneaky! きれい ends in い but it is a な-word!' : (w.id === 'ii' ? '<br>いい is an い-word. Sneaky: it turns into よ in the past (よかったです)!' : '');
    q.explain = wordFB(w) + `<div class="rule-box" style="--c:${TEAMS[w.type].color}">${TEAMS[w.type].emoji} <b>${TEAMS[w.type].en}</b>${trick}</div>`;
    q.say = w.kana;
  }
  if (v === 'C4') {
    // find the FAKE: three real forms and one mistake
    const forms = shuffle(['now', 'neg', 'past', 'pastneg']).slice(0, 3);
    const fakeForm = pick(['past', 'pastneg', 'neg']);
    const mis = pick(mistakes(w, fakeForm));
    q.key = `cq:C4:${w.id}:${fakeForm}:${mis.jp}`;
    q.instr = 'Detective time! Tap the WRONG one 🔍';
    q.stim = { emoji: w.emoji, jp: w.kana, rm: w.rm, en: w.en, audio: w.kana, bigText: true };
    const reals = forms.map(f => conj(w, f)).filter(x => x.jp !== mis.jp);
    q.choices = shuffle([...reals.slice(0, 3).map(x => ({ main: 'jp', jp: x.jp, correct: false, hideRm: true, why: 'That one is a real form.' })), { main: 'jp', jp: mis.jp, correct: true, hideRm: true }]);
    q.explain = `<div class="fb-word"><span class="fb-jp wrong-strike">${esc(mis.jp)}</span></div><div class="rule-box" style="--c:#e03131">❌ ${esc(mis.why)}</div>` + ruleBox(w);
    q.say = null;
  }
  return q;
}

/* ---------------- 4. SENTENCE STUDIO ---------------- */
const PLACE_EN = { gakkou: 'school', eki: 'the station', kouen: 'the park', mise: 'the shop', byouin: 'the hospital', kuukou: 'the airport', umi: 'the sea', yama: 'the mountains' };
const VEH_EN = { densha: 'train', kuruma: 'car', jitensha: 'bike', fune: 'boat', hikouki: 'plane' };
const LIKE_EN = { gakkou: 'school', umi: 'the sea', yama: 'mountains' };
const PLURAL_NOUNS = ['budou', 'yasai', 'hasami'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const TENSES = ['now', 'neg', 'past', 'pastneg', 'past', 'pastneg'];
function subjInfo(id) {
  if (id === 'watashi') return { id, kana: 'わたし', rm: 'watashi', en: 'I', third: false, emoji: '🙋', plural: false };
  const w = WORD[id];
  const en = id === 'gakusei' ? 'The student' : PERSON_IDS.includes(id) ? 'My ' + w.en : 'The ' + (id === 'hare' ? 'sunny weather' : w.en);
  return { id, kana: w.kana, rm: w.rm, en, third: true, emoji: w.emoji, plural: PLURAL_NOUNS.includes(id) };
}
function engBe(sub, t) {
  const past = t === 'past' || t === 'pastneg', neg = t === 'neg' || t === 'pastneg';
  if (sub.id === 'watashi') return past ? (neg ? "wasn't" : 'was') : (neg ? 'am not' : 'am');
  if (sub.plural) return past ? (neg ? "weren't" : 'were') : (neg ? "aren't" : 'are');
  return past ? (neg ? "wasn't" : 'was') : (neg ? "isn't" : 'is');
}
function engDo(third, t, base, pst) {
  if (t === 'now') return third ? thirdPerson(base) : base;
  if (t === 'neg') return doNot(base, third);
  if (t === 'past') return pst;
  return "didn't " + base;
}
const isPast = t => t === 'past' || t === 'pastneg';
const timeOf = t => TIMES[isPast(t) ? 'past' : 'now'];
function chunk(base, rm, part, role, extra) {
  return Object.assign({ base, part: part || '', jp: base + (part || ''), rm: rm + (part ? ' ' + PARTICLES[part].rm : ''), role }, extra || {});
}
const timeChunk = t => chunk(timeOf(t).jp, timeOf(t).rm, '', 'time');
const nounChunk = (id, part, role) => { const w = id === 'watashi' ? { kana: 'わたし', rm: 'watashi' } : WORD[id]; return chunk(w.kana, w.rm, part, role || 'noun', { wid: id }); };
function predChunk(w, t) { const c = conj(w, t); return { base: c.jp, part: '', jp: c.jp, rm: c.rm, role: 'pred', wid: w.id }; }
function mkSentence(o) {
  o.jp = o.chunks.map(c => c.jp).join(' ');
  o.rm = o.chunks.map(c => c.rm).join(' ');
  o.key = 'sq:' + o.chunks.map(c => c.jp).join('|');
  o.speakText = o.chunks.map(c => c.jp).join(' ');
  return o;
}
const withTime = (t, text) => cap(text) + ' ' + timeOf(t).en + '.';

const PATTERNS = [
  function pTrans() {
    const animal = Math.random() < 0.2;
    let sub, v, o;
    if (animal) { const a = pick(Object.keys(ANIMAL_EATS)); sub = subjInfo(a); v = WORD.taberu; o = WORD[pick(ANIMAL_EATS[a])]; }
    else { sub = subjInfo(pick(PERSON_SUBJECTS)); const vid = pick(Object.keys(VERB_OBJECTS)); v = WORD[vid]; o = WORD[pick(VERB_OBJECTS[vid])]; }
    const t = pick(TENSES), ov = VERB_EN_OVERRIDE[v.id + '|' + o.id];
    const base = ov ? ov[0] : v.en, pst = ov ? ov[1] : v.past;
    const chunks = [timeChunk(t), nounChunk(sub.id, 'は', 'subj'), nounChunk(o.id, 'を', 'obj'), predChunk(v, t)];
    return mkSentence({ pattern: 'trans', tense: t, chunks, predWord: v, words: [v.id, o.id, sub.id], scene: [sub.emoji, o.emoji, v.emoji],
      english: withTime(t, `${sub.en} ${engDo(sub.third, t, base, pst)} ${aAn(o)}`), predRole: 'pred' });
  },
  function pAdj() {
    const aid = pick(Object.keys(ADJ_FITS)), a = WORD[aid];
    const fits = ADJ_FITS[aid].flatMap(x => x === '@person' ? ['watashi', ...PERSON_IDS.filter(p => p !== 'gakusei')] : [x]);
    const nid = pick(fits), sub = subjInfo(nid), t = pick(TENSES);
    const aen = (ADJ_ALT_EN[aid] && ADJ_ALT_EN[aid][nid]) || a.en;
    const chunks = [timeChunk(t), nounChunk(nid, 'は', 'subj'), predChunk(a, t)];
    return mkSentence({ pattern: 'adj', tense: t, chunks, predWord: a, words: [aid, nid], scene: [sub.emoji, a.emoji],
      english: withTime(t, `${sub.en} ${engBe(sub, t)} ${aen}`) });
  },
  function pNoun() {
    const [sid, pid] = pick([['watashi', 'gakusei'], ['tomodachi', 'gakusei'], ['oniisan', 'gakusei'], ['oneesan', 'gakusei'], ['otouto', 'gakusei'], ['imouto', 'gakusei'], ['otousan', 'sensei'], ['okaasan', 'sensei'], ['ojiisan', 'sensei'], ['obaasan', 'sensei'], ['oneesan', 'sensei'], ['oniisan', 'sensei'], ['tomodachi', 'sensei']]);
    const sub = subjInfo(sid), p = WORD[pid], t = pick(TENSES);
    const chunks = [timeChunk(t), nounChunk(sid, 'は', 'subj'), predChunk(p, t)];
    return mkSentence({ pattern: 'noun', tense: t, chunks, predWord: p, words: [pid, sid], scene: [sub.emoji, p.emoji],
      english: withTime(t, `${sub.en} ${engBe(sub, t)} ${aAn(p)}`) });
  },
  function pWeatherN() {
    const wid = pick(['ame', 'yuki', 'hare']), w = WORD[wid], t = pick(TENSES);
    const adj = { ame: 'rainy', yuki: 'snowy', hare: 'sunny' }[wid], tm = timeOf(t);
    const chunks = [chunk(tm.jp, tm.rm, 'は', 'time'), predChunk(w, t)];
    return mkSentence({ pattern: 'weatherN', tense: t, chunks, predWord: w, words: [wid], scene: [w.emoji, tm.emoji],
      english: cap(`it ${engBe({ id: 'it' }, t)} ${adj} ${tm.en}.`) });
  },
  function pGo() {
    const sub = subjInfo(pick(PERSON_SUBJECTS)), vid = pick(['iku', 'iku', 'kuru', 'kaeru_go']), v = WORD[vid], t = pick(TENSES);
    const pid = vid === 'kaeru_go' ? 'ie' : vid === 'kuru' ? pick(['gakkou', 'eki', 'kouen', 'mise', 'byouin', 'kuukou']) : pick(PLACES), pl = WORD[pid];
    const chunks = [timeChunk(t), nounChunk(sub.id, 'は', 'subj'), nounChunk(pid, 'へ', 'place'), predChunk(v, t)];
    const verbEn = engDo(sub.third, t, v.en, v.past);
    return mkSentence({ pattern: 'go', tense: t, chunks, predWord: v, words: [vid, pid, sub.id], scene: [sub.emoji, v.emoji, pl.emoji],
      english: withTime(t, vid === 'kaeru_go' ? `${sub.en} ${verbEn}` : `${sub.en} ${verbEn} to ${PLACE_EN[pid]}`) });
  },
  function pVehicle() {
    const vid = pick(Object.keys(TRIPS)), pid = pick(TRIPS[vid]), sub = subjInfo(pick(PERSON_SUBJECTS)), v = WORD.iku, t = pick(TENSES);
    const chunks = [timeChunk(t), nounChunk(sub.id, 'は', 'subj'), nounChunk(vid, 'で', 'vehicle'), nounChunk(pid, 'へ', 'place'), predChunk(v, t)];
    return mkSentence({ pattern: 'vehicle', tense: t, chunks, predWord: v, words: ['iku', vid, pid, sub.id], scene: [sub.emoji, WORD[vid].emoji, WORD[pid].emoji],
      english: withTime(t, `${sub.en} ${engDo(sub.third, t, 'go', 'went')} to ${PLACE_EN[pid]} by ${VEH_EN[vid]}`) });
  },
  function pRide() {
    const vid = pick(Object.keys(TRIPS)), sub = subjInfo(pick(PERSON_SUBJECTS)), v = WORD.noru, t = pick(TENSES);
    const chunks = [timeChunk(t), nounChunk(sub.id, 'は', 'subj'), nounChunk(vid, 'に', 'vehicle'), predChunk(v, t)];
    return mkSentence({ pattern: 'ride', tense: t, chunks, predWord: v, words: ['noru', vid, sub.id], scene: [sub.emoji, WORD[vid].emoji],
      english: withTime(t, `${sub.en} ${engDo(sub.third, t, 'take', 'took')} ${aAn(WORD[vid])}`) });
  },
  function pIntr() {
    let sub, v;
    if (Math.random() < 0.55) { const a = pick(Object.keys(ANIMAL_VERBS)); sub = subjInfo(a); v = WORD[pick(ANIMAL_VERBS[a])]; }
    else { sub = subjInfo(pick(PERSON_SUBJECTS)); v = WORD[pick(PERSON_VERBS)]; }
    const t = pick(TENSES);
    const chunks = [timeChunk(t), nounChunk(sub.id, 'は', 'subj'), predChunk(v, t)];
    return mkSentence({ pattern: 'intr', tense: t, chunks, predWord: v, words: [v.id, sub.id], scene: [sub.emoji, v.emoji],
      english: withTime(t, `${sub.en} ${engDo(sub.third, t, v.en, v.past)}`) });
  },
  function pWeatherV() {
    const [nid, vid] = pick([['ame', 'furu'], ['yuki', 'furu'], ['kaze', 'fuku']]), n = WORD[nid], v = WORD[vid], t = pick(TENSES);
    const chunks = [timeChunk(t), nounChunk(nid, 'が', 'subj'), predChunk(v, t)];
    const en = nid === 'kaze' ? `The wind ${engDo(true, t, 'blow', 'blew')}` : `It ${engDo(true, t, nid === 'ame' ? 'rain' : 'snow', nid === 'ame' ? 'rained' : 'snowed')}`;
    return mkSentence({ pattern: 'weatherV', tense: t, chunks, predWord: v, words: [nid, vid], scene: [n.emoji, v.emoji], english: withTime(t, en) });
  },
  function pLike() {
    const sub = subjInfo(pick(PERSON_SUBJECTS)), oid = pick(LIKEABLE), o = WORD[oid], p = WORD[pick(['suki', 'suki', 'daisuki'])], t = pick(TENSES);
    const obj = LIKE_EN[oid] || plural(o);
    const base = p.id === 'suki' ? 'like' : 'love', pst = p.id === 'suki' ? 'liked' : 'loved';
    const chunks = [timeChunk(t), nounChunk(sub.id, 'は', 'subj'), nounChunk(oid, 'が', 'obj'), predChunk(p, t)];
    return mkSentence({ pattern: 'like', tense: t, chunks, predWord: p, words: [p.id, oid, sub.id], scene: [sub.emoji, p.emoji, o.emoji],
      english: withTime(t, `${sub.en} ${engDo(sub.third, t, base, pst)} ${obj}`) });
  },
];
function genSentence(subject) {
  for (let i = 0; i < 90; i++) {
    const s = pick(PATTERNS)();
    if (subject === 'all' || s.words.some(id => WORD[id] && WORD[id].subj === subject)) return s;
  }
  return pick(PATTERNS)();
}
const TENSE_TIP = {
  now: 'No past marker → plain NOW form. きょう = today.',
  neg: 'NO → です➜じゃないです · ます➜ません · い➜くない. きょう = today.',
  past: 'きのう = yesterday, so we need PAST: です➜でした · ます➜ました · い➜かった.',
  pastneg: 'きのう = yesterday and NOT → PAST NO: じゃなかった · ませんでした · くなかった.',
};
const sceneStim = s => ({ emoji: s.scene.join(' '), emojiClass: 'scene', en: s.english, audio: s.speakText, chips: [{ color: FORMS[s.tense].color, html: FORMS[s.tense].emoji + ' ' + FORMS[s.tense].label }] });
function chunkHTML(c) { return c.part ? `${esc(c.base)}<span class="ptc">${c.part}</span>` : esc(c.jp); }
const sentFB = s => `<div class="fb-word"><span class="fb-jp">${s.chunks.map(chunkHTML).join(' ')}</span>${Show.rm ? `<span class="fb-rm">${esc(s.rm)}</span>` : ''}${Show.en ? `<span class="fb-en">${esc(s.english)}</span>` : ''}</div>`;

function qSentence(S, force) {
  const s = genSentence(S.subject);
  const vs = ['S1', 'S1', 'S1', 'S2', 'S2', 'S3'];
  const v = pickVariant(S, 'sent', vs);
  const q = { type: 'sentence', kind: 'mc', mk: s.words.map(id => 'w:' + id).filter(k => k !== 'w:watashi'), speak: null, say: s.speakText, explain: sentFB(s), again: { gen: qSentence } };
  if (v === 'S1') {
    q.kind = 'build'; q.key = s.key; q.instr = 'Build the sentence! Tap the pieces in order.';
    q.stim = Object.assign(sceneStim(s), { auto: true });
    const tiles = s.chunks.map((c, i) => ({ id: 'r' + i, jp: c.jp, html: chunkHTML(c), role: c.role, real: true }));
    const dec = [];
    const predAlt = pick(['now', 'neg', 'past', 'pastneg'].filter(f => f !== s.tense));
    const altP = predChunk(s.predWord, predAlt); if (altP.jp !== s.chunks[s.chunks.length - 1].jp) dec.push({ id: 'd0', jp: altP.jp, html: esc(altP.jp), role: 'pred', kind: 'tense' });
    const withP = s.chunks.filter(c => c.part && c.role !== 'time');
    if (withP.length) { const c = pick(withP), np = pick(['は', 'を', 'が', 'で', 'へ', 'に', 'も'].filter(p => p !== c.part)); dec.push({ id: 'd1', jp: c.base + np, html: esc(c.base) + `<span class="ptc">${np}</span>`, role: c.role, kind: 'particle' }); }
    const noun = pick(WORDS.filter(w => w.type === 'n' && !w.vo && !s.words.includes(w.id)));
    const oc = s.chunks.find(c => c.role === 'obj' || c.role === 'place' || c.role === 'vehicle');
    if (oc && Math.random() < 0.7) dec.push({ id: 'd2', jp: noun.kana + oc.part, html: esc(noun.kana) + `<span class="ptc">${oc.part}</span>`, role: 'other', kind: 'word' });
    const real = new Set(tiles.map(t2 => t2.jp));
    q.tiles = shuffle([...tiles, ...dec.filter(d => !real.has(d.jp)).slice(0, 2)]);
    q.slots = tiles.length; q.wordMode = false;
    q.check = ids => {
      const used = ids.map(id => q.tiles.find(t2 => t2.id === id));
      const realIds = tiles.map(t2 => t2.id);
      const sameSet = used.length === realIds.length && used.every(u => u.real);
      const predLast = used[used.length - 1] && used[used.length - 1].id === 'r' + (s.chunks.length - 1);
      if (sameSet && predLast) return { ok: true };
      const dUsed = used.find(u => !u.real);
      if (dUsed && dUsed.kind === 'tense') return { ok: false, why: TENSE_TIP[s.tense] };
      if (dUsed && dUsed.kind === 'particle') { const part = s.chunks.find(c => c.part && c.role !== 'time' && dUsed.jp.startsWith(c.base)); return { ok: false, why: 'Check the little glue word! ' + PARTICLES[part ? part.part : 'は'].tip }; }
      if (dUsed) return { ok: false, why: 'One piece does not belong in this story. Check the picture!' };
      if (!predLast) return { ok: false, why: 'The ACTION or DESCRIBING word goes LAST in a Japanese sentence!' };
      return { ok: false, why: 'Check the order of the pieces.' };
    };
    q.correctText = s.speakText;
  }
  if (v === 'S2') { // particle blank
    const cands = s.chunks.map((c, i) => ({ c, i })).filter(x => x.c.part && x.c.role !== 'time');
    if (!cands.length) return qSentence(S, force);
    const { c, i } = pick(cands);
    q.key = `pq:${s.jp}:${i}`; q.instr = 'Which little word goes in the blank?';
    const shown = s.chunks.map((x, j) => j === i ? `${esc(x.base)}<span class="blank">（　）</span>` : chunkHTML(x)).join(' ');
    q.stim = Object.assign(sceneStim(s), { jp: shown, rm: s.chunks.map((x, j) => j === i ? x.rm.replace(/ \S+$/, '') + ' ( )' : x.rm).join(' '), jpRaw: true, bigText: true, auto: false });
    const wrongP = shuffle(Object.keys(PARTICLES).filter(p => p !== c.part && !(p === 'の')));
    q.choices = shuffle([{ main: 'jp', jp: c.part, correct: true, hideRm: true, say: PARTICLES[c.part].say, speak: PARTICLES[c.part].say, rmText: PARTICLES[c.part].rm }, ...wrongP.slice(0, 3).map(p => ({ main: 'jp', jp: p, correct: false, hideRm: true, speak: PARTICLES[p].say }))]);
    q.explain = sentFB(s) + `<div class="rule-box" style="--c:#7048e8">🪄 ${esc(PARTICLES[c.part].tip)}</div>`;
    q.mk = []; q.type = 'sentence';
  }
  if (v === 'S3') { // tense in context
    const pc = s.chunks[s.chunks.length - 1], pw = s.predWord;
    q.key = `tq:${s.jp}`; q.instr = 'Read the story. Which ending fits?';
    const ctxChunks = s.chunks.slice(0, -1).map(chunkHTML).join(' ');
    q.stim = Object.assign(sceneStim(s), { jp: `${ctxChunks} <span class="blank">＿＿＿</span>`, jpRaw: true, rm: s.chunks.slice(0, -1).map(x => x.rm).join(' ') + ' ___', bigText: true });
    const forms = ['now', 'neg', 'past', 'pastneg'];
    q.choices = shuffle(forms.map(f => ({ main: 'jp', jp: conj(pw, f).jp, correct: f === s.tense, hideRm: true, speak: conj(pw, f).jp, why: `${FORMS[f].label}: ${conj(pw, f).jp} — look at the picture and the time word!` })));
    q.explain = sentFB(s) + `<div class="rule-box" style="--c:${FORMS[s.tense].color}">${FORMS[s.tense].emoji} ${esc(TENSE_TIP[s.tense])}</div>`;
  }
  return q;
}

/* ---------------- 5. SPELL IT (build the word from kana tiles) ---------------- */
function qSpell(S, force) {
  const pool = poolOf(S).filter(w => { const n = kanaUnits(w.kana).length; return n >= 2 && n <= 7; });
  const t = force && force.w ? force.w : weightedPick(pool, w => 'w:' + w.id);
  const units = kanaUnits(t.kana);
  const decoyN = units.length <= 3 ? 2 : 3;
  const have = new Set(units);
  const decoys = [];
  const addD = k => { if (decoys.length < decoyN && !have.has(k) && !decoys.includes(k)) decoys.push(k); };
  units.forEach(u => { const g = LOOKALIKES.find(x => x.includes(u[0])); if (g && Math.random() < 0.6) addD(pick([...g].filter(c => c !== u[0]))); });
  shuffle(KANA_GROUPS[0].rows.flat().concat(KANA_GROUPS[1].rows.flat())).forEach(([k]) => addD(k));
  const tiles = shuffle([...units.map((u, i) => ({ id: 'u' + i, jp: u, html: esc(u), real: true })), ...decoys.map((d, i) => ({ id: 'x' + i, jp: d, html: esc(d), real: false }))]);
  return {
    type: 'build', kind: 'build', wordMode: true, key: `bq:${t.id}`, mk: ['w:' + t.id], instr: 'Spell the word! Tap the kana in order.',
    stim: { emoji: t.emoji, en: t.en, rm: t.rm, audio: t.kana, auto: true },
    tiles, slots: units.length, speak: t.kana, say: t.kana, explain: wordFB(t), again: { gen: qSpell, force: { w: t } }, correctText: t.kana,
    check: ids => { const s = ids.map(id => tiles.find(x => x.id === id).jp).join(''); return s === t.kana ? { ok: true } : { ok: false, why: 'Listen again and match each sound to a kana.' }; },
  };
}

/* ---------------- 6. WRITE IT (draw on the screen) ---------------- */
function qWrite(S, force) {
  const useKana = Math.random() < 0.4;
  if (useKana) {
    const pool = kanaPool();
    const t = force && force.k ? force.k : weightedPick(pool, k => 'k:' + k.id);
    const lvl = Mastery.get('k:' + t.id).l;
    return { type: 'write', kind: 'write', key: `wq:k:${t.id}`, mk: ['k:' + t.id], chars: [...t.kana], mode: lvl >= 2 ? 'recall' : 'trace', instr: lvl >= 2 ? 'Write it from memory!' : 'Trace the kana with your finger!',
      stim: { audio: t.kana, auto: true, rm: t.rm, big: true }, say: t.kana, explain: `<div class="fb-word"><span class="fb-jp big">${t.kana}</span>${Show.rm ? `<span class="fb-rm">${t.rm}</span>` : ''}</div>`, again: { gen: qWrite, force: { k: t } } };
  }
  const pool = poolOf(S).filter(w => { const n = [...w.kana].length; return n >= 2 && n <= 5; });
  const t = force && force.w ? force.w : weightedPick(pool, w => 'w:' + w.id);
  const lvl = Mastery.get('w:' + t.id).l;
  return { type: 'write', kind: 'write', key: `wq:${t.id}`, mk: ['w:' + t.id], chars: [...t.kana], mode: lvl >= 2 ? 'recall' : 'trace', instr: lvl >= 2 ? 'Write the word from memory!' : 'Trace the word with your finger!',
    stim: { emoji: t.emoji, en: t.en, rm: t.rm, audio: t.kana, auto: true }, say: t.kana, explain: wordFB(t), again: { gen: qWrite, force: { w: t } } };
}

/* ---------------- 7. PRONUNCIATION questions ---------------- */
function qBeats(S) {
  const pool = WORDS.filter(w => { const n = kanaUnits(w.kana).length; return n >= 2 && n <= 8 && !w.vo; });
  const t = pick(pool), u = kanaUnits(t.kana), n = u.length;
  let opts = [n]; [n - 1, n + 1, n + 2, n - 2].forEach(x => { if (x >= 1 && opts.length < 4 && !opts.includes(x)) opts.push(x); });
  opts = opts.sort((a, b) => a - b);
  return { type: 'pron', kind: 'mc', key: `pb:${t.id}`, mk: ['w:' + t.id], instr: 'Clap it! How many BEATS does this word have?',
    stim: { emoji: t.emoji, jp: t.kana, rm: t.rm, audio: t.kana, auto: true, forceJp: true, bigText: true },
    choices: opts.map(x => ({ main: 'num', text: String(x), correct: x === n })), say: t.kana,
    explain: `<div class="beat-row">${u.map((x, i) => `<span class="beat">${esc(x)}<i>${i + 1}</i></span>`).join('')}</div>` + wordFB(t) + `<div class="rule-box" style="--c:#e8590c">🥁 ${n} beats! Tiny ゃ ゅ ょ do not count, but っ, ん and long vowels do.</div>`,
    again: null };
}
function qPair(S, lesson) {
  const lessons = PRON_LESSONS.filter(l => l.pairs && (!lesson || l.id === lesson.id));
  const L = pick(lessons), pr = pick(L.pairs), idx = rnd(2), a = pr[idx], b = pr[1 - idx];
  const ch = (x, ok) => ({ main: 'jp', jp: x[0], rm: x[1], text: x[2], correct: ok, speak: x[0], showEn: true });
  const q = { type: 'pron', kind: 'mc', key: `pp:${a[0]}:${b[0]}`, mk: [], instr: 'Listen carefully! Which word did you hear?', stim: { audio: a[0], auto: true, big: true }, choices: shuffle([ch(a, true), ch(b, false)]), say: a[0], speak: a[0],
    explain: `<div class="pair-fb"><div>${fbHTML(esc(pr[0][0]), pr[0][1], pr[0][2])}</div><div>${fbHTML(esc(pr[1][0]), pr[1][1], pr[1][2])}</div></div><div class="rule-box" style="--c:#ae3ec9">${L.emoji} ${esc(L.rule.split('.')[0])}.</div>`, again: null };
  q.pairEn = true;
  return q;
}
function qVowel(S) {
  const vowels = ['あ', 'い', 'う', 'え', 'お'];
  const ws = WORDS.filter(w => vowels.includes(kanaUnits(w.kana)[0]) && !w.vo);
  const w = pick(ws), f = kanaUnits(w.kana)[0];
  return { type: 'pron', kind: 'mc', key: `pv:${w.id}`, mk: [], instr: 'Listen! Which vowel does this word START with?', stim: { emoji: w.emoji, audio: w.kana, auto: true }, speak: w.kana, say: w.kana,
    choices: shuffle(vowels.map(v => ({ main: 'jp', jp: v, rm: KANA_BY[v].rm, correct: v === f, hideRm: false }))).slice(0, 5), explain: wordFB(w), again: null };
}
function qParticle(S) {
  if (Math.random() < 0.3) { // normal は / へ inside a word
    const w = pick(WORDS.filter(x => !x.vo && /^[はへ]/.test(x.kana)));
    const f = w.kana[0];
    return { type: 'pron', kind: 'mc', key: `pw:${w.id}`, mk: [], instr: `How do we say the first kana in this word?`, stim: { emoji: w.emoji, jp: `<span class="hl">${esc(f)}</span>${esc(w.kana.slice(1))}`, jpRaw: true, audio: w.kana, forceJp: true, bigText: true },
      choices: shuffle([f === 'は' ? 'ha' : 'he', f === 'は' ? 'wa' : 'e']).map(r => ({ main: 'rm', text: r, correct: r === (f === 'は' ? 'ha' : 'he') })), say: w.kana,
      explain: wordFB(w) + `<div class="rule-box" style="--c:#7048e8">🪄 Inside a word, ${f} keeps its normal sound. Only the little glue word (particle) changes!</div>`, again: null };
  }
  const s = genSentence('all');
  const cs = s.chunks.filter(c => ['は', 'を', 'へ'].includes(c.part));
  if (!cs.length) return qParticle(S);
  const c = pick(cs), spoken = { 'は': 'wa', 'を': 'o', 'へ': 'e' }[c.part], written = { 'は': 'ha', 'を': 'wo', 'へ': 'he' }[c.part];
  const sh = s.chunks.map(x => x === c ? `${esc(x.base)}<span class="hl">${x.part}</span>` : chunkHTML(x)).join(' ');
  return { type: 'pron', kind: 'mc', key: `pw:${s.jp}:${c.part}`, mk: [], instr: `As a particle, how do we SAY the glowing ${c.part}?`, stim: Object.assign(sceneStim(s), { jp: sh, jpRaw: true, forceJp: true, bigText: true, auto: false }),
    choices: shuffle([spoken, written]).map(r => ({ main: 'rm', text: r, correct: r === spoken })), say: s.speakText,
    explain: sentFB(s) + `<div class="rule-box" style="--c:#7048e8">🪄 ${esc(PARTICLES[c.part].tip)}</div>`, again: null };
}
function qListenWord(S, lesson) {
  const ex = lesson.examples.filter(e => e[0].length > 1 || true);
  const a = pick(ex), others = shuffle(ex.filter(e => e !== a)).slice(0, 3);
  return { type: 'pron', kind: 'mc', key: `pl:${lesson.id}:${a[0]}`, mk: [], instr: 'Listen! Which one did you hear?', stim: { audio: a[0], auto: true, big: true }, speak: a[0], say: a[0],
    choices: shuffle([a, ...others]).map(x => ({ main: 'jp', jp: x[0], rm: x[1], text: x[2], correct: x === a, speak: x[0] })), explain: fbHTML(esc(a[0]), a[1], a[2]), again: null };
}
function qPron(S) {
  const g = pickVariant(S, 'pron', ['beats', 'pair', 'pair', 'vowel', 'particle', 'particle']);
  return { beats: qBeats, pair: qPair, vowel: qVowel, particle: qParticle }[g](S);
}
function qLesson(S, lesson) {
  if (lesson.pairs) return qPair(S, lesson);
  if (lesson.quiz === 'beats') return qBeats(S);
  if (lesson.quiz === 'vowel') return qVowel(S);
  if (lesson.quiz === 'particle') return qParticle(S);
  return qListenWord(S, lesson);
}

/* ---------------- Game catalogue ---------------- */
const GAMES = [
  { id: 'adventure', emoji: '🗺️', name: 'Adventure Mix', jp: 'ぼうけん', desc: 'A different mix of every game, every time!', gens: [qVocab, qKana, qConj, qSentence, qSpell, qPron], color: '#f03e3e', big: true },
  { id: 'vocab', emoji: '🖼️', name: 'Word Quest', jp: 'ことば', desc: 'Pictures, sounds & words. Match them all!', gens: [qVocab], color: '#4c6ef5' },
  { id: 'kana', emoji: '🈁', name: 'Kana Dojo', jp: 'かな', desc: 'Read and hear every kana until it sticks.', gens: [qKana], color: '#e64980' },
  { id: 'spell', emoji: '🔤', name: 'Spell It!', jp: 'つづり', desc: 'Build Japanese words from kana tiles.', gens: [qSpell], color: '#12b886' },
  { id: 'write', emoji: '✍️', name: 'Write It!', jp: 'かく', desc: 'Trace and write kana with your finger.', gens: [qWrite], color: '#f76707' },
  { id: 'sentence', emoji: '🧩', name: 'Sentence Studio', jp: 'ぶん', desc: 'Build real sentences with は を が で へ.', gens: [qSentence], color: '#7048e8' },
  { id: 'past', emoji: '⏪', name: 'Past-Tense Dojo', jp: 'かこ', desc: 'NO and PAST moves for things, actions & more.', gens: [qConj], color: '#1c7ed6' },
  { id: 'sound', emoji: '🎧', name: 'Sound Check', jp: 'はつおん', desc: 'Beats, long vowels, tiny っ and more.', gens: [qPron], color: '#ae3ec9' },
];
