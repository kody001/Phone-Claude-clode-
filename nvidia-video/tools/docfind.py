import json, sys, re
D = json.loads(open('data/docs.js').read()[len('window.DOCS='):-2])
k = sys.argv[1]
words = D[k]['words']
t = ' '.join(w[0] for w in words)
for kw in sys.argv[2:]:
    for m in re.finditer(re.escape(kw), t):
        # find word index & y
        pre = t[:m.start()].count(' ')
        print(f'[{k}] y={words[pre][2]} :: ...{t[max(0,m.start()-120):m.end()+220]}...')
        print()
