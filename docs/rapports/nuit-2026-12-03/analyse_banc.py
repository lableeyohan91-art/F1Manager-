"""Analyse du banc complet des consignes : un tableau par écurie, comparaison à « neutre » sur les mêmes graines."""
import json, glob, sys, statistics as st
from collections import defaultdict

dossier = sys.argv[1]
donnees = defaultdict(lambda: defaultdict(dict))  # ecurie -> variante -> graine -> saison
for f in glob.glob(f"{dossier}/*.json"):
    try:
        for s in json.load(open(f)):
            donnees[s['ecurie']][s['variante']][s['graine']] = s
    except Exception as ex:
        print("ERR", f, ex)

def stats(saisons):
    c = [x for s in saisons for x in s['courses']]
    pts = [sum(x['points'] for x in s['courses']) for s in saisons]
    places = [p for x in c for p in x['places'] if p]
    ab = sum(len(x['abandons']) for x in c)
    sec = [x['points'] for x in c if not x['pluie']]
    pl = [x['points'] for x in c if x['pluie']]
    arrets = [s.count('-') for x in c for s in x['strategies'] if s]
    return dict(pts=st.mean(pts), place=st.mean(places) if places else 0, ab=ab / max(1, 2 * len(c)) * 100,
                zero=100 * sum(1 for x in c if x['points'] == 0) / max(1, len(c)),
                sec=st.mean(sec) if sec else 0, pluie=st.mean(pl) if pl else 0, arrets=st.mean(arrets) if arrets else 0,
                rang=st.mean(s['rang'] for s in saisons))

for ec in sorted(donnees):
    vs = donnees[ec]
    if 'neutre' not in vs: continue
    graines = sorted(vs['neutre'])
    ref = stats([vs['neutre'][g] for g in graines])
    print(f"\n### {ec} ({len(graines)} saisons, mêmes graines)\n")
    print("| Consigne toute la course | Pts/saison | Écart | Saisons meilleures | Place moy. | Abandons % | Courses à 0 pt % | Pts/course sec | Pts/course pluie | Arrêts/course | Rang constr. |")
    print("|---|---|---|---|---|---|---|---|---|---|---|")
    lignes = []
    for v, gs in vs.items():
        com = [g for g in graines if g in gs]
        if not com: continue
        s = stats([gs[g] for g in com])
        r = stats([vs['neutre'][g] for g in com])
        mieux = sum(1 for g in com if sum(x['points'] for x in gs[g]['courses']) > sum(x['points'] for x in vs['neutre'][g]['courses']))
        ecart = (s['pts'] / r['pts'] - 1) * 100 if r['pts'] else 0
        lignes.append((ecart, f"| {v} | {s['pts']:.1f} | {ecart:+.0f} % | {mieux}/{len(com)} | {s['place']:.2f} | {s['ab']:.1f} | {s['zero']:.0f} | {s['sec']:.2f} | {s['pluie']:.2f} | {s['arrets']:.2f} | {s['rang']:.1f} |"))
    for _, l in sorted(lignes, key=lambda x: -x[0]): print(l)
