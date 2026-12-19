// Dumps every Japanese string the game may speak, grouped into sound banks.
// Usage: node tools/list_audio_strings.js > tools/audio_strings.json
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.waitForTimeout(400);
  const out = await p.evaluate(() => {
    const core = new Set(), forms = new Set(), chunks = new Set(), lab = new Set();
    WORDS.forEach(w => core.add(w.kana));
    KANA.forEach(k => core.add(k.kana));
    ['わ', 'お', 'え', 'が', 'で', 'に', 'の', 'も', 'は', 'を', 'へ', 'こんにちは', 'げんきですか', 'にほんご'].forEach(s => core.add(s));
    WORDS.filter(w => !w.vo).forEach(w => ['now', 'neg', 'past', 'pastneg'].forEach(f => forms.add(conj(w, f).jp)));
    // sentence pieces (what the sentence generator can produce)
    ['きょう', 'きのう', 'きょうは', 'きのうは'].forEach(s => chunks.add(s));
    const nn = (ids, part) => ids.forEach(id => { const w = id === 'watashi' ? { kana: 'わたし' } : WORD[id]; chunks.add(w.kana + part); });
    const persons = ['watashi', ...PERSON_IDS];
    nn(PERSON_SUBJECTS, 'は'); nn(Object.keys(ANIMAL_VERBS), 'は'); nn(Object.keys(ANIMAL_EATS), 'は');
    Object.values(ADJ_FITS).forEach(l => nn(l.flatMap(x => x === '@person' ? persons : [x]), 'は'));
    Object.values(VERB_OBJECTS).forEach(l => nn(l, 'を')); Object.values(ANIMAL_EATS).forEach(l => nn(l, 'を'));
    nn(LIKEABLE, 'が'); nn(['ame', 'yuki', 'kaze'], 'が');
    nn(Object.keys(TRIPS), 'で'); nn(Object.keys(TRIPS), 'に');
    nn([...PLACES, 'ie', 'gakkou', 'eki', 'kouen', 'mise', 'byouin', 'kuukou', ...Object.values(TRIPS).flat()], 'へ');
    // pronunciation lab
    PRON_LESSONS.forEach(l => { l.examples.forEach(e => lab.add(e[0].replace(/ー/g, ''))); (l.pairs || []).forEach(pr => pr.forEach(e => lab.add(e[0]))); });
    // verify with the real generator that nothing is missing
    const missing = new Set();
    for (let i = 0; i < 120000; i++) { const s = genSentence('all'); s.chunks.forEach(c => { if (!chunks.has(c.jp) && !forms.has(c.jp) && !core.has(c.jp)) missing.add(c.jp); }); }
    const dedupe = (a, ...others) => [...a].filter(x => !others.some(o => o.has(x)));
    const L = dedupe(lab, core, forms, chunks), F = dedupe(forms, core), C = dedupe(chunks, core, forms);
    return { core: [...core], forms: F, chunks: C, lab: L, missing: [...missing] };
  });
  console.error('core', out.core.length, 'forms', out.forms.length, 'chunks', out.chunks.length, 'lab', out.lab.length, 'MISSING from enumeration:', out.missing.length, out.missing.slice(0, 10).join(' '));
  console.log(JSON.stringify(out));
  await b.close();
})();
