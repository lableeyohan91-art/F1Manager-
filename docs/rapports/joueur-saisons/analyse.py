import json,glob,os,math,sys,statistics as st
O='/tmp/claude-0/s/001481905409/scratchpad/js/out'
D={}
for f in glob.glob(O+'/eq_*.json'):
    r=json.load(open(f)); D[(r['ecurie'],r['variante'],r['graine'])]=r
V=['IA','DELEGUE','ASSISTE','APPLIQUE']
E=['eq_haas','eq_mercedes']; NOM={'eq_haas':'Haass','eq_mercedes':'Mercédes'}
T={1:12.71,2:4.30,3:3.18,4:2.78,5:2.57,6:2.45,7:2.36,8:2.31,9:2.26,10:2.23,11:2.20,12:2.18,13:2.16,14:2.14,15:2.13}
def ic(x):
    n=len(x)
    if n<2: return (sum(x)/max(1,n),float('nan'))
    return (st.mean(x), T.get(n-1,2.04)*st.stdev(x)/math.sqrt(n))
def f(x,d=1,s=False): return (f'{x:+.{d}f}' if s else f'{x:.{d}f}').replace('.',',').replace('-','−')
def graines(e): return sorted(g for g in range(1,17) if all((e,v,g) in D for v in V))
G={e:graines(e) for e in E}
com=sorted(set(G[E[0]])&set(G[E[1]])); G={e:com for e in E}
print(f'Graines complètes (8 cases) : {com}\n')
def S(e,v,g): return D[(e,v,g)]['saisons']
def serie(l):
    m=c=1
    for a,b in zip(l,l[1:]):
        c=c+1 if a==b else 1; m=max(m,c)
    return m
print('## Dynasties et grille\n')
print('| Écurie suivie, direction | Parties avec le même champion constructeurs 3 saisons de suite | Titres constructeurs conservés d’une saison à l’autre | Parties avec le même champion pilotes 3 saisons de suite | Titres pilotes conservés | Champions constructeurs différents / 3 saisons | Champions pilotes différents / 3 saisons | Écuries victorieuses / saison | Victoires du champion | Écart 1er-2e constructeurs | Écart 1er-2e pilotes | Titres constructeurs de l’écurie suivie |')
print('|'+'---|'*12)
for e in E:
    for v in V:
        P=[S(e,v,g) for g in G[e]]; n=len(P); ns=sum(len(p) for p in P)
        c=lambda k:[[s[k] for s in p] for p in P]
        def tr(k):return f"{sum(serie(x)>=3 for x in c(k))}/{n}"
        def cons(k):return f"{sum(a==b for x in c(k) for a,b in zip(x,x[1:]))}/{sum(len(x)-1 for x in c(k))}"
        moy=lambda k:f(st.mean(s[k] for p in P for s in p))
        print(f"| {NOM[e]}, {v} | {tr('champion')} | {cons('champion')} | {tr('piloteChampion')} | {cons('piloteChampion')} | {f(st.mean(len(set(x)) for x in c('champion')),2)} | {f(st.mean(len(set(x)) for x in c('piloteChampion')),2)} | {moy('ecuriesVictorieuses')} | {moy('victoiresChampion')} | {moy('ecartConstructeurs')} | {moy('ecartPilotes')} | {sum(s['champion']==e for p in P for s in p)}/{ns} |")
def cles(p):
    lp=sorted(p['pilotes'],key=lambda x:x['rang'])
    return {'points':p['points'],'rang':p['rang'],'victoires':p['victoires'],'podiums':p['podiums'],
      'pts_p1':lp[0]['points'],'pts_p2':lp[1]['points'] if len(lp)>1 else 0,'rg_p1':lp[0]['rang'],'rg_p2':lp[1]['rang'] if len(lp)>1 else float('nan'),'treso':p['treso']}
