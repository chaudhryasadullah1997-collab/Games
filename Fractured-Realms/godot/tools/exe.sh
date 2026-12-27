"$@" > /tmp/f/exe.log 2>&1 & P=$!
sleep 45; import -window root /tmp/f/$NAME-0.png; xdotool key Return; sleep 25; import -window root /tmp/f/$NAME-1.png; kill $P
