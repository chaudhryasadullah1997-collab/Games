# Fractured Realms 2.7, the Babylon.js version

**[Play it](play/Fractured-Realms-2.7.html)**: open this file, press the download button, and double-click the file you get. · **[The full game](../Fractured-Realms)**

[![The browser version](../Fractured-Realms/pictures/progress/2.7-fight.jpg)](play/Fractured-Realms-2.7.html)

One realm of the game, the Drowned Cathedral, rebuilt to run in the browser: three courts, five kinds of monsters and the Snuffer. You play the Lamplighter with the Wick Blade. The other heroes, realms and playing together are still only in the Godot version.

You run where you push, in every direction, also in the middle of a blow.

|  | Keyboard and mouse | Controller |
|---|---|---|
| Run | W A S D | Left stick |
| Strike | Left mouse | X |
| Dash | Space | A |
| Spin | Right mouse | Y |
| Lantern | E | B |
| Daybreak, when the bar is full | R | RB |
| Flask | Q | D-pad up |
| Menu | Esc | Start |

On a phone: the left thumb runs, the buttons are on the right.

## Build

    npm install
    npm start            # builds and serves it on http://localhost:8127
    node tools/build.mjs --one   # one HTML file in dist/ that starts with a double-click
    npm test             # plays it by itself, needs Playwright with Chromium

`npm run assets` makes `public/a` again from the Godot version's models, pictures and sounds.

## Credits

Engine: [Babylon.js](https://github.com/BabylonJS/Babylon.js) (Apache 2.0). Movements: KayKit and Quaternius (CC0). Lettering: Grenze Gotisch and Alegreya Sans (SIL Open Font License). Sounds, music, voices, models and pictures are the same as in the Godot version, see [how we built it](../Fractured-Realms/HOW-WE-BUILT-IT.md).
