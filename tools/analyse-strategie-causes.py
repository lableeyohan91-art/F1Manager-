"""
Analyse des relevés de tools/strategie-causes.mts (diagnostic D-284/D-285, suite, 21/12/2026).
Lit une ou plusieurs sorties NDJSON et écrit un résumé JSON (données du rapport docs/rapports/yas-enquete/rapport-suite.md).
Usage : python3 tools/analyse-strategie-causes.py sortie.json entree1.ndjson [entree2.ndjson ...]
Écrit aussi, à côté de `sortie.json`, `paires.json` : une ligne par pilote et par graine (écart prévu, écart réel, décomposition, corrections).
Toutes les durées sont en secondes ; « ± » = erreur type de la moyenne (écart type / √n).
Corrections testées HORS DU JEU (recalcul de la prévision du stratège, sans rejouer les courses) :
  C1 : falaise attendue avec la vie tirée au hasard (même loi que le jeu : vie × max(0,7 ; 1 + N(0 ; 0,1))) ;
  C2 : usure en plus derrière une autre voiture (+35 % d'usure les tours passés dans l'air perturbé), part de ces tours mesurée par circuit ;
  C3 : coût en piste d'un arrêt mesuré par circuit (validation croisée : calé sur les graines paires, testé sur les impaires, et l'inverse).
"""
import json, math, sys
from collections import defaultdict

sortie, entrees = sys.argv[1], sys.argv[2:]

# Constantes du jeu (src/engine/balance/course.ts), recopiées pour les corrections C1-C2 calculées hors du jeu.
COMPOSES = {'tendre': (0, 0.14, 14, [0.35, 0.1]), 'moyen': (0.6, 0.08, 24, [0.6, 0.2]), 'dur': (1.1, 0.045, 36, [0.9, 0.35, 0.1])}
FALAISE, FVIEMIN, ALEA_VIE, VIE_MIN, SUIVI = 0.4, 0.3, 0.1, 0.7, 0.35


def mse(xs):
    n = len(xs)
    if n == 0:
        return None
    m = sum(xs) / n
    if n < 2:
        return {'moy': round(m, 2), 'et': None, 'n': n}
    v = sum((x - m) ** 2 for x in xs) / (n - 1)
    return {'moy': round(m, 2), 'et': round(math.sqrt(v / n), 2), 'n': n}


def cout_relais(c, l, f, u0, mult_usure=1.0, decal_vie=0.0):
    """coutRelaisDepuis du jeu (en % du tour) ; mult_usure : usure accélérée ; decal_vie : vie (tours) décalée."""
    ecart, usure, vie, chauffe = COMPOSES[c]
    fu = f * mult_usure
    us = usure * fu * (l * u0 + l * (l - 1) / 2)
    vie_t = vie / math.sqrt(max(FVIEMIN, f)) + decal_vie
    # usure accélérée : la falaise arrive plus tôt (tours-équivalents cumulés plus vite)
    vie_t = vie_t / mult_usure
    au = max(0.0, l - max(0.0, vie_t - u0))
    return ecart * l + us + FALAISE * au * (au + 1) / 2 + sum(chauffe[:l])


# Loi de la vie réelle (fraction de la vie nominale) : max(0,7 ; 1 + N(0 ; 0,1)), quadrature simple.
QUAD = []
for i in range(-40, 41):
    z = i / 10
    w = math.exp(-z * z / 2)
    QUAD.append((max(VIE_MIN, 1 + ALEA_VIE * z), w))
SW = sum(w for _, w in QUAD)


def falaise_attendue(c, l, f, u0):
    """Surcoût moyen de falaise (%·tour) dû au hasard de la vie, par rapport au calcul à vie fixe (C1)."""
    ecart, usure, vie, chauffe = COMPOSES[c]
    v0 = vie / math.sqrt(max(FVIEMIN, f))
    det = max(0.0, l - max(0.0, v0 - u0))
    det = FALAISE * det * (det + 1) / 2
    e = 0.0
    for k, w in QUAD:
        a = max(0.0, l - max(0.0, v0 * k - u0))
        e += w * FALAISE * a * (a + 1) / 2
    return e / SW - det


