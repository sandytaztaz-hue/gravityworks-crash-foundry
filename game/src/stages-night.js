// GRAVITYWORKS — stages-night.js
// Floodlit night-yard staging for the four ?shot= demo scenes.
// Every scene is built from scratch on a fresh yard: no tower, no demo
// yard, no reused R1 layout. The yard is lit by floodlight masts under a
// dark teal sky, so steel reads cool blue, wood reads warm amber, and the
// lamp pools on the asphalt do the talking. Each scene stages one loud
// moment — a bridge giving way mid-crossing, a rover leaving its ramp, a
// balloon cradle lifting an egg, and a container stack coming down — with
// its own numbers, its own checklist, and its own rig on the board.
import { Body as NightBody, Joint as NightJoint } from './physics.js';
import { spawnPart as nightPart, applyAmbientForces as nightWind } from './parts.js';
import { CHALLENGES as NIGHT_RIGS } from './challenges.js';

const NIGHT_STEEL = '#9db8cc';
const NIGHT_WOOD = '#d9a55c';
const NIGHT_ROCK = '#54707f';
const NIGHT_ROVER = '#ff7a1a';
const NIGHT_TEAL = '#1d6a72';
const NIGHT_RUST = '#a04a2a';
const LAMP_AMBER = '#ffb020';
const BALLOON_TEAL = '#2fa8a0';
const BALLOON_EMBER = '#e8542f';

function stepWorld(world, count) {
  for (let i = 0; i < count; i++) {
    nightWind(world, 1 / 60);
    world.step(1 / 60);
  }
}

function tough(body) {
  body.hp = 5000;
  body.maxHp = 5000;
  return body;
}

function nightBox(world, x, y, w, h, tint, mass, tilt) {
  const b = new NightBody({ kind: 'box', x, y, w, h, material: 'steel', color: tint, mass, label: 'rig' });
  b.angle = tilt || 0;
  if (mass === 0) b.fixed = true;
  tough(b);
  world.add(b);
  return b;
}

function nightBall(world, x, y, r, tint, mass) {
  const b = new NightBody({ kind: 'circle', x, y, r, material: 'stone', color: tint, mass, label: 'rig' });
  tough(b);
  world.add(b);
  return b;
}

function rigPart(world, id, x, y, angle, tint) {
  const p = nightPart(world, id, x, y, angle || 0);
  if (tint) p.color = tint;
  return tough(p);
}

function relabel(game, tower, snap, boom, score) {
  const set = (id, text, pts) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '<span class="tick">✓</span>' + text + '<span class="pts">' + pts + '</span>';
  };
  set('obj-tower', tower, '+250');
  set('obj-snap', snap, '+100');
  set('obj-boom', boom, '+400');
  set('obj-score', score, '+500');
}

function spotlightRig(game, index, stars, best) {
  const rig = NIGHT_RIGS[index];
  rig.stars = stars;
  rig.best = best;
  game.updateChallengePanel();
}

function chat(game, lines) {
  const log = document.getElementById('bubble-log');
  if (log) log.innerHTML = '';
  for (let i = lines.length - 1; i >= 0; i--) game.say(lines[i][1], lines[i][0]);
}

function settleStats(game, placed, broken, booms, air, blast, topples, stars, bolts, chaos) {
  game.stats = { placed, deleted: 0, broken, explosions: booms, maxAirtime: air, biggestBlast: blast, topples, challengeStars: stars };
  game.bolts = bolts;
  game.chaos = chaos;
}

function finishShot(game) {
  game.running = false;
  game.updateHud();
}

