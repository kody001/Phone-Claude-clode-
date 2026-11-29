ONES='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def _lt1000(n):
    w=[]
    if n>=100: w+= [ONES[n//100],'hundred']; n%=100
    if n>=20: w.append(TENS[n//10]); n%=10; 
    if n or not w: 
        if n or not w: w.append(ONES[n]) if (n or not w) else None
    return w
def cardinal(n):
    if n==0: return ['zero']
    w=[]
    for val,name in ((10**12,'trillion'),(10**9,'billion'),(10**6,'million'),(1000,'thousand')):
        if n>=val: w+=_lt1000(n//val)+[name]; n%=val
    if n: w+=_lt1000(n)
    return w
def num2words(x, to='cardinal'):
    if to=='year':
        n=int(x)
        if 2000<=n<2010: return ' '.join(cardinal(n))
        hi,lo=divmod(n,100)
        return ' '.join(cardinal(hi)+(['hundred'] if lo==0 else (['oh']+cardinal(lo) if lo<10 else cardinal(lo))))
    if to=='ordinal':
        w=cardinal(int(x)); last=w[-1]
        irr={'one':'first','two':'second','three':'third','five':'fifth','eight':'eighth','nine':'ninth','twelve':'twelfth'}
        if last in irr: w[-1]=irr[last]
        elif last.endswith('y'): w[-1]=last[:-1]+'ieth'
        else: w[-1]=last+'th'
        return ' '.join(w)
    if isinstance(x,float) or (isinstance(x,str) and '.' in x):
        s=str(x); a,b=s.split('.')
        return ' '.join(cardinal(int(a))+['point']+[ONES[int(c)] for c in b])
    return ' '.join(cardinal(int(x)))
