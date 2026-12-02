import json,glob,statistics as st,sys,collections
D=sys.argv[1]
VS='ABCDEF'
print('| Indicateur | A actuel | B | C | D sans hasard de tour | E qualif d un bloc | F D + course sans aléa |'); print('|---|---|---|---|---|---|---|')
res={}
for v in VS:
    R=[]; saisons=[]
    for f in sorted(glob.glob(f'{D}/{v}-*.json')):
        x=json.load(open(f)); R+=x
        saisons+=[x[i:i+20] for i in range(0,len(x),20)]
    pt=0;p5=0;k=0;bestcar=0;win_top3=0;win_hors5=0;wk=0
    for c in R:
        f=[r for r in c['r'] if r['gr'] and r['v'] is not None and r['p'] is not None]
        if len(f)<10: continue
        order=sorted(range(len(f)),key=lambda i:-(f[i]['v']+f[i]['p']))
        pole=[i for i,r in enumerate(f) if r['gr']==1]
        if pole:
            k+=1; rk=order.index(pole[0])+1; pt+=rk==1; p5+=rk>=5; bestcar+=f[pole[0]]['rv']==1
        w=[r for r in c['r'] if r['pos']==1]
        if w and w[0]['gr']: wk+=1; win_top3+=w[0]['gr']<=3; win_hors5+=w[0]['gr']>5
    vainq=[];ecu=[];maxpoles=[]
    for s in saisons:
        ws=[r for c in s for r in c['r'] if r['pos']==1]
        vainq.append(len({r['id'] for r in ws})); ecu.append(len({r['e'] for r in ws}))
        ps=collections.Counter(r['id'] for c in s for r in c['r'] if r['gr']==1); maxpoles.append(max(ps.values()) if ps else 0)
    res[v]=dict(pt=100*pt/k,p5=100*p5/k,bc=100*bestcar/k,t3=100*win_top3/wk,h5=100*win_hors5/wk,va=st.mean(vainq),ec=st.mean(ecu),mp=st.mean(maxpoles),mpx=max(maxpoles),n=len(R))
L=[('Courses mesurées','n','{:.0f}'),('Pole au meilleur « voiture + pilote » attendu (%)','pt','{:.0f}'),('Pole à la meilleure voiture du circuit (%)','bc','{:.0f}'),('Pole à un ensemble classé 5e ou pire (%)','p5','{:.0f}'),('Vainqueur parti du top 3 (%)','t3','{:.0f}'),('Vainqueur parti au-delà de la 5e (%)','h5','{:.0f}'),('Vainqueurs différents par saison','va','{:.1f}'),('Écuries victorieuses par saison','ec','{:.1f}'),('Poles du pilote le plus en pole, par saison (moyenne)','mp','{:.1f}'),('… au maximum (sur 20 courses)','mpx','{:.0f}')]
for lab,k2,fmt in L: print(f'| {lab} | '+' | '.join(fmt.format(res[v][k2]) for v in VS)+' |')
