"""Checks how Open JTalk reads every string and lists the ones that differ from the expected sounds."""
import json, sys, tempfile, os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from tts_common import *
d = json.load(open(os.path.join(os.path.dirname(__file__), 'audio_strings.json')))
tmp = tempfile.mkdtemp()
items = []
for bank in ('core', 'forms', 'chunks', 'lab'):
    for s in d[bank]: items.append((bank, s))
def check(it):
    bank, s = it
    spoken = OVERRIDES.get(s, s)
    got = phonemes(spoken, tmp)
    exp = expected(s, particles=(bank in ('chunks',) or ' ' in s))
    # allow chunk-level words that end in a particle also in 'forms'/'lab' sentences: try both readings
    alt = expected(s, particles=True)
    def eq(a, b): return [x.replace('n', 'n') for x in a] == [x for x in b]
    def clean(seq): return [{'N': 'n'}.get(x, x) for x in seq]
    g = clean(got)
    def loose(a):  # N is all kinds of nasal; vowels doubled by long-vowel writing stay as written
        return [x for x in a]
    def longv(seq):  # engine writes おう / えい as long 'oo' / 'ee'
        out = list(seq)
        for i in range(1, len(out)):
            if out[i] == 'u' and out[i-1] == 'o': out[i] = 'o'
            if out[i] == 'i' and out[i-1] == 'e': out[i] = 'e'
        return out
    ok = longv(g) == longv(clean(exp)) or longv(g) == longv(clean(alt))
    return (bank, s, ok, got, exp)
with ThreadPoolExecutor(8) as ex: res = list(ex.map(check, items))
bad = [r for r in res if not r[2]]
print('checked', len(res), 'mismatches', len(bad))
for bank, s, ok, got, exp in bad: print(f'{bank:7} {s}  got: {" ".join(got)}  | expected: {" ".join(exp)}')
