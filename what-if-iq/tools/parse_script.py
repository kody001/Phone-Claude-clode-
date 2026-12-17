"""Parse the two ElevenLabs scripts into a flat list of spoken lines with chapter / paragraph structure."""
import re, json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
def parse():
    out = []; chapter = None; para = 0
    for part in ['script.txt']:
        text = (ROOT / 'voiceover' / part).read_text()
        for block in text.split('\n\n'):
            lines = [l for l in block.split('\n') if l.strip()]
            if not lines: continue
            para += 1
            for i, l in enumerate(lines):
                if re.fullmatch(r'\[[^\]]+\]', l.strip()) and not re.fullmatch(r'\[(?:[a-z ]+)\]', l.strip()):
                    chapter = l.strip()[1:-1]; continue
                spoken = re.sub(r'\[[^\]]+\]\s*', '', l).strip()
                out.append({'id': len(out), 'chapter': chapter, 'para': para,
                            'last_in_para': i == len(lines) - 1, 'text': spoken, 'raw': l})
    # mark chapter starts
    prev = None
    for o in out:
        o['chapter_start'] = o['chapter'] != prev; prev = o['chapter']
    return out
if __name__ == '__main__':
    L = parse(); json.dump(L, open(ROOT / 'build' / 'lines.json', 'w'), indent=1)
    print(len(L), 'lines'); [print(o['id'], o['chapter'], '|', o['text'][:70]) for o in L[:8]]
