/* =====================================================================
   Nihongo Quest - DATA
   Vocabulary, subjects, kana, grammar helpers, pronunciation lessons.
   Everything is plain hiragana so kids keep practising reading & writing.
   ===================================================================== */

const SUBJECTS = [
  { id: 'school',  emoji: '🏫', jp: 'がっこう',   rm: 'gakkō',    en: 'School',            color: '#4c6ef5' },
  { id: 'food',    emoji: '🍎', jp: 'たべもの',   rm: 'tabemono', en: 'Food & Drinks',     color: '#f76707' },
  { id: 'animals', emoji: '🐶', jp: 'どうぶつ',   rm: 'dōbutsu',  en: 'Animals',           color: '#37b24d' },
  { id: 'weather', emoji: '🌈', jp: 'てんき',     rm: 'tenki',    en: 'Weather & Nature',  color: '#1c7ed6' },
  { id: 'family',  emoji: '🏠', jp: 'かぞく',     rm: 'kazoku',   en: 'Family & Home',     color: '#d6336c' },
  { id: 'travel',  emoji: '🚆', jp: 'でかける',   rm: 'dekakeru', en: 'Travel & Places',   color: '#0ca678' },
  { id: 'fun',     emoji: '🎉', jp: 'あそび',     rm: 'asobi',    en: 'Music & Fun',       color: '#ae3ec9' },
  { id: 'body',    emoji: '🙂', jp: 'からだ',     rm: 'karada',   en: 'Body & Feelings',   color: '#e8590c' },
  { id: 'color',   emoji: '🎨', jp: 'いろ・かず', rm: 'iro · kazu', en: 'Colors & Numbers', color: '#f59f00' },
];

/* id|type|kana|romaji|english|emoji|flags
   type: n noun (THING), v verb (ACTION), i い-word, na な-word
   flags: mass, vo (vocab only), pl=plural, past=english past tense, irr (いい)   */
