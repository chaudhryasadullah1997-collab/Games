# every screen as a phone shows it
i=0; for w in "title" "choose" "hub" "shop" "smith" "wardrobe" "oath" "pattern" "bag" "realms" "settings" "controls" "controller" "book hub"; do
 n=ui-$(echo $w|cut -d' ' -f1); if [ "$w" = title ]; then RES=1755x810 N=200 bash /tmp/f/ph.sh $n title 2 q=0 & else RES=1755x810 N=200 bash /tmp/f/ph.sh $n kindler 2 drowned $w q=0 & fi
 i=$((i+1)); [ $((i%2)) = 0 ] && wait; done; wait
