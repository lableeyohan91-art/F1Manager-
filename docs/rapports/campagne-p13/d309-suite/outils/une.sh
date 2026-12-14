#!/bin/bash
# Une tâche : <sortie> <variante> <graine> <nb> <saisons> [réglages] ; l'écurie est tirée du nom de sortie.
J=/tmp/claude-0/-home-user/e1c3ed37-1de4-5286-a3db-c7f04fcb44a7/scratchpad/joueur
out=$1; v=$2; g=$3; n=$4; s=$5; p=${6:-}
eq=$(basename "$out" | cut -d- -f1)
cd /tmp/claude-0/-home-user/e1c3ed37-1de4-5286-a3db-c7f04fcb44a7/scratchpad/d326 && npx tsx tools/joueur-contre-ia.mts "$eq" "$v" "$g" "$n" "$s" "$p" > "$J/$out.json" 2> "$J/$out.err"