const RAW_WORDS = {
school: `
gakusei|n|がくせい|gakusei|student|🧑‍🎓
sensei|n|せんせい|sensei|teacher|🧑‍🏫
tomodachi|n|ともだち|tomodachi|friend|👫
hon|n|ほん|hon|book|📖
enpitsu|n|えんぴつ|enpitsu|pencil|✏️
kaban|n|かばん|kaban|bag|🎒
shukudai|n|しゅくだい|shukudai|homework|📝|mass
tokei|n|とけい|tokei|clock|⏰
hasami|n|はさみ|hasami|scissors|✂️|mass,pl=scissors
e|n|え|e|picture|🖼️
tegami|n|てがみ|tegami|letter|✉️
gakkou|n|がっこう|gakkō|school|🏫
benkyou|v|べんきょうします|benkyō shimasu|study|🧠|past=studied
yomu|v|よみます|yomimasu|read|🤓|past=read
kaku|v|かきます|kakimasu|write|✍️|past=wrote
kiku|v|ききます|kikimasu|listen to|🎧|past=listened to
oshieru|v|おしえます|oshiemasu|teach|🗣️|past=taught
hanasu|v|はなします|hanashimasu|talk|💬|past=talked
muzukashii|i|むずかしい|muzukashii|difficult|🤯
yasashii|i|やさしい|yasashii|kind|🥰
omoshiroi|i|おもしろい|omoshiroi|funny|🤣
nagai|i|ながい|nagai|long|📏
mijikai|i|みじかい|mijikai|short|🤏
jouzu|na|じょうず|jōzu|good at|🏆`,
food: `
ringo|n|りんご|ringo|apple|🍎
mikan|n|みかん|mikan|mandarin orange|🍊
ichigo|n|いちご|ichigo|strawberry|🍓|pl=strawberries
budou|n|ぶどう|budō|grapes|🍇|mass
suika|n|すいか|suika|watermelon|🍉
gohan|n|ごはん|gohan|rice|🍚|mass
onigiri|n|おにぎり|onigiri|rice ball|🍙
sushi|n|すし|sushi|sushi|🍣|mass
tamago|n|たまご|tamago|egg|🥚
niku|n|にく|niku|meat|🥩|mass
yasai|n|やさい|yasai|vegetables|🥦|mass
togarashi|n|とうがらし|tōgarashi|chili pepper|🌶️
gyuunyuu|n|ぎゅうにゅう|gyūnyū|milk|🥛|mass
mizu|n|みず|mizu|water|💧|mass
ocha|n|おちゃ|ocha|tea|🍵|mass
taberu|v|たべます|tabemasu|eat|🍽️|past=ate
nomu|v|のみます|nomimasu|drink|🥤|past=drank
tsukuru|v|つくります|tsukurimasu|make|🧑‍🍳|past=made
kau|v|かいます|kaimasu|buy|🛒|past=bought
oishii|i|おいしい|oishii|delicious|😋
amai|i|あまい|amai|sweet|🍬
karai|i|からい|karai|spicy|🔥
suppai|i|すっぱい|suppai|sour|🍋`,
animals: `
inu|n|いぬ|inu|dog|🐶
neko|n|ねこ|neko|cat|🐱
usagi|n|うさぎ|usagi|rabbit|🐰
tori|n|とり|tori|bird|🐦
sakana|n|さかな|sakana|fish|🐟|pl=fish
uma|n|うま|uma|horse|🐴
saru|n|さる|saru|monkey|🐵
kuma|n|くま|kuma|bear|🐻
zou|n|ぞう|zō|elephant|🐘
buta|n|ぶた|buta|pig|🐷
ushi|n|うし|ushi|cow|🐮
kaeru|n|かえる|kaeru|frog|🐸
hebi|n|へび|hebi|snake|🐍
nezumi|n|ねずみ|nezumi|mouse|🐭|pl=mice
kame|n|かめ|kame|turtle|🐢
tako|n|たこ|tako|octopus|🐙|pl=octopuses
hitsuji|n|ひつじ|hitsuji|sheep|🐑|pl=sheep
niwatori|n|にわとり|niwatori|chicken|🐔
hashiru|v|はしります|hashirimasu|run|🏃|past=ran
oyogu|v|およぎます|oyogimasu|swim|🏊|past=swam
tobu|v|とびます|tobimasu|fly|🕊️|past=flew
aruku|v|あるきます|arukimasu|walk|🚶|past=walked
ookii|i|おおきい|ōkii|big|🦕
chiisai|i|ちいさい|chiisai|small|🐜
kawaii|i|かわいい|kawaii|cute|😻
hayai|i|はやい|hayai|fast|⚡
osoi|i|おそい|osoi|slow|🐌
tsuyoi|i|つよい|tsuyoi|strong|💪
kowai|i|こわい|kowai|scary|😱`,
weather: `
ame|n|あめ|ame|rain|🌧️|mass
yuki|n|ゆき|yuki|snow|❄️|mass
kaze|n|かぜ|kaze|wind|🌬️|mass
kumo|n|くも|kumo|cloud|☁️
hare|n|はれ|hare|sunny weather|☀️|mass
kaminari|n|かみなり|kaminari|thunder|🌩️|mass
taiyou|n|たいよう|taiyō|sun|🌞
tsuki|n|つき|tsuki|moon|🌙
hoshi|n|ほし|hoshi|star|⭐
sora|n|そら|sora|sky|🌤️
niji|n|にじ|niji|rainbow|🌈
umi|n|うみ|umi|sea|🌊
yama|n|やま|yama|mountain|⛰️
kawa|n|かわ|kawa|river|🏞️
hana|n|はな|hana|flower|🌸
ki|n|き|ki|tree|🌳
kasa|n|かさ|kasa|umbrella|☂️
furu|v|ふります|furimasu|fall|☔|past=fell
fuku|v|ふきます|fukimasu|blow|💨|past=blew
atsui|i|あつい|atsui|hot|🥵
samui|i|さむい|samui|cold|🥶
suzushii|i|すずしい|suzushii|cool|😎
atatakai|i|あたたかい|atatakai|warm|🤗
kirei|na|きれい|kirei|pretty|✨
shizuka|na|しずか|shizuka|quiet|🤫
nigiyaka|na|にぎやか|nigiyaka|lively|🎊`,
family: `
otousan|n|おとうさん|otōsan|dad|👨
okaasan|n|おかあさん|okāsan|mom|👩
oniisan|n|おにいさん|oniisan|older brother|🧑
oneesan|n|おねえさん|onēsan|older sister|👩‍🦰
otouto|n|おとうと|otōto|younger brother|👦
imouto|n|いもうと|imōto|younger sister|👧
ojiisan|n|おじいさん|ojiisan|grandpa|👴
obaasan|n|おばあさん|obāsan|grandma|👵
kazoku|n|かぞく|kazoku|family|👨‍👩‍👧
ie|n|いえ|ie|house|🏠
heya|n|へや|heya|room|🛋️
mado|n|まど|mado|window|🪟
isu|n|いす|isu|chair|🪑
ofuro|n|おふろ|ofuro|bath|🛁
okiru|v|おきます|okimasu|wake up|🌅|past=woke up
kaeru_go|v|かえります|kaerimasu|go home|🏡|past=went home
miru|v|みます|mimasu|watch|👀|past=watched
atarashii|i|あたらしい|atarashii|new|🆕
furui|i|ふるい|furui|old|🏚️
taisetsu|na|たいせつ|taisetsu|important|💎`,
travel: `
densha|n|でんしゃ|densha|train|🚆
kuruma|n|くるま|kuruma|car|🚗
jitensha|n|じてんしゃ|jitensha|bicycle|🚲
hikouki|n|ひこうき|hikōki|airplane|✈️
fune|n|ふね|fune|boat|🚢
eki|n|えき|eki|station|🚉
michi|n|みち|michi|road|🛣️
kouen|n|こうえん|kōen|park|🎠
mise|n|みせ|mise|shop|🏪
byouin|n|びょういん|byōin|hospital|🏥
kuukou|n|くうこう|kūkō|airport|🛫
iku|v|いきます|ikimasu|go|🧳|past=went
kuru|v|きます|kimasu|come|👋|past=came
noru|v|のります|norimasu|take|🚌|past=took
takai|i|たかい|takai|expensive|💸
yasui|i|やすい|yasui|cheap|🏷️
chikai|i|ちかい|chikai|near|📍
tooi|i|とおい|tōi|far|🌏
benri|na|べんり|benri|handy|🧰
yuumei|na|ゆうめい|yūmei|famous|🌟`,
fun: `
ongaku|n|おんがく|ongaku|music|🎵|mass
uta|n|うた|uta|song|🎤
eiga|n|えいが|eiga|movie|🎬
omocha|n|おもちゃ|omocha|toy|🧸
tanjoubi|n|たんじょうび|tanjōbi|birthday|🎂
shashin|n|しゃしん|shashin|photo|📷
hanabi|n|はなび|hanabi|fireworks|🎆|mass
omatsuri|n|おまつり|omatsuri|festival|🏮
utau|v|うたいます|utaimasu|sing|🎶|past=sang
odoru|v|おどります|odorimasu|dance|💃|past=danced
asobu|v|あそびます|asobimasu|play|🎲|past=played
warau|v|わらいます|waraimasu|laugh|😂|past=laughed
tanoshii|i|たのしい|tanoshii|fun|🎉
ureshii|i|うれしい|ureshii|happy|😄
suki|na|すき|suki|like|❤️
daisuki|na|だいすき|daisuki|love|😍`,
body: `
me|n|め|me|eye|👁️
mimi|n|みみ|mimi|ear|👂
kuchi|n|くち|kuchi|mouth|👄
te|n|て|te|hand|🖐️
ashi|n|あし|ashi|foot|🦶
kao|n|かお|kao|face|🙂
neru|v|ねます|nemasu|sleep|😴|past=slept
naku|v|なきます|nakimasu|cry|😭|past=cried
arau|v|あらいます|araimasu|wash|🧼|past=washed
kanashii|i|かなしい|kanashii|sad|😢
nemui|i|ねむい|nemui|sleepy|😪
itai|i|いたい|itai|painful|🤕
isogashii|i|いそがしい|isogashii|busy|⏳
ii|i|いい|ii|good|👍|irr
genki|na|げんき|genki|energetic|🤸
shinsetsu|na|しんせつ|shinsetsu|helpful|🤝`,
color: `
akai|i|あかい|akai|red|🔴
aoi|i|あおい|aoi|blue|🔵
shiroi|i|しろい|shiroi|white|⚪
kuroi|i|くろい|kuroi|black|⚫
kiiroi|i|きいろい|kiiroi|yellow|🟡
midori|n|みどり|midori|green|🟢|mass
murasaki|n|むらさき|murasaki|purple|🟣|mass
chairo|n|ちゃいろ|chairo|brown|🟤|mass
ichi|n|いち|ichi|one|1️⃣|vo
ni|n|に|ni|two|2️⃣|vo
san|n|さん|san|three|3️⃣|vo
yon|n|よん|yon|four|4️⃣|vo
go|n|ご|go|five|5️⃣|vo
roku|n|ろく|roku|six|6️⃣|vo
nana|n|なな|nana|seven|7️⃣|vo
hachi|n|はち|hachi|eight|8️⃣|vo
kyuu|n|きゅう|kyū|nine|9️⃣|vo
juu|n|じゅう|jū|ten|🔟|vo`,
};

