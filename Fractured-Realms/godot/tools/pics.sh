cd /tmp/f; export RES=1280x720
rm -f p[1-6]-0.jpg
printf '%s\n' "p1 glassblower 1.5 choose q=1" "p2 cutter 1.5 shop q=1" "p3 cutter 1.5 done q=1" "p4 cutter 1.2 card level=3 q=1" "p5 lamplighter 1.5 title q=1" "p6 lamplighter 2 level=3 touch q=0" | xargs -P2 -I{} sh -c 'bash s.sh {}'
python3 m.py pv p1-0 p2-0 p3-0 p4-0 p5-0 p6-0; echo finished