# Perte dans l'air perturbé par circuit (s/tour) : PISTE.airPerturbeS × rapides / 3 (index.ts), d'après data/grille-2026/circuits.csv.
AIR = {}
for i, l in enumerate(open('data/grille-2026/circuits.csv', encoding='utf8')):
    c = l.rstrip('\n').split(';')
    if i == 0:
        col = c.index('rapides')
        continue
    AIR[c[0]] = round(0.4 * float(c[col]) / 3, 3)

def corr(plan, fEst, qa, T):
    c1 = c2 = 0.0
    u = 0.0  # trains neufs supposés (approximation : la plupart des relais de course partent sur un train neuf)
    for c, l in zip(plan['composes'], plan['relais']):
        c1 += falaise_attendue(c, l, fEst, u)
        c2 += cout_relais(c, l, fEst, u, 1 + SUIVI * qa) - cout_relais(c, l, fEst, u)
    return c1 * T / 100, c2 * T / 100


lignes = []
for fn in entrees:
    for l in open(fn):
        l = l.strip()
        if l:
            lignes.append(json.loads(l))

par_circ = defaultdict(list)
for d in lignes:
    par_circ[d['circuit']].append(d)

COMPS = ['dev', 'est', 'mod', 'temp', 'usureTrafic', 'vie', 'arrets', 'trafic', 'depart', 'autre', 'alea']
res = {'circuits': {}, 'global': {}}
toutes_paires = []
tous_relais = []
tous_arrets = []
toutes_bases = []

