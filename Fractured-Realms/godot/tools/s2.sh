# s2.sh "name class time words" "..." : two at once, then side by side; finishes on its own in the background log
cd /tmp/f; for a in "$@"; do bash ./s.sh $a & done; wait; python3 m.py a $(for a in "$@"; do echo ${a%% *}-0; done)
