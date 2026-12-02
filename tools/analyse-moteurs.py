# D-253 — analyse de tools/mesure-moteurs.mts : sans (moteur.reforme=0) contre avec (=1), mêmes graines.
# Usage : python3 tools/analyse-moteurs.py sans1.json,sans2.json avec1.json,avec2.json
import json, statistics as st, sys
def charge(fs):
    d = []
    for f in fs.split(','): d += json.load(open(f))
    return d
NOMS = {'mot_mercedes': 'Mercédès', 'mot_ferrari': 'Ferrary', 'mot_rbford': 'Red Bull', 'mot_audi': 'Audy', 'mot_honda': 'Honda'}
def ind(d):
    r = {}
    ecarts = {k: [] for k in (5, 10, 15, 20)}; ecart_tout = []
    meilleurs = []; champions = []; reformes = 0; changeTete = 0; sauts = []
    niv = {m: {k: [] for k in (5, 10, 20)} for m in NOMS}
    places = {}; treso = {}
    for g in d:
        tetes = set(); champs = set(); prevTete = None
        for k, s in enumerate(g['saisons'], 1):
            v = s['motoristes']; e = max(v.values()) - min(v.values()); ecart_tout.append(e)
            if k in ecarts: ecarts[k].append(e)
            for m in NOMS:
                if k in niv[m]: niv[m][k].append(v[m])
            tete = max(v, key=v.get); tetes.add(tete)
            if s['classementPrecedent']:
                champs.add(s['classementPrecedent'][0])
                for i, ec in enumerate(s['classementPrecedent'], 1): places.setdefault(ec, []).append(i)
            for ec, t in s['tresorerie'].items():
                if k == len(g['saisons']): treso.setdefault(ec, []).append(t)
        meilleurs.append(len(tetes)); champions.append(len(champs))
        vus = set()
        for s in g['saisons']:
            for ev in s['evenements']:
                if ev['type'] != 'moteur.reforme': continue
                cle = (ev['contexte'].get('reglement') or ev['contexte'].get('generation'), ev['acteurs'][0])
                if cle in vus: continue
                vus.add(cle); sauts.append(ev['contexte']['apres'] - ev['contexte']['avant'])
        regs = set(x[0] for x in vus); reformes += len(regs)
        # tête du moteur avant / après chaque réforme moteur
        for reg in regs:
            av = {a: None for a in NOMS}; ap = {}
            for s in g['saisons']:
                for ev in s['evenements']:
                    if ev['type'] == 'moteur.reforme' and (ev['contexte'].get('reglement') or ev['contexte'].get('generation')) == reg: av[ev['acteurs'][0]] = ev['contexte']['avant']; ap[ev['acteurs'][0]] = ev['contexte']['apres']
            if ap and max(av, key=lambda x: av[x] or 0) != max(ap, key=ap.get): changeTete += 1
    n = len(d)
    r['Parties × saisons'] = f"{n} × {len(d[0]['saisons'])}"
    for k in (5, 10, 15, 20): r[f'Écart moteur 1er–dernier, saison {k} (points)'] = st.mean(ecarts[k])
    r['Écart moteur moyen sur toutes les saisons'] = st.mean(ecart_tout)
    r['Motoristes différents en tête du classement moteur / partie'] = st.mean(meilleurs)
    r['Réformes moteur / partie'] = reformes / n
    r['Réformes où le meilleur moteur change'] = changeTete / max(1, reformes)
    r['Saut de niveau moyen à une réforme (valeur absolue)'] = st.mean(abs(x) for x in sauts) if sauts else 0
    r['Plus grand saut (points)'] = max((abs(x) for x in sauts), default=0)
    # D-255 : écart entre le meilleur moteur et la moyenne, selon l'année de la génération (1 = première saison du nouveau moteur).
    parAn = {}
    for g in d:
        debuts = sorted(set(ev['annee'] for s in g['saisons'] for ev in s['evenements'] if ev['type'] == 'moteur.reforme'))
        for s in g['saisons']:
            avant = [x for x in debuts if x <= s['annee']]
            if not avant: continue
            k = s['annee'] - avant[-1] + 1
            v = list(s['motoristes'].values())
            parAn.setdefault(min(k, 6), []).append(max(v) - sum(v) / len(v))
    for k in sorted(parAn): r[f"Avance du meilleur moteur sur la moyenne, année {k}{'+' if k == 6 else ''} de la génération"] = st.mean(parAn[k])
    # D-256 : points forts différents parmi les 5 moteurs à chaque génération.
    pf = {}
    for g in d:
        for s in g['saisons']:
            for ev in s['evenements']:
                pr = ev['contexte'].get('profil') if ev['type'] == 'moteur.reforme' else None
                if pr: pf.setdefault((g['graine'], ev['contexte']['generation']), {})[ev['acteurs'][0]] = max(pr, key=pr.get)
    if pf: r['Points forts différents parmi les 5 moteurs, par génération'] = st.mean(len(set(x.values())) for x in pf.values())
    for m, nom in NOMS.items(): r[f'Niveau {nom} saisons 5 / 10 / 20'] = ' / '.join(f'{st.mean(niv[m][k]):.1f}' for k in (5, 10, 20))
    r['Champions constructeurs différents / partie'] = st.mean(champions)
    for ec in ['eq_mercedes', 'eq_ferrari', 'eq_redbull', 'eq_audi', 'eq_mclaren', 'eq_aston', 'eq_haas', 'eq_cadillac', 'eq_williams', 'eq_alpine', 'eq_racingbulls']:
        r[f'Place moyenne {ec}'] = st.mean(places[ec]) if ec in places else 0
    for ec in sorted(treso): r[f'Trésorerie finale {ec} (M€)'] = st.mean(treso[ec])
    dettes = [g['saisons'][-1].get('dettes', {}) for g in d]
    r['Écuries endettées en fin de partie (dette > 0) / partie'] = st.mean(sum(1 for v in x.values() if v > 0) for x in dettes)
    chg = [ev for g in d for s in g['saisons'] for ev in s['evenements'] if ev['type'] == 'moteur.fournisseur']
    vus = {(json.dumps(ev['acteurs']), ev['contexte'].get('generation')): ev for ev in chg}
    r['Changements de motoriste / partie'] = sum(1 for ev in vus.values() if ev['contexte']['avant'] != ev['contexte']['apres']) / n
    r['Fournitures obligatoires / partie'] = sum(1 for ev in vus.values() if ev['contexte'].get('obligatoire')) / n
    return r
a, b = ind(charge(sys.argv[1])), ind(charge(sys.argv[2]))
print('| Indicateur | Sans la règle | Avec D-253 |\n|---|---|---|')
f = lambda x: x if isinstance(x, str) else f'{x:.2f}'.replace('.', ',')
for k in list(a) + [x for x in b if x not in a]: print(f'| {k} | {f(a[k]) if k in a else "—"} | {f(b[k]) if k in b else "—"} |')
