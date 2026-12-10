"""D-304 : écarts appariés (même graine) entre variantes de joueur-contre-ia.mts, avec erreur type, sur plusieurs dossiers.
Usage : python3 -I tools/apparie-delegation.py <dossier> [<dossier> ...]"""
import json,sys,glob,os,statistics as st
from collections import defaultdict
res=defaultdict(dict)
for D in sys.argv[1:]:
  for f in glob.glob(os.path.join(D,'*.json')):
    et,eq,v,_=os.path.basename(f)[:-5].split('-')
    for p in json.load(open(f)): res[(eq,v)][p['graine']]=p
pts=lambda p: st.mean(x['points'] for x in p['saisons'])
rg=lambda p: st.mean(x['rang'] for x in p['saisons'])
for eq in sorted({k[0] for k in res}):
  ia=res[(eq,'IA')]
  for a,b in [('CJ1','IA'),('CJ1','DELEGUE'),('PSJ0','IA'),('PSJ0','DELEGUE'),('DELEGUE','IA'),('DELEGUE_OUI','IA'),('DELEGUE_OUI','DELEGUE')]:
    A,B=res.get((eq,a),{}),res.get((eq,b),{}); g=sorted(set(A)&set(B))
    if len(g)<2: continue
    d=[pts(A[k])-pts(B[k]) for k in g]; r=[rg(B[k])-rg(A[k]) for k in g]
    se=st.stdev(d)/len(g)**.5
    print(f'{eq} {a}-{b} n={len(g)} pts {st.mean(d):+.1f} ±{se:.1f} (ET) | places {st.mean(r):+.2f} ±{st.stdev(r)/len(g)**.5:.2f}')
  o=res.get((eq,'DELEGUE_OUI'),{})
  if o: print(f'  {eq} propositions personnel vues (moy) {st.mean(p.get("propositionsPersonnel",0) for p in o.values()):.1f}, n={len(o)}')
