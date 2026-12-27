# Fractured Realms

A 3D action roguelike for Windows and Android, for one to four players on one screen. Every realm is a pane of one broken stained-glass window, and every pane plays differently.

![Bosses in their third stage](pictures/progress/2.3-bosses-stage-3.jpg)

## Download version 2.5

| For | File | How to start |
|---|---|---|
| **Windows** | **[Download for Windows](../../../releases/download/fractured-realms-2.5/Fractured-Realms-2.5-Windows.zip)** (492 MB) | Unzip it, then double-click **Fractured Realms.exe**. If Windows warns you, choose *More info*, then *Run anyway*. |
| **Android** | **[Download for Android](../../../releases/download/fractured-realms-2.5/Fractured-Realms-2.5-Android.apk)** (298 MB) | Open the file on your phone and allow the installation. |

Older versions are on the [downloads page](../../../releases). The green *Code* button on GitHub gives you the files we build the game from, not the game itself.

## What you do in it

1. **Choose a hero.** There are ten, each with three weapons that only they can use.
2. **Choose your realms.** After every boss you pick the next one. There are twelve, and your hero changes shape in each.
3. **Fight.** Wait for the glint, dash, and hit back. Every boss has three stages.
4. **Come back stronger.** Glass you earn stays yours when you fall. Spend it in the workshop.

![Bosses strike in rows](pictures/progress/2.4-bosses-in-rows.jpg)

<details>
<summary><b>The buttons</b></summary>

| | Keyboard and mouse | Xbox / PlayStation |
|---|---|---|
| Move | W A S D | Left stick |
| Strike | Left mouse | X / Square |
| Special | Right mouse | Y / Triangle |
| Dash | Space | A / Cross |
| Spell | E | B / Circle |
| Big move | R | RB / R1 |
| Flask | Q | D-pad up |
| Next weapon | X | D-pad right |
| Throw | G | D-pad left |
| Use, take | F | B / Circle |
| Bag | I | View / Create |
| Map | M | D-pad down |

You can change all of them in Settings. The whole guide is in [Read me.txt](<godot/win/Read me.txt>).
</details>

## How we made it

**[Read the story of every version](HISTORY.md)**: what Asad asked for, what was built, and what people thought of it. We add to it with every new version.

| Then: version 3, 23 December | Now: version 2.5 in the new engine, 27 December |
|---|---|
| ![Version 3](pictures/progress/3-snuffer.jpg) | ![Version 2.5](pictures/progress/2.5-new-monsters-in-play.jpg) |

## What is in the folders

| Folder | What you find there |
|---|---|
| [pictures](pictures) | Pictures of the game in every version, and all the paintings behind it |
| [godot](godot) | The game as it is now. `godot/game` is the project |
| [browser-version](browser-version) | The first game, which ran in a web browser |
| [design](design) | The very first plan |
| [licences](licences) | The licences of the free work we use |

<details>
<summary><b>For people who want to build it</b></summary>

- **The game:** open `godot/game/project.godot` in Godot 4.8. The first start takes a while, because Godot prepares all pictures.
- **The browser version:** run `npm start` in `browser-version`, then open http://localhost:8123.
- **Tools:** the scripts in `godot/tools` and `godot/sync.py` were written for our own build machine and expect the project in `/root/gd`.
- **Android:** the signing key is not in here. Without it you can build your own app, but not an update for the one above.
</details>

## Made by

Asad and a friend, built with Claude.

Movement: KayKit and Quaternius (CC0). Spells: Effekseer (MIT). Pixel effects: pixelfx by Hugo Duprez, Patch (MIT). Engine: Godot (MIT). Lettering: Grenze Gotisch and Alegreya Sans (SIL Open Font License). Sounds, music and voices: made with Mirelo and ElevenLabs. Icons in the browser version: game-icons.net by Lorc, Delapouite and others (CC BY 3.0).
