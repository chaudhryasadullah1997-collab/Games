cd /tmp/fire; for k in burst jet flame comet; do python3 /root/gd/tools/fire3.py $k 144 1 > $k.log 2>&1 & done; wait; echo done