function stageBridgeCollapse(game) {
  game.resetYard();
  const world = game.world;
  const leftCliff = nightBox(world, 200, 548, 280, 24, NIGHT_ROCK, 0, 0);
  const rightCliff = nightBox(world, 1080, 512, 280, 24, NIGHT_ROCK, 0, 0);
  leftCliff.material = 'ground';
  rightCliff.material = 'ground';
  const stubA = rigPart(world, 'plank', 395, 530, 0.03, NIGHT_WOOD);
  const stubB = rigPart(world, 'plank', 505, 526, -0.02, NIGHT_WOOD);
  const stubC = rigPart(world, 'plank', 768, 512, -0.04, NIGHT_WOOD);
  const stubD = rigPart(world, 'plank', 878, 506, 0.02, NIGHT_WOOD);
  const stubE = rigPart(world, 'plank', 988, 502, 0, NIGHT_WOOD);
  world.addJoint(new NightJoint('weld', leftCliff, stubA, { ax: 140, ay: -12, bx: -55, by: 0, stiffness: 0.9, breakAt: 999 }));
  world.addJoint(new NightJoint('weld', stubA, stubB, { ax: 55, ay: 0, bx: -55, by: 0, stiffness: 0.9, breakAt: 999 }));
  world.addJoint(new NightJoint('weld', stubC, stubD, { ax: 55, ay: 0, bx: -55, by: 0, stiffness: 0.9, breakAt: 999 }));
  world.addJoint(new NightJoint('weld', stubD, stubE, { ax: 55, ay: 0, bx: -55, by: 0, stiffness: 0.9, breakAt: 999 }));
  world.addJoint(new NightJoint('weld', rightCliff, stubE, { ax: -147, ay: -12, bx: -55, by: 0, stiffness: 0.9, breakAt: 999 }));
  rigPart(world, 'plank', 600, 592, 0.8, NIGHT_WOOD);
  rigPart(world, 'plank', 665, 548, -0.5, NIGHT_WOOD);
  rigPart(world, 'plank', 735, 605, 1.15, NIGHT_WOOD);
  const rover = nightBox(world, 640, 398, 84, 30, NIGHT_ROVER, 6, 0.28);
  rover.vx = 210;
  rover.vy = -150;
  const wheelA = rigPart(world, 'wheel', 618, 432, 0);
  const wheelB = rigPart(world, 'wheel', 664, 428, 0);
  wheelA.vx = 210;
  wheelA.vy = -150;
  wheelB.vx = 210;
  wheelB.vy = -150;
  world.addJoint(new NightJoint('revolute', rover, wheelA, { ax: -22, ay: 30, bx: 0, by: 0, stiffness: 0.9 }));
  world.addJoint(new NightJoint('revolute', rover, wheelB, { ax: 22, ay: 30, bx: 0, by: 0, stiffness: 0.9 }));
  wheelA.data.motor = 2.2;
  wheelB.data.motor = 2.2;
  const rock = rigPart(world, 'boulder', 700, 616, 0);
  rock.vy = 40;
  game.effects.sparks(560, 540, 12);
  game.effects.sparks(713, 520, 10);
  game.effects.dust(600, 592, 10);
  game.effects.dust(700, 616, 8);
  game.effects.smoke(560, 500, 4);
  game.effects.debrisBurst(665, 548, 8);
  stepWorld(world, 34);
  stubB.stress = 0.92;
  stubD.stress = 0.88;
  stubB.angle += 0.08;
  game.crewPose = { 'Boss Rivet': 'flinch', 'Gus': 'cheer', 'Mira': 'point', 'Ms. Torque': 'point' };
  game.crewShift = { Mira: { dx: 0, dy: 26 } };
  game.shotTitle = { text: 'GAP JUMP!', sub: 'ROVER AIRBORNE  ·  BRIDGE DOWN  ·  MID-SPAN GONE', color: '#e8542f' };
  relabel(game, 'Span the gorge', 'Weld the deck', 'Blow the boulder free', 'Score 1,000+ points');
  NIGHT_RIGS[1].stars = 1;
  NIGHT_RIGS[1].best = 210;
  spotlightRig(game, 0, 2, 740);
  settleStats(game, 19, 23, 1, 4.2, 260, 5, 3, 735, 88);
  chat(game, [['Mira', 'Bridge is going — rover, JUMP it!'], ['Boss Rivet', 'Hold the left span! Somebody catch that rover!'], ['Gus', 'That crack was NOT in the plan!']]);
  finishShot(game);
}

