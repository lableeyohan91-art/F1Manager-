import sys
def lire(f):
    sec=''; rows=[]
    for l in open(f, encoding='utf-8'):
        if l.startswith('## '): sec=l[3:].strip()
        if l.startswith('| ') and not l.startswith('| ---') and not l.startswith('| Indicateur'):
            c=[x.strip() for x in l.strip().strip('|').split('|')]
            rows.append((sec,c))
    return rows
A=lire(sys.argv[1]); B=lire(sys.argv[2]); t1,t2=sys.argv[3],sys.argv[4]
idx={(s,c[0]):c for s,c in A}
print(f"# Équilibrage 10 graines × 10 saisons : {t1} (avant) contre {t2} (après)\n\nMêmes graines (1 à 10), même scénario. Tous les indicateurs suivis, dans l'ordre du rapport brut.\n")
print(f"| Section | Indicateur | Avant ({t1}) | Après ({t2}) | Objectif | Dans l'objectif avant → après |\n| --- | --- | --- | --- | --- | --- |")
for s,c in B:
    a=idx.get((s,c[0]))
    obj=c[3] if len(c)>4 else '—'; da=a[4] if a and len(a)>4 else '—'; db=c[4] if len(c)>4 else '—'
    print(f"| {s} | {c[0]} | {a[1] if a else '—'} | {c[1]} | {obj} | {da} → {db} |")