LIB=[('points','Points constructeurs',1),('rang','Place constructeurs (petit = mieux)',2),('victoires','Victoires',2),('podiums','Podiums',2),('pts_p1','Points du meilleur pilote',1),('rg_p1','Place du meilleur pilote',2),('pts_p2','Points du second pilote',1),('rg_p2','Place du second pilote',2),('treso','Trésorerie fin de saison (M€)',1)]
for e in E:
    for titre,sel in [('3 saisons (moyenne par saison)',[0,1,2]),('saison 1',[0]),('saison 2',[1]),('saison 3',[2])]:
        print(f'\n## {NOM[e]} — {titre}, {len(G[e])} graines\n')
        print('| Indicateur | '+' | '.join(V)+' | APPLIQUE − IA (IC 95 %) | ASSISTE − IA | APPLIQUE − ASSISTE (pneus) |'); print('|'+'---|'*(len(V)+4))
        for k,l,d in LIB:
            val={v:[st.mean(cles(S(e,v,g)[i])[k] for i in sel) for g in G[e]] for v in V}
            def diff(a,b):
                x=[p-q for p,q in zip(val[a],val[b])]; m,h=ic(x); return f'{f(m,d,True)} ± {f(h,d)}'
            print(f'| {l} | '+' | '.join(f(st.mean(val[v]),d) for v in V)+f" | {diff('APPLIQUE','IA')} | {diff('ASSISTE','IA')} | {diff('APPLIQUE','ASSISTE')} |")
        for a,b in [('APPLIQUE','IA'),('ASSISTE','IA'),('APPLIQUE','ASSISTE'),('DELEGUE','IA')]:
            x=[sum(S(e,a,g)[i]['points'] for i in sel)-sum(S(e,b,g)[i]['points'] for i in sel) for g in G[e]]
            m,h=ic(x); base=st.mean(sum(S(e,b,g)[i]['points'] for i in sel) for g in G[e])
            print(f'\n{a} face à {b}, points : mieux sur {sum(v>0 for v in x)} graines, moins bien sur {sum(v<0 for v in x)}, égal sur {sum(v==0 for v in x)} ; {f(100*m/base,1,True)} % (± {f(100*h/base)}) ; médiane des écarts cumulés {f(st.median(x),1,True)}.')
print('\n## Course par course (deux voitures)\n')
print('| Écurie, direction | Courses | Points / course | Place moyenne à l’arrivée | Abandons (% des départs) | Courses dans les points (% des voitures) | Ordres acceptés / course |'); print('|'+'---|'*7)
for e in E:
    for v in V:
        C=[c for g in G[e] for c in D[(e,v,g)]['courses']]
        pos=[p for c in C for p in c['positions']]; fin=[p for p in pos if p is not None]
        o=[c['ordres'] for c in C if 'ordres' in c]
        print(f"| {NOM[e]}, {v} | {len(C)} | {f(st.mean(c['points'] for c in C),2)} | {f(st.mean(fin),2)} | {f(100*(1-len(fin)/len(pos)))} | {f(100*sum(p<=10 for p in fin)/len(pos))} | {f(st.mean(o),2) if o else '—'} |")
print('\n## Consignes appliquées et renvois\n')
for e in E:
    C=[c for g in G[e] for c in D[(e,'APPLIQUE',g)]['courses'] if 'niveau' in c]
    print(f"- {NOM[e]} : "+', '.join(f"{n} {sum(c['niveau']==n for c in C)}" for n in ['conservatrice','neutre','agressive'])+f" (sur {len(C)} courses)")
    for v in V[1:]:
        r=[(g,D[(e,v,g)]['renvoi']) for g in G[e] if D[(e,v,g)]['renvoi']]
        print(f'  - {v} : renvois {len(r)}/{len(G[e])} {r}')

print('\n## Titres de l’écurie suivie et écarts appariés par course (moyenne par graine, intervalle sur les graines)\n')
print('| Écurie | Direction | Titres constructeurs | Titres pilotes de ses pilotes | Parties où elle gagne les 3 titres constructeurs | Place à l’arrivée − IA (négatif = mieux) | Points par course − IA |'); print('|'+'---|'*7)
for e in E:
    for v in V:
        n=len(G[e])
        tc=sum(s['champion']==e for g in G[e] for s in S(e,v,g)); tp=sum(s['ecuriePiloteChampion']==e for g in G[e] for s in S(e,v,g))
        tri=sum(all(s['champion']==e for s in S(e,v,g)) for g in G[e])
        def mp(v2,g): 
            x=[p for c in D[(e,v2,g)]['courses'] for p in c['positions'] if p is not None]; return st.mean(x)
        def mpt(v2,g): return st.mean(c['points'] for c in D[(e,v2,g)]['courses'])
        if v=='IA': a=b='—'
        else:
            m,h=ic([mp(v,g)-mp('IA',g) for g in G[e]]); a=f'{f(m,2,True)} ± {f(h,2)}'
            m,h=ic([mpt(v,g)-mpt('IA',g) for g in G[e]]); b=f'{f(m,2,True)} ± {f(h,2)}'
        print(f'| {NOM[e]} | {v} | {tc}/{3*n} | {tp}/{3*n} | {tri}/{n} | {a} | {b} |')
print('\n## Détail par graine (points constructeurs par saison)\n')
print('| Écurie | Graine | '+' | '.join(V)+' |'); print('|---|---|'+'---|'*4)
for e in E:
    for g in G[e]:
        print(f'| {NOM[e]} | {g} | '+' | '.join(' / '.join(str(s['points']) for s in S(e,v,g)) for v in V)+' |')