function stageRoverLaunch(game) {
  game.resetYard();
  const world = game.world;
  nightBox(world, 250, 566, 120, 14, NIGHT_STEEL, 0, 0.42);
  nightBox(world, 330, 528, 120, 14, NIGHT_STEEL, 0, 0.42);
  nightBox(world, 410, 492, 120, 14, NIGHT_STEEL, 0, 0.42);
  nightBox(world, 300, 644, 180, 14, NIGHT_STEEL, 6, 0);
  rigPart(world, 'spring', 190, 618, 0);
  const rover = nightBox(world, 560, 398, 84, 30, NIGHT_ROVER, 6, -0.3);
  rover.vx = 260;
  rover.vy = -150;
  const wheelA = rigPart(world, 'wheel', 540, 428, 0);
  const wheelB = rigPart(world, 'wheel', 584, 424, 0);
  wheelA.vx = 260;
  wheelA.vy = -150;
  wheelB.vx = 260;
  wheelB.vy = -150;
  world.addJoint(new NightJoint('revolute', rover, wheelA, { ax: -22, ay: 30, bx: 0, by: 0, stiffness: 0.9 }));
  world.addJoint(new NightJoint('revolute', rover, wheelB, { ax: 22, ay: 30, bx: 0, by: 0, stiffness: 0.9 }));
  wheelA.data.motor = 2.4;
  wheelB.data.motor = 2.4;
  const rocket = rigPart(world, 'rocket', 515, 408, -1.2);
  world.addJoint(new NightJoint('weld', rover, rocket, { stiffness: 0.9, breakAt: 999 }));
  rigPart(world, 'conveyor', 940, 640, 0);
  rigPart(world, 'spring', 860, 624, 0);
  rigPart(world, 'fan', 1030, 600, -Math.PI / 2);
  rigPart(world, 'boulder', 990, 612, 0);
  rigPart(world, 'boulder', 1040, 618, 0);
  rigPart(world, 'boulder', 1015, 566, 0);
  rigPart(world, 'tnt', 1100, 624, 0);
  game.effects.dust(470, 438, 8);
  game.effects.dust(410, 458, 6);
  game.effects.sparks(505, 425, 10);
  game.effects.smoke(540, 400, 3);
  stepWorld(world, 16);
  game.crewPose = { 'Gus': 'swing', 'Mira': 'cheer', 'Boss Rivet': 'cheer', 'Ms. Torque': 'point' };
  game.shotTitle = { text: 'ROVER AWAY!', sub: 'LAUNCH THE ROVER  ·  ROCKET BURN  ·  AIR 5.8 s', color: '#d0342c' };
  relabel(game, 'Build the launch ramp', 'Bolt on the rocket', 'Chain a TNT send-off', 'Score 1,000+ points');
  NIGHT_RIGS[4].stars = 1;
  NIGHT_RIGS[4].best = 260;
  spotlightRig(game, 1, 3, 1180);
  settleStats(game, 11, 6, 0, 5.8, 0, 2, 2, 420, 54);
  chat(game, [['Mira', 'Rocket burn clean — mind the landing pad!'], ['Gus', 'She flies! She actually flies!'], ['Boss Rivet', 'Night shift, full send. Do not miss the pad.']]);
  finishShot(game);
}

function stageBalloonLift(game) {
  game.resetYard();
  const world = game.world;
  rigPart(world, 'girder', 210, 545, Math.PI / 2, NIGHT_STEEL);
  rigPart(world, 'girder', 285, 545, Math.PI / 2, NIGHT_STEEL);
  rigPart(world, 'plank', 248, 482, 0, NIGHT_WOOD);
  rigPart(world, 'plank', 248, 464, 0.12, NIGHT_WOOD);
  const hook = new NightBody({ kind: 'circle', x: 382, y: 262, r: 4, material: 'anchor', color: '#333', mass: 0, fixed: true, label: 'anchor' });
  world.add(hook);
  const hung = rigPart(world, 'girder', 382, 342, 0.08, NIGHT_STEEL);
  world.addJoint(new NightJoint('rope', hook, hung, { ax: 0, ay: 0, bx: 0, by: -7, rest: 72, stiffness: 0.6, breakAt: 999 }));
  const basketA = rigPart(world, 'plank', 600, 452, 0.18, NIGHT_WOOD);
  const basketB = rigPart(world, 'plank', 682, 452, -0.18, NIGHT_WOOD);
  const cradle = rigPart(world, 'glass', 641, 470, 0);
  nightBall(world, 641, 438, 13, '#fff3cf', 1);
  const liftA = rigPart(world, 'balloon', 585, 318, 0, LAMP_AMBER);
  const liftB = rigPart(world, 'balloon', 655, 298, 0, BALLOON_TEAL);
  const liftC = rigPart(world, 'balloon', 725, 322, 0, BALLOON_EMBER);
  world.addJoint(new NightJoint('rope', basketA, liftA, { ax: -20, ay: -6, bx: 0, by: 10, rest: 118, stiffness: 0.5, breakAt: 999 }));
  world.addJoint(new NightJoint('rope', basketB, liftC, { ax: 20, ay: -6, bx: 0, by: 10, rest: 118, stiffness: 0.5, breakAt: 999 }));
  world.addJoint(new NightJoint('rope', cradle, liftB, { ax: 0, ay: -5, bx: 0, by: 10, rest: 158, stiffness: 0.5, breakAt: 999 }));
  rigPart(world, 'fan', 905, 618, -Math.PI / 2);
  rigPart(world, 'conveyor', 1015, 640, 0);
  rigPart(world, 'spring', 845, 624, 0);
  rigPart(world, 'tnt', 1145, 624, 0);
  rigPart(world, 'magnet', 775, 620, 0);
  rigPart(world, 'wheel', 400, 622, 0);
  rigPart(world, 'boulder', 470, 618, 0);
  game.effects.weldFlash(641, 445);
  game.effects.sparks(610, 448, 8);
  game.effects.dust(248, 600, 4);
  game.effects.dust(845, 630, 3);
  stepWorld(world, 12);
  game.toolbar.select('balloon');
  game.toolbar.angle = 0.2;
  game.mouse = { x: 770, y: 296, inside: true, down: false };
  game.shotMode = false;
  game.noPauseBanner = true;
  game.crewPose = { 'Mira': 'point', 'Gus': 'swing', 'Boss Rivet': 'idle', 'Ms. Torque': 'idle' };
  game.shotTitle = { text: 'LIFT IT GENTLY', sub: 'BALLOON LIFT  ·  EGG ABOARD  ·  3 BALLOONS', color: '#0e7a6d' };
  relabel(game, 'Cradle 5 parts or more', 'Rig the balloon ropes', 'Light the fuse (not yet)', 'Score 1,000+ points');
  NIGHT_RIGS[4].stars = 1;
  NIGHT_RIGS[4].best = 180;
  spotlightRig(game, 3, 2, 512);
  settleStats(game, 4, 2, 0, 1.6, 0, 0, 1, 880, 22);
  chat(game, [['Ms. Torque', 'That cradle holds, or I write it up.'], ['Gus', 'Easy... easy... the egg is watching.'], ['Mira', 'Hook is steady. Bring the next balloon in.']]);
  finishShot(game);
}

