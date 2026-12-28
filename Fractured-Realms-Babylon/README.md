# Fractured Realms 2.9, the Babylon.js version

Twelve realms in the browser, on a computer or a phone. Every run leads through a few of them, and through a mirror you choose which. From now on the game is made here. New in 2.9: eight more realms, playing together with up to four, a workshop between runs, a story, choices behind every hall, and settings for everything.

**[Play it](play/Fractured-Realms-2.9.html)**: open this file, press the download button, and double-click the file you get. · **[The full game](../Fractured-Realms)**

[![The Snuffer](pictures/snuffer.jpg)](play/Fractured-Realms-2.9.html)

| Realm | What is different there | Keeper |
|---|---|---|
| The Drowned Cathedral | Lamps go out. You hit harder in their light | The Snuffer |
| The Furnace Below | The floor breathes fire. Throw monsters against a brazier | The Iron Mouth |
| The Quiet | No colour until you fight for it. Bells stun | The Choir |
| The Glass Between Stars | No walls. Throw monsters over the edge | The Orrery |
| The Stopped Hall | Strike a shot back and time slows down | The Regulator |
| The Kitchen Floor | You are as small as a beetle. A shoe comes down, buttons roll | The Step |
| The Unread Library | Fire eats the floor, ink puts it out | The Unfinished Tale |
| The White Arena | Run a circle of ink around them | The Scrawl |
| The Real World | A flooded street at night. Mind the cars, they do not stop | The Landlord |
| The Flat Page | Seen from the side: jump, climb, dash over thorns, outrun the ink | The First Draft |
| The Long Fall | Seen from the side: swing from chandelier to chandelier on a hook | The Chandelier |
| The Broken Window | She uses all of it | Isaude |

- Ten heroes with three weapons each that only they can use, a big move of their own and thirteen spells to choose from. Ten of the weapons are locked at first.
- After every hall you choose the way: hunt, duel, thief, ambush, nests, vigil, dark, lamps, keeper or hunter, each with its own reward.
- Weapons in four qualities with powers of their own, facets that change a blow, chests, cursed chests and fountains.
- Traps that also hurt monsters, and barrels to blow up beside them.
- The workshop: upgrades, forging, eleven coats, a pattern of thirty panes, six vows for more glass, and a book of all your runs.
- A story: an opening film, the glazier, ghosts, landmarks, a memory after every keeper and two endings.
- Fifty kinds of monsters. They block, call each other, close in when you keep away and punish drinking. Leaders have two powers, and twelve keepers fight in three stages.
- Settings: three pictures and Auto, three cameras and zoom, every key and controller button, dead zone, button size, left-handed, aim help, shaking, small map and more.
- The game remembers the run: close it, and go on where you were.

Playing together: two to four people in front of one screen, each with a hero, weapon and upgrades of their own. Press "Play together" on the title page. Everyone who presses a button joins: on a controller, or two on one keyboard. Who falls is helped up by standing beside them; when all have fallen, you begin the hall again.

![Four players in the cathedral](pictures/together.jpg)

| | | |
|---|---|---|
| ![](pictures/drowned.jpg) | ![](pictures/furnace.jpg) | ![](pictures/quiet.jpg) |
| ![](pictures/space.jpg) | ![](pictures/clock.jpg) | ![](pictures/kitchen.jpg) |
| ![](pictures/library.jpg) | ![](pictures/arena.jpg) | ![](pictures/city.jpg) |
| ![](pictures/flat-page.jpg) | ![](pictures/long-fall.jpg) | ![](pictures/chandelier.jpg) |
| ![](pictures/window.jpg) | ![](pictures/workshop.jpg) | ![](pictures/ways.jpg) |

You run where you push, in every direction, also in the middle of a blow.

|  | Keyboard and mouse | Controller |
|---|---|---|
| Run | W A S D | Left stick |
| Strike | Left mouse | X |
| Dash | Space | A |
| Special of the weapon | Right mouse | Y |
| Spell | E | B |
| Big move, when the bar is full | R | RB |
| Flask | Q | D-pad up |
| Use, take | F | LB |
| Next weapon, throw the spare | G, T | D-pad right, left |
| What you carry, map | Tab, M | View, right stick |
| Nearer, further | Mouse wheel | |
| Menu | Esc | Start |

In the two realms seen from the side Space or A jumps, Shift or the left trigger dashes, and in The Long Fall the special button is the hook. Every one of them can be changed in the settings.

The second player on the keyboard: arrows to run, J strike, K special, L dash, U spell, O big move, P flask, I use. Two on one keyboard each keep to their own half.

On a phone: the left thumb runs, the buttons are on the right.

## Made with

| | What it does here | Licence |
|---|---|---|
| [Babylon.js](https://github.com/BabylonJS/Babylon.js) | Draws everything | Apache 2.0 |
| [Recast Navigation](https://github.com/recastnavigation/recastnavigation), through [recast-navigation-js](https://github.com/isaac-mason/recast-navigation-js) | Monsters find their way around things | Zlib and MIT |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics), through [JoltPhysics.js](https://github.com/jrouwe/JoltPhysics.js) | Broken pieces fall, roll and lie | MIT |
| [Effekseer](https://github.com/effekseer/Effekseer), as [built for Akashic Engine](https://github.com/akashic-games/effekseer-for-akashic-engine) | Bursts, lightning, frost and fire | MIT |
| [pixelfx](https://github.com/patch-gg/pixelfx) by Hugo Duprez | Blows, bursts and spells in The Flat Page, drawn dot by dot | MIT |

## Build

    npm install
    npm start            # builds and serves it on http://localhost:8127
    node tools/build.mjs --one   # one HTML file in dist/ that starts with a double-click
    npm test             # tries every weapon and plays whole runs by itself, needs Playwright with Chromium

`npm run assets` makes `public/a` again from the Godot version's models, pictures and sounds.

## Credits

Engine: [Babylon.js](https://github.com/BabylonJS/Babylon.js) (Apache 2.0). Movements: KayKit and Quaternius (CC0). Lettering: Grenze Gotisch and Alegreya Sans (SIL Open Font License). Sounds, music, voices, models and pictures are the same as in the Godot version, see [how we built it](../Fractured-Realms/HOW-WE-BUILT-IT.md).
