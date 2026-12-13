# Compare deux rapports d'équilibrage (markdown) : tous les indicateurs présents dans le second, avec la valeur du premier.
# Usage : python3 -I comparer.py ancien.md nouveau.md
import sys


def lire(f):
    v = {}
    for l in open(f, encoding='utf-8'):
        if not l.startswith('| ') or l.startswith('| Indicateur') or l.startswith('| ---'):
            continue
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) >= 4:
            v[c[0]] = (c[1], c[3] if len(c) > 3 else '—', c[4] if len(c) > 4 else '—')
    return v


a, b = lire(sys.argv[1]), lire(sys.argv[2])
print('| Indicateur | 1.70 (lot 3) | 1.99.3 | Objectif | Dans l’objectif (1.99.3) |')
print('| --- | --- | --- | --- | --- |')
for k, (val, obj, dans) in b.items():
    print(f"| {k} | {a.get(k, ('—',))[0]} | {val} | {obj} | {dans} |")
