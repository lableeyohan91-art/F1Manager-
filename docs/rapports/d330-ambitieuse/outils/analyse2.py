import json, sys, glob, os, statistics as st
# usage : analyse2.py <dossier référence> <dossier variante>... (noms = derniers segments)
EQ = {'eq_audi': 'Audy', 'eq_alpine': 'Alpine', 'eq_haas': 'Haas'}
m = lambda v: st.mean(v) if v else float('nan')

def charge(R):
    d = {}
    for f in glob.glob(R + '/*.json'):
        if os.path.getsize(f) == 0: continue
        x = json.load(open(f)); d[(x['ecurie'], x['mode'], x['graine'])] = x
    return d

def pts(x): return sum(s['points'] for s in x['saisons'])

def stats(d, mo):
    xs = [x for (e, mo_, g), x in d.items() if mo_ == mo]
    pr = [p for x in xs for p in x['projets'] if p['base'] is not None and p['cible'] is not None and p['cible'] - p['base'] > 0.3]
    amb = [p for x in xs for p in x['projets'] if p['ambitieux']]
    reu = [p for p in amb if p.get('reussi')]
    q = [(p['efficacite'] - p['base']) / (p['cible'] - p['base']) for p in pr]
    ind = m([x['saisons'][-1]['indice'] for x in xs])
    rg = m([m([s['rang'] for s in x['saisons']]) for x in xs])
    return dict(amb=len(amb) / max(1, sum(len(x['projets']) for x in xs)), reu=len(reu) / max(1, len(amb)), q1=sum(1 for v in q if v > 1) / max(1, len(q)), ind=ind, rg=rg)

dossiers = sys.argv[1:]
D = {os.path.basename(r.rstrip('/')): charge(r) for r in dossiers}
ref = os.path.basename(dossiers[0].rstrip('/'))
G = sorted({k[2] for k in D[ref]})

print("## Toujours ambitieux contre IA, par variante (points cumulés sur 10 saisons, graines appariées)\n")
print("| Variante | Audy | Alpine | Haas | Ensemble | Parties où toujours < IA |")
print("|---|---|---|---|---|---|")
for v, d in D.items():
    cel = []; T = I = 0; sous = n = 0
    for eq in EQ:
        gs = [g for g in G if (eq, 'toujours', g) in d and (eq, 'ia', g) in d]
        t = sum(pts(d[(eq, 'toujours', g)]) for g in gs); i = sum(pts(d[(eq, 'ia', g)]) for g in gs)
        T += t; I += i
        sous += sum(1 for g in gs if pts(d[(eq, 'toujours', g)]) < pts(d[(eq, 'ia', g)])); n += len(gs)
        cel.append(f"{(t/i-1)*100:+.0f} %")
    print(f"| {v} | {' | '.join(cel)} | **{(T/I-1)*100:+.0f} %** | {sous}/{n} |")

print(f"\n## Effet de la variante sur chaque mode, par rapport à la référence ({ref})\n")
print("Points cumulés de l'écurie suivie, variante / référence, mêmes graines.\n")
print("| Variante | Mode | Audy | Alpine | Haas | Ensemble |")
print("|---|---|---|---|---|---|")
for v, d in D.items():
    if v == ref: continue
    for mo in ['ia', 'toujours']:
        cel = []; A = B = 0
        for eq in EQ:
            gs = [g for g in G if (eq, mo, g) in d and (eq, mo, g) in D[ref]]
            a = sum(pts(d[(eq, mo, g)]) for g in gs); b = sum(pts(D[ref][(eq, mo, g)]) for g in gs)
            A += a; B += b; cel.append(f"{(a/b-1)*100:+.0f} %")
        print(f"| {v} | {mo} | {' | '.join(cel)} | {(A/B-1)*100:+.0f} % |")

print("\n## Indicateurs détaillés\n")
print("| Variante | Mode | Points/saison (moy. 3 écuries) | Rang moyen | Indice voiture final | Part ambitieuse | Paris réussis | Pièces au-delà de la cible |")
print("|---|---|---|---|---|---|---|---|")
for v, d in D.items():
    for mo in ['ia', 'toujours']:
        xs = [x for (e, mo_, g), x in d.items() if mo_ == mo]
        s = stats(d, mo)
        print(f"| {v} | {mo} | {m([pts(x)/len(x['saisons']) for x in xs]):.0f} | {s['rg']:.1f} | {s['ind']:.2f} | {s['amb']*100:.0f} % | {s['reu']*100:.0f} % | {s['q1']*100:.0f} % |")
