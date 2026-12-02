"""D-258 : découvertes, changements d'architecture, réformes qui rebattent les cartes. Usage : analyse-d258.py <fichiers avant,…> <fichiers après,…>"""
import json, sys, statistics as st
from collections import Counter
def charge(liste): return [p for f in liste.split(',') for p in json.load(open(f))]
def mesure(parties):
    r = Counter(); n = len(parties); recul = gain = reformes = 0; champs = []; domin = []; effets = []
    for p in parties:
        sa = p['saisons']; ev = p['evenements']
        nsais = len(sa) - 1
        r['decouvertes'] += sum(e['type'] == 'recherche.decouverte' for e in ev) / nsais
        r['futur'] += sum(e['type'] == 'recherche.decouverte' and e['contexte'].get('futur', True) for e in ev) / nsais
        r['reportees'] += sum(e['type'] == 'recherche.decouverte_reportee' for e in ev)
        r['chantiers'] += sum(e['type'] == 'conception.changement_architecture' for e in ev)
        r['adoptions'] += sum(e['type'] == 'conception.architecture_adoptee' for e in ev)
        cls = {s['annee'] - 1: s['classementPrecedent'] for s in sa if s['classementPrecedent']}
        ch = [cls[a][0] for a in sorted(cls)]; champs.append(len(set(ch)))
        best = cur = 1
        for i in range(1, len(ch)):
            cur = cur + 1 if ch[i] == ch[i - 1] else 1; best = max(best, cur)
        domin.append(best)
        for i in range(1, len(sa)):
            a, b = sa[i - 1], sa[i]
            if a['reglement'] and b['reglement'] and a['reglement']['id'] != b['reglement']['id'] and b['reglement']['orientation'] != 'initial':
                an = b['annee']
                if an - 1 in cls and an in cls:
                    av, ap = cls[an - 1], cls[an]
                    reformes += 1
                    recul += any(ap.index(e) - av.index(e) >= 3 for e in av[:3] if e in ap)
                    gain += any(av.index(e) - ap.index(e) >= 3 for e in av[-4:] if e in ap)
        for e in ev:
            if e['type'] == 'conception.changement_architecture':
                eq = e['acteurs'][0]; an = e['annee']
                if an - 1 in cls and an + 1 in cls and eq in cls[an - 1] and eq in cls[an + 1]:
                    effets.append(cls[an - 1].index(eq) - cls[an + 1].index(eq))
    out = {k: v / n for k, v in r.items()}
    out['réformes / partie'] = reformes / n
    out['réformes où une écurie du top 3 recule de 3+ places (part)'] = recul / max(1, reformes)
    out['réformes où une écurie du bas (8–11) gagne 3+ places (part)'] = gain / max(1, reformes)
    out['champions constructeurs différents / partie'] = st.mean(champs)
    out['plus longue série de titres constructeurs'] = st.mean(domin)
    out['places gagnées après un changement d’architecture (n=%d)' % len(effets)] = st.mean(effets) if effets else float('nan')
    return out
A, B = mesure(charge(sys.argv[1])), mesure(charge(sys.argv[2]))
print('| Indicateur | Avant | Après |\n|---|---|---|')
for k in sorted(set(A) | set(B), key=lambda x: list(B).index(x) if x in B else 99):
    print(f"| {k} | {A.get(k, 0):.2f} | {B.get(k, 0):.2f} |")
print(f'| parties × saisons | {len(charge(sys.argv[1]))} × 20 | {len(charge(sys.argv[2]))} × 20 |')