const WORDS = [];
const WORD = {};
for (const subj of Object.keys(RAW_WORDS)) {
  RAW_WORDS[subj].trim().split('\n').forEach(line => {
    const p = line.split('|');
    const w = { id: p[0], type: p[1], kana: p[2], rm: p[3], en: p[4], emoji: p[5], subj, mass: false, vo: false, irr: false, pl: null, past: null };
    (p[6] || '').split(',').forEach(f => {
      if (f === 'mass') w.mass = true;
      else if (f === 'vo') w.vo = true;
      else if (f === 'irr') w.irr = true;
      else if (f.startsWith('pl=')) w.pl = f.slice(3);
      else if (f.startsWith('past=')) w.past = f.slice(5);
    });
    WORDS.push(w); WORD[w.id] = w;
  });
}
const wordsOf = s => (s && s !== 'all') ? WORDS.filter(w => w.subj === s) : WORDS;

/* The four teams from the study sheet */
const TEAMS = {
  n:  { id: 'n',  emoji: '🧸', jp: 'もの',      en: 'THING (noun)',            short: 'Thing',   color: '#1c7ed6' },
  v:  { id: 'v',  emoji: '🏃', jp: 'どうさ',    en: 'ACTION (verb)',           short: 'Action',  color: '#e8590c' },
  i:  { id: 'i',  emoji: '🌡️', jp: 'い-ことば', en: 'DESCRIBING: Team い',     short: 'Team い', color: '#2f9e44' },
  na: { id: 'na', emoji: '🎀', jp: 'な-ことば', en: 'DESCRIBING: Team な',     short: 'Team な', color: '#ae3ec9' },
};

/* ---------------- Conjugation (the "two moves": NO and PAST) ---------------- */
const FORMS = {
  now:     { id: 'now',     label: 'NOW · YES',  jp: 'いま',          color: '#2b8a3e', emoji: '▶️' },
  neg:     { id: 'neg',     label: 'NOW · NO',   jp: 'ない',          color: '#e8590c', emoji: '🚫' },
  past:    { id: 'past',    label: 'PAST · YES', jp: 'かこ',          color: '#1c7ed6', emoji: '⏪' },
  pastneg: { id: 'pastneg', label: 'PAST · NO',  jp: 'かこ・ない',    color: '#9c36b5', emoji: '⏪🚫' },
};

