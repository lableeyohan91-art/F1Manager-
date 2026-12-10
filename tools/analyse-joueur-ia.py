"""Joueur contre IA (nuit du 02/12) : compare, à graines égales, les variantes de pilotage d'une écurie.
Usage : python3 -I tools/analyse-joueur-ia.py <dossier des sorties de joueur-contre-ia.mts>"""
import json, sys, glob, os, statistics as st
from collections import defaultdict
D = sys.argv[1]
res = defaultdict(dict)  # (etiquette, ecurie, variante) -> graine -> partie
for f in glob.glob(os.path.join(D, '*.json')):
    et, eq, v, _ = os.path.basename(f)[:-5].split('-')
    try: parties = json.load(open(f))
    except Exception: continue
    for p in parties: res[(et, eq, v)][p['graine']] = p
def ind(p):
    s = p['saisons']
    return {'rang moyen': st.mean(x['rang'] for x in s), 'rang dernière saison': s[-1]['rang'], 'points / saison': st.mean(x['points'] for x in s),
            'podiums (total)': sum(x['podiums'] for x in s), 'victoires (total)': sum(x['victoires'] for x in s), 'trésorerie finale': s[-1]['treso'],
            'ordres / course': p.get('ordresParCourse', 0)}
for eq in sorted({k[1] for k in res}):
    print(f'\n### {eq}\n')
    cles = sorted([k for k in res if k[1] == eq], key=lambda k: (k[0], ['IA', 'DELEGUE', 'DELEGUE_OUI', 'MOTEUR', 'AVERTI', 'CONSEILS', 'PASSIF'].index(k[2])))
    noms = [f'{k[2]}{" (erreurs IA)" if k[0] == "err" else ""}' for k in cles]
    print('| Indicateur | ' + ' | '.join(noms) + ' |'); print('|---' * (len(cles) + 1) + '|')
    tab = {k: [ind(p) for p in res[k].values()] for k in cles}
    for i in ['rang moyen', 'rang dernière saison', 'points / saison', 'podiums (total)', 'victoires (total)', 'trésorerie finale', 'ordres / course']:
        print(f'| {i} | ' + ' | '.join(f'{st.mean(x[i] for x in tab[k]):.2f}' if tab[k] else '—' for k in cles) + ' |')
    print('| graines | ' + ' | '.join(','.join(map(str, sorted(res[k]))) for k in cles) + ' |')
    # Écart apparié avec l'IA (même graine) : points par saison.
    for et in ('base', 'err'):
        ref = res.get((et, eq, 'IA'), {})
        for v in ['DELEGUE', 'DELEGUE_OUI', 'MOTEUR', 'AVERTI', 'CONSEILS', 'PASSIF']:
            x = res.get((et, eq, v), {})
            g = sorted(set(ref) & set(x))
            if not g: continue
            d = [ind(x[k])['points / saison'] - ind(ref[k])['points / saison'] for k in g]
            r = [ind(ref[k])['rang moyen'] - ind(x[k])['rang moyen'] for k in g]
            print(f'- {et} {v} − IA (apparié, {len(g)} graines) : points/saison {st.mean(d):+.1f} (de {min(d):+.1f} à {max(d):+.1f}), places gagnées {st.mean(r):+.2f}')
