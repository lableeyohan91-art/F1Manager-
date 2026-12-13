# Persistance de l'ordre des voitures d'une saison à la suivante (Spearman des indices au 1er GP, saison N ↔ N+1),
# selon qu'une grande réforme arrive ou non. Usage : python3 -I persistance.py fichier.json [fichier2 ...]
import json, sys, statistics as st
from ressources import spearman

for f in sys.argv[1:]:
    d = json.load(open(f))
    deb = {(s['graine'], s['annee']): s for s in d if s['moment'] == 'debut'}
    sans, avec = [], []
    for (g, a), s in deb.items():
        n = deb.get((g, a + 1))
        if not n:
            continue
        i1 = {e['id']: e['indice'] for e in s['ecuries']}
        i2 = {e['id']: e['indice'] for e in n['ecuries']}
        ids = sorted(set(i1) & set(i2))
        c = spearman([i1[k] for k in ids], [i2[k] for k in ids])
        (avec if n['reglement'] != s['reglement'] else sans).append(c)
    print(f"{f} : d'une saison à l'autre, même règlement {st.mean(sans):+.2f} ({len(sans)}), nouveau règlement {st.mean(avec) if avec else float('nan'):+.2f} ({len(avec)})")
