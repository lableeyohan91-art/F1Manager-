D=/tmp/claude-0/s/001481905409/scratchpad/audit-sante
E=(eq_haas eq_mercedes eq_aston eq_williams)
(for g in $(seq 1 12); do echo "IA $g x"; echo "DELEGUE $g ${E[$(( (g-1)%4 ))]}"; done) | xargs -P 3 -n 3 sh -c 'cd '"$D"'/code && timeout 3000 npx tsx ../sonde.mts "$PWD" $0 $1 12 ../out $2 >>../out/log.txt 2>&1'
