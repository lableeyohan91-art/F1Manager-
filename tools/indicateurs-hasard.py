import json, sys
def charge(fs):
    out = []
    for f in fs: out += json.load(open(f))
    return out
def ind(gps):
    n = len(gps); r = {}
    win = [next((x for x in g['r'] if x['pos'] == 1), None) for g in gps]
    r['Grands Prix'] = n
    r['Pole gagnante (%)'] = 100 * sum(1 for w in win if w and w['gr'] == 1) / n
    r['Vainqueur parti du top 3 (%)'] = 100 * sum(1 for w in win if w and w['gr'] and w['gr'] <= 3) / n
    r['Vainqueur parti au-delà de P5 (%)'] = 100 * sum(1 for w in win if w and w['gr'] and w['gr'] > 5) / n
    r['Vainqueur = meilleure voiture (%)'] = 100 * sum(1 for w in win if w and w['rv'] == 1) / n
    tous = [x for g in gps for x in g['r']]
    r['Abandons (%)'] = 100 * sum(1 for x in tous if x['ab']) / len(tous)
    fin = [x for x in tous if x['pos'] and x['gr']]
    r['Places gagnées ou perdues par voiture (moyenne abs.)'] = sum(abs(x['gr'] - x['pos']) for x in fin) / len(fin)
    r['Podium avec une voiture hors top 3 (%)'] = 100 * sum(1 for g in gps if any(x['pos'] and x['pos'] <= 3 and x['rv'] and x['rv'] > 3 for x in g['r'])) / n
    r['Neutralisations par course'] = sum(len(g['neut']) for g in gps) / n
    return r
a, b = ind(charge(sys.argv[1].split(','))), ind(charge(sys.argv[2].split(',')))
print('| Indicateur | Avant (v1.33) | Après (D-252) |\n|---|---|---|')
for k in a: print(f'| {k} | {a[k]:.2f} | {b[k]:.2f} |'.replace('.', ','))
