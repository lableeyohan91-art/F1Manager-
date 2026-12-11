import json,glob,statistics as st,sys
for lab,pat in (('AVANT (1.89)','m'),('APRÈS (D-321)','b')):
  L=[]
  for f in sorted(glob.glob(sys.argv[1]+'/'+pat+'[0-9].json')): L+=json.load(open(f))
  print('==',lab,len(L),'projets conçus')
  for pole in ('aero','conception'):
    for amb in (False,True):
      M=[x for x in L if x['pole']==pole and x['amb']==amb and x.get('monte') is not None]
      if not M: continue
      tot=sum(x['monte'] for x in M)/sum(x['annonce'] for x in M)
      R=[x for x in M if x['ecartBase']>0.01]; I=[x for x in M if x['ecartBase']<=0.01]
      f=lambda S: sum(x['monte'] for x in S)/sum(x['annonce'] for x in S) if S else float('nan')
      print(f"  {pole:10} amb={amb!s:5} montés {len(M):4} ×{tot:.2f} | base inchangée {len(I):4} ×{f(I):.2f} | base relevée {len(R):4} ×{f(R):.2f}")
