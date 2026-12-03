"""Analyse des files « joueur » (joueur-contre-ia) et « style » (styles-muret) : points par saison, rang, courses à 0 point."""
import json, glob, sys, statistics as st, re

d = sys.argv[1]
print("\n### Joueur contre IA (3 saisons × 10 graines)\n")
print("| Écurie | Variante | Pts/saison | Rang moyen | Courses à 0 pt % | Victoires/saison | Podiums/saison |")
print("|---|---|---|---|---|---|---|")
for f in sorted(glob.glob(f"{d}/joueur-*.json")):
    try: data = json.load(open(f))
    except Exception: print("|", f, "| ERREUR |"); continue
    m = re.match(r".*joueur-(eq_\w+)-(\w+)\.json", f)
    sa = [s for g in data for s in g['saisons']]
    cs = [c for g in data for c in g['courses']]
    if not sa: continue
    print(f"| {m.group(1)} | {m.group(2)} | {st.mean(s['points'] for s in sa):.1f} | {st.mean(s['rang'] for s in sa):.2f} | "
          f"{100*sum(1 for c in cs if c['points']==0)/max(1,len(cs)):.0f} | {st.mean(s['victoires'] for s in sa):.2f} | {st.mean(s['podiums'] for s in sa):.2f} |")
print("\n### Styles du muret de l'IA (3 saisons × 10 graines)\n")
print("| Écurie | Style | Pts/saison | Rang moyen | σ points/course | Courses à 0 pt % |")
print("|---|---|---|---|---|---|")
for f in sorted(glob.glob(f"{d}/style-*.json")):
    try: data = json.load(open(f))
    except Exception: print("|", f, "| ERREUR |"); continue
    m = re.match(r".*style-(eq_\w+)-(\w+)\.json", f)
    sa = [s for g in data for s in g['saisons']]
    c = [x for s in sa for x in s['courses']]
    if not sa: continue
    print(f"| {m.group(1)} | {m.group(2)} | {st.mean(s['points'] for s in sa):.1f} | {st.mean(s['rang'] for s in sa):.2f} | {st.pstdev(c):.1f} | {100*sum(1 for x in c if x==0)/len(c):.0f} |")
