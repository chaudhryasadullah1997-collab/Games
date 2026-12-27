# Fractured Realms 2.8, the Babylon.js version

Four realms, one after another, in the browser on a computer or a phone. Version 2.7 had one realm and one hero, and this is the first step to the full game.

**[Play it](play/Fractured-Realms-2.8.html)**: open this file, press the download button, and double-click the file you get. · **[The full game](../Fractured-Realms)**

[![The Snuffer](pictures/snuffer.jpg)](play/Fractured-Realms-2.8.html)

| Realm | What is different there | Keeper |
|---|---|---|
| The Drowned Cathedral | Lamps go out. You hit harder in their light | The Snuffer |
| The Furnace Below | The floor breathes fire. Throw monsters against a brazier | The Iron Mouth |
| The Quiet | No colour until you fight for it. Bells stun | The Choir |
| The Glass Between Stars | No walls. Throw monsters over the edge | The Orrery |

- Ten heroes with three weapons each that only they can use, a big move of their own and thirteen spells to choose from.
- Nineteen kinds of monsters, some of them Swift, Shielded or Volatile, and four keepers in three stages.
- Thirty-one upgrades and seven curses.
- The game remembers the run: close it, and go on where you were.

Not in it yet: the other realms, the hub with its workshop, playing together. They are in the [Godot version](../Fractured-Realms).

| | | |
|---|---|---|
| ![](pictures/drowned.jpg) | ![](pictures/furnace.jpg) | ![](pictures/quiet.jpg) |
| ![](pictures/space.jpg) | ![](pictures/choose.jpg) | |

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
| Menu | Esc | Start |

On a phone: the left thumb runs, the buttons are on the right.

## Build

    npm install
    npm start            # builds and serves it on http://localhost:8127
    node tools/build.mjs --one   # one HTML file in dist/ that starts with a double-click
    npm test             # tries every weapon and plays whole runs by itself, needs Playwright with Chromium

`npm run assets` makes `public/a` again from the Godot version's models, pictures and sounds.

## Credits

Engine: [Babylon.js](https://github.com/BabylonJS/Babylon.js) (Apache 2.0). Movements: KayKit and Quaternius (CC0). Lettering: Grenze Gotisch and Alegreya Sans (SIL Open Font License). Sounds, music, voices, models and pictures are the same as in the Godot version, see [how we built it](../Fractured-Realms/HOW-WE-BUILT-IT.md).
