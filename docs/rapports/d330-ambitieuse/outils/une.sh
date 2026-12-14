#!/bin/bash
A=$SP/amb
cd $SP/d326 && npx tsx tools/banc-ambitieuse-projets.mts "$1" "$2" "$3" 10 > "$A/res/$1-$2-g$3.json" 2> "$A/res/$1-$2-g$3.err"
