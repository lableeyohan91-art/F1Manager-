#!/bin/bash
S=/tmp/claude-0/s/001481905409/scratchpad/js
for g in $(seq ${1:-1} ${2:-8}); do for e in eq_haas eq_mercedes; do for v in IA DELEGUE ASSISTE APPLIQUE; do echo "$e $v $g"; done; done; done |
while read e v g; do echo "$e $v $g"; done | xargs -P 3 -n 3 sh -c '
S=/tmp/claude-0/s/001481905409/scratchpad/js
f=$S/out/$0-$1-$2.json
[ -f $f ] || [ -f $S/stop-$2 ] || (cd $S/code && npx tsx $S/banc.mts $0 $1 $2 3 $f) 2>>$S/out/log.txt'
