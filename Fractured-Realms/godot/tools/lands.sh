# lands.sh prefix "level hall" ... two at a time
P=$1; shift; i=0
while [ $# -gt 0 ]; do for q in "$1" "$2"; do [ -n "$q" ] && { set -- "$@"; bash /tmp/f/s.sh $P$i lamplighter 1.3 land level=${q% *} hall=${q#* } ${X} & i=$((i+1)); }; done; wait; shift; shift; done
