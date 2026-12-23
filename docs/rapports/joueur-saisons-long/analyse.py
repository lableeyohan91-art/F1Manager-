"""Analyse de la mesure longue. Usage : python3 analyse.py <dossier des parties> > tableaux.md"""
import json, glob, math, sys, statistics as st
O = sys.argv[1]
D = {}
for f in glob.glob(O + '/*.json'):
    r = json.load(open(f)); D[(r['ecurie'], r['variante'], r['graine'])] = r
N = 10
V = ['IA', 'ASSISTE', 'APPLIQUE']; NV = {'IA': 'IA', 'ASSISTE': 'Assisté', 'APPLIQUE': 'Appliqué'}
NOM = {e: e for e in ['Mercédes', 'Aston Martyn', 'Haass']}
def t975(n):
    T = {1:12.71,2:4.30,3:3.18,4:2.78,5:2.57,6:2.45,7:2.36,8:2.31,9:2.26,10:2.23,11:2.20,12:2.18,13:2.16,14:2.14,15:2.13,16:2.12,17:2.11,18:2.10,19:2.09,20:2.09,21:2.08,22:2.07,23:2.07,24:2.06,25:2.06,26:2.06,27:2.05,28:2.05,29:2.05,30:2.04}
    return T.get(n - 1, 2.00)
def ic(x):
    n = len(x)
    return (st.mean(x), t975(n) * st.stdev(x) / math.sqrt(n) if n > 1 else float('nan'))
def f(x, d=1, s=False): return (f'{x:+.{d}f}' if s else f'{x:.{d}f}').replace('.', ',').replace('-', '−')
def pm(x, d=1): m, h = ic(x); return f'{f(m,d,True)} ± {f(h,d)}'
def pct(a, b):
    m, h = ic([x - y for x, y in zip(a, b)]); base = st.mean(b)
    return f'{f(100*m/base,1,True)} % ± {f(100*h/base)}'
def complet(e, v, g): return (e, v, g) in D and len(D[(e, v, g)]['saisons']) == N
G = {e: sorted(g for g in range(1, 200) if all(complet(e, v, g) for v in V)) for e in NOM}
E = [e for e in NOM if G[e]]
def S(e, v, g): return D[(e, v, g)]['saisons']
def serie(l):
    m = c = 1
    for a, b in zip(l, l[1:]):
        c = c + 1 if a == b else 1; m = max(m, c)
    return m
def table(entetes, lignes):
    print('| ' + ' | '.join(entetes) + ' |'); print('|' + '---|' * len(entetes))
    for l in lignes: print('| ' + ' | '.join(str(x) for x in l) + ' |')

print('# Tableaux complets — mesure longue (10 saisons)\n')
for e in E: print(f'- {NOM[e]} : {len(G[e])} graines complètes ({", ".join(map(str, G[e]))})')

print('\n## 1. Dynasties de la grille\n')
for cle, nom in [('champion', 'constructeurs'), ('piloteChampion', 'pilotes')]:
    print(f'\n### Titre {nom}\n')
    L = []
    for e in E:
        for v in V:
            x = [[s[cle] for s in S(e, v, g)] for g in G[e]]; n = len(x); m = [serie(l) for l in x]
            d5 = sum(k >= 5 for k in m)
            diff = '—' if v == 'IA' else pm([a - serie([s[cle] for s in S(e, 'IA', g)]) for a, g in zip(m, G[e])], 2)
            L.append([NOM[e], NV[v], f(st.mean(m), 2), diff, max(m), f'{sum(k >= 3 for k in m)}/{n}', f'{d5}/{n}', f'{sum(k >= 7 for k in m)}/{n}', f'{f(100*st.mean(sum(a == b for a, b in zip(l, l[1:])) / (N-1) for l in x))} %', f(st.mean(len(set(l)) for l in x), 2)])
    table(['Écurie suivie', 'Direction', 'Plus longue série (moyenne)', 'Écart à l’IA', 'Plus longue série (max)', 'Parties avec 3 de suite ou plus', 'Parties avec 5 de suite ou plus', 'Parties avec 7 de suite ou plus', 'Titres conservés d’une saison à l’autre', 'Champions différents sur 10 saisons'], L)