function stemOf(w) {
  if (w.type === 'v') return { jp: w.kana.slice(0, -2), rm: w.rm.slice(0, -4) };
  if (w.type === 'i') {
    if (w.irr) return { jp: 'よ', rm: 'yo' };
    return { jp: w.kana.slice(0, -1), rm: w.rm.slice(0, -1) };
  }
  return { jp: w.kana, rm: w.rm };
}
/* returns {jp, rm, stem, end}  (stem = unchanging start, end = the part that moves) */
function conj(w, form) {
  const t = w.type;
  if (t === 'n' || t === 'na') {
    const e = { now: ['です', ' desu'], neg: ['じゃないです', ' ja nai desu'], past: ['でした', ' deshita'], pastneg: ['じゃなかったです', ' ja nakatta desu'] }[form];
    return { jp: w.kana + e[0], rm: w.rm + e[1], stem: w.kana, end: e[0], endRm: e[1].trim() };
  }
  if (t === 'v') {
    const s = stemOf(w);
    const e = { now: ['ます', 'masu'], neg: ['ません', 'masen'], past: ['ました', 'mashita'], pastneg: ['ませんでした', 'masen deshita'] }[form];
    return { jp: s.jp + e[0], rm: s.rm + e[1], stem: s.jp, end: e[0], endRm: e[1] };
  }
  // い-word
  if (w.irr && form === 'now') return { jp: 'いいです', rm: 'ii desu', stem: 'いい', end: 'です', endRm: 'desu' };
  const s = stemOf(w);
  const e = { now: ['い', 'i'], neg: ['くないです', 'kunai desu'], past: ['かったです', 'katta desu'], pastneg: ['くなかったです', 'kunakatta desu'] }[form];
  if (form === 'now') return { jp: w.kana + 'です', rm: w.rm + ' desu', stem: s.jp, end: 'いです', endRm: 'i desu' };
  return { jp: s.jp + e[0], rm: s.rm + e[1], stem: s.jp, end: e[0], endRm: e[1] };
}

/* Typical mistakes from the "Don't mix them up!" box */
function mistakes(w, form) {
  const base = w.kana, s = stemOf(w), out = [];
  const add = (jp, why) => out.push({ jp, why });
  if (w.type === 'i') {
    const st = s.jp;
    if (form === 'past')    { add(base + 'でした', 'い-words never get でした!'); add(st + 'いかったです', 'Drop the last い first!'); }
    if (form === 'pastneg') { add(st + 'くないでした', 'くない turns into くなかった (no でした!).'); add(base + 'じゃなかったです', 'い-words do not use じゃ!'); }
    if (form === 'neg')     { add(base + 'じゃないです', 'い-words do not use じゃない — use くない.'); add(st + 'ないです', 'You need く before ない.'); }
    if (w.irr && form !== 'now') add('いいかったです', 'Sneaky! いい changes to よい → よかったです.');
    if (form === 'now')     { add(st + 'です', 'Keep the い: ' + base + 'です.'); }
  } else if (w.type === 'v') {
    const st = s.jp;
    if (form === 'pastneg') { add(st + 'ませんかった', 'Actions use でした: ません + でした.'); add(st + 'ましたでした', 'Only one ending: ませんでした.'); }
    if (form === 'past')    { add(st + 'かったです', 'Actions use ました, not かった.'); add(st + 'ますでした', 'ます turns into ました.'); }
    if (form === 'neg')     { add(st + 'じゃないです', 'Actions use ません.'); add(st + 'くないです', 'Actions use ません.'); }
    if (form === 'now')     { add(st + 'です', 'Actions end in ます.'); }
  } else if (w.type === 'n') {
    if (form === 'past')    { add(base + 'ました', 'Things never take ます!'); add(base + 'かったです', 'Things use でした.'); }
    if (form === 'pastneg') { add(base + 'ませんでした', 'Things never take ます!'); add(base + 'くなかったです', 'Things use じゃなかったです.'); }
    if (form === 'neg')     { add(base + 'ません', 'Things never take ます!'); add(base + 'くないです', 'Things use じゃないです.'); }
    if (form === 'now')     { add(base + 'ます', 'Things never take ます!'); }
  } else { // na
    if (form === 'past')    { add(base + 'かったです', 'な-words act like THINGS: でした.'); add(base + 'ました', 'な-words never take ます.'); }
    if (form === 'pastneg') { add(base + 'くなかったです', 'な-words act like THINGS: じゃなかったです.'); add(base + 'ませんでした', 'な-words never take ます.'); }
    if (form === 'neg')     { add(base + 'くないです', 'な-words act like THINGS: じゃないです.'); add(base + 'ません', 'な-words never take ます.'); }
    if (form === 'now')     { add(base + 'いです', 'な-words act like THINGS: です.'); }
  }
  return out;
}

