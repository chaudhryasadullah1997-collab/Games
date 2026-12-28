<p align="center"><img src="pictures/page/banner.jpg" alt="Fractured Realms"></p>

<p align="center">
<b>A window broke, and every piece of it became a world.</b><br>
A 3D action roguelike for Windows, Android and the browser, for one to four players on one screen.
</p>

<p align="center">
<a href="#play-it"><b>Play it</b></a> &nbsp;·&nbsp;
<a href="#the-realms"><b>Realms</b></a> &nbsp;·&nbsp;
<a href="#the-heroes"><b>Heroes</b></a> &nbsp;·&nbsp;
<a href="HOW-WE-BUILT-IT.md"><b>How we built it</b></a> &nbsp;·&nbsp;
<a href="HISTORY.md"><b>The story</b></a> &nbsp;·&nbsp;
<a href="VERSIONS.md"><b>All versions</b></a>
</p>

![Two fights in version 2.5](pictures/progress/2.5-new-monsters-in-play.jpg)

## Play it

**Want to play now?** Version 2.9 runs in your browser. It has twelve realms, ten heroes, a workshop between runs, and up to four players on one screen. Open [this file](../Fractured-Realms-Babylon/play/Fractured-Realms-2.9.html), press the download button, and double-click the file you get.

[![Version 2.9 in the browser](pictures/progress/2.8-snuffer.jpg)](../Fractured-Realms-Babylon/play/Fractured-Realms-2.9.html)

**Windows and Android apps:** version 2.6 will be on the **[downloads page](../../../releases)**. The page is empty until then.

| Your device | Take the file that ends in | Then |
|---|---|---|
| **Windows** | `Windows.zip` | Unzip it and double-click **Fractured Realms.exe**. If Windows warns you, choose *More info*, then *Run anyway*. |
| **Android** | `Android.apk` | Open it on your phone and allow the installation. |

**A run in four steps**
1. **Choose a hero.** Each of the ten has three weapons that only they can use.
2. **Choose your realms.** After every boss you pick the next one, and your hero changes shape in each.
3. **Fight.** Wait for the glint, dash, and hit back. Every boss has three stages.
4. **Come back stronger.** The glass you earn stays yours when you fall. Spend it in the workshop.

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

## The realms

Every realm plays differently, and has its own monsters, music and boss.

<table>
<tr>
<td width="33%" valign="top"><img src="pictures/page/realm-drowned.jpg" alt="The Drowned Cathedral"><br><b>The Drowned Cathedral</b><br>Fight on the move. The lamps you strike near light up again.</td>
<td width="33%" valign="top"><img src="pictures/page/realm-page.jpg" alt="The Flat Page"><br><b>The Flat Page</b><br>A pixel side-scroller. Jump, climb and dash over thorns.</td>
<td width="33%" valign="top"><img src="pictures/page/realm-quiet.jpg" alt="The Quiet"><br><b>The Quiet</b><br>Black and white. Colour spreads while you fight well.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="pictures/page/realm-fall.jpg" alt="The Long Fall"><br><b>The Long Fall</b><br>No floor. Hook on to the lights and swing.</td>
<td width="33%" valign="top"><img src="pictures/page/realm-space.jpg" alt="The Glass Between Stars"><br><b>The Glass Between Stars</b><br>Eyes pull you in, and monsters you hit hard fly far.</td>
<td width="33%" valign="top"><img src="pictures/page/realm-city.jpg" alt="The Real World"><br><b>The Real World</b><br>A modern street in the rain. The cars do not stop.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="pictures/page/realm-forge.jpg" alt="The Furnace Below"><br><b>The Furnace Below</b><br>Ants spit fire that stays on the floor.</td>
<td width="33%" valign="top"><img src="pictures/page/realm-clock.jpg" alt="The Stopped Hall"><br><b>The Stopped Hall</b><br>Shots hang in the air. Strike them back when time stops.</td>
<td width="33%" valign="top"><img src="pictures/page/realm-kitchen.jpg" alt="The Kitchen Floor"><br><b>The Kitchen Floor</b><br>You are ant-sized, and a boot comes down.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="pictures/page/realm-library.jpg" alt="The Unread Library"><br><b>The Unread Library</b><br>The floor is paper, and paper burns.</td>
<td width="33%" valign="top"><img src="pictures/page/realm-arena.jpg" alt="The White Arena"><br><b>The White Arena</b><br>Your steps draw a line. Close the ring and it strikes.</td>
<td width="33%" valign="top"><img src="pictures/page/realm-window.jpg" alt="The Broken Window"><br><b>The Broken Window</b><br>The last fight. It opens after four realms.</td>
</tr>
</table>

