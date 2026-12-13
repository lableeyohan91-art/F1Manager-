"""Analyse de decomp.mts : moyennes par saison sur les graines. Usage : python3 -I analyse.py fichier.json [titre]"""
import json, sys, statistics as st
from collections import defaultdict

d = json.load(open(sys.argv[1]))
titre = sys.argv[2] if len(sys.argv) > 2 else sys.argv[1]
TYPES = ['chassis', 'aileron_avant', 'aileron_arriere', 'pontons', 'fond_plat', 'suspensions']
moy = lambda a: sum(a) / len(a) if a else float('nan')
sd = lambda a: st.pstdev(a) if len(a) > 1 else 0.0

def spearman(a, b):
    n = len(a)
    ra = {k: i for i, k in enumerate(sorted(range(n), key=lambda i: -a[i]))}
    rb = {k: i for i, k in enumerate(sorted(range(n), key=lambda i: -b[i]))}
    return 1 - 6 * sum((ra[i] - rb[i]) ** 2 for i in range(n)) / (n * (n * n - 1))

par = defaultdict(list)
for r in d:
    par[(r['moment'], r['annee'])].append(r)
annees = sorted({a for (_, a) in par})
# Ordre de référence : indices de 2027 au début, par graine.
ref = {r['graine']: {e['id']: e['indice'] for e in r['ecuries']} for r in d if r['moment'] == 'debut' and r['annee'] == annees[0]}

print(f'# {titre}\n')
print('## Écart et ordre, au 1er Grand Prix de chaque saison\n')
print('| Saison | Écart 1re–dernière (%) | Écart-type (%) | Fin de saison : écart (%) | Corrélation avec 2027 | Règlement nouveau |')
print('|---|---|---|---|---|---|')
for a in annees:
    rs, fs = par[('debut', a)], par[('fin', a)]
    rho = []
    for r in rs:
        x = ref[r['graine']]; ids = [e['id'] for e in r['ecuries'] if e['id'] in x]
        cur = {e['id']: e['indice'] for e in r['ecuries']}
        rho.append(spearman([x[i] for i in ids], [cur[i] for i in ids]))
    nouveau = sum(1 for r in rs if r.get('debutReglement') == a)
    print(f"| {a} | {moy([r['ecartPct'] for r in rs]):.2f} | {moy([r['sd'] for r in rs]):.3f} | {moy([r['ecartPct'] for r in fs]):.2f} | {moy(rho):.2f} | {nouveau}/{len(rs)} |")

print('\n## Part de chaque composant dans l\'écart-type (%, au 1er GP)\n')
comps = TYPES + ['moteur', 'pneus', 'comprehension']
print('| Saison | ' + ' | '.join(comps) + ' |')
print('|---|' + '---|' * len(comps))
for a in annees:
    rs = par[('debut', a)]
    print(f'| {a} | ' + ' | '.join(f"{moy([r['contributions'][c] for r in rs]):.3f}" for c in comps) + ' |')

print('\n## Pièces : efficacité, frontière, savoir (moyenne des 6 pièces, au 1er GP)\n')
print('| Saison | Efficacité moy. | É.-t. efficacité | Frontière moy. | É.-t. frontière | Reste à la frontière (moy.) | Savoir moy. | É.-t. savoir |')
print('|---|---|---|---|---|---|---|---|')
for a in annees:
    rs = par[('debut', a)]
    def agg(champ, f):
        vals = []
        for r in rs:
            for t in TYPES:
                xs = [e[champ][t] for e in r['ecuries'] if e[champ][t] is not None]
                if xs: vals.append(f(xs))
        return moy(vals)
    reste = moy([moy([e['front'][t] - e['eff'][t] for e in r['ecuries'] if e['eff'][t] is not None]) for r in rs for t in TYPES])
    print(f"| {a} | {agg('eff', moy):.2f} | {agg('eff', sd):.2f} | {agg('front', moy):.2f} | {agg('front', sd):.2f} | {reste:.2f} | {agg('savoir', moy):.1f} | {agg('savoir', sd):.1f} |")

print('\n## Moyens des écuries (au 1er GP) : écart-type entre écuries\n')
print('| Saison | Cadres (moy.) | É.-t. cadres | Productivité aéro (moy.) | É.-t. prod. aéro | É.-t. prod. conception | É.-t. niveau moteur |')
print('|---|---|---|---|---|---|---|')
for a in annees:
    rs = par[('debut', a)]
    print(f"| {a} | {moy([moy([e['cadres'] for e in r['ecuries']]) for r in rs]):.1f} | {moy([sd([e['cadres'] for e in r['ecuries']]) for r in rs]):.2f} | "
          f"{moy([moy([e['prodAero'] for e in r['ecuries']]) for r in rs]):.2f} | {moy([sd([e['prodAero'] for e in r['ecuries']]) for r in rs]):.3f} | "
          f"{moy([sd([e['prodConc'] for e in r['ecuries']]) for r in rs]):.3f} | {moy([sd([e['moteurNiveau'] or 0 for e in r['ecuries']]) for r in rs]):.2f} |")

print('\n## Rattrapage : gain d\'indice pendant la saison selon la place au départ\n')
print('| Saison | Gain moyen des 3 premières | Gain moyen des 3 dernières | Corrélation indice de départ ↔ gain |')
print('|---|---|---|---|')
for a in annees:
    g3, d3, cor = [], [], []
    for r in par[('debut', a)]:
        f = next((x for x in par[('fin', a)] if x['graine'] == r['graine']), None)
        if not f: continue
        fi = {e['id']: e['indice'] for e in f['ecuries']}
        ordre = sorted(r['ecuries'], key=lambda e: -e['indice'])
        gains = [(e['indice'], fi[e['id']] - e['indice']) for e in ordre if e['id'] in fi]
        g3.append(moy([g for _, g in gains[:3]])); d3.append(moy([g for _, g in gains[-3:]]))
        xs, ys = [x for x, _ in gains], [y for _, y in gains]
        mx, my = moy(xs), moy(ys)
        cov = sum((x - mx) * (y - my) for x, y in gains); vx = sum((x - mx) ** 2 for x in xs); vy = sum((y - my) ** 2 for y in ys)
        cor.append(cov / (vx * vy) ** 0.5 if vx and vy else 0)
    print(f'| {a} | {moy(g3):.2f} | {moy(d3):.2f} | {moy(cor):.2f} |')
