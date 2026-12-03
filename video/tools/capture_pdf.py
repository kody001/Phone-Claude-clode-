"""Render pages of Jay Ritter's IPO data PDFs to PNG and record the boxes of the rows or
phrases to highlight, in the same JSON format as capture_sources.mjs.
A capture may stack several page crops ("parts") vertically, e.g. a table title from one page
above the rows on the next page.

    python3 tools/capture_pdf.py <pdf_dir> <out_dir>
"""
import json, sys, os, pdfplumber
from PIL import Image

UF = 'https://site.warrington.ufl.edu/ritter/files/'
SPEC = [
 dict(id='ritter_t1', pdf='IPO-Statistics.pdf', parts=[dict(page=3)],
      find=['Table 1: Mean First-day Returns and Money Left on the Table', '1980-2025 9,345 19.0% 20.6% 7.0% $250.1 billion']),
 dict(id='ritter_t1_1999', pdf='IPO-Statistics.pdf', parts=[dict(page=3)],
      find=['1999 476 71.2% 57.4% 37.5% $37.11 billion']),
 dict(id='ritter_age', pdf='IPOs-Age.pdf', parts=[dict(page=2, y0=40, y1=103), dict(page=4, y0=30, y1=140)],
      find=['Median Age and Fraction of IPOs with VC and Buyout Backing, 1980-2025', '1999-2000 856 5', '2001-2025 2,824 11']),
 dict(id='ritter_fees', pdf='IPO-Statistics.pdf', parts=[dict(page=36, y0=40, y1=294)],
      find=['Gross Spreads Continue to Remain at 7% on Moderate-Size Deals']),
 dict(id='ritter_longrun', pdf='IPOs-long-run-returns-on-IPOs.pdf', parts=[dict(page=7, y0=60, y1=440)],
      find=['The average 3-year buy-', 'Less than $1 billion 8,387 19.9% 17.8% -22.4%', '1980-2024 9,253 18.9% 19.1% -20.5%']),
]
RES = 200
K = RES / 72.0

def line_rects(chars):
    lines = {}
    for ch in chars:
        key = round(ch['top'] / 3)
        L = lines.setdefault(key, [ch['x0'], ch['top'], ch['x1'], ch['bottom']])
        L[0] = min(L[0], ch['x0']); L[1] = min(L[1], ch['top']); L[2] = max(L[2], ch['x1']); L[3] = max(L[3], ch['bottom'])
    return list(lines.values())

def main(src_dir, out_dir):
    for s in SPEC:
        with pdfplumber.open(os.path.join(src_dir, s['pdf'])) as pdf:
            imgs, hl, yoff = [], {}, 0
            for part in s['parts']:
                p = pdf.pages[part['page'] - 1]
                y0, y1 = part.get('y0', 0), part.get('y1', float(p.height))
                img = p.to_image(resolution=RES).original.convert('RGB')
                img = img.crop((0, int(y0 * K), img.width, int(y1 * K)))
                for ph in s['find']:
                    if ph in hl: continue
                    m = p.search(ph, regex=False, case=True)
                    m = [x for x in m if y0 <= x['top'] <= y1]
                    if not m: continue
                    rects = line_rects(m[0]['chars'])
                    hl[ph] = dict(phrase=ph, sentence=ph, lines=[dict(x=(a - 2) * K, y=(b - 2 - y0) * K + yoff, w=(c - a + 4) * K, h=(d - b + 4) * K) for a, b, c, d in rects])
                imgs.append(img); yoff += img.height
            out = Image.new('RGB', (imgs[0].width, yoff), 'white'); y = 0
            for im in imgs: out.paste(im, (0, y)); y += im.height
            out.save(os.path.join(out_dir, s['id'] + '.png'))
            missing = [ph for ph in s['find'] if ph not in hl]
            rec = dict(id=s['id'], url=UF + s['pdf'], ok=not missing, file=s['id'] + '.png', size=dict(w=out.width, h=out.height),
                       headline=None, title='Jay R. Ritter, IPO data (University of Florida)', pdf=True,
                       highlights=[hl[ph] for ph in s['find'] if ph in hl])
            json.dump(rec, open(os.path.join(out_dir, s['id'] + '.json'), 'w'), indent=1)
            print('ok' if not missing else 'MISSING', s['id'], out.size, missing)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
