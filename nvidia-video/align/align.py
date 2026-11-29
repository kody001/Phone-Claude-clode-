import json, re
from n2w import num2words
asr=json.load(open('asr.json')); A=asr['words']
lines=[l.strip() for l in open('../script.txt') if l.strip()]
MAG={'billion','trillion','million','thousand'}
def nw(x, year=False):
    x=x.replace(',','')
    if year and re.fullmatch(r'(19|20)\d\d',x): s=num2words(int(x),to='year')
    elif '.' in x: s=num2words(x) if not x.endswith('.') else num2words(int(x[:-1]))
    else: s=num2words(int(x))
    return re.sub(r'[-,]',' ',s).replace(' and ',' ').split()
def spoken(tok, nxt):
    t=tok.strip('"\'“”‘’.,!?;:…()').replace('’',"'")
    t=t.rstrip('.') if not re.search(r'\d\.\d',t) else t
    low=t.lower()
    if low in ('u.s','u.s.'): return ['us']
    if low=='s&p': return ['s','and','p']
    out=[]
    m=re.fullmatch(r'\$([\d.,]+)',t)
    if m:
        out=nw(m.group(1))
        nx=nxt.strip('"\'.,!?;:…').lower() if nxt else ''
        if nx not in MAG: out+=['dollars']
        return out
    m=re.fullmatch(r'([\d.,]+)%',t)
    if m: return nw(m.group(1))+['percent']
    m=re.fullmatch(r'(\d+)(st|nd|rd|th)',low)
    if m: return re.sub(r'[-,]',' ',num2words(int(m.group(1)),to='ordinal')).replace(' and ',' ').split()
    m=re.fullmatch(r'h(\d+)',low)
    if m: return ['h']+nw(m.group(1))
    if re.fullmatch(r'[\d.,]+',t): return nw(t, year=True)
    parts=[p for p in re.split(r'[-–—]',low) if p]
    res=[]
    for p in parts:
        p=re.sub(r"[^a-z0-9']","",p)
        if p: res.append(p)
    return res
tokens=[]; S=[]  # S: list of (spoken word, token index)
for li,l in enumerate(lines):
    tag=None
    mt=re.match(r'\[([^\]]+)\]\s*',l)
    if mt: tag=mt.group(1); l=l[mt.end():]
    raw=l.split()
    for i,tk in enumerate(raw):
        ti=len(tokens)
        sp=spoken(tk, raw[i+1] if i+1<len(raw) else '')
        # attach "dollars" after magnitude word that follows a $ token
        if i>0 and raw[i-1].startswith('$') and tk.strip('"\'.,!?;:…').lower() in MAG: sp=sp+['dollars']
        tokens.append({'t':tk,'line':li,'tag':tag if i==0 else None,'sp':sp})
        for s in sp: S.append((s,ti))
a=[x['w'].lower().replace("'","'") for x in A]
s=[x[0] for x in S]
n,m=len(s),len(a)
def sim(x,y):
    if x==y: return 0.0
    if len(x)>=3 and len(y)>=3 and (x[:3]==y[:3] or x[-3:]==y[-3:]): return 0.5
    return 1.2
import numpy as np
INF=1e9
D=np.zeros((n+1,m+1),dtype=np.float32); B=np.zeros((n+1,m+1),dtype=np.int8)
D[:,0]=np.arange(n+1); D[0,:]=np.arange(m+1); B[1:,0]=1; B[0,1:]=2
band=400
for i in range(1,n+1):
    # expected j near i*m/n
    c=int(i*m/n); lo=max(1,c-band); hi=min(m,c+band)
    D[i,:lo]=INF if lo>1 else D[i,:lo]
    if lo>1: D[i,0]=INF
    si=s[i-1]
    for j in range(lo,hi+1):
        best=D[i-1,j-1]+sim(si,a[j-1]); bb=0
        v=D[i-1,j]+1
        if v<best: best=v; bb=1
        v=D[i,j-1]+1
        if v<best: best=v; bb=2
        D[i,j]=best; B[i,j]=bb
    if hi<m: D[i,hi+1:]=INF
i,j=n,m; match={}
while i>0 and j>0:
    b=B[i,j]
    if b==0:
        if sim(s[i-1],a[j-1])<1: match[i-1]=j-1
        i-=1;j-=1
    elif b==1: i-=1
    else: j-=1
print('spoken',n,'asr',m,'matched',len(match))
# token times
for ti,tk in enumerate(tokens): tk['s']=None; tk['e']=None
for si,(w,ti) in enumerate(S):
    if si in match:
        aw=A[match[si]]; tk=tokens[ti]
        tk['s']=aw['s'] if tk['s'] is None else min(tk['s'],aw['s'])
        tk['e']=aw['e'] if tk['e'] is None else max(tk['e'],aw['e'])
# interpolate unmatched by char length
k=0; N=len(tokens)
while k<N:
    if tokens[k]['s'] is not None: k+=1; continue
    a0=k
    while k<N and tokens[k]['s'] is None: k+=1
    t0=tokens[a0-1]['e'] if a0>0 else 0.0
    t1=tokens[k]['s'] if k<N else asr['total']
    L=[max(1,len(''.join(tokens[q]['sp']))) for q in range(a0,k)]; tot=sum(L); acc=0
    for q,l in zip(range(a0,k),L):
        tokens[q]['s']=round(t0+(t1-t0)*acc/tot,3); acc+=l
        tokens[q]['e']=round(t0+(t1-t0)*acc/tot,3); tokens[q]['interp']=True
unm=sum(1 for t in tokens if t.get('interp'))
print('tokens',N,'interpolated',unm)
linesOut=[]
for li,l in enumerate(lines):
    tk=[t for t in tokens if t['line']==li]
    linesOut.append({'i':li,'s':tk[0]['s'],'e':tk[-1]['e'],'tag':tk[0]['tag'],'text':' '.join(t['t'] for t in tk)})
for t in tokens: del t['sp']
json.dump({'tokens':tokens,'lines':linesOut,'total':asr['total'],'silences':asr['silences']},open('timing.json','w'),indent=0)
for L in linesOut[:8]+linesOut[-3:]: print(f"{L['i']:3d} {L['s']:7.2f}-{L['e']:7.2f} {L['text'][:70]}")
