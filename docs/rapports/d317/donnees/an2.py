import json,glob,sys,statistics as st
L=[]
for f in glob.glob(sys.argv[1]): L+=json.load(open(f))
aero={'aileron_avant','aileron_arriere','pontons','fond_plat'}
m=lambda x: st.mean(x) if x else float('nan')
# Écart obtenu − annoncé, en efficacité (la pénalité de concept s'annule) ; gain « pur » annoncé de l'ambitieuse : X·esp, X = (annonce − annonceNormale)/(esp − 1)
for nom,f in [('aéro',lambda p:p['type'] in aero),('non aéro',lambda p:p['type'] not in aero)]:
  for amb in (False,True):
    P=[p for p in L if p['amb']==amb and f(p) and p['base0']==p['base1']]
    d=m([p['gain']-p['annonce'] for p in P])
    s=f"{nom:9} {'amb ' if amb else 'norm'} n={len(P):4} obtenu−annoncé {d:+.3f} (efficacité)"
    if amb:
      Q=[p for p in P if abs(p['esperance']-1)>0.1]
      X=[(p['annonce']-p['annonceNormale'])/(p['esperance']-1) for p in Q]
      s+=f" | gain pur annoncé ≈ {m([x*p['esperance'] for x,p in zip(X,Q)]):.3f}, obtenu ≈ {m([x*p['esperance']+p['gain']-p['annonce'] for x,p in zip(X,Q)]):.3f}"
    print(s)
