import re,sys
def lire(f):
    rows={}; order=[]
    for l in open(f):
        if l.startswith('| ') and not l.startswith('| ---') and not l.startswith('| Indicateur'):
            c=[x.strip() for x in l.strip().strip('|').split('|')]
            rows[c[0]]=c[1:]; order.append(c[0])
    return rows,order
A,o=lire('eq-avant.md'); B,_=lire('eq-apres.md'); C,_=lire('eq-corrige.md')
print('| Indicateur | v1.22 (avant) | v1.27 (bug réserve) | v1.28 corrigé | Objectif |')
print('|---|---|---|---|---|')
for k in o:
    a=A[k]; b=B.get(k,['?']*4); c=C.get(k,['?']*4)
    obj=a[2] if len(a)>2 else ''
    print(f"| {k} | {a[0]} | {b[0]} | {c[0]} | {obj} |")
