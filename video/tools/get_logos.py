import json, subprocess, time, urllib.parse, sys, os
UA = 'VideoProjectBot/1.0 (personal educational use)'
def get(url):
    for k in range(5):
        out = subprocess.run(['curl', '-s', '-w', '\n%{http_code}', '-A', UA, url], capture_output=True).stdout
        body, code = out.rsplit(b'\n', 1)
        if code == b'200': return body
        time.sleep(4 + 4 * k)
    return b''
def api(params):
    time.sleep(1.5)
    b = get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(dict(params, format='json')))
    return json.loads(b) if b else {}
targets = json.loads(open(sys.argv[1]).read())
for key, cand in targets.items():
    if any(os.path.exists(f'assets/logos/{key}.{e}') for e in ('svg', 'png', 'jpg')): continue
    titles = cand if isinstance(cand, list) else None
    if titles is None:
        r = api(dict(action='query', list='search', srnamespace=6, srsearch=cand, srlimit=5))
        titles = [x['title'] for x in r.get('query', {}).get('search', [])]
    for t in titles:
        r = api(dict(action='query', titles=t, prop='imageinfo', iiprop='url|mime'))
        pages = list(r.get('query', {}).get('pages', {}).values())
        if not pages or 'imageinfo' not in pages[0]: continue
        ii = pages[0]['imageinfo'][0]
        ext = {'image/svg+xml': 'svg', 'image/png': 'png', 'image/jpeg': 'jpg'}.get(ii['mime'])
        if not ext: continue
        time.sleep(1.5)
        data = get(ii['url'])
        if data:
            open(f'assets/logos/{key}.{ext}', 'wb').write(data); print(key, '<=', t, len(data), flush=True); break
    else:
        print(key, 'NOT FOUND', titles, flush=True)
