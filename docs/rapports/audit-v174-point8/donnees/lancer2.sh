#!/bin/bash
cd /home/user/f1manager-
SP=/tmp/claude-0/-home-user/e1c3ed37-1de4-5286-a3db-c7f04fcb44a7/scratchpad/compr
jobs_list=""
for g in $(seq 1 16); do echo "$g 0"; done > $SP/liste.txt
for g in $(seq 1 12); do echo "$g 4"; done >> $SP/liste.txt
cat $SP/liste.txt | xargs -P 4 -L 1 sh -c 'npx tsx '"$SP"'/banc2.mts . $0 $1 '"$SP"'/v2/r-$0-$1.json 2> '"$SP"'/v2/log-$0-$1.txt'
echo FINI