/* ---------------- English helpers ---------------- */
const PERSON_IDS = ['tomodachi', 'sensei', 'otousan', 'okaasan', 'oniisan', 'oneesan', 'otouto', 'imouto', 'ojiisan', 'obaasan', 'gakusei'];
function isVowel(c) { return /[aeiou]/i.test(c); }
function aAn(w) { return w.mass ? w.en : (isVowel(w.en[0]) ? 'an ' : 'a ') + w.en; }
function plural(w) {
  if (w.pl) return w.pl;
  if (w.mass) return w.en;
  const e = w.en;
  if (/[^aeiou]y$/.test(e)) return e.slice(0, -1) + 'ies';
  if (/(s|x|ch|sh)$/.test(e)) return e + 'es';
  return e + 's';
}
function thirdPerson(v) {
  const p = v.split(' ');
  let f = p[0];
  if (/(s|x|ch|sh|o)$/.test(f)) f += 'es';
  else if (/[^aeiou]y$/.test(f)) f = f.slice(0, -1) + 'ies';
  else f += 's';
  p[0] = f; return p.join(' ');
}
function doNot(v, third) { return (third ? "doesn't " : "don't ") + v; }
/* English phrase for a conjugated word on its own, e.g. "was not expensive" */
function formGloss(w, form) {
  const neg = form === 'neg' || form === 'pastneg', past = form === 'past' || form === 'pastneg';
  if (w.type === 'v') {
    const base = w.en, pst = w.past || base + 'ed';
    if (form === 'now') return base;
    if (form === 'past') return pst;
    if (form === 'neg') return "don't " + base;
    return "didn't " + base;
  }
  const be = past ? (neg ? "wasn't" : 'was') : (neg ? "isn't" : 'is');
  if (w.type === 'n') return be + ' ' + aAn(w);
  return be + ' ' + w.en;
}

/* ---------------- Sentence-building vocab ---------------- */
const ADJ_FITS = {
  oishii: ['ringo','mikan','ichigo','budou','suika','gohan','onigiri','sushi','tamago','niku','yasai','gyuunyuu','ocha','mizu'],
  amai: ['ringo','ichigo','budou','suika','mikan'],
  karai: ['togarashi'],
  suppai: ['mikan','ichigo'],
  muzukashii: ['hon','shukudai'],
  yasashii: ['sensei','tomodachi','otousan','okaasan','oniisan','oneesan','ojiisan','obaasan'],
  omoshiroi: ['hon','eiga','tomodachi','sensei','omatsuri'],
  nagai: ['hebi','michi','kawa','tegami'],
  mijikai: ['enpitsu','tegami','michi'],
  ookii: ['zou','kuma','ushi','uma','ie','fune','hikouki','suika','yama','kaban','heya'],
  chiisai: ['nezumi','kaeru','tori','kame','usagi','mado','heya','hasami','tokei','mikan','ichigo'],
  kawaii: ['neko','inu','usagi','buta','hitsuji','nezumi','kaeru','omocha','imouto','otouto'],
  hayai: ['uma','usagi','saru','inu','densha','kuruma','hikouki','jitensha','tori'],
  osoi: ['kame','ushi','hitsuji','buta','zou'],
  tsuyoi: ['kuma','zou','uma','ushi','otousan','oniisan','kaze'],
  kowai: ['hebi','kuma','kaminari'],
  atsui: ['hare','taiyou','ocha','ofuro'],
  samui: ['yuki','kaze','heya'],
  suzushii: ['kaze','heya'],
  atatakai: ['ocha','heya','ofuro','taiyou','gohan'],
  kirei: ['hana','sora','umi','niji','hoshi','tsuki','heya','kawa','yama','mado'],
  shizuka: ['heya','gakkou','kouen','umi','kawa','neko','byouin'],
  nigiyaka: ['gakkou','kouen','mise','eki','omatsuri','michi'],
  atarashii: ['kaban','hon','enpitsu','tokei','kuruma','jitensha','ie','omocha','hasami','mise'],
  furui: ['hon','tokei','kuruma','ie','jitensha','kaban','mado'],
  taisetsu: ['tomodachi','kazoku','shashin','tegami','otousan','okaasan','ojiisan','obaasan'],
  benri: ['jitensha','kuruma','densha','kaban','tokei','hasami','enpitsu'],
  takai: ['kuruma','ie','tokei','hikouki','yama','ki'],
  yasui: ['hon','enpitsu','kaban','ringo','mikan','tokei','sushi','omocha'],
  chikai: ['eki','gakkou','kouen','mise','byouin'],
  tooi: ['kuukou','umi','yama','gakkou','kouen','byouin'],
  yuumei: ['sensei','eiga','uta','kouen','yama','omatsuri'],
  tanoshii: ['eiga','uta','ongaku','omatsuri','hanabi','tanjoubi','gakkou','kouen','tomodachi'],
  ureshii: ['@person'], kanashii: ['@person'], isogashii: ['@person'], shinsetsu: ['sensei','tomodachi','otousan','okaasan','oniisan','oneesan'],
  nemui: ['@person','neko','inu'],
  itai: ['te','ashi','me','mimi','kuchi'],
  genki: ['@person','inu','neko','usagi','uma','saru'],
  ii: ['hare','hon','eiga','ongaku','tomodachi','sensei','ie','heya','omatsuri'],
  akai: ['ringo','ichigo','kuruma','hana','kasa'],
  aoi: ['sora','umi','kasa','kuruma','kaban','fune'],
  shiroi: ['yuki','kumo','usagi','gohan','tamago','hitsuji','kaban'],
  kuroi: ['neko','kuma','kaban','kasa','kuruma'],
  kiiroi: ['hana','tsuki','hoshi','kasa','kaban'],
};
const ADJ_ALT_EN = { takai: { yama: 'tall', ki: 'tall' } };

