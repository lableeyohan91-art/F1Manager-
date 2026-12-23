#!/bin/bash
# Mesure longue : 10 saisons. D'abord Haass et Mercédes sur les graines 1 à 24, puis Aston Martyn sur les mêmes graines.
# La partie IA d'une graine relève les trois écuries. Créer $S/stop pour ne plus lancer de partie.
export S=/tmp/claude-0/s/001481905409/scratchpad/long
(
for g in $(seq 1 24); do
  echo "eq_haas,eq_mercedes,eq_aston IA $g"
  for v in APPLIQUE ASSISTE; do for e in eq_haas eq_mercedes; do echo "$e $v $g"; done; done
done
for g in $(seq 1 24); do for v in APPLIQUE ASSISTE; do echo "eq_aston $v $g"; done; done
) | xargs -P 3 -n 3 sh -c '
[ -f $S/stop ] && exit 0
cd $S/code && npx tsx $S/banc.mts $0 $1 $2 10 $S/out >>$S/out/log.txt 2>&1'
echo fini >> $S/out/log.txt
