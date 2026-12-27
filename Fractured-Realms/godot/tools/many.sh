for s in 11 12 13 14 15 16; do echo "watcher arm=crossbow seed=$s"; done | xargs -P3 -L1 bash /tmp/f/one.sh; echo done > /tmp/f/w.end
