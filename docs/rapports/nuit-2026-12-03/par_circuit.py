"""Par circuit : place moyenne à l'arrivée de chaque variante moins celle de « neutre » (mêmes graines, toutes écuries ; négatif = mieux)."""
import json, glob, sys, statistics as st
from collections import defaultdict
d = defaultdict(lambda: defaultdict(list))  # (ecurie, graine, circuit) -> variante -> places
for f in glob.glob(f"{sys.argv[1]}/*.json"):
    for s in json.load(open(f)):
        for c in s['courses']:
            for i, p in enumerate(c['places']):
                d[(s['ecurie'], s['graine'], c['circuit'], i)][s['variante']].append(p if p else 21)
var = ['conduiteAgressive', 'conduiteConservatrice', 'pneusAgressifs', 'pneusConservateurs']
par = defaultdict(lambda: defaultdict(list))
for (ec, g, cir, i), vs in d.items():
    if 'neutre' not in vs: continue
    for v in var:
        if v in vs: par[cir][v].append(vs[v][0] - vs['neutre'][0])
print("| Circuit | " + " | ".join(var) + " |\n|---|" + "---|" * len(var))
gagne = defaultdict(int)
for cir in sorted(par):
    vals = {v: st.mean(par[cir][v]) for v in var}
    for v in var:
        if vals[v] < -0.3: gagne[v] += 1
    print(f"| {cir} | " + " | ".join(f"{vals[v]:+.2f}" for v in var) + " |")
print("\nCircuits où la consigne fait gagner plus de 0,3 place en moyenne :", dict(gagne), "sur", len(par))
