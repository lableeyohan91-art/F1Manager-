# Corrélation de rang (Spearman), par saison au 1er GP, entre l'indice de la voiture et les moyens de l'écurie,
# et part du « bruit » (déficit de compréhension). Usage : python3 -I ressources.py fichier.json
import json, sys, statistics as st


def rangs(v):
    o = sorted(range(len(v)), key=lambda i: v[i])
    r = [0.0] * len(v)
    for k, i in enumerate(o):
        r[i] = k
    return r


def spearman(a, b):
    ra, rb = rangs(a), rangs(b)
    ma, mb = st.mean(ra), st.mean(rb)
    num = sum((x - ma) * (y - mb) for x, y in zip(ra, rb))
    den = (sum((x - ma) ** 2 for x in ra) * sum((y - mb) ** 2 for y in rb)) ** 0.5
    return num / den if den else 0


d = json.load(open(sys.argv[1]))
par = {}
for s in d:
    if s['moment'] == 'debut':
        par.setdefault(s['annee'], []).append(s)
print('| Saison | Indice ↔ effectif aéro+conception | Indice ↔ cadres | Indice ↔ savoir moyen | Indice ↔ indice sans déficit de compréhension |')
print('|---|---|---|---|---|')
for a in sorted(par):
    c1 = []; c2 = []; c3 = []; c4 = []
    for s in par[a]:
        ec = s['ecuries']
        idx = [e['indice'] for e in ec]
        c1.append(spearman(idx, [e['effectifs']['aero'] + e['effectifs']['conception'] for e in ec]))
        c2.append(spearman(idx, [e['cadres'] for e in ec]))
        c3.append(spearman(idx, [st.mean(e['savoir'].values()) for e in ec]))
        c4.append(spearman(idx, [e['indice'] + e['deficit'] for e in ec]))
    print(f'| {a} | {st.mean(c1):+.2f} | {st.mean(c2):+.2f} | {st.mean(c3):+.2f} | {st.mean(c4):+.2f} |')
