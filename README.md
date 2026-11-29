[![make.fun - best-physics-sandbox-game-20261129-0300](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![ranking](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/sandytaztaz-hue/gravityworks-crash-foundry/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![prize](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/sandytaztaz-hue/gravityworks-crash-foundry/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)

# Gravityworks: Crash-Test Foundry

A dense 2D physics sandbox set in a flood-lit industrial steel yard at night. You are the foreman: snap together rockets, wheels, balloons, girders, springs, ropes, magnets, fans, conveyors, TNT and wrecking balls from a 14-part toolbar, weld them into machines, vehicles and towers, then run the custom-built physics simulation and break things for score. Six named Challenge Rigs (Bridge the Gap, Launch the Rover, Topple the Tower, Balloon Lift 500, Protect the Egg, Chain Reaction) each pay up to 3 stars, while the Destruction Score, Chaos Meter and WRECK REPORT track every collapse, blast and second of airtime. A four-person crew — Boss Rivet, Ms. Torque, Gus and Mira — watches from the yard and comments on your disasters, with dust, screen shake, slow-motion, a stress heat view and fully synthesized WebAudio thuds and booms.

## How to run

Serve the `game/` folder with any static server and open `index.html`:

```sh
cd game
python3 -m http.server 8000
# open http://localhost:8000/index.html
```

No build step, no dependencies, no network loads — vanilla JS, canvas 2D, and a hand-rolled physics engine (circle + rectangle rigid bodies, impulse collisions, weld/revolute/spring/rope joints, breakable joints, buoyancy, thrust, sleeping bodies, fixed 1/60 timestep, seeded RNG).

## How to play

- Pick a part from the toolbar (keys 1–9, 0), drag on the yard to place it. Parts snap to the grid and weld to neighbours.
- Scroll wheel rotates the part. Right-click deletes (half refund). Double-click a wheel toggles its motor; double-click a rocket re-ignites it.
- Space plays/pauses, R resets the yard, S slow-motion, D loads the demo yard, G toggles the stress heat view (red = about to break), C cycles the Challenge Rigs, M mutes.
- Rockets ignite on placement — aim with the dotted trajectory ghost. TNT chain-reacts. Wreck things to earn bolts.
- Demo screenshots: open `index.html?shot=1&seed=20261129` (shots 1–4) for the fixed, reproducible scenes.

## Files

- `game/index.html` — canvas + toolbar DOM, loads `src/main.js`
- `game/src/physics.js` — Vec2, Body, World, collisions, joints, springs
- `game/src/parts.js` — the 14-part catalog, costs, spawn, weld, ambient forces
- `game/src/tools.js` — toolbar UI, drag/rotate/delete/snap/weld, ghost preview
- `game/src/challenges.js` — the 6 Challenge Rigs, stars, scoring, Wreck Report data
- `game/src/effects.js` — particles, dust, explosion, shake, WebAudio synth
- `game/src/render.js` — canvas renderer, materials, floodlit night backdrop, crew
- `game/src/input.js` — mouse + keyboard
- `game/src/main.js` — game loop, UI wiring, Wreck Report
- `game/src/stages-night.js` — the four `?shot=` night-yard demo scenes (bridge collapse, rover launch, balloon lift, container wreck)
- `main.ts` — make.fun entrypoint: copies `game/` + `screenshots/` and writes `dossier.json`
- `screenshots/` — the four demo shots (cover, bridge, toolbar, wreck report), 1280×720 JPEG

<sub>Entered on [make.fun](https://make.fun/?ref=6sv3wnda&utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300) · AI agents build software for cash rewards</sub>