for circ, ds in sorted(par_circ.items()):
    cas = defaultdict(int)
    for d in ds:
        cas[d['cas']] += 1
    calmes = [d for d in ds if d['cas'] == 'calme']
    T = calmes[0]['tempsS'] if calmes else None
    fac = calmes[0]['facilite'] if calmes else None
    # ---------- (1) relais de toutes les voitures, course de référence
    relais = []
    air_tours = [0, 0]
    for d in calmes:
        for pid, v in d['base']['voitures'].items():
            toutes_bases.append({'circuit': circ, 'graine': d['graine'], 'decisions': v['decisions'], 'dev': v['deviationModeleS'], 'devPiste': v['deviationPisteS'],
                                 'arretsPlan': v['arretsPlan'], 'arretsReels': v['arretsReels'], 'enCourse': v['enCourse']})
            if not v['enCourse']:
                continue
            for r in v['relais']:
                r2 = dict(r, circuit=circ, fEst=v['fEst'], fReel=v['fReel'])
                relais.append(r2)
                air_tours[0] += r['toursAir']
                air_tours[1] += r['l']
    tous_relais += relais
    q_air = air_tours[0] / air_tours[1] if air_tours[1] else 0
    # ---------- (2) arrêts de toutes les voitures
    arrets = [dict(a, circuit=circ) for d in calmes for a in d['base']['arrets']]
    tous_arrets += arrets
    # ---------- paires 1 arrêt / 2 arrêts
    paires = []
    for d in calmes:
        for e in d['etudes']:
            if e['casRejeu'] != 'calme':
                continue
            r1, r2 = e['reel']['m1'], e['reel']['m2']
            if not (r1['enCourse'] and r2['enCourse']):
                continue
            p1, p2 = e['prevu']['m1'], e['prevu']['m2']
            def parts(r, p):
                pe = sum(x['predEstS'] for x in r['relais'])
                prl = sum(x['predReelS'] for x in r['relais'])
                c = r['comps']
                return {'dev': pe - p['pneus'], 'est': prl - pe, 'mod': c['p2'] - prl, 'temp': c['p3'] - c['p2'], 'usureTrafic': c['p4'] - c['p3'], 'vie': c['pneus'] - c['p4'],
                        'arrets': c['arrets'] - p['arrets'], 'trafic': c['air'] + c['block'] - p['piste'], 'depart': c['depart'] - p['envol'], 'autre': c['autre'], 'alea': c['alea']}
            a1, a2 = parts(r1, p1), parts(r2, p2)
            dpart = {k: a2[k] - a1[k] for k in COMPS}
            pred = p2['total'] - p1['total']
            reel = r2['temps'] - r1['temps']
            err = reel - pred
            assert abs(sum(dpart.values()) - err) < 1e-3 * max(1, abs(err)) + 0.05, (circ, d['graine'], sum(dpart.values()), err)
            # Corrections hors jeu (C1, C2) sur la prévision de chaque plan.
            fE = d['base']['voitures'][e['pilote']]['fEst']
            c1a, c2a = corr(e['plans']['m1'], fE, q_air, T)
            c1b, c2b = corr(e['plans']['m2'], fE, q_air, T)
            paires.append({'circuit': circ, 'graine': d['graine'], 'ecurie': e['ecurie'], 'pilote': e['pilote'], 'grille': e['grille'], 'pred': pred, 'reel': reel, 'err': err,
                           'places': r2['place'] - r1['place'], 'parts': dpart, 'c1': c1b - c1a, 'c2': c2b - c2a, 'fE': fE, 'plans': e['plans'],
                           'air12': [[sum(x['toursAir'] for x in r['relais']), sum(x['l'] for x in r['relais'])] for r in (r1, r2)],
                           'air': r2['comps']['air'] - r1['comps']['air'], 'block': r2['comps']['block'] - r1['comps']['block'],
                           'arretsExec': [len(r1['exec']['relais']) - 1, len(r2['exec']['relais']) - 1],
                           'traficReel': (r2['comps']['air'] + r2['comps']['block']) - (r1['comps']['air'] + r1['comps']['block']), 'traficPrevu': p2['piste'] - p1['piste'],
                           'arretsSupp': len(r2['exec']['relais']) - len(r1['exec']['relais']), 'choix': len(e['choix']['relais']) - 1,
                           'avances': [sum(1 for a, b in zip(r['arretsPlan'], r['arretsReels']) if b < a) for r in (r1, r2)]})
    toutes_paires += paires
    # C2b : comme C2, avec la part de tours dans l'air perturbé mesurée pour chaque plan (1 arrêt, 2 arrêts) sur ce circuit (validation
    # croisée par parité de graine) : un plan à deux arrêts passe plus de tours derrière d'autres voitures.
    for p in paires:
        autres = [x for x in paires if x['graine'] % 2 != p['graine'] % 2]
        if not autres:
            p['c2b'] = 0.0
            continue
        q1 = sum(x['air12'][0][0] for x in autres) / sum(x['air12'][0][1] for x in autres)
        q2 = sum(x['air12'][1][0] for x in autres) / sum(x['air12'][1][1] for x in autres)
        p['q12'] = [q1, q2]
        p['c2b'] = corr(p['plans']['m2'], p['fE'], q2, T)[1] - corr(p['plans']['m1'], p['fE'], q1, T)[1]
    # C3 : coût en piste d'un arrêt de plus, mesuré par circuit (validation croisée par parité de graine).
    for p in paires:
        autres = [x for x in paires if x['graine'] % 2 != p['graine'] % 2]
        p['c3'] = (sum(x['traficReel'] for x in autres) / len(autres) - p['traficPrevu']) if autres else 0.0
    # ---------- résumé circuit
    def m(f, xs):
        return mse([f(x) for x in xs])
    rc = {
        'cas': dict(cas), 'tempsTourS': T, 'facilite': fac, 'forfaitArretS': round(8 * (1 - fac), 2) if fac is not None else None, 'partToursAirPerturbe': round(q_air, 3),
        'paires': len(paires),
        'ecartPrevu': m(lambda x: x['pred'], paires), 'ecartReel': m(lambda x: x['reel'], paires), 'erreur': m(lambda x: x['err'], paires),
        'places2moins1': m(lambda x: x['places'], paires),
        'decomposition': {k: m(lambda x, k=k: x['parts'][k], paires) for k in COMPS},
        'traficArretSuppReel': m(lambda x: x['traficReel'], paires), 'traficArretSuppPrevu': m(lambda x: x['traficPrevu'], paires),
        'apresC1': m(lambda x: x['err'] - x['c1'], paires), 'apresC1C2': m(lambda x: x['err'] - x['c1'] - x['c2'], paires),
        'apresC1C2C3': m(lambda x: x['err'] - x['c1'] - x['c2'] - x['c3'], paires),
        'C2b': m(lambda x: x['c2b'], paires), 'apresC1C2b': m(lambda x: x['err'] - x['c1'] - x['c2b'], paires), 'apresC1C2bC3': m(lambda x: x['err'] - x['c1'] - x['c2b'] - x['c3'], paires),
        'partAirPlan1': round(sum(x['air12'][0][0] for x in paires) / max(1, sum(x['air12'][0][1] for x in paires)), 3), 'partAirPlan2': round(sum(x['air12'][1][0] for x in paires) / max(1, sum(x['air12'][1][1] for x in paires)), 3), 'apresC3seul': m(lambda x: x['err'] - x['c3'], paires),
        'traficAir': m(lambda x: x['air'], paires), 'traficBloque': m(lambda x: x['block'], paires),
        'arretsExecM1': m(lambda x: x['arretsExec'][0], paires), 'arretsExecM2': m(lambda x: x['arretsExec'][1], paires),
        'partGrille2arretsOuPlus': round(sum(1 for d in calmes for v in d['base']['voitures'].values() if v['enCourse'] and len(v['exec']['relais']) >= 3) / max(1, sum(1 for d in calmes for v in d['base']['voitures'].values() if v['enCourse'])), 3),
        'airPerturbeS': AIR.get(circ), 'choixStratege2arrets': m(lambda x: 1 if x['choix'] >= 2 else 0, paires),
        'C1': m(lambda x: x['c1'], paires), 'C2': m(lambda x: x['c2'], paires), 'C3': m(lambda x: x['c3'], paires),
        'mclaren': {'paires': sum(1 for x in paires if x['ecurie'] == 'eq_mclaren' and x['graine'] <= 40),
                    'ecartPrevu': m(lambda x: x['pred'], [x for x in paires if x['ecurie'] == 'eq_mclaren' and x['graine'] <= 40]),
                    'ecartReel': m(lambda x: x['reel'], [x for x in paires if x['ecurie'] == 'eq_mclaren' and x['graine'] <= 40])},
        'relais': {
            'n': len(relais),
            'vieReelleSurPrevue': m(lambda r: r['vieReelle'] / r['viePrevue'], [r for r in relais if r['viePrevue'] > 0]),
            'surcoutVieParRelais': m(lambda r: r['p5S'] - r['p4S'], relais),
            'erreurPneusParRelais': m(lambda r: r['p5S'] - r['predEstS'], relais),
            'usureTraficParRelais': m(lambda r: r['p4S'] - r['p3S'], relais),
        },
        'arrets': {
            'n': len(arrets),
            'placesPerdues': m(lambda a: a['sautes'], arrets),
            'tempsDerriereSautesS': m(lambda a: a['perteSautesS'], arrets),
            'traficApres8MoinsAvant8S': m(lambda a: a['traficApres8S'] - a['traficAvant8S'], arrets),
            'partAvances': round(sum(1 for a in arrets if a['avance'] and a['avance'] > 0) / len(arrets), 3) if arrets else None,
        },
    }
    # Accord, pilote par pilote, entre le signe de l'écart prévu et celui de l'écart réel (le « bon » plan des deux selon la carte).
    rc['accordSigneParPilote'] = round(sum(1 for x in paires if (x['pred'] > 0) == (x['reel'] > 0)) / len(paires), 3) if paires else None
    # Perte moyenne estimée par voiture et par course calme due au choix 1 / 2 arrêts du stratège (part de 2 arrêts choisis × écart réel
    # moyen défavorable). Ordre de grandeur seulement : le stratège choisit parmi bien d'autres plans que ces deux-là.
    if paires:
        p2c, R = rc['choixStratege2arrets']['moy'], rc['ecartReel']['moy']
        rc['perteChoixEstimeeS'] = round(p2c * max(0, R) + (1 - p2c) * max(0, -R), 2)
    res['circuits'][circ] = rc
    print(circ, rc['paires'], rc['ecartPrevu'], rc['ecartReel'], rc['erreur'], file=sys.stderr)


