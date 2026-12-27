# r3.sh "class seed=1" ... : whole runs on a fresh copy, then what happened hall by hall
rm -rf /tmp/f/gsnap /tmp/f/full; cp -r /root/gd/game /tmp/f/gsnap; cd /tmp/f; TMO=${TMO:-105} bash full3.sh "$@"; grep -h -A3 "SCRIPT ERROR" full/*.txt | sort | uniq -c | sort -rn | head; for f in full/*-*.txt; do echo "== $f"; grep -v "screen:\|^$" $f | tail -n ${LN:-60} | cut -c1-${W:-330}; done