print('\n### Qui fait les séries de 5 titres ou plus (constructeurs)\n')
L = []
for e in E:
    for v in V:
        c = {}
        for g in G[e]:
            l = [s['champion'] for s in S(e, v, g)]; k = 1
            vus = set()
            for a, b in zip(l, l[1:]):
                k = k + 1 if a == b else 1
                if k == 5 and b not in vus: vus.add(b); c[b] = c.get(b, 0) + 1
        L.append([NOM[e], NV[v], ', '.join(f'{k} {n}' for k, n in sorted(c.items(), key=lambda x: -x[1])) or 'aucune'])
table(['Écurie suivie', 'Direction', 'Séries (écurie, nombre de parties)'], L)

print('\n### L’écurie suivie et la grille\n')
L = []
for e in E:
    for v in V:
        n = len(G[e]); P = [S(e, v, g) for g in G[e]]
        moy = lambda k: f(st.mean(s[k] for p in P for s in p))
        mine = [max([0] + [len(x) for x in ''.join('1' if s['champion'] == e else '0' for s in p).split('0')]) for p in P]
        L.append([NOM[e], NV[v], f"{sum(s['champion'] == e for p in P for s in p)}/{N*n}", f"{sum(s['ecuriePiloteChampion'] == e for p in P for s in p)}/{N*n}", max(mine), f'{sum(k >= 5 for k in mine)}/{n}', moy('ecuriesVictorieuses'), moy('victoiresChampion'), moy('ecartConstructeurs'), moy('ecartPilotes')])
table(['Écurie suivie', 'Direction', 'Titres constructeurs de l’écurie suivie', 'Titres pilotes de ses pilotes', 'Sa plus longue série (max)', 'Parties où elle fait 5 de suite', 'Écuries victorieuses / saison', 'Victoires du champion', 'Écart 1er-2e constructeurs', 'Écart 1er-2e pilotes'], L)

def pts(e, v, g, sel): return sum(S(e, v, g)[i]['points'] for i in sel)
def rang(e, v, g, sel): return st.mean(S(e, v, g)[i]['rang'] for i in sel)
TR = [('Saisons 1-3', range(0, 3)), ('Saisons 4-6', range(3, 6)), ('Saisons 7-10', range(6, 10)), ('Cumul 10 saisons', range(0, 10))]
print('\n## 2. Écart de points et de place, par tranche de saisons\n')
print('Points : total des points de la tranche. « % » : écart moyen rapporté à la moyenne de la référence. ± : intervalle à 95 % (écarts appariés par graine).\n')
for a, b in [('APPLIQUE', 'IA'), ('ASSISTE', 'IA'), ('APPLIQUE', 'ASSISTE')]:
    print(f'\n### {NV[a]} − {NV[b]}\n')
    L = []
    for e in E:
        for t, sel in TR:
            x = [pts(e, a, g, sel) for g in G[e]]; y = [pts(e, b, g, sel) for g in G[e]]; d = [p - q for p, q in zip(x, y)]
            L.append([NOM[e], t, f(st.mean(y)), f(st.mean(x)), pm(d), pct(x, y), f(st.median(d), 1, True), f'{sum(k > 0 for k in d)} / {sum(k < 0 for k in d)} / {sum(k == 0 for k in d)}', pm([rang(e, a, g, sel) - rang(e, b, g, sel) for g in G[e]], 2)])
    table(['Écurie', 'Tranche', f'Points {NV[b]}', f'Points {NV[a]}', 'Écart de points', 'Écart en %', 'Médiane des écarts', 'Parties mieux / moins bien / égal', 'Écart de place (négatif = mieux)'], L)

print('\n### Toutes écuries ensemble (moyenne des écarts en % de chaque écurie, par graine)\n')
com = sorted(set.intersection(*[set(G[e]) for e in E]))
L = []
for a, b in [('APPLIQUE', 'IA'), ('ASSISTE', 'IA'), ('APPLIQUE', 'ASSISTE')]:
    for t, sel in TR:
        base = {e: st.mean(pts(e, b, g, sel) for g in com) for e in E}
        x = [100 * st.mean((pts(e, a, g, sel) - pts(e, b, g, sel)) / base[e] for e in E) for g in com]
        L.append([f'{NV[a]} − {NV[b]}', t, f'{pm(x)} %', f'{sum(k > 0 for k in x)}/{len(x)}'])
table(['Comparaison', 'Tranche', f'Écart en % ({len(com)} graines communes)', 'Graines positives'], L)

