import json,glob,sys,statistics as st
L=[]
for f in glob.glob(sys.argv[1]+'/r-*.json'): L+=json.load(open(f))
def tab(nom,R):
    R=[x for x in R if x['ok']]
    if not R: return
    dp=[x['avec']['points']-x['sans']['points'] for x in R]; dr=[x['sans']['rang']-x['avec']['rang'] for x in R]
    gain=sum(1 for d in dp if d>0); perte=sum(1 for d in dp if d<0)
    dd=[x['sans']['defMoy']-x['avec']['defMoy'] for x in R]
    print(f"{nom:38s} n={len(R):3d} pts {st.mean(dp):+6.1f} (méd {st.median(dp):+5.1f}, ±{st.stdev(dp)/len(dp)**.5 if len(dp)>1 else 0:4.1f}) rang {st.mean(dr):+5.2f} | mieux {gain} pire {perte} | déficit moyen évité {st.mean(dd):.2f} pt")
for an in sorted({x['an'] for x in L}):
    A=[x for x in L if x['an']==an]
    print(f"== {an} : {len(A)} écuries, programme refusé {sum(not x['ok'] for x in A)}")
    tab('toutes',A)
    for lo,hi in [(0,1),(1,2),(2,3),(3,9)]: tab(f'déficit réel {lo}–{hi}',[x for x in A if lo<=x['d0']<hi and x['d0']>0])
    tab('estimation >= 1.5 (règle IA)',[x for x in A if x['est']>=1.5])
    for lo,hi in [(1,4),(4,8),(8,12)]: tab(f'rang sans programme {lo}–{hi-1}',[x for x in A if lo<=x['sans']['rang']<hi])