function stageContainerWreck(game) {
  game.resetYard();
  const world = game.world;
  nightBox(world, 1055, 596, 132, 42, NIGHT_TEAL, 8, 0.45);
  nightBox(world, 1125, 556, 132, 42, NIGHT_RUST, 8, -0.38);
  nightBox(world, 985, 642, 120, 40, NIGHT_TEAL, 8, 0.85);
  rigPart(world, 'girder', 760, 600, 0.9, NIGHT_STEEL);
  rigPart(world, 'girder', 830, 620, -0.7, NIGHT_STEEL);
  rigPart(world, 'girder', 700, 640, 0.2, NIGHT_STEEL);
  nightBox(world, 120, 642, 90, 12, NIGHT_WOOD, 2, 0.6);
  nightBox(world, 210, 650, 100, 14, NIGHT_STEEL, 2, -0.4);
  nightBox(world, 310, 640, 80, 12, NIGHT_WOOD, 2, 0.9);
  nightBox(world, 1180, 644, 90, 14, NIGHT_STEEL, 2, -0.6);
  nightBox(world, 60, 652, 70, 12, NIGHT_WOOD, 2, 0.2);
  nightBox(world, 1240, 638, 80, 12, NIGHT_WOOD, 2, -0.5);
  nightBox(world, 520, 648, 90, 12, NIGHT_STEEL, 2, 0.4);
  rigPart(world, 'girder', 285, 592, 1.28, NIGHT_STEEL);
  nightBox(world, 170, 636, 46, 20, LAMP_AMBER, 4, 0.3);
  const ball = rigPart(world, 'wreckball', 965, 478, 0);
  ball.vx = -260;
  nightBox(world, 720, 630, 84, 30, NIGHT_ROVER, 6, Math.PI);
  rigPart(world, 'wheel', 695, 600, 0);
  rigPart(world, 'wheel', 745, 600, 0);
  game.effects.smoke(1055, 540, 9);
  game.effects.smoke(420, 570, 8);
  game.effects.smoke(760, 580, 5);
  game.effects.dust(1200, 630, 10);
  game.effects.dust(210, 632, 8);
  game.effects.sparks(950, 560, 10);
  game.effects.debrisBurst(1055, 560, 10);
  game.effects.debrisBurst(300, 600, 8);
  stepWorld(world, 26);
  game.crewPose = { 'Gus': 'cheer', 'Boss Rivet': 'cheer', 'Ms. Torque': 'point', 'Mira': 'cheer' };
  relabel(game, 'Drop the container stack', 'Snap every weld', 'Chain 4 TNT crates', 'Score 1,000+ points');
  NIGHT_RIGS[2].stars = 3;
  NIGHT_RIGS[2].best = 1490;
  spotlightRig(game, 5, 3, 1240);
  settleStats(game, 38, 31, 4, 6.4, 260, 12, 5, 915, 95);
  game.showReport();
  chat(game, [['Boss Rivet', 'That is a promotion-worthy disaster.'], ['Gus', 'The whole container stack went down in one swing.'], ['Ms. Torque', 'I am writing ALL of this up.']]);
  finishShot(game);
}

export function stageNightShot(game, shot) {
  if (shot === 1) stageBridgeCollapse(game);
  else if (shot === 2) stageRoverLaunch(game);
  else if (shot === 3) stageBalloonLift(game);
  else if (shot === 4) stageContainerWreck(game);
}