const VERB_OBJECTS = {
  taberu: ['ringo','mikan','ichigo','budou','suika','gohan','onigiri','sushi','tamago','niku','yasai','sakana'],
  nomu: ['gyuunyuu','mizu','ocha'],
  yomu: ['hon','tegami'],
  kaku: ['tegami','e'],
  miru: ['eiga','shashin','hoshi','tsuki','niji','hana','umi','yama','sora'],
  kiku: ['ongaku','uta'],
  utau: ['uta'],
  tsukuru: ['onigiri','sushi','gohan'],
  kau: ['ringo','mikan','ichigo','suika','tamago','yasai','niku','hon','enpitsu','kaban','tokei','hasami','omocha','hana','kasa'],
  arau: ['te','kao','ashi'],
};
const VERB_EN_OVERRIDE = { 'kaku|e': ['draw', 'drew'], 'miru|hoshi': ['look at', 'looked at'], 'miru|tsuki': ['look at', 'looked at'], 'miru|niji': ['look at', 'looked at'], 'miru|umi': ['look at', 'looked at'], 'miru|yama': ['look at', 'looked at'], 'miru|sora': ['look at', 'looked at'], 'miru|hana': ['look at', 'looked at'] };
const PERSON_SUBJECTS = ['watashi', 'tomodachi', 'oniisan', 'oneesan', 'otouto', 'imouto', 'otousan', 'okaasan', 'sensei', 'gakusei'];
const PERSON_VERBS = ['hashiru','oyogu','aruku','neru','okiru','warau','naku','odoru','asobu','benkyou','hanasu'];
const ANIMAL_VERBS = {
  inu: ['hashiru','aruku','neru','naku'], neko: ['neru','aruku','naku'], usagi: ['hashiru','neru'], tori: ['tobu','naku'],
  sakana: ['oyogu'], uma: ['hashiru','aruku'], saru: ['hashiru'], kuma: ['aruku','neru','oyogu'], zou: ['aruku','oyogu'],
  buta: ['aruku','neru'], ushi: ['aruku','neru','naku'], kaeru: ['oyogu','naku'], hebi: ['neru'], nezumi: ['hashiru','neru'],
  kame: ['oyogu','aruku'], tako: ['oyogu'], hitsuji: ['neru','aruku'], niwatori: ['aruku','naku','tobu'],
};
const ANIMAL_EATS = { inu: ['niku'], neko: ['sakana'], usagi: ['yasai'], kuma: ['sakana'], saru: ['ringo'], uma: ['yasai'] };
const PLACES = ['gakkou','eki','kouen','mise','byouin','kuukou','umi','yama'];
const TRIPS = { densha: ['gakkou','kouen','mise','byouin','kuukou'], kuruma: ['gakkou','kouen','mise','byouin','umi','yama'], jitensha: ['gakkou','kouen','mise','eki'], fune: ['umi'], hikouki: ['umi','yama'] };
const LIKEABLE = ['ringo','mikan','ichigo','budou','suika','onigiri','sushi','tamago','gohan','niku','yasai','inu','neko','usagi','tori','uma','saru','kuma','zou','buta','ushi','kame','ongaku','uta','eiga','hana','umi','yama','yuki','hanabi','omatsuri','gakkou'];

/* Pronoun-ish subjects */
const WATASHI = { id: 'watashi', kana: 'わたし', rm: 'watashi', en: 'I', enThird: false, emoji: '🙋', subj: 'core' };
const TIMES = { now: { jp: 'きょう', rm: 'kyō', en: 'today', emoji: '▶️' }, past: { jp: 'きのう', rm: 'kinō', en: 'yesterday', emoji: '⏪' } };
const PARTICLES = {
  'は': { rm: 'wa', say: 'わ', tip: 'は marks the TOPIC — who or what we are talking about. (Read it "wa"!)' },
  'を': { rm: 'o',  say: 'お', tip: 'を marks the THING the action happens to. (Read it "o"!)' },
  'が': { rm: 'ga', say: 'が', tip: 'が marks the thing that is liked, or that falls or blows.' },
  'で': { rm: 'de', say: 'で', tip: 'で means "by" or "using" (でんしゃで = by train).' },
  'へ': { rm: 'e',  say: 'え', tip: 'へ means "toward" — a place you go to. (Read it "e"!)' },
  'に': { rm: 'ni', say: 'に', tip: 'に is for riding things: でんしゃに のります.' },
  'の': { rm: 'no', say: 'の', tip: 'の links two words: わたしの ほん = my book.' },
  'も': { rm: 'mo', say: 'も', tip: 'も means "also".' },
};

