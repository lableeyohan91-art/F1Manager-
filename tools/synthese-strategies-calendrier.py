import sys,os,re
d=sys.argv[1]; tot_st=[];tot_gap=[]
print("| Circuit | Stratège (sec, calme) | Meilleur arrêt unique imposé | Écart | Plans à 2 arrêts ou plus |\n| --- | --- | --- | --- | --- |")
for f in sorted(os.listdir(d)):
    t=open(os.path.join(d,f)).read()
    sec=t.split('## Place moyenne selon la course')[1]
    rows={}
    for l in sec.splitlines():
        if l.startswith('| ') and not l.startswith('| Strat') and not l.startswith('| ---'):
            c=[x.strip() for x in l.strip('|').split('|')]; rows[c[0]]=c[1:]
    hdr=[l for l in sec.splitlines() if l.startswith('| Strat')][0]
    cols=[x.strip() for x in hdr.strip('|').split('|')][1:]
    try: i=[k for k,c in enumerate(cols) if c.startswith('sec, sans')][0]
    except: continue
    v=lambda k: float(rows[k][i].replace(',','.')) if rows[k][i] not in ('NaN','0,00') else None
    st=v("stratège de l'équipe"); un=[v(k) for k in rows if k.startswith('1 arrêt')]; un=[x for x in un if x]
    pn=t.split('Pneus choisis')[1]; n2=0; nt=0
    for l in pn.splitlines():
        m=re.match(r'- (.*) : (\d+)$',l)
        if m:
            n=int(m.group(2)); nt+=n
            if m.group(1).count('→')>=2: n2+=n
    if st and un:
        tot_st.append(st); tot_gap.append(st-min(un))
        print(f"| {f[:-3]} | {st:.2f} | {min(un):.2f} | {st-min(un):+.2f} | {100*n2/nt:.0f} % |")
print(f"\nMoyenne : stratège {sum(tot_st)/len(tot_st):.2f}, écart {sum(tot_gap)/len(tot_gap):+.2f} ({len(tot_st)} circuits)")
