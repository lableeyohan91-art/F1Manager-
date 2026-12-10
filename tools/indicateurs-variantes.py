"""D-309 : tous les indicateurs (points, rangs, podiums, victoires, trésorerie, parties sous l IA) de chaque variante face à l IA, mêmes graines.
Usage : python3 -I tools/indicateurs-variantes.py <dossier> [<dossier> ...]"""
import json,sys,glob,os,statistics as st
from collections import defaultdict
res=defaultdict(dict)
for D in sys.argv[1:]:
  for f in glob.glob(os.path.join(D,'*.json')):
    et,eq,v,_=os.path.basename(f)[:-5].split('-')
    for p in json.load(open(f)): res[(eq,v)][p['graine']]=p
S=lambda p,k: sum(x[k] for x in p['saisons'])
M=lambda p,k: st.mean(x[k] for x in p['saisons'])
ind={'points (total)':lambda p:S(p,'points'),'rang moyen':lambda p:M(p,'rang'),'rang derniere saison':lambda p:p['saisons'][-1]['rang'],
 'podiums':lambda p:S(p,'podiums'),'victoires':lambda p:S(p,'victoires'),'treso fin (M)':lambda p:p['saisons'][-1]['treso']/1e6 if abs(p['saisons'][-1]['treso'])>1e4 else p['saisons'][-1]['treso']}
tot={v:[] for v in ['CONSEILS','ATT_DEV','ATTENTIF','DELEGUE']}
for eq in sorted({k[0] for k in res}):
  ia=res[(eq,'IA')]
  for v in ['DELEGUE','CONSEILS','ATT_DEV','ATTENTIF']:
    A=res.get((eq,v),{}); g=sorted(set(A)&set(ia))
    if not g: continue
    pa=st.mean(ind['points (total)'](A[k]) for k in g); pb=st.mean(ind['points (total)'](ia[k]) for k in g)
    pct=100*(pa-pb)/pb; tot[v].append(pct)
    lig=f'{eq:10} {v:9} n={len(g):2} pts% {pct:+6.1f}'
    for nom,f in ind.items():
      a=st.mean(f(A[k]) for k in g); b=st.mean(f(ia[k]) for k in g); lig+=f' | {nom} {a:.2f} vs {b:.2f}'
    pire=min(ind['points (total)'](A[k])-ind['points (total)'](ia[k]) for k in g)
    moins=sum(ind['points (total)'](A[k])<ind['points (total)'](ia[k]) for k in g)
    print(lig+f' | parties sous IA {moins}/{len(g)} pire {pire:+.0f}')
for v,l in tot.items(): print(v,'moyenne 3 ecuries %+.1f %%'%st.mean(l))
