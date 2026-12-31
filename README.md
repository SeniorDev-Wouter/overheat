# Overheat

An anti-gravity racing game. Race bots, or host a lobby and race your friends.

`index.html` is the finished game in one file. It is made from `src`, so never edit it by hand:

    node build.js

## Where things are

- `src/core`: the engine. Track, driving, weapons, bots, camera, sound, menu, online. It knows no map by name.
- `src/maps/<name>/map.js`: everything of one map: track, colours, music, scenery, sounds, animals, and its own pieces of the materials.
- `src/maps/<name>/card.js`: the card of the map in the menu.
- `src/racers/<name>.js`: everything of one racer: its two items, their numbers, effects and sounds, and how a bot uses them. `hull` builds its ship; without one it flies the standard ship (see the top of `src/core/ships.js`).
- `src/racers/list.txt`: the racers, in the order of the menu.
- `src/maps/list.txt`: the maps, in the order of the menu.
- `src/core/notes.js`: the patch notes. Every version gets an entry at the top.

## Adding a map

1. Make a folder in `src/maps` with a `map.js` and a `card.js`. Redline is the shortest example.
2. Add its name at the end of `src/maps/list.txt`.
3. Run `node build.js`.

A map only has to have a name, a text, a start, corners, a look, an icon and music. All the rest is optional, and the engine asks for it when it is there:

| What | Names |
| --- | --- |
| Track | `loops` `rolls` `spins` `jumps` `air` `widths` `path` `flow` `lean` `ownUp` `padEnd` `noPad` |
| Places on the lap | `places` `place` |
| Scenery | `build` `leave` `hidden` `ground` `blocks` `noBlock` `arches` `noGate` `dips` |
| Every frame | `move` `draw` `light` `blur` `sharp` `indoors` `rays` `wet` |
| Camera and flight | `eye` `turn` `lens` `flight` `airName` |
| Sound | `sound` `sfx` `calls` |
| Materials | `glsl` (its own pieces, see `GLSL` in `src/core/light.js`) and `uniforms` |

## Adding a racer

1. Make a file in `src/racers`. What an item can have is listed at the top of `src/core/weapons.js`.
2. Add its name to `src/racers/list.txt`.
3. Run `node build.js`.

A new item that others have to see online also needs a place in `pack` and `take` in `src/core/online.js`.

## Checking

    test/check.sh              # compares all maps with the last approved version
    PARTS=race test/check.sh   # quick: only track, bots and sound
    test/check.sh --approve    # makes the current version the one to compare with

It drives a fixed race with bots on every map and compares the track, the race, the sounds, 26 pictures per lap, the menu and what a map leaves behind when you switch. It needs `playwright-core` and a headless Chrome, see the top of the script.
