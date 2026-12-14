import json, sys, os, statistics as st
J = sys.argv[1]
EQ = ['eq_alpine', 'eq_audi', 'eq_haas']
NOMS = {'eq_alpine': 'Alpine', 'eq_audi': 'Audy', 'eq_haas': 'Haas'}

def charge(p):
    return json.load(open(p))

def par_graine(runs):
    out = {}
    for r in runs:
        s = r['saisons']
        out[r['graine']] = dict(
            pts=sum(x['points'] for x in s), rang=st.mean(x['rang'] for x in s),
            pod=sum(x['podiums'] for x in s), vic=sum(x['victoires'] for x in s),
            treso=s[-1]['treso'], rangs=[x['rang'] for x in s], ptsS=[x['points'] for x in s])
    return out

def m(v): return st.mean(v) if v else float('nan')
def sd(v): return st.stdev(v) if len(v) > 1 else 0.0

def compare(a, b, graines):
    """a, b : dict graine -> mesures ; renvoie un résumé de a par rapport à b."""
    pa = [a[g]['pts'] for g in graines]; pb = [b[g]['pts'] for g in graines]
    diff = [x - y for x, y in zip(pa, pb)]
    sous = sum(1 for d in diff if d < 0)
    pct = (sum(pa) / sum(pb) - 1) * 100 if sum(pb) else float('nan')
    n = len(graines); ns = len(a[graines[0]]['ptsS'])
    return dict(pct=pct, pa=m(pa) / ns, pb=m(pb) / ns, dpts=m(diff) / ns, dsd=sd([d / ns for d in diff]),
                ra=m([a[g]['rang'] for g in graines]), rb=m([b[g]['rang'] for g in graines]),
                poda=m([a[g]['pod'] for g in graines]) / ns, podb=m([b[g]['pod'] for g in graines]) / ns,
                vica=m([a[g]['vic'] for g in graines]) / ns, vicb=m([b[g]['vic'] for g in graines]) / ns,
                ta=m([a[g]['treso'] for g in graines]), tb=m([b[g]['treso'] for g in graines]),
                sous=sous, n=n)

def ligne(nom, c):
    return (f"| {nom} | {c['pct']:+.0f} % | {c['pa']:.1f} / {c['pb']:.1f} | {c['dpts']:+.1f} ± {c['dsd']:.1f} | "
            f"{c['ra']:.1f} / {c['rb']:.1f} | {c['poda']:.2f} / {c['podb']:.2f} | {c['vica']:.2f} / {c['vicb']:.2f} | "
            f"{c['ta']:.0f} / {c['tb']:.0f} | {c['sous']}/{c['n']} |")

ENTETE = ("| Écurie | Points (écart relatif) | Points/saison (A / B) | Écart points/saison (moy. ± é.-t.) | "
          "Rang moyen (A / B) | Podiums/saison | Victoires/saison | Trésorerie finale M (A / B) | Parties où A < B |\n"
          "|---|---|---|---|---|---|---|---|---|")

labo = {eq: {v: par_graine(charge(f"{J}/labo/{eq}-{v}.json")) for v in
             ['IA0', 'EX1', 'IA05', 'EX05', 'IA025', 'EX025', 'SANS']} for eq in EQ}
att = {eq: par_graine([r for g in range(1, 7) for r in charge(f"{J}/att/{eq}-ATTENTIF-g{g}.json")]) for eq in EQ}

def bloc(titre, a_de, b_de, graines_de):
    print(f"\n### {titre}\n\n{ENTETE}")
    tot_a = tot_b = 0
    for eq in EQ:
        a, b = a_de(eq), b_de(eq); gs = graines_de(a, b)
        c = compare(a, b, gs); print(ligne(NOMS[eq], c))
        tot_a += sum(a[g]['pts'] for g in gs); tot_b += sum(b[g]['pts'] for g in gs)
    print(f"| **Ensemble** | {(tot_a / tot_b - 1) * 100:+.0f} % | | | | | | | |")

commun = lambda a, b: sorted(set(a) & set(b))
bloc("Joueur attentif (A) contre IA (B), graines 1 à 6", lambda e: att[e], lambda e: labo[e]['IA0'], commun)
bloc("Exemption seule, erreurs normales : EX1 (A) contre IA0 (B), 12 graines", lambda e: labo[e]['EX1'], lambda e: labo[e]['IA0'], commun)
bloc("Exemption, erreurs ×0,5 : EX05 (A) contre IA05 (B)", lambda e: labo[e]['EX05'], lambda e: labo[e]['IA05'], commun)
bloc("Exemption, erreurs ×0,25 : EX025 (A) contre IA025 (B)", lambda e: labo[e]['EX025'], lambda e: labo[e]['IA025'], commun)
bloc("Grille sans erreurs pour personne : SANS (A) contre IA0 (B)", lambda e: labo[e]['SANS'], lambda e: labo[e]['IA0'], commun)
bloc("Joueur attentif (A) contre exemption seule EX1 (B), graines 1 à 6", lambda e: att[e], lambda e: labo[e]['EX1'], commun)
bloc("Erreurs ×0,5 pour tous, non exempté : IA05 (A) contre IA0 (B)", lambda e: labo[e]['IA05'], lambda e: labo[e]['IA0'], commun)

# Détail par graine du joueur attentif
print("\n### Détail par graine (points sur 4 saisons) : attentif / IA / exempté\n")
print("| Écurie | " + " | ".join(f"g{g}" for g in range(1, 7)) + " |\n|---|" + "---|" * 6)
for eq in EQ:
    print(f"| {NOMS[eq]} | " + " | ".join(
        f"{att[eq][g]['pts']} / {labo[eq]['IA0'][g]['pts']} / {labo[eq]['EX1'][g]['pts']}" for g in range(1, 7)) + " |")

# Comportement du joueur attentif
print("\n### Activité du joueur attentif (moyenne par partie)\n")
for eq in EQ:
    rs = [r for g in range(1, 7) for r in charge(f"{J}/att/{eq}-ATTENTIF-g{g}.json")]
    print(f"- {NOMS[eq]} : ordres/course {m([r['ordresParCourse'] for r in rs]):.2f}, propositions personnel {m([r['propositionsPersonnel'] for r in rs]):.1f}, "
          f"cartes vues {m([r['cartesVues'] for r in rs]):.1f}, changées {m([r['cartesChangees'] for r in rs]):.1f}")
