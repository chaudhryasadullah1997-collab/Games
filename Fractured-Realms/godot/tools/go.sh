cd /tmp/f; printf '%s\n' "$@" | xargs -P3 -L1 bash lk.sh; grep -h COST lok/*.log | cut -c1-90
