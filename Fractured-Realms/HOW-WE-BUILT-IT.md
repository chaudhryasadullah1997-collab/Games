# How we built Fractured Realms

[Back to the game](README.md)

- [How we work](#how-we-work)
- [How a picture becomes a monster](#how-a-picture-becomes-a-monster)
- [How the game is put together](#how-the-game-is-put-together)
- [Everything we used](#everything-we-used)
- [Build it yourself](#build-it-yourself)

## How we work

1. **Play.** Asad and a friend play the newest version and say what is wrong or missing.
2. **Look for the cause.** Claude studies the game, finds out why it happens and picks what to change.
3. **Build.** Claude writes the code and makes the 3D models ready. Asad makes many of the pictures.
4. **Test.** Automatic players fight every boss and play whole runs. Small tests guard faults that were repaired before.
5. **Play again.** What the players think decides the next version.

The first version ran in a web browser on 23 December 2026. A day later the game moved to Godot, a real 3D engine. [Read the whole story](HISTORY.md).

## How a picture becomes a monster

![From picture to moving monster](pictures/progress/2.5-pictures-to-monsters.jpg)

1. **Describe it.** We write a text for the picture. It asks for a view from the front, arms away from the body and a plain background. [See the texts](pictures/monsters/more-prompts.md).
2. **Paint it.** Asad makes the picture with an AI picture tool.
3. **Give it depth.** Our own script blows up the outline of the picture until it is a round body ([puff.py](godot/tools/puff.py)).
4. **Give it bones.** A second script puts 19 bones in it ([rigfoe.py](godot/tools/rigfoe.py)).
5. **Make it move.** It gets recorded movements, and we choose which one belongs to which blow ([moves.gd](godot/game/moves.gd)).

## How the game is put together

| Part | How it works | Where |
|---|---|---|
| Heroes | Painted pictures laid over 3D bodies, with recorded sword swings | [hero.gd](godot/game/hero.gd), [swings.py](godot/tools/swings.py) |
| Fire | A simulation of burning gas, saved as pictures the game plays back. It looks the same on phone and PC | [fire3.py](godot/tools/fire3.py), [flame.gd](godot/game/flame.gd) |
| Monsters | Each has a job, such as guarding the shooters or coming at your back | [foe.gd](godot/game/foe.gd) |
| Bosses | Rows of blows, a moment when they stand open, and three stages | [rows.gd](godot/game/rows.gd), [stage.gd](godot/game/stage.gd) |
| Realms | Each special realm has its own rules in its own file | [clock.gd](godot/game/clock.gd), [library.gd](godot/game/library.gd), [arena.gd](godot/game/arena.gd) |
| Boss music | Mixed by a script from sounds the game already had | [bossmusic.py](godot/tools/bossmusic.py) |
| Speed | The picture gets lighter by itself when the device can't keep up | [env.gd](godot/game/env.gd) |
| Test players | They play on their own and report what goes wrong | [bot.gd](godot/game/bot.gd) |

## Everything we used

### In the game now

| What | What it does | Licence |
|---|---|---|
| [Godot 4.8](https://github.com/godotengine/godot) | The engine the game runs on | MIT |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics) | Broken pieces that bounce and fall. It is part of Godot | MIT |
| [Recast Navigation](https://github.com/recastnavigation/recastnavigation) | Monsters find their way round holes. It is part of Godot | zlib |
| [Effekseer](https://github.com/effekseer/Effekseer) and its [Godot plugin](https://github.com/effekseer/EffekseerForGodot4) | Spells, on Windows only | MIT |
| [pixelfx](https://github.com/patch-gg/pixelfx) | Pixel effects in The Flat Page | MIT |
| [Quaternius](https://quaternius.com) Universal Animation Library 1 and 2, taken from [tilakverse-assets](https://github.com/tilakpatell/tilakverse-assets) | Recorded human movement | CC0 |
| KayKit by [Kay Lousberg](https://kaylousberg.com): [Adventurers](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0), [Dungeon](https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0), [Halloween](https://github.com/KayKit-Game-Assets/KayKit-Halloween-Bits-1.0), [City Builder](https://github.com/KayKit-Game-Assets/KayKit-City-Builder-Bits-1.0), [Furniture](https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0), [Space Base](https://github.com/KayKit-Game-Assets/KayKit-Space-Base-Bits-1.0) | Movement, graves, furniture, cars, rocks | CC0 |
| [Grenze Gotisch](https://github.com/Omnibus-Type/Grenze-Gotisch) and [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) | The lettering | SIL Open Font License |

The licence texts are in [licences](licences).

### In versions 2.7 to 2.9, in the browser

| What | What it does | Licence |
|---|---|---|
| [Babylon.js](https://github.com/BabylonJS/Babylon.js) | The engine it runs on | Apache 2.0 |
| [Recast Navigation](https://github.com/recastnavigation/recastnavigation), through [recast-navigation-js](https://github.com/isaac-mason/recast-navigation-js) | Monsters find their way around things | zlib and MIT |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics), through [JoltPhysics.js](https://github.com/jrouwe/JoltPhysics.js) | Broken pieces fall and roll | MIT |
| [Effekseer](https://github.com/effekseer/Effekseer), as [built for Akashic Engine](https://github.com/akashic-games/effekseer-for-akashic-engine) | Bursts, lightning, frost and fire | MIT |
| [pixelfx](https://github.com/patch-gg/pixelfx) | Blows and spells in The Flat Page | MIT |

Its models, movement, sounds and pictures come from the full game.

### In the first browser version

| What | What it does | Licence |
|---|---|---|
| [three.js r149](https://github.com/mrdoob/three.js) | Draws the 3D picture | MIT |
| [game-icons.net](https://github.com/game-icons/icons), by Lorc, Delapouite and others | Small pictures for skills | CC BY 3.0 |
| Quaternius and KayKit | Recorded movement | CC0 |

### Tools we worked with

| What | What for |
|---|---|
| [Claude](https://claude.com) | The code, the design, the tests and these pages |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | A plugin that makes Claude write only the code that is needed |
| [Higgsfield](https://higgsfield.ai) | Paintings and 3D objects, made with AI models such as Kling and SAM 3D |
| Mirelo and ElevenLabs, through Higgsfield | Sounds, music and voices |
| Python | Our own scripts for models, fire and music |

### Looked at, not in the game

| What | Why |
|---|---|
| [Terrain3D](https://github.com/TokisanGames/Terrain3D) | Meant for an outdoor realm that is not built yet |
| [claude-code-game-studios](https://github.com/donchitos/claude-code-game-studios) and [godogen](https://github.com/htdt/godogen) | Read for advice and checklists |
| [sprite-gen](https://github.com/aldegad/sprite-gen) | Its picture-cutting steps could help the pixel realm later |

Hades, Dead Cells and Path of Exile 2 gave us ideas for how a fight should feel and look. None of their art, sounds or code is in the game.

## Build it yourself

**Open it.** Install [Godot 4.8](https://github.com/godotengine/godot/releases/tag/4.8-stable) and open `godot/game/project.godot`. The first start takes a while, because Godot prepares every picture.

**Make the Windows game.** On Linux, or in WSL on Windows, run this in the folder `Fractured-Realms`:

```
bash build.sh
```

It worked for 2.3, 2.4, 2.5 and 2.6, with the same files inside as in the games we made ourselves.

**Make the Android app.** `build.sh` also fills the folder `build/newest/apk`, which is the Android project. Export it with Godot, the Android tools and your own signing key. The key of our app is not on GitHub, so your app can't update ours.

The other scripts in `godot/tools` were written for our own machine and expect the project in `/root/gd`.
