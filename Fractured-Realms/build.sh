#!/bin/bash
# Makes the playable Windows game again from the files on GitHub. Runs on Linux (or WSL on Windows).
#   bash build.sh        the newest version
#   bash build.sh 2.4    version 2.4 (also 2.3, 2.5 and 2.6)
# Needs git, curl, unzip, python3, xvfb and mesa-vulkan-drivers, about 6 GB of space and 10 to 30 minutes.
set -euo pipefail
cd "$(dirname "$0")"
V=${1:-newest}; REF=HEAD
[ "$V" = newest ] || REF=$(git log -1 --format=%H --fixed-strings --grep "Godot version $V (")   # every version is one commit with this title
[ -n "$REF" ] || { echo "Version $V is not here. See VERSIONS.md."; exit 1; }
W=${BUILD_DIR:-$PWD/build}/$V; GD=${GODOT_DIR:-$PWD/build/godot-engine}
T=$HOME/.local/share/godot/export_templates/4.8.stable
U=https://github.com/godotengine/godot/releases/download/4.8-stable; G=$GD/Godot_v4.8-stable_linux.x86_64
[ ! -e "$W" ] || { echo "$W exists already. Remove it first."; exit 1; }
mkdir -p "$W" "$GD" "$T"

[ -x "$G" ] || { curl -fL -o "$GD/g.zip" $U/Godot_v4.8-stable_linux.x86_64.zip; unzip -qo "$GD/g.zip" -d "$GD"; rm "$GD/g.zip"; }
[ -f "$T/windows_release_x86_64.exe" ] || { curl -fL -o "$GD/t.zip" $U/Godot_v4.8-stable_export_templates.tpz; unzip -qoj "$GD/t.zip" templates/windows_release_x86_64.exe templates/version.txt -d "$T"; rm "$GD/t.zip"; }

git archive "$REF" godot | tar x -C "$W" --strip-components=1
cd "$W"; sed -i "s#/root/gd#$W#g" sync.py; python3 sync.py > sync.log
"$G" --headless --path exp --import > build.log 2>&1 || true   # the first import may end with a warning code; the export below is the real check
# since 2.6 the light programs are built in too, and that needs a screen: a real one, or xvfb with software Vulkan
S=(); [ -n "${DISPLAY:-}" ] || S=(xvfb-run -a)
"${S[@]}" "$G" --editor --rendering-method forward_plus --audio-driver Dummy --path exp --export-release Win "../win/Fractured Realms.exe" >> build.log 2>&1
[ "$(stat -c %s "win/Fractured Realms.exe")" -gt 400000000 ] || { echo "The build is not complete, see $W/build.log"; exit 1; }
echo "Ready: $W/win"
