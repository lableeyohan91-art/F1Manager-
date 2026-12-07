import json,sys,math
d=sys.argv[1]
def charge(f):
    r={}
    for s in json.load(open(f)):
        for c in s['courses']:
            for i,p in enumerate(c['positions']): r[(s['graine'],c['manche'],i)]=p
    return r
for eq in ['eq_alpine','eq_haas']:
    base=charge(f"{d}/apres-{eq}-BASE.json")
    for v in ['BATT2','BATT']:
        for ver in ['avant','apres']:
            try: x=charge(f"{d}/{ver}-{eq}-{v}.json")
            except Exception as e: continue
            diffs=[base[k]-x[k] for k in x if k in base and base[k] is not None and x[k] is not None]
            n=len(diffs); m=sum(diffs)/n; sd=math.sqrt(sum((y-m)**2 for y in diffs)/(n-1)); print(f"{eq} {v} {ver}: {m:+.2f} place (±{sd/math.sqrt(n):.2f}) sur {n} courses-pilote")
