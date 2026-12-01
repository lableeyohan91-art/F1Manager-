# Calibrage indicatif de l'usure moteur / électrique / boîte (hors moteur du jeu). 20 GP, 2000 saisons par cas.
import random, statistics as st
N_GP=20
EL={'moteur':dict(vie=5.6,quota=4,choc=0.10,pchoc=0.35,perte=0.30,cout=1.5),
    'electrique':dict(vie=7.4,quota=3,choc=0.08,pchoc=0.25,perte=0.15,cout=1.0),
    'boite':dict(vie=5.6,quota=4,choc=0.15,pchoc=0.40,perte=0.05,cout=0.4)}
P_ACC=0.08        # accident/contact par GP et par voiture
P0=0.004          # panne de base par GP et par élément
P1=0.12           # panne supplémentaire quand l'élément arrive à 0 %
SEUIL_RISQUE=0.20 # en dessous : le risque monte
SEUIL_PERTE=0.40  # en dessous : perte de temps progressive
def panne(r): return P0 + (P1*((SEUIL_RISQUE-r)/SEUIL_RISQUE)**2 if r<SEUIL_RISQUE else 0) if r>0 else 1
def perte(r,el): return EL[el]['perte']*max(0,(SEUIL_PERTE-r)/SEUIL_PERTE)  # % du temps au tour
def saison(facteur_ecurie, politique, attaque=False, rng=random):
    res={}
    for el,c in EL.items():
        unites=[1.0]; cur=0; utilises=1; pannes=0; pen=0; pertes=[]
        for gp in range(N_GP):
            # décision avant le GP
            r=unites[cur]
            if politique=='seuil' and r<0.20 or politique=='prudent' and r<0.30 or r<=0:
                # remonter un ancien encore >40 % si possible, sinon neuf
                anciens=[i for i,u in enumerate(unites) if i!=cur and u>0.40]
                if anciens and politique!='neuf': cur=max(anciens,key=lambda i:unites[i])
                else:
                    unites.append(1.0); cur=len(unites)-1; utilises+=1
                    if utilises>c['quota']: pen+=10 if utilises==c['quota']+1 else 5
            circ=rng.uniform(0.8,1.2)
            u=circ*facteur_ecurie*(1.15 if attaque else 1)/c['vie']
            if rng.random()<P_ACC and rng.random()<c['pchoc']: u+=c['choc']
            pertes.append(perte(unites[cur],el))
            if rng.random()<panne(unites[cur]): pannes+=1; unites[cur]=0
            unites[cur]=max(0,unites[cur]-u)
            if unites[cur]<=0:  # cassé : remplacé au GP suivant
                pass
        res[el]=(utilises,pannes,pen,st.mean(pertes))
    return res
def cas(nom,f,pol,att=False,n=2000):
    rng=random.Random(42); agg={el:[[],[],[],[]] for el in EL}
    for _ in range(n):
        r=saison(f,pol,att,rng)
        for el,v in r.items():
            for i in range(4): agg[el][i].append(v[i])
    print(f"\n== {nom} (facteur usure {f}, politique {pol}{', attaque' if att else ''})")
    tot_pen=0; tot_pan=0
    for el,a in agg.items():
        u,p,pe,pt=[st.mean(x) for x in a]; tot_pen+=pe; tot_pan+=p
        dep=st.mean([1 if x>EL[el]['quota'] else 0 for x in a[0]])
        print(f"  {el:10s} éléments {u:4.2f}/{EL[el]['quota']}  hors quota {dep*100:3.0f}% des saisons  pannes/saison {p:4.2f}  places de pénalité {pe:4.1f}  perte moy {pt:.3f}%")
    print(f"  TOTAL pannes/saison {tot_pan:.2f}  pénalités {tot_pen:.1f} places")
for f,nom in [(0.87,'motoriste/usine solide'),(1.0,'moyenne'),(1.13,'motoriste/usine faible')]:
    for pol in ['aucune','seuil','prudent']:
        cas(nom,f,pol)
cas('moyenne qui attaque tout le temps',1.0,'seuil',True)