print('\n### Graines déjà vues (1-12) et graines neuves (13 et plus), appliqué − IA\n')
L = []
for e in E:
    for nom, fil in [('1-12', lambda g: g <= 12), ('13 et plus', lambda g: g > 12)]:
        gs = [g for g in G[e] if fil(g)]
        if len(gs) < 2: continue
        for t, sel in TR:
            x = [pts(e, 'APPLIQUE', g, sel) for g in gs]; y = [pts(e, 'IA', g, sel) for g in gs]
            L.append([NOM[e], nom, len(gs), t, pct(x, y), f'{sum(a > b for a, b in zip(x, y))}/{len(gs)}'])
table(['Écurie', 'Graines', 'Nombre', 'Tranche', 'Écart de points', 'Parties mieux'], L)

print('\n## 3. Saison par saison\n')
for e in E:
    print(f'\n### {NOM[e]} ({len(G[e])} graines)\n')
    L = []
    for i in range(N):
        val = {v: [S(e, v, g)[i]['points'] for g in G[e]] for v in V}; r = {v: [S(e, v, g)[i]['rang'] for g in G[e]] for v in V}
        ma, mb = st.mean(val['IA']), st.mean(val['APPLIQUE'])
        corr = st.correlation(val['IA'], val['APPLIQUE']) if len(G[e]) > 2 and len(set(val['IA'])) > 1 and len(set(val['APPLIQUE'])) > 1 else float('nan')
        d = [p - q for p, q in zip(val['APPLIQUE'], val['IA'])]
        L.append([2027 + i] + [f(st.mean(val[v])) for v in V] + [pm(d), pct(val['APPLIQUE'], val['IA']), pm([p - q for p, q in zip(val['ASSISTE'], val['IA'])]), f"{sum(k > 0 for k in d)}/{sum(k < 0 for k in d)}"] + [f(st.mean(r[v]), 2) for v in V] + [pm([p - q for p, q in zip(r['APPLIQUE'], r['IA'])], 2), f(st.stdev(d)), f(corr, 2)])
    table(['Saison', 'Points IA', 'Points assisté', 'Points appliqué', 'Appliqué − IA', 'en %', 'Assisté − IA', 'Mieux / moins bien', 'Place IA', 'Place assisté', 'Place appliqué', 'Place : appliqué − IA', 'Dispersion des écarts (écart-type)', 'Ressemblance IA / appliqué (corrélation)'], L)

print('\n## 4. Tous les autres indicateurs (moyenne par saison sur 10 saisons)\n')
def cles(p):
    lp = sorted(p['pilotes'], key=lambda x: x['rang'])
    return {'points': p['points'], 'rang': p['rang'], 'victoires': p['victoires'], 'podiums': p['podiums'], 'pts_p1': lp[0]['points'],
            'pts_p2': lp[1]['points'] if len(lp) > 1 else 0, 'rg_p1': lp[0]['rang'], 'rg_p2': lp[1]['rang'] if len(lp) > 1 else lp[0]['rang'], 'treso': p['treso']}
LIB = [('points','Points constructeurs',1),('rang','Place constructeurs (petit = mieux)',2),('victoires','Victoires',2),('podiums','Podiums',2),('pts_p1','Points du meilleur pilote',1),('rg_p1','Place du meilleur pilote',2),('pts_p2','Points du second pilote',1),('rg_p2','Place du second pilote',2),('treso','Trésorerie de fin de saison (M€)',1)]
for e in E:
    print(f'\n### {NOM[e]}\n')
    L = []
    for k, l, d in LIB:
        val = {v: [st.mean(cles(s)[k] for s in S(e, v, g)) for g in G[e]] for v in V}
        df = lambda a, b: pm([p - q for p, q in zip(val[a], val[b])], d)
        L.append([l] + [f(st.mean(val[v]), d) for v in V] + [df('APPLIQUE', 'IA'), df('ASSISTE', 'IA'), df('APPLIQUE', 'ASSISTE')])
    val = {v: [S(e, v, g)[-1]['treso'] for g in G[e]] for v in V}
    L.append(['Trésorerie à la fin de la 10e saison (M€)'] + [f(st.mean(val[v])) for v in V] + [pm([p - q for p, q in zip(val[a], val[b])]) for a, b in [('APPLIQUE', 'IA'), ('ASSISTE', 'IA'), ('APPLIQUE', 'ASSISTE')]])
    val = {v: [sum(s['treso'] < 0 for s in S(e, v, g)) for g in G[e]] for v in V}
    L.append(['Saisons finies à découvert (sur 10)'] + [f(st.mean(val[v]), 2) for v in V] + [pm([p - q for p, q in zip(val[a], val[b])], 2) for a, b in [('APPLIQUE', 'IA'), ('ASSISTE', 'IA'), ('APPLIQUE', 'ASSISTE')]])
    table(['Indicateur', 'IA', 'Assisté', 'Appliqué', 'Appliqué − IA', 'Assisté − IA', 'Appliqué − Assisté'], L)

