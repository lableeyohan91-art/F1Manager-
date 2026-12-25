import json,glob,sys,statistics as st
S='/tmp/claude-0/s/001481905409/scratchpad/pl/'
PL={'intermediaire','pluie'}
def ana(v):
  cs=[]
  for f in sorted(glob.glob(S+f'{v}-*.json')): cs+=json.load(open(f))
  r=dict(courses=len(cs),depart_pluie=sum(c['depart'] for c in cs))
  sec_pl=0; mouil_sec=0; tours=0; arr=[]; ab=0; nv=0; longs=0; coursesLongs=set(); interMouille=0
  for c in cs:
    h=c['h']
    for id,x in c['voitures'].items():
      nv+=1; arr.append(x['arrets']); ab+= (not x['fini'])
      n=0
      for t,comp in enumerate(x['comp']):
        if t>=len(h): break
        tours+=1
        if comp in PL and h[t]<0.15: sec_pl+=1; n+=1
        if comp not in PL and h[t]>=0.45: mouil_sec+=1
      if n>=8: longs+=1; coursesLongs.add((c['graine'],c['gp']))
  r.update(voitures=nv, tours_voiture=tours,
    tours_pluie_sur_sec=sec_pl, pct_pluie_sur_sec=round(100*sec_pl/tours,2),
    tours_secs_sur_mouille=mouil_sec, pct_secs_sur_mouille=round(100*mouil_sec/tours,2),
    voitures_8tours_ou_plus=longs, courses_concernees=len(coursesLongs),
    arrets_moyens=round(st.mean(arr),2), arrets_max=max(arr), voitures_non_finies=ab, pct_non_finies=round(100*ab/nv,1))
  return r
a,b=ana('pub'),ana('apres')
print('| Indicateur | Avant (1.99.30) | Après |\n|---|---|---|')
for k in a: print(f'| {k} | {a[k]} | {b[k]} |')
