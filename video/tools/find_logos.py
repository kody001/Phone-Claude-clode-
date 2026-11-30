import json, urllib.request, urllib.parse, sys
UA = {'User-Agent': 'video-asset-fetcher/1.0 (educational project)'}
def api(params):
    q = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(dict(params, format='json'))
    return json.load(urllib.request.urlopen(urllib.request.Request(q, headers=UA), timeout=30))
for term in sys.argv[1:]:
    r = api(dict(action='query', list='search', srnamespace=6, srsearch=term, srlimit=6))
    print(term, '=>', [x['title'] for x in r['query']['search']])