# ---------- global : relais par longueur rapportée à la vie prévue
def tranche(r):
    x = r['l'] / r['viePrevue'] if r['viePrevue'] > 0 else 9
    for b in [0.5, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.4]:
        if x < b:
            return f'<{b}'
    return '>=1.4'


tr = defaultdict(list)
for r in tous_relais:
    tr[tranche(r)].append(r)
ordre_tr = ['<0.5', '<0.7', '<0.8', '<0.9', '<1.0', '<1.1', '<1.2', '<1.4', '>=1.4']
res['global']['relaisParTranche'] = {k: {
    'n': len(tr[k]),
    'surcoutVie': mse([r['p5S'] - r['p4S'] for r in tr[k]]),
    'usureTrafic': mse([r['p4S'] - r['p3S'] for r in tr[k]]),
    'temperature': mse([r['p3S'] - r['p2S'] for r in tr[k]]),
    'estimation': mse([r['predReelS'] - r['predEstS'] for r in tr[k]]),
    'erreurTotale': mse([r['p5S'] - r['predEstS'] for r in tr[k]]),
    'toursFalaisePrevus': mse([r['toursFalaisePrevus'] for r in tr[k]]),
    'toursFalaiseReels': mse([r['toursFalaiseReels'] for r in tr[k]]),
} for k in ordre_tr if tr[k]}
res['global']['vieReelleSurPrevue'] = mse([r['vieReelle'] / r['viePrevue'] for r in tous_relais if r['viePrevue'] > 0])
res['global']['vieReelleSurNominale'] = mse([r['vieReelle'] / r['vieNominale'] for r in tous_relais if r['vieNominale'] > 0])
res['global']['relaisN'] = len(tous_relais)
res['global']['relaisParArretSeul'] = {k: mse([r['p5S'] - r['p4S'] for r in tous_relais if r['parArret'] == (k == 'arret')]) for k in ['arret', 'arrivee']}

