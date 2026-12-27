# r4.sh "name secs class words" ... : up to 4 test players at once
cd /tmp/f; printf '%s\n' "$@" | xargs -P4 -I{} sh -c 'set -- {}; n=$1; shift; s=$1; shift; TMO=${T:-75} N=${N:-40} bash /root/gd/run.sh $s "$@" > /tmp/f/$n.txt 2>&1'; for a in "$@"; do set -- $a; echo "== $a"; cat $1.txt; done
