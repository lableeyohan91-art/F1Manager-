import json,statistics as st
V=['K0','K1','K2','K4']
lib={'K0':'force 0 (v1.30)','K1':'force 1','K2':'force 2','K4':'force 4','V4':'D-247 : effet fort + barème ×2 + conception accélérée','REF':'v1.28 sans D-246','V0':'pilotage seul, sans effet direct','V1':'effet direct modéré (0,5)','V2':'effet modéré + barème ×2','V3':'effet fort (1) + barème ×2'}
petites=['eq_haas','eq_cadillac','eq_aston','eq_audi','eq_alpine','eq_racingbulls']
print('| Indicateur | '+' | '.join(f'{v} {lib[v]}' for v in V)+' |'); print('|---'*(len(V)+1)+'|')
R={}
for v in V:
    d=json.load(open(f'hie-{v}.json'))
    places={}; ecart=[]; champ=[]; rem=0; nser=0; tete=[]; s10={}
    for g in d:
        prev=None; cs=set()
        for k,s in enumerate(g['saisons']):
            ind=[e['indice'] for e in s['ecuries']]; ecart.append(max(ind)-min(ind))
            pl={e['id']:e['place'] for e in s['ecuries']}
            for i,p in pl.items(): places.setdefault(i,[]).append(p)
            cs.add(min(pl,key=pl.get))
            if k==len(g['saisons'])-1:
                for i,p in pl.items(): s10.setdefault(i,[]).append(p)
            if prev: rem+=sum(1 for i in pl if i in prev and prev[i]-pl[i]>=3)
            prev=pl
        champ.append(len(cs)); nser+=1
    R[v]=dict(places=places,ecart=st.mean(ecart),champ=st.mean(champ),rem=rem/nser,s10=s10)
def ligne(nom,f): print(f'| {nom} | '+' | '.join(f(R[v]) for v in V)+' |')
ligne('Écart d’indice 1re–dernière voiture (moyenne des saisons)',lambda r:f"{r['ecart']:.2f}")
ligne('Champions constructeurs différents / 10 saisons',lambda r:f"{r['champ']:.1f}")
ligne('Remontées (+3 places) / 10 saisons',lambda r:f"{r['rem']:.1f}")
ligne('Place moyenne des 6 petites écuries',lambda r:f"{st.mean(st.mean(r['places'][i]) for i in petites):.2f}")
ligne('Place des 6 petites en saison 10',lambda r:f"{st.mean(st.mean(r['s10'][i]) for i in petites):.2f}")
for i in sorted(R['K0']['places']):
    ligne(f'{i} : place moyenne (saison 10)',lambda r,i=i:f"{st.mean(r['places'][i]):.1f} ({st.mean(r['s10'][i]):.1f})")

def gains(r_f):
    d=json.load(open(r_f)); haut=[];bas=[];mil=[]
    for g in d:
        S=g['saisons']
        for k in range(1,len(S)):
            if S[k]['reforme']: continue
            av={e['id']:e['indice'] for e in S[k-1]['ecuries']}; ap={e['id']:e['indice'] for e in S[k]['ecuries']}
            tri=sorted(av,key=av.get,reverse=True)
            for r,i in enumerate(tri): (haut if r<3 else bas if r>=8 else mil).append(ap[i]-av[i])
    return st.mean(haut),st.mean(mil),st.mean(bas)
G={v:gains(f'hie-{v}.json') for v in V}
print('| Gains (top 3 / milieu / 3 derniers) | '+' | '.join(f"{G[v][0]:.2f} / {G[v][1]:.2f} / {G[v][2]:.2f}" for v in V)+' |')
print('| Rapport 3 derniers ÷ top 3 (cible ≈ 3) | '+' | '.join(f"{G[v][2]/G[v][0]:.1f}" for v in V)+' |')