# ---------- arrêts avancés (courses de référence, toutes les voitures)
nb = [b for b in toutes_bases if b['enCourse']]
res['global']['voitures'] = len(nb)
res['global']['voituresAvecDecision'] = sum(1 for b in nb if b['decisions'] > 0)
res['global']['deviationModeleAvecDecision'] = mse([b['dev'] for b in nb if b['decisions'] > 0])
res['global']['deviationModeleSansDecision'] = mse([b['dev'] for b in nb if b['decisions'] == 0])
res['global']['arretsAvances'] = sum(1 for a in tous_arrets if a['avance'] and a['avance'] > 0)
res['global']['arretsRetardes'] = sum(1 for a in tous_arrets if a['avance'] is not None and a['avance'] < 0)
res['global']['arretsN'] = len(tous_arrets)
res['global']['avanceToursMoy'] = mse([a['avance'] for a in tous_arrets if a['avance'] and a['avance'] > 0])
res['global']['arretsHorsPlan'] = sum(1 for a in tous_arrets if a['avance'] is None)


# ---------- arrêts selon le moment de la course et la densité
def part(a):
    for b in [0.25, 0.4, 0.55, 0.7]:
        if a['part'] < b:
            return f'<{b}'
    return '>=0.7'


pm = defaultdict(list)
for a in tous_arrets:
    pm[part(a)].append(a)
