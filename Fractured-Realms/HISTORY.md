# The story of every version

[Back to the game](README.md) · [How we built it](HOW-WE-BUILT-IT.md) · [All versions](VERSIONS.md)

The newest version is at the top. For each one you can read what Asad asked for, what came out of it, and what the players thought.

**How we work:** Asad and a friend play a version and say what is wrong. Claude looks for the cause, builds the next version and tests it with automatic players. Then they play again.

**Not tested yet:** the versions since 2.1 have not been measured on a real PC or phone by us. Automatic players cannot judge the sound, the controllers or the fun.

---

## In the browser again, with Babylon.js (27 December to now)

### 2.9 · 28 December
**Asked:** everything of 2.6 in the browser version. This is the last part.  
**Built:** two to four people play together on one screen, with controllers or two on one keyboard. Each has their own hero and upgrades. In The Flat Page, blows and spells are drawn dot by dot with pixelfx. Two faults that could stop the game are repaired, and the file is smaller.

![Four players in version 2.9](pictures/progress/2.9-together.jpg)

![The Flat Page in version 2.9](pictures/progress/2.9-flat-page.jpg)

### 2.9, second step · 28 December
**Asked:** the rest of 2.6 in the browser version, and use the repos.  
**Built:** eight more realms, so twelve in all. Each has its own rules, monsters and boss, and two are seen from the side, with jumping and a hook. Monsters block, call each other and punish drinking. Recast helps them find their way, Jolt lets broken pieces fall and roll, and Effekseer draws bursts and lightning.

![The Real World in version 2.9](pictures/progress/2.9-city.jpg)

![The Long Fall in version 2.9](pictures/progress/2.9-long-fall.jpg)

![The Broken Window in version 2.9](pictures/progress/2.9-window.jpg)

### 2.9, first step · 28 December
**Asked:** 2.8 was too simple. Put everything of 2.6 in the browser version, also the settings.  
**Built:** a workshop between runs, where you buy upgrades, forge weapons and change your coat. After every hall you choose your way, and there are special halls with their own reward. Weapons come in four qualities, and there are chests, traps and barrels to blow up. The story is back, with its film and voices. You can set the picture, the camera, the sound and every button. The other realms and playing together were still missing.

![The workshop in version 2.9](pictures/progress/2.9-workshop.jpg)

![Choosing your way in version 2.9](pictures/progress/2.9-ways.jpg)

### 2.8 · 27 December
**Asked:** everything the earlier versions had, but better.  
**Built:** four realms one after another: the Drowned Cathedral, the Furnace Below, the Quiet and the Glass Between Stars. Each has its own rule and its own keeper. There are ten heroes with three weapons each, thirteen spells and nineteen kinds of monsters, and the game remembers your run when you close it. It draws less for each picture than 2.7. The other realms, the hub and playing together are not in it yet.  
**Players said:** too simple. It should have everything that 2.6 has.

![The Snuffer in version 2.8](pictures/progress/2.8-snuffer.jpg)

![The heroes of version 2.8](pictures/progress/2.8-choose.jpg)

### 2.7 · 27 December
**Asked:** make the new version with Babylon.js, an engine that runs in the browser.  
**Built:** one realm to compare with the full game: the Drowned Cathedral with its boss, the Snuffer. The hero runs in every direction while striking, and the models are much lighter. Its speed on a real PC is not measured yet.  
**Players said:** it runs smoothly in the browser of a phone. It will now grow step by step into the full game.

![The Snuffer in version 2.7](pictures/progress/2.7-boss.jpg)

---

## The game in Godot (24 December to now)

### 2.6 · 27 December
**Asked:** repair the movement and the lag of 2.5, and use the new monster pictures.  
**Built:** a blow no longer pulls the hero forward when you walk another way. Monsters and chests are loaded before a realm starts, not in the middle of a fight. Twelve monsters and four bosses are made anew from Asad's pictures, and there are three new halls: The Bait, The Scarecrow and The Lighthouse Keeper.

![The new monsters of 2.6](pictures/progress/2.6-new-monsters.jpg)

### 2.5 · 27 December
**Asked:** use the two monster pictures Asad made.  
**Built:** the Wickless and the Night Walker are made anew from those pictures, with real arms and legs. They stagger towards you and swing one claw after the other.  
**Players said:** in a fight the hero only moves forward, and the game lags. Both were taken on in 2.6.  

![From picture to monster](pictures/progress/2.5-pictures-to-monsters.jpg)

### 2.4 · 27 December
**Asked:** better swings, and bosses with better attacks.  
**Built:** close-combat weapons use recorded human movement. Eleven bosses strike two to five times in a row, and a red shape shows where each blow lands. After the last one the boss stands open inside a gold ring.  

![Swings before and after](pictures/progress/2.4-swings-before-after.jpg)

### 2.3 · 27 December
**Asked:** look at the game and find what can be better.  
**Built:** fire burns behind the fighters, so you can see them. There are half as many monsters, but they are stronger and work together. Every boss has three stages that change the hall, and twelve have their own music.  

![Before and after](pictures/progress/2.3-before-after.jpg)