/* ---------------- Kana ---------------- */
const KANA_GROUPS = [
  { id: 'k1', name: 'Starter: あ か さ た な', emoji: '🌱', rows: [
    [['あ','a'],['い','i'],['う','u'],['え','e'],['お','o']],
    [['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko']],
    [['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so']],
    [['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to']],
    [['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no']] ] },
  { id: 'k2', name: 'Next: は ま や ら わ', emoji: '🌿', rows: [
    [['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho']],
    [['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo']],
    [['や','ya'],['ゆ','yu'],['よ','yo']],
    [['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro']],
    [['わ','wa'],['を','o'],['ん','n']] ] },
  { id: 'k3', name: 'Dots: が ざ だ ば ぱ', emoji: '🌳', rows: [
    [['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go']],
    [['ざ','za'],['じ','ji'],['ず','zu'],['ぜ','ze'],['ぞ','zo']],
    [['だ','da'],['で','de'],['ど','do']],
    [['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo']],
    [['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']] ] },
  { id: 'k4', name: 'Combos: きゃ しゃ ちゃ', emoji: '🌸', rows: [
    [['きゃ','kya'],['きゅ','kyu'],['きょ','kyo']],
    [['しゃ','sha'],['しゅ','shu'],['しょ','sho']],
    [['ちゃ','cha'],['ちゅ','chu'],['ちょ','cho']],
    [['にゃ','nya'],['にゅ','nyu'],['にょ','nyo']],
    [['ひゃ','hya'],['ひゅ','hyu'],['ひょ','hyo']],
    [['みゃ','mya'],['みゅ','myu'],['みょ','myo']],
    [['りゃ','rya'],['りゅ','ryu'],['りょ','ryo']],
    [['ぎゃ','gya'],['ぎゅ','gyu'],['ぎょ','gyo']],
    [['じゃ','ja'],['じゅ','ju'],['じょ','jo']],
    [['びゃ','bya'],['びゅ','byu'],['びょ','byo']],
    [['ぴゃ','pya'],['ぴゅ','pyu'],['ぴょ','pyo']] ] },
];
const KANA = [];
const KANA_BY = {};
KANA_GROUPS.forEach(g => g.rows.forEach(r => r.forEach(([k, rm]) => {
  const o = { id: k, kana: k, rm, group: g.id }; KANA.push(o); KANA_BY[k] = o;
})));
/* look-alikes make the best wrong answers */
const LOOKALIKES = ['あおめ','ぬめねれわ','るろ','はほま','さちき','いりこ','くへし','うらち','そろ','ふぶぷ','けはに','たに','まも','はば','かが','ひび','つづ','ぬね','ゆや','せさ','のめ','ぬの','ちら','よま','みめ'];
const SMALL = 'ゃゅょっぁぃぅぇぉ';

/* split a word into writing units: small ゃゅょ join the previous kana (きょ) */
function kanaUnits(s) {
  const u = [];
  for (const ch of s) {
    if ('ゃゅょ'.includes(ch) && u.length) u[u.length - 1] += ch; else u.push(ch);
  }
  return u;
}
/* beats (mora) of a word: every kana is one beat, but ゃゅょ are not */
function moraList(s) { return kanaUnits(s); }

