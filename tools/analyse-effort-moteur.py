"""Effort imposé à un motoriste (0 aucun … 3 maximal) : niveau relatif, place de l'usine, trésorerie, dette. Usage : analyse-effort-moteur.py <dossier>"""
import json, sys, glob, statistics as st
from collections import defaultdict
USINE = {'mot_audi': 'eq_audi', 'mot_mercedes': 'eq_mercedes'}
NOMS = ['aucun', 'prudent', 'soutenu', 'maximal']
res = defaultdict(lambda: defaultdict(list))
for f in sorted(glob.glob(sys.argv[1] + '/*.json')):
    base = f.split('/')[-1]
    mot = base.split('-e')[0]; eff = int(base.split('-e')[1][0])
    for partie in json.load(open(f)):
        sa = partie['saisons']; u = USINE[mot]
        for s in sa:
            a = s['annee']; lv = s['motoristes']
            moy = st.mean(lv.values())
            if a >= 2031:
                res[(mot, eff)][f'avance{min(a - 2031 + 1, 6)}'].append(lv[mot] - moy)
            cl = s['classementPrecedent']
            if cl and u in cl and a - 1 >= 2031:
                res[(mot, eff)]['place'].append(cl.index(u) + 1)
            if cl and u in cl and 2026 <= a - 1 < 2031:
                res[(mot, eff)]['placeAvant'].append(cl.index(u) + 1)
        fin = sa[-1]
        res[(mot, eff)]['treso'].append(fin['tresorerie'].get(u, 0))
        res[(mot, eff)]['dette'].append(fin['dettes'].get(u, 0))
        res[(mot, eff)]['echec'].append(int(any(e['type'] == 'moteur.reforme' and e['contexte'].get('echec') and mot in e['acteurs'] for s in sa for e in s['evenements'])))
cles = ['placeAvant', 'place', 'avance1', 'avance2', 'avance3', 'avance4', 'avance5', 'avance6', 'treso', 'dette', 'echec']
for mot in USINE:
    print(f'\n### {mot}\n')
    print('| Indicateur | ' + ' | '.join(NOMS) + ' |'); print('|---' * 5 + '|')
    for k in cles:
        print(f'| {k} | ' + ' | '.join(f"{st.mean(res[(mot, e)][k]):.2f}" if res[(mot, e)][k] else '—' for e in range(4)) + ' |')
    print('| parties | ' + ' | '.join(str(len(res[(mot, e)]['treso'])) for e in range(4)) + ' |')
