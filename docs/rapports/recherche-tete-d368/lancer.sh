#!/bin/bash
# Lance les parties manquantes (avant et après, graines 1 à 64, 10 saisons), 3 en parallèle. Reprise : les parties déjà écrites sont sautées.
S=/tmp/claude-0/s/001481905409/scratchpad
D=/home/user/f1manager-/docs/rapports/recherche-tete-d368
for g in $(seq 1 64); do for v in avant apres; do [ -f $D/brut/$v/g$g.json ] || echo "$v $g"; done; done |
  xargs -r -n 2 -P 3 bash -c 'cd '"$S"'/rech-$0 && npx tsx '"$D"'/sonde.mts $PWD $1 10 '"$D"'/brut/$0/g$1.json || echo "ECHEC $0 $1"'