## The heroes

<table>
<tr>
<td width="20%" valign="top"><img src="pictures/page/hero-lamplighter.jpg" alt="Lamplighter"><br><b>Lamplighter</b><br>The all-rounder. A good first pick.</td>
<td width="20%" valign="top"><img src="pictures/page/hero-cutter.jpg" alt="Cutter"><br><b>Cutter</b><br>Fast and fragile. Has an extra dash.</td>
<td width="20%" valign="top"><img src="pictures/page/hero-kindler.jpg" alt="Kindler"><br><b>Kindler</b><br>The mage. Fireballs and meteors.</td>
<td width="20%" valign="top"><img src="pictures/page/hero-watcher.jpg" alt="Watcher"><br><b>Watcher</b><br>Picks them off from across the room.</td>
<td width="20%" valign="top"><img src="pictures/page/hero-seamstress.jpg" alt="Seamstress"><br><b>Seamstress</b><br>Sets everything up, then one big pull.</td>
</tr>
<tr>
<td width="20%" valign="top"><img src="pictures/page/hero-leadsmith.jpg" alt="Leadsmith"><br><b>Leadsmith</b><br>Slow and sturdy. Throws crowds.</td>
<td width="20%" valign="top"><img src="pictures/page/hero-bellringer.jpg" alt="Bellringer"><br><b>Bellringer</b><br>Holds a crowd at arm's length.</td>
<td width="20%" valign="top"><img src="pictures/page/hero-inkwright.jpg" alt="Inkwright"><br><b>Inkwright</b><br>Long reach, and lines you draw yourself.</td>
<td width="20%" valign="top"><img src="pictures/page/hero-lensgrinder.jpg" alt="Lensgrinder"><br><b>Lensgrinder</b><br>One long beam, then many.</td>
<td width="20%" valign="top"><img src="pictures/page/hero-glassblower.jpg" alt="Glassblower"><br><b>Glassblower</b><br>Fists full of fire.</td>
</tr>
</table>

![The thirty weapons](pictures/page/weapons.jpg)

## The monsters

Many of them began as a picture by Asad. [See how a picture becomes a monster](HOW-WE-BUILT-IT.md#how-a-picture-becomes-a-monster).

![Monsters of version 2.6](pictures/progress/2.6-new-monsters.jpg)

## The bosses

Each boss strikes in rows, and changes the hall twice before it falls.

![Six bosses in their last stage](pictures/progress/2.3-bosses-stage-3.jpg)

## Behind the game

| Page | What you find there |
|---|---|
| **[How we built it](HOW-WE-BUILT-IT.md)** | How a picture becomes a monster, and everything we used, with links and licences |
| **[The story of every version](HISTORY.md)** | What was asked, what was built, and what the players thought |
| **[All versions](VERSIONS.md)** | How to get an older version back |
| **[Pictures](pictures)** | Every version in pictures, and the paintings behind the game |
| **[The game's files](godot)** | The project of the full game, for the Godot engine |
| **[The browser version](../Fractured-Realms-Babylon)** | Version 2.9, made with Babylon.js |

| 23 December: version 3, in the browser | 27 December: version 2.4, in Godot |
|---|---|
| ![Version 3](pictures/progress/3-snuffer.jpg) | ![Version 2.4](pictures/progress/2.4-bosses-in-rows.jpg) |

---

<p align="center">Made by Asad and a friend, built with Claude.<br>Thanks to everyone whose free work is in it: <a href="HOW-WE-BUILT-IT.md#everything-we-used">see the list</a>.</p>