print('\n## 5. Course par course (deux voitures)\n')
L = []
for e in E:
    for v in V:
        C = [c for g in G[e] for c in D[(e, v, g)]['courses'] if c['saison'] < 2027 + N]
        pos = [p for c in C for p in c['positions']]; fin = [p for p in pos if p is not None]
        o = [c['ordres'] for c in C if 'ordres' in c]
        L.append([NOM[e], NV[v], len(C), f(st.mean(c['points'] for c in C), 2), f(st.mean(fin), 2), f(100 * (1 - len(fin) / len(pos))), f(100 * sum(p <= 10 for p in fin) / len(pos)), f(st.mean(o), 2) if o else '—'])
table(['Écurie', 'Direction', 'Courses', 'Points / course', 'Place à l’arrivée', 'Abandons (%)', 'Voitures dans les points (%)', 'Ordres acceptés / course'], L)

print('\n## 6. Renvois du joueur et consignes de pneus\n')
L = []
for e in E:
    for v in V[1:]:
        r = [(g, D[(e, v, g)]['renvoi']) for g in G[e] if D[(e, v, g)]['renvoi']]
        C = [c for g in G[e] for c in D[(e, v, g)]['courses'] if 'niveau' in c]
        L.append([NOM[e], NV[v], f'{len(r)}/{len(G[e])}', ', '.join(f'graine {g} ({d.split("-")[0]})' for g, d in r) or '—', ' / '.join(str(sum(c['niveau'] == n for c in C)) for n in ['conservatrice', 'neutre', 'agressive']) if v == 'APPLIQUE' else '—', len(C)])
table(['Écurie', 'Direction', 'Renvois', 'Détail (année)', 'Consignes conservatrice / neutre / agressive', 'Courses avec joueur'], L)

print('\n## 7. Détail par graine : points cumulés sur 10 saisons\n')
L = []
for e in E:
    for g in G[e]:
        L.append([NOM[e], g] + [pts(e, v, g, range(N)) for v in V] + [f(pts(e, 'APPLIQUE', g, range(N)) - pts(e, 'IA', g, range(N)), 0, True)] + [' / '.join(str(s['points']) for s in S(e, v, g)) for v in V])
table(['Écurie', 'Graine', 'Cumul IA', 'Cumul assisté', 'Cumul appliqué', 'Appliqué − IA', 'IA par saison', 'Assisté par saison', 'Appliqué par saison'], L)

print('\n## 8. Titres de l’écurie suivie : écart apparié (titres constructeurs par partie de 10 saisons)\n')
L = []
for e in E:
    for v in V[1:]:
        for t, sel in TR:
            x = [sum(S(e, v, g)[i]['champion'] == e for i in sel) - sum(S(e, 'IA', g)[i]['champion'] == e for i in sel) for g in G[e]]
            L.append([NOM[e], NV[v], t, sum(S(e, 'IA', g)[i]['champion'] == e for g in G[e] for i in sel), sum(S(e, v, g)[i]['champion'] == e for g in G[e] for i in sel), pm(x, 2)])
table(['Écurie', 'Direction', 'Tranche', 'Titres IA', 'Titres avec joueur', 'Écart par partie'], L)

print('\n## 9. Renvois : seules les saisons terminées avec le joueur encore en poste\n')
print('Attention : ne garder que les saisons sans renvoi trie les parties (les mauvaises disparaissent) ; ce tableau favorise le joueur. Il est donné à côté du tableau complet, pas à sa place.\n')
L = []
for e in E:
    for v in V[1:]:
        for t, sel in TR[:3]:
            a = []; b = []; na = 0
            for g in G[e]:
                k = [i for i in sel if S(e, v, g)[i]['actif']]
                if not k: continue
                na += len(k)
                a.append(st.mean(S(e, v, g)[i]['points'] for i in k)); b.append(st.mean(S(e, 'IA', g)[i]['points'] for i in k))
            L.append([NOM[e], NV[v], t, f'{na}/{len(G[e]) * len(sel)}', f(st.mean(b)), f(st.mean(a)), pm([x - y for x, y in zip(a, b)]), pct(a, b)])
table(['Écurie', 'Direction', 'Tranche', 'Saisons avec joueur', 'Points IA (mêmes saisons)', 'Points avec joueur', 'Écart par saison', 'en %'], L)
