import random, statistics as st
INIT = {'Mercédès':19,'Ferrary':17,'Red Bull':16,'Audy':13,'Honda':12}
PROG, ALEA, RATT, PLAF, MAX = 0.6, 0.6, 0.15, 25, 24
ADUO1, ADUO2, GAINEVOL, PCT = 2, 4, 0.6, 0.6
EFFORT = {'aucun':0,'prudent':0.3,'soutenu':0.7,'maximal':1.2}
ECHEC = 0.25
def annee(niv, report, rng, regle, choix):
    best = max(niv.values()); new = {}
    for m, n in niv.items():
        ret = (best - n) * PCT
        ev = report.pop(m, 0)
        if ret >= ADUO2: ev += 2; report[m] = 2
        elif ret >= ADUO1: ev += 1
        rend = max(0, 1 - n / PLAF)
        x = n + (PROG + ev * GAINEVOL) * rend + RATT * max(0, best - n) + rng.gauss(0, ALEA)
        if regle:
            e = choix(m, best - n)
            g = EFFORT[e]
            if e == 'maximal' and rng.random() < ECHEC: g = 0
            if regle == 'absolu': g *= (PLAF - n) / (PLAF - 13)
            elif regle == 'retard': g *= 0.25 + 0.75 * min(1, (best - n) / 4)
            x += g
        new[m] = min(MAX, max(1, x))
    return new
def ia(m, gap): return 'maximal' if gap >= 2 else 'soutenu' if gap >= 0.75 else 'prudent'
def tousmax(m, gap): return 'maximal'
def sim(regle, choix, ans=20, N=3000):
    res = {y: {m: [] for m in INIT} for y in (5, 10, 20)}; ecart = {y: [] for y in (5,10,20)}; audy1 = {y:0 for y in (5,10,20)}
    for s in range(N):
        rng = random.Random(s); niv = dict(INIT); rep = {}
        for y in range(1, ans + 1):
            niv = annee(niv, rep, rng, regle, choix)
            if y in res:
                for m in niv: res[y][m].append(niv[m])
                ecart[y].append(max(niv.values()) - min(niv.values()))
                if niv['Audy'] == max(niv.values()): audy1[y] += 1
    return res, ecart, audy1, N
variantes = [('Aujourd\'hui (pas de programme)', None, ia), ('Programme, gain absolu décroissant, IA raisonnable', 'absolu', ia),
             ('Programme, gain selon le retard, IA raisonnable', 'retard', ia), ('Programme, gain absolu, TOUT LE MONDE au maximum', 'absolu', tousmax),
             ('Programme, gain selon le retard, TOUT LE MONDE au maximum', 'retard', tousmax)]
for nom, r, c in variantes:
    res, ec, a1, N = sim(r, c)
    print(f'\n### {nom}')
    print('| Année | ' + ' | '.join(INIT) + ' | Écart 1er–dernier | Audy meilleur moteur |')
    print('|---' * (len(INIT) + 3) + '|')
    for y in (5, 10, 20):
        print(f'| {y} | ' + ' | '.join(f'{st.mean(res[y][m]):.1f}' for m in INIT) + f' | {st.mean(ec[y]):.1f} | {100*a1[y]/N:.0f} % |')
