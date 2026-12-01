import json,statistics as st,sys
labs=sys.argv[1:] or ['avant','apres','corrige']
def agg(lab):
    d=json.load(open(f'fin-{lab}.json')); h=json.load(open(f'hie-{lab}.json'))
    r={}
    for g in d:
        for e in g['ecuries']:
            x=r.setdefault(e['id'],{'place':[],'place10':[],'treso':[],'dette':[],'dev':[]})
            x['place']+=e['places']; x['place10'].append(e['places'][-1])
            x['treso'].append(e['historique'][-1]['tresorerieFin']); x['dette'].append(e['dette'] if isinstance(e['dette'],(int,float)) else 0)
            x['dev'].append(st.mean(y['developpement'] for y in e['historique']))
    pm={}
    for g in h:
        for s in g['saisons']:
            for e in s['ecuries']: pm.setdefault(e['id'],[]).append(e.get('piecesMontees',0))
    return r,pm
R={l:agg(l) for l in labs}
ids=sorted(R[labs[0]][0])
print('| Écurie | '+' | '.join(f'place moy. {l}' for l in labs)+' | '+' | '.join(f'pièces/an {l}' for l in labs)+' | '+' | '.join(f'dév. M€/an {l}' for l in labs)+' | '+' | '.join(f'trésorerie fin {l}' for l in labs)+' |')
print('|'+'---|'*(1+4*len(labs)))
for i in ids:
    row=[f"{st.mean(R[l][0][i]['place']):.1f}" for l in labs]+[f"{st.mean(R[l][1][i]):.0f}" for l in labs]+[f"{st.mean(R[l][0][i]['dev']):.0f}" for l in labs]+[f"{st.mean(R[l][0][i]['treso']):.0f}" for l in labs]
    print(f"| {i} | "+' | '.join(row)+' |')
