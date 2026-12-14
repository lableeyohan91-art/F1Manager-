#!/bin/bash
# <variante> <racine> <réglages> <écurie> <mode> <graine>
mkdir -p $SP/amb/var/$1
cd "$2" && npx tsx tools/banc-ambitieuse-projets.mts "$4" "$5" "$6" 10 "$3" > "$SP/amb/var/$1/$4-$5-g$6.json" 2> "$SP/amb/var/$1/$4-$5-g$6.err"
