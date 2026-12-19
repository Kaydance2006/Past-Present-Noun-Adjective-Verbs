"""Shared helpers: Open JTalk synthesis + a phoneme checker so mispronunciations are caught."""
import subprocess, re, os, hashlib
DIC = '/var/lib/mecab/dic/open-jtalk/naist-jdic'
VOICE = '/usr/share/hts-voice/nitech-jp-atr503-m001/nitech_jp_atr503_m001.htsvoice'

# strings the analyser misreads -> a respelling that reads correctly (found by check_phonemes.py)
OVERRIDES = {'はち': 'ハチ', 'は': 'ハ', 'へ': 'ヘ', 'ぞうは': 'ぞうわ'}

def synth(text, wav, rate=0.95, trace=None):
    cmd = ['open_jtalk', '-x', DIC, '-m', VOICE, '-ow', wav, '-r', str(rate), '-fm', '2']
    if trace: cmd += ['-ot', trace]
    subprocess.run(cmd, input=text.encode(), capture_output=True, check=True)

def phonemes(text, tmp):
    n = os.path.join(tmp, 'p_' + hashlib.md5(text.encode()).hexdigest())
    synth(text, n + '.wav', trace=n + '.tr')
    tr = open(n + '.tr', errors='ignore').read()
    seq = re.findall(r'-([A-Za-z]+)\+', tr)
    half = len(seq) // 2
    if half and seq[:half] == seq[half:]: seq = seq[:half]
    os.remove(n + '.wav'); os.remove(n + '.tr')
    return [x.lower() for x in seq if x not in ('sil', 'pau')]

_V = {'あ':'a','い':'i','う':'u','え':'e','お':'o'}
_ROWS = {'': 'あいうえお', 'k':'かきくけこ', 's':'さしすせそ', 't':'たちつてと', 'n':'なにぬねの', 'h':'はひふへほ', 'm':'まみむめも', 'r':'らりるれろ',
         'g':'がぎぐげご', 'z':'ざじずぜぞ', 'd':'だぢづでど', 'b':'ばびぶべぼ', 'p':'ぱぴぷぺぽ'}
BASE = {}
for c, chars in _ROWS.items():
    for ch, v in zip(chars, 'aiueo'): BASE[ch] = [c + v] if False else ([c, v] if c else [v])
BASE.update({'し':['sh','i'],'ち':['ch','i'],'つ':['ts','u'],'ふ':['f','u'],'じ':['j','i'],'ぢ':['j','i'],'づ':['z','u'],'や':['y','a'],'ゆ':['y','u'],'よ':['y','o'],'わ':['w','a'],'を':['o'],'ん':['n'],'っ':['cl']})
YOON = {'き':'ky','し':'sh','ち':'ch','に':'ny','ひ':'hy','み':'my','り':'ry','ぎ':'gy','じ':'j','び':'by','ぴ':'py'}

def expected(text, particles=False):
    """Expected phonemes for a hiragana string. particles=True: a final は/を/へ is read wa/o/e."""
    out = []; chars = list(text)
    for i, ch in enumerate(chars):
        nxt = chars[i + 1] if i + 1 < len(chars) else ''
        if ch in 'ゃゅょ': continue
        if nxt and nxt in 'ゃゅょ' and ch in YOON:
            out += [YOON[ch], {'ゃ':'a','ゅ':'u','ょ':'o'}[nxt]]; continue
        if particles and i == len(chars) - 1 and len(chars) > 1:
            if ch == 'は': out += ['w', 'a']; continue
            if ch == 'へ': out += ['e']; continue
        out += BASE.get(ch, ['?'])
    return out

def norm(seq):
    """Normalise things that are equivalent: long vowels, N before p/b/m, double letters."""
    s = ' '.join(seq).replace(' n ', ' n ')
    toks = s.split()
    res = []
    for t in toks:
        t = {'n':'n'}.get(t, t)
        res.append(t)
    return res