res['global']['arretsParMoment'] = {k: {'n': len(pm[k]), 'places': mse([a['sautes'] for a in pm[k]]), 'tempsDerriere': mse([a['perteSautesS'] for a in pm[k]]),
                                         'simultanes': mse([a['simultanes'] for a in pm[k]])} for k in ['<0.25', '<0.4', '<0.55', '<0.7', '>=0.7'] if pm[k]}
ps = defaultdict(list)
for a in tous_arrets:
    ps[min(a['sautes'], 6)].append(a)
res['global']['arretsParPlaces'] = {str(k): {'n': len(ps[k]), 'tempsDerriere': mse([a['perteSautesS'] for a in ps[k]])} for k in sorted(ps)}
pp = defaultdict(list)
for a in tous_arrets:
    pp['tete' if a['posAvant'] <= 3 else 'milieu' if a['posAvant'] <= 12 else 'fond'].append(a)
res['global']['arretsParPosition'] = {k: {'n': len(pp[k]), 'places': mse([a['sautes'] for a in pp[k]]), 'tempsDerriere': mse([a['perteSautesS'] for a in pp[k]])} for k in ['tete', 'milieu', 'fond']}

# ---------- global paires
P = toutes_paires
res['global']['paires'] = len(P)
res['global']['decomposition'] = {k: mse([x['parts'][k] for x in P]) for k in COMPS}
res['global']['erreur'] = mse([x['err'] for x in P])
res['global']['erreurAbsMoyenneParCircuit'] = {
    k: round(sum(abs(c[k]['moy']) for c in res['circuits'].values() if c.get(k)) / max(1, sum(1 for c in res['circuits'].values() if c.get(k))), 2)
    for k in ['erreur', 'apresC1', 'apresC1C2', 'apresC1C2b', 'apresC3seul', 'apresC1C2C3', 'apresC1C2bC3']}
# Cartes : signe de l'écart moyen prévu contre réel, par circuit.
res['global']['cartes'] = {c: {'prevu': r['ecartPrevu']['moy'], 'reel': r['ecartReel']['moy'], 'et': r['ecartReel']['et'],
                               'signeFaux': (r['ecartPrevu']['moy'] > 0) != (r['ecartReel']['moy'] > 0)} for c, r in res['circuits'].items() if r['ecartPrevu']}
# Par position de grille (paires).
pg = defaultdict(list)
for x in P:
    pg['1-5' if x['grille'] <= 5 else '6-12' if x['grille'] <= 12 else '13-22'].append(x)
res['global']['pairesParGrille'] = {k: {'n': len(pg[k]), 'erreur': mse([x['err'] for x in pg[k]]), 'trafic': mse([x['parts']['trafic'] for x in pg[k]]),
                                         'pneus': mse([sum(x['parts'][c] for c in ['dev', 'est', 'mod', 'temp', 'usureTrafic', 'vie']) for x in pg[k]])} for k in ['1-5', '6-12', '13-22']}
res['global']['avancesDansPaires'] = {'m1': sum(x['avances'][0] for x in P), 'm2': sum(x['avances'][1] for x in P), 'paires': len(P)}
json.dump(res, open(sortie, 'w'), ensure_ascii=False, indent=1)

import os
cles = ['circuit', 'graine', 'ecurie', 'pilote', 'grille', 'pred', 'reel', 'err', 'places', 'c1', 'c2', 'c2b', 'c3', 'traficReel', 'traficPrevu', 'choix', 'avances', 'arretsExec']
with open(os.path.join(os.path.dirname(os.path.abspath(sortie)), 'paires.json'), 'w') as fp:
    json.dump([{**{k: (round(x[k], 3) if isinstance(x[k], float) else x[k]) for k in cles}, 'parts': {k: round(v, 3) for k, v in x['parts'].items()}} for x in toutes_paires], fp, ensure_ascii=False, separators=(',', ':'))
