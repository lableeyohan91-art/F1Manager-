"""Compare deux rapports d'équilibrage : chaque ligne de tableau « | indicateur | moyenne | ... » côte à côte."""
import sys
def lire(f):
    d, ordre = {}, []
    for l in open(f):
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) >= 2 and l.startswith('|') and not set(c[1]) <= set('-: ') and c[0] not in ('Indicateur',):
            k = c[0]
            if k in d: k = k + ' (2)'
            d[k] = c[1]; ordre.append(k)
    return d, ordre
A, o = lire(sys.argv[1]); B, _ = lire(sys.argv[2])
print(f"| Indicateur | {sys.argv[3]} | {sys.argv[4]} |\n|---|---|---|")
for k in o:
    if k in B: print(f"| {k} | {A[k]} | {B[k]} |")
