# Stained-glass figures, realms and pictures
Everything here reads the original pictures in `art/stained-glass/`. Nothing is generated.

- `mk.sh lamplighter cutter ...`: hero and boss figures. `kit.py` holds the shared parts (tubes, sheets, hoods, heads, hands); each `.py` with a hero's name places them and says which part of the picture each part shows
- `realms.py ../../art/stained-glass ../../game/img [realm ..]`: floors, windows, walls, stairs. The game mirrors each floor quarter
- `pictures.py ../../art/stained-glass ../../game/img`: title, realm, hero and weapon pictures for the menus
- `monsters.py before after [names]`: cuts monster models into panes. `before` must be a game folder with the uncut models from `art/models` (`tools/models.sh`). Do not run it on models that are already cut
- `props.py ../../game/img before-img [names]`: statues, doors, braziers and so on, from their uncut pictures
- `crystal.py before after [names]`: makes the monsters into cut crystal (used since version 6.1 instead of `monsters.py`, whose colours it takes). `before` as for `monsters.py`
- `glassblower.py`: the hero of the animation "One fight, seven worlds", from `art/animation/reference-sheet.png`
- `kport.py`: the Kindler's menu picture, from `tools/portraits.js kindler`

Pictures: 73 weapons, 74 to 84 realms, 85 bosses, 86 Lensgrinder, 87 Inkwright, 88 Bellringer, 89 Seamstress, 90 Watcher, 91 Leadsmith, 92 Cutter, 93 Lamplighter, 94 title.
