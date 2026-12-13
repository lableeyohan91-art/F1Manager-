# Dépassement de la frontière : par saison, part des pièces au-dessus de leur frontière, et efficacité - frontière
# pour la 1re et la dernière voiture (au 1er GP). Usage : python3 -I plafond.py fichier.json
import json, sys, statistics as st
d = json.load(open(sys.argv[1]))
par = {}
for s in d:
    if s['moment'] != 'debut':
        continue
    par.setdefault(s['annee'], []).append(s)
print('| Saison | Pièces au-dessus de leur frontière | Dépassement moyen (pts) | 1re voiture : eff - front | Dernière : eff - front | Écart eff. 1re-dernière | Écart front. 1re-dernière |')
print('|---|---|---|---|---|---|---|')
for a in sorted(par):
    tot = au = 0; dep = []; t1 = []; tn = []; de = []; df = []
    for s in par[a]:
        ec = sorted(s['ecuries'], key=lambda e: -e['indice'])
        for e in ec:
            for t in e['eff']:
                tot += 1
                if e['eff'][t] > e['front'][t]:
                    au += 1; dep.append(e['eff'][t] - e['front'][t])
        def m(e, k): return st.mean(e[k].values())
        t1.append(m(ec[0], 'eff') - m(ec[0], 'front')); tn.append(m(ec[-1], 'eff') - m(ec[-1], 'front'))
        de.append(m(ec[0], 'eff') - m(ec[-1], 'eff')); df.append(m(ec[0], 'front') - m(ec[-1], 'front'))
    print(f"| {a} | {100*au/tot:.0f} % | {st.mean(dep) if dep else 0:.2f} | {st.mean(t1):+.2f} | {st.mean(tn):+.2f} | {st.mean(de):+.2f} | {st.mean(df):+.2f} |")
