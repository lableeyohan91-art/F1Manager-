"""Copie les parties avec les noms altérés (data/grille-2026) à la place des identifiants ; consignes ramenées à leurs niveaux de pneus."""
import json, glob, csv, sys
src, dst, data = sys.argv[1], sys.argv[2], sys.argv[3]
ec = {r['id']: r['nom'] for r in csv.DictReader(open(data + '/ecuries.csv', encoding='utf-8'), delimiter=';')}
for f in glob.glob(src + '/eq_*.json'):
    r = json.load(open(f)); pil = {}
    p = lambda i: pil.setdefault(i, f'pilote{len(pil) + 1}')
    r['ecurie'] = ec[r['ecurie']]
    for s in r['saisons']:
        s['champion'] = ec[s['champion']]; s['ecuriePiloteChampion'] = ec[s['ecuriePiloteChampion']]; s['piloteChampion'] = p(s['piloteChampion'])
        for x in s['pilotes']: x['pilote'] = p(x['pilote'])
        c = s.pop('consignesFin'); s['consignesPneusFin'] = [v.get('pneus') for v in c.values()] if c else None
    json.dump(r, open(f"{dst}/{r['ecurie']}-{r['variante']}-{r['graine']}.json", 'w'), ensure_ascii=False, separators=(',', ':'))
