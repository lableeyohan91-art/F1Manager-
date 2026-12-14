import json, sys, glob, statistics as st
m=st.mean
for R in sys.argv[1:]:
    pr=[p for f in glob.glob(R+'/*.json') for p in json.load(open(f))['projets'] if p['base'] is not None and p['cible'] is not None and p['cible']-p['base']>0.3]
    for nom,ps in [('normales',[p for p in pr if not p['ambitieux']]),('ambitieuses',[p for p in pr if p['ambitieux']])]:
        g=[p['efficacite']-p['base'] for p in ps]; j=[p['jours'] for p in ps]; c=[p['cout'] for p in ps]
        print(R,nom,len(ps),f"gain/100j {m(g)/m(j)*100:.2f}  gain/M€ {m(g)/m(c):.2f}")
