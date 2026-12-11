"""D-314 : analyse avant/après du plan du président (sorties de tools/mesure-plan-president.mts).
Usage : python3 -I tools/analyse-plan-president.py <avant.json> <après.json>"""
import json, sys, statistics as st
from collections import defaultdict
A, B = (json.load(open(f)) for f in sys.argv[1:3])
def resume(D):
    r = {'rang': defaultdict(list), 'treso': defaultdict(list), 'champions': [], 'serie': [], 'paliers': defaultdict(list), 'primes': [], 'audy': defaultdict(list)}
    for g in D:
        ch = [s['rangs'][0] for s in g['saisons']]
        r['champions'].append(len(set(ch)))
        best = cur = 1
        for i in range(1, len(ch)):
            cur = cur + 1 if ch[i] == ch[i-1] else 1; best = max(best, cur)
        r['serie'].append(best)
        for s in g['saisons']:
            for i, e in enumerate(s['rangs']): r['rang'][e].append(i + 1)
        last = g['saisons'][-1]
        for e, t in last['treso'].items(): r['treso'][e].append(t)
        for i, s in enumerate(g['saisons']): r['audy'][i + 1].append(s['rangs'].index('eq_audi') + 1)
        r['primes'].append(sum(1 for p in g['paliers'] if p['prime']))
        for p in g['paliers']: r['paliers'][p['palier']].append(p)
    return r
ra, rb = resume(A), resume(B)
m = lambda v: st.mean(v) if v else float('nan')
print(f"Parties : avant {len(A)}, après {len(B)} ; saisons par partie {len(A[0]['saisons'])}")
print("\n## Paliers (après)")
print("| Palier | jugés | atteints | primes | Audy atteint |")
print("|---|---|---|---|---|")
for n in sorted(rb['paliers']):
    P = rb['paliers'][n]; au = [p for p in P if p['ecurie'] == 'eq_audi']
    print(f"| {n} | {len(P)} | {100*sum(p['atteint'] for p in P)/len(P):.0f} % | {100*sum(p['prime'] for p in P)/len(P):.0f} % | {sum(p['atteint'] for p in au)}/{len(au)} |")
print(f"Primes par partie (toutes écuries) : {m(rb['primes']):.1f}")
print("\n## Monde (avant → après)")
print(f"| Champions différents sur la partie | {m(ra['champions']):.2f} | {m(rb['champions']):.2f} |")
print(f"| Plus longue série de titres | {m(ra['serie']):.2f} | {m(rb['serie']):.2f} |")
print("\n## Par écurie : rang moyen (toutes saisons) et trésorerie finale (M€), avant → après")
print("| Écurie | rang avant | rang après | écart | tréso avant | tréso après |")
print("|---|---|---|---|---|---|")
for e in sorted(ra['rang'], key=lambda e: m(ra['rang'][e])):
    print(f"| {e[3:]} | {m(ra['rang'][e]):.2f} | {m(rb['rang'][e]):.2f} | {m(rb['rang'][e])-m(ra['rang'][e]):+.2f} | {m(ra['treso'][e]):.0f} | {m(rb['treso'][e]):.0f} |")
print("\n## Audy (IA), rang par saison, avant → après")
print("| Saison | " + " | ".join(str(s) for s in sorted(ra['audy'])) + " |")
print("|---|" + "---|" * len(ra['audy']))
print("| avant | " + " | ".join(f"{m(ra['audy'][s]):.1f}" for s in sorted(ra['audy'])) + " |")
print("| après | " + " | ".join(f"{m(rb['audy'][s]):.1f}" for s in sorted(rb['audy'])) + " |")
for k, n in [(3, 8), (6, 4), (9, 3)]:
    print(f"Audy top {n} en saison {k} : avant {100*sum(x <= n for x in ra['audy'][k])/len(ra['audy'][k]):.0f} %, après {100*sum(x <= n for x in rb['audy'][k])/len(rb['audy'][k]):.0f} %")
