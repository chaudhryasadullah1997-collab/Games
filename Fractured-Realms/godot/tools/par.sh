# par.sh "name class time words" ... : two at a time
printf '%s\n' "$@" | xargs -P2 -I{} sh -c 'bash /tmp/f/s.sh {}'
