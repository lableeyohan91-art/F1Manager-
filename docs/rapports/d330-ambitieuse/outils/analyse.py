import json, sys, glob, os, statistics as st
R = sys.argv[1]
EQ = {'eq_audi': 'Audy', 'eq_alpine': 'Alpine', 'eq_haas': 'Haas'}
MODES = ['jamais', 'ia', 'toujours']
d = {}
for f in glob.glob(R + '/*.json'):
    if os.path.getsize(f) == 0: continue
    x = json.load(open(f)); d[(x['ecurie'], x['mode'], x['graine'])] = x
G = sorted({k[2] for k in d})
m = lambda v: st.mean(v) if v else float('nan')

print(f"## Résultats par écurie ({len(G)} graines × 10 saisons)\n")
print("| Écurie | Mode | Points/saison | Rang moyen | Rang meilleur/pire (moy. des graines) | Indice voiture final | Part ambitieuse | Paris réussis |")
print("|---|---|---|---|---|---|---|---|")
for eq, nom in EQ.items():
    for mo in MODES:
        xs = [d[(eq, mo, g)] for g in G if (eq, mo, g) in d]
        pts = m([sum(s['points'] for s in x['saisons']) / len(x['saisons']) for x in xs])
        rg = m([m([s['rang'] for s in x['saisons']]) for x in xs])
        rmin = m([min(s['rang'] for s in x['saisons']) for x in xs])
        ind = m([x['saisons'][-1]['indice'] for x in xs])
        pr = [p for x in xs for p in x['projets']]
        amb = [p for p in pr if p['ambitieux']]
        reu = [p for p in amb if p.get('reussi')]
        print(f"| {nom} | {mo} | {pts:.0f} | {rg:.1f} | {rmin:.1f} | {ind:.2f} | {len(amb)/max(1,len(pr))*100:.0f} % | {len(reu)}/{len(amb)} |")

print("\n## Comparaisons appariées (points sur 10 saisons)\n")
print("| Écurie | toujours / jamais | toujours / IA | IA / jamais | Parties où toujours < IA |")
print("|---|---|---|---|---|")
tot = {mo: 0 for mo in MODES}
for eq, nom in EQ.items():
    P = {mo: {g: sum(s['points'] for s in d[(eq, mo, g)]['saisons']) for g in G if (eq, mo, g) in d} for mo in MODES}
    gs = sorted(set(P['jamais']) & set(P['ia']) & set(P['toujours']))
    s = {mo: sum(P[mo][g] for g in gs) for mo in MODES}
    for mo in MODES: tot[mo] += s[mo]
    sous = sum(1 for g in gs if P['toujours'][g] < P['ia'][g])
    print(f"| {nom} | {(s['toujours']/s['jamais']-1)*100:+.0f} % | {(s['toujours']/s['ia']-1)*100:+.0f} % | {(s['ia']/s['jamais']-1)*100:+.0f} % | {sous}/{len(gs)} |")
print(f"| **Ensemble** | {(tot['toujours']/tot['jamais']-1)*100:+.0f} % | {(tot['toujours']/tot['ia']-1)*100:+.0f} % | {(tot['ia']/tot['jamais']-1)*100:+.0f} % | |")

# Projet par projet : part de l'écart comblée (gain / (cible - base)), dépassement de la cible
print("\n## Projet par projet (toutes écuries, tous modes)\n")
print("q = (efficacité obtenue − efficacité montée au lancement) / (cible au lancement − efficacité montée). q > 1 : la pièce dépasse la cible (la frontière visée).\n")
print("| Projets | Nombre | q moyen | q médian | Part avec q > 1 | Gain moyen (points d'efficacité) | Jours moyens | Gain par 100 jours | Coût conception moyen (M€) | Gain par M€ |")
print("|---|---|---|---|---|---|---|---|---|---|")
pr = [p for x in d.values() for p in x['projets'] if p['base'] is not None and p['cible'] is not None and p['cible'] - p['base'] > 0.3]
groupes = [('Normales', [p for p in pr if not p['ambitieux']]),
           ('Ambitieuses réussies', [p for p in pr if p['ambitieux'] and p.get('reussi')]),
           ('Ambitieuses déçues', [p for p in pr if p['ambitieux'] and not p.get('reussi')]),
           ('Ambitieuses (toutes)', [p for p in pr if p['ambitieux']])]
for nom, ps in groupes:
    q = [(p['efficacite'] - p['base']) / (p['cible'] - p['base']) for p in ps]
    g = [p['efficacite'] - p['base'] for p in ps]
    j = [p['jours'] for p in ps]; c = [p['cout'] for p in ps]
    print(f"| {nom} | {len(ps)} | {m(q):.2f} | {st.median(q):.2f} | {sum(1 for v in q if v > 1)/len(q)*100:.0f} % | {m(g):.2f} | {m(j):.0f} | {m(g)/m(j)*100:.2f} | {m(c):.2f} | {m(g)/m(c):.2f} |")

# Par âge du règlement (année) : ambitieuses vs normales, gain par 100 jours
print("\n## Gain par 100 jours de conception, selon l'année\n")
print("| Année | Normales | Ambitieuses | Rapport ambitieuse / normale |")
print("|---|---|---|---|")
for a in range(2027, 2037):
    n = [p for p in pr if p['annee'] == a and not p['ambitieux']]
    b = [p for p in pr if p['annee'] == a and p['ambitieux']]
    if not n or not b: continue
    gn = m([p['efficacite'] - p['base'] for p in n]) / m([p['jours'] for p in n]) * 100
    gb = m([p['efficacite'] - p['base'] for p in b]) / m([p['jours'] for p in b]) * 100
    print(f"| {a} | {gn:.2f} | {gb:.2f} | {gb/gn:.2f} |")

# Dépassement de frontière par mode : efficacité des pièces au-dessus de la cible
print("\n## Pièces qui dépassent la cible, par mode\n")
print("| Mode | Projets | Part q > 1 | Dépassement moyen quand q > 1 (points au-dessus de la cible) |")
print("|---|---|---|---|")
for mo in MODES:
    ps = [p for (e_, mo_, g), x in d.items() if mo_ == mo for p in x['projets'] if p['base'] is not None and p['cible'] is not None and p['cible'] - p['base'] > 0.3]
    q = [(p['efficacite'] - p['base']) / (p['cible'] - p['base']) for p in ps]
    dep = [p['efficacite'] - p['cible'] for p in ps if p['efficacite'] > p['cible']]
    print(f"| {mo} | {len(ps)} | {sum(1 for v in q if v > 1)/len(q)*100:.0f} % | {m(dep):.2f} |")
