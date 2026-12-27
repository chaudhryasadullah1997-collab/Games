cd /tmp/f; export RES=1280x720; rm -f f[1-4]-*.jpg
printf '%s\n' "f1 lamplighter 2,4,7,11 level=0 hall=1 q=2 god" "f2 kindler 2,4,7,11 level=0 hall=1 q=2 god" "f3 cutter 5,9 level=0 hall=2 q=2 god" "f4 bellringer 4,8 level=2 hall=1 q=2 god" | xargs -P2 -I{} sh -c 'bash s.sh {}'
echo finished