/* ---------------- Pronunciation lessons ---------------- */
const PRON_LESSONS = [
  { id: 'beats', emoji: '🥁', title: 'Every kana is one beat', jp: 'ひとつのかな＝1びょうし',
    rule: 'Japanese has a steady drum beat. Every kana gets the SAME length — one beat. Tiny ゃ ゅ ょ stick to the kana before them. っ and ん are full beats too!',
    tips: ['さ・く・ら = 3 beats', 'お・お・き・い = 4 beats (the long お counts twice!)', 'が・っ・こ・う = 4 beats (the little っ is a silent beat)', 'きょ・う = 2 beats'],
    examples: [['さくら','sakura','cherry blossom'],['おおきい','ōkii','big'],['がっこう','gakkō','school'],['きょう','kyō','today'],['しゃしん','shashin','photo']], quiz: 'beats' },
  { id: 'vowels', emoji: '🅰️', title: 'Five clean vowels', jp: 'あ・い・う・え・お',
    rule: 'Japanese vowels are short and clean — they never change. あ = "ah", い = "ee", う = "oo" (lips relaxed), え = "eh", お = "oh". Say them with your mouth shape staying still!',
    tips: ['あ ah (like "father")', 'い ee (like "see")', 'う oo (like "moon", but lazy lips)', 'え eh (like "bed")', 'お oh (like "go", but short)'],
    examples: [['あめ','ame','rain'],['いぬ','inu','dog'],['うみ','umi','sea'],['えき','eki','station'],['おちゃ','ocha','tea']], quiz: 'vowel' },
  { id: 'long', emoji: '↔️', title: 'Stretch it: long vowels', jp: 'のばすおと',
    rule: 'Hold a vowel for TWO beats to make it long. Long and short change the word! おばさん (aunt) is 4 beats: お・ば・さ・ん. おばあさん (grandma) is 5 beats: お・ば・あ・さ・ん. In romaji we write a line over the letter: ā ī ū ē ō.',
    tips: ['ああ → ā  ·  いい → ii  ·  うう → ū', 'ええ / えい → ē  ·  おお / おう → ō', 'Count the beats on your fingers!'],
    examples: [['おばあさん','obāsan','grandma'],['おじいさん','ojiisan','grandpa'],['ゆうき','yūki','courage'],['こうこう','kōkō','high school'],['おおきい','ōkii','big']],
    pairs: [[['おばさん','obasan','aunt'],['おばあさん','obāsan','grandma']],[['おじさん','ojisan','uncle'],['おじいさん','ojiisan','grandpa']],[['ゆき','yuki','snow'],['ゆうき','yūki','courage']],[['ここ','koko','here'],['こうこう','kōkō','high school']],[['とる','toru','to take'],['とおる','tōru','to pass through']]] },
  { id: 'tsu', emoji: '⏸️', title: 'The tiny っ: a silent beat', jp: 'ちいさい「っ」',
    rule: 'A small っ makes a tiny stop — a silent beat — before the next sound. Squeeze your breath, then pop! きて (kite) and きって (kitte) are different words. In romaji, the next letter doubles: kitte, gakkō, suppai.',
    tips: ['Think of a hiccup: き・っ・て', 'Pause for exactly one beat', 'すっぱい suppai = sour'],
    examples: [['がっこう','gakkō','school'],['きって','kitte','stamp'],['すっぱい','suppai','sour'],['ざっし','zasshi','magazine'],['いった','itta','went']],
    pairs: [[['きて','kite','come (and)'],['きって','kitte','stamp']],[['おと','oto','sound'],['おっと','otto','husband']],[['さか','saka','slope'],['さっか','sakka','writer']],[['いた','ita','was there'],['いった','itta','went']]] },
  { id: 'dakuten', emoji: '⚡', title: 'Two dots = buzzing voice', jp: 'てんてん',
    rule: 'Put two dots ゛on a kana and your voice BUZZES: か→が, さ→ざ, た→だ, は→ば. A little circle ゜makes は→ぱ (a puff of air). Put your hand on your throat — can you feel it buzz?',
    tips: ['か ka → が ga (buzz!)', 'さ sa → ざ za', 'た ta → だ da', 'は ha → ば ba → ぱ pa'],
    examples: [['でんき','denki','electricity'],['ぶた','buta','pig'],['かぎ','kagi','key'],['ざる','zaru','basket'],['ぱ','pa','puff!']],
    pairs: [[['てんき','tenki','weather'],['でんき','denki','electricity']],[['かぎ','kagi','key'],['かき','kaki','oyster']],[['ふた','futa','lid'],['ぶた','buta','pig']],[['さる','saru','monkey'],['ざる','zaru','basket']]] },
  { id: 'youon', emoji: '🎭', title: 'Mini kana: ゃ ゅ ょ', jp: 'ちいさい「ゃゅょ」',
    rule: 'A SMALL ゃ ゅ ょ squishes into the kana before it and makes ONE beat: き + ゃ = きゃ (kya). A BIG や is a separate beat: きや = ki-ya (2 beats). じゃ (ja) is the one in じゃないです!',
    tips: ['きゃ kya, しゃ sha, ちゃ cha, じゃ ja', 'びょういん byōin = hospital → びょ・う・い・ん = 4 beats', 'Small = squish, big = separate'],
    examples: [['おちゃ','ocha','tea'],['しゃしん','shashin','photo'],['きょう','kyō','today'],['じゃない','ja nai','is not'],['びょういん','byōin','hospital']],
    pairs: [[['びよういん','biyōin','hair salon'],['びょういん','byōin','hospital']],[['ひやく','hiyaku','leap'],['ひゃく','hyaku','hundred']],[['りよう','riyō','use'],['りょう','ryō','dorm']]] },
  { id: 'particles', emoji: '🪄', title: 'Magic particles: は を へ', jp: 'まほうのじ',
    rule: 'Three kana have a secret! When they are particles (little glue words), they change sound: は is read "wa", を is read "o", へ is read "e". Everywhere else は is "ha" and へ is "he".',
    tips: ['わたしは → watashi WA', 'りんごを → ringo O', 'がっこうへ → gakkō E', 'はな (flower) → HAna — a normal は!'],
    examples: [['わたしは','watashi wa','I (topic)'],['りんごを','ringo o','apple (object)'],['がっこうへ','gakkō e','to school'],['はな','hana','flower'],['へや','heya','room']], quiz: 'particle' },
  { id: 'desu', emoji: '🤫', title: 'Whisper the end: です ます', jp: 'です・ます',
    rule: 'Japanese speakers often whisper the final う in です and ます. It sounds like "dess" and "mass". The same trick hides the い in し and き between quiet sounds: すき sounds like "ski".',
    tips: ['です → "dess"', 'たべます → "tabe-mass"', 'すき → "ski"', 'Whisper = air only, no voice'],
    examples: [['です','desu','is'],['たべます','tabemasu','eat'],['すき','suki','like'],['ありがとうございます','arigatō gozaimasu','thank you'],['ました','mashita','(past)']] },
  { id: 'sounds', emoji: '👅', title: 'Tricky sounds: r ふ つ ん', jp: 'むずかしいおと',
    rule: 'ら り る れ ろ: tap your tongue ONCE on the roof of your mouth — between "r", "l" and "d". ふ: blow softly like cooling soup (not a hard "f"). つ: "ts" like in "cats" + oo. ん: a full beat, can sound like n, m or ng.',
    tips: ['らりるれろ — a single tongue tap', 'ふ — soft blow, lips only', 'つ — "ts" like in "cats"', 'ん — hum for one full beat'],
    examples: [['りんご','ringo','apple'],['ふね','fune','boat'],['つき','tsuki','moon'],['くるま','kuruma','car'],['ほん','hon','book']] },
];