### 2.2 · 27 December
**Asked:** monsters that fight back, scarier bosses and traps, and a way to compare weapons.  
**Built:** monsters guard, strike back and attack from two sides. Bosses arrive in the dark, eyes first. There are six kinds of traps, and you can lay weapons side by side.  

### 2.1.1 · 27 December
**Players said:** 2.1 is far too slow, and some bosses never show up.  
**Built:** the picture now gets lighter by itself when the computer can't keep up. The bosses always come, and every card can be chosen with a controller.  

### 2.1 · 26 December
**Players said:** 2.0.1 is a bit better, but one boss can't be seen and The Long Fall plays badly.  
**Built:** changes in every realm. There is a new rope swing, time stops when you dodge late in The Stopped Hall, and The Flat Page became six places. Flying bosses no longer sink out of the picture.  

### 2.0 and 2.0.1 · 26 December
**Players said:** 1.9 has bugs, shooting feels soulless, and you can see the pixels.  
**Built:** no new realm this time. One fight was made as good as possible first: the Kindler in The Drowned Cathedral. It got a sharp picture, simulated fire, heavier shots and better hands.  

### 1.6 to 1.9 · 25 and 26 December
**Asked:** turn Asad's pictures into realms that each play differently.  
**Built:** four realms, one per version.  

| Version | Realm | What is special |
|---|---|---|
| 1.6 | The Stopped Hall | Shots hang in the air until the clock strikes |
| 1.7 | The Kitchen Floor | You are as small as an ant, and a boot comes down |
| 1.8 | The Unread Library | The paper floor burns, and the boss is a paper dragon |
| 1.9 | The White Arena | Your steps draw a line, and a closed ring strikes |

1.6 also brought dark music and a new main screen.

### 1.4 and 1.5 · 25 December
**Players said:** 1.3 is a 7 out of 10, and the second level is bad.  
**Built:** a lower camera, painted backgrounds and a new second level. You can throw your weapon. In 1.5 every hero got three weapons of their own.  

### 0.5 to 1.3 · 25 December
**Asked:** play it yourself, judge it strictly, and keep improving.  
**Built:** nine versions in one night and morning.  

- A new story with spoken lines and two endings
- 13 new monsters and seven kinds of halls
- Heroes that change shape in every realm
- Weapons with rarity and random powers
- Two players on one keyboard

### 0.4 · 24 December
**Players said:** choosing a hero is still bad, the legs are in the ground, and the hand doesn't hold the sword.  
**Built:** hands that close round the weapon, heroes on a stone platform, a map, longer realms, and advice on which skill fits your hero.  

### 0.3 · 24 December
**Players said:** 0.2 looks cheap, the camera is too low, and the controller doesn't work.  
**Built:** eight realms, four players on one screen, a view from above, flasks, an inventory, a forge, clothes and controller settings.  

![Weapons in the hand](pictures/progress/godot-0.3-weapons-in-hand.jpg)

### 0.2 · 24 December
**Asked, from a friend's list:** a workshop between runs, more weapons and spells, a boss for every level, and levels that play very differently.  
**Built:** five levels, among them a side-scroller, a black and white level and one with a grappling hook.  

![The Flat Page and The Quiet](pictures/progress/godot-0.2-flat-page-and-quiet.jpg)

### 0.1 · 24 December
**Asked:** a real 3D engine, and characters like Asad's dark paintings.  
**Built:** the first realm, The Drowned Cathedral, for Windows and Android.  

![The first fight in Godot](pictures/progress/godot-0.1-fight.jpg)

---

## The game in the browser (23 and 24 December)

### Version 6 to 6.2 · 24 December
**Asked:** look exactly like the stained-glass pictures.  
**Built:** heroes, monsters and floors of glass, and heroes that change shape in every realm. 6.2 added a tenth hero, the Glassblower.  

![Version 6.1 in play](pictures/progress/6.1-in-play.jpg)

### Version 5 and 5.1 · 23 December
**Players said:** 4.1 looks like an old console game, with a bad camera and stiff bodies.  
**Built:** recorded human movement, a new camera, real light, faces, and menus with pictures instead of text.  

![Version 5.1](pictures/progress/fights-5.1.jpg)

### Version 4.1 · 23 December
**Asked:** real 3D, longer levels, controllers and an inventory.  
**Built:** the first 3D version, with 3D heroes, monsters and weapons.  

![The first 3D version](pictures/progress/4-first-3d.jpg)

### Version 3 · 23 December
**Asked:** much better mechanics.  
**Built:** a perfect dodge, a big move for each hero, doors that show their reward, and elite monsters.  

![Version 3](pictures/progress/3-doors.jpg)

### Version 2 · 23 December
**Asked:** combat like Hades, more bosses, four players and a space realm.  
**Built:** all of these, with heroes that really walk and swing.  

### Version 1 · 23 December
**Asked:** a roguelike in which every stage is a different kind of game, with a dark gothic look.  
**Built:** first a [design with pictures](design), then a game with nine heroes and four realms.  

---

## Get an older version back

[All versions](VERSIONS.md) shows which ones are on GitHub, and how to play them again. Everything up to 2.5 was uploaded on 27 December, so GitHub shows that day for every older version.
