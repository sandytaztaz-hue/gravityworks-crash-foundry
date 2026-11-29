// GRAVITYWORKS — challenges.js
// Six named Challenge Rigs. Each rig: an id, title, blurb, a setup(world,
// rng) that builds its preset structures, and a check(game) that returns
// progress 0..1 plus a done flag. Stars: 1 star at 50% of the target,
// 2 at 80%, 3 at full completion. Best scores live in-session.
import { Body, Joint } from './physics.js';
import { spawnPart } from './parts.js';

function box(world, x, y, w, h, mat, color, mass = 2) {
  const b = new Body({ kind: 'box', x, y, w, h, material: mat, color, mass, label: 'rig' });
  world.add(b); return b;
}
function ball(world, x, y, r, mat, color, mass = 4) {
  const b = new Body({ kind: 'circle', x, y, r, material: mat, color, mass, label: 'rig' });
  world.add(b); return b;
}
function platform(world, x, y, w) {
  const b = new Body({ kind: 'box', x, y, w, h: 24, mass: 0, fixed: true, material: 'ground', color: '#8f887a', label: 'rig-ground' });
  world.add(b); return b;
}

export const CHALLENGES = [
  {
    id: 'bridge', title: 'Bridge the Gap', stars: 0, best: 0,
    blurb: 'Span the gorge with a bridge that holds the rover crossing.',
    setup(world) {
      platform(world, 180, 560, 320);
      platform(world, 1100, 560, 320);
      // gorge between x 340 and x 940 at y 560
      const rover = box(world, 120, 520, 70, 26, 'steel', '#c0392b', 6);
      rover.data.rover = true;
      const w1 = spawnPart(world, 'wheel', 100, 548, 0); w1.data.roverWheel = true;
      const w2 = spawnPart(world, 'wheel', 145, 548, 0); w2.data.roverWheel = true;
      world.addJoint(new Joint('revolute', rover, w1, { ax: -22, ay: 12, bx: 0, by: 0, stiffness: 0.9 }));
      world.addJoint(new Joint('revolute', rover, w2, { ax: 22, ay: 12, bx: 0, by: 0, stiffness: 0.9 }));
      w1.data.motor = 2.2; w2.data.motor = 2.2;
      return { rover };
    },
    check(game, rig) {
      const r = rig.rover;
      if (!r || r.dead) return { progress: 0, done: false };
      const crossed = Math.max(0, Math.min(1, (r.x - 180) / 920));
      return { progress: crossed, done: r.x > 1080 };
    },
  },
  {
    id: 'launch', title: 'Launch the Rover', stars: 0, best: 0,
    blurb: 'Build a rocket car that clears the jump ramp.',
    setup(world) {
      platform(world, 200, 600, 360);
      // jump ramp
      const ramp = box(world, 480, 560, 180, 20, 'steel', '#aebfd0', 0);
      ramp.fixed = true; ramp.invMass = 0; ramp.angle = -0.42;
      const rover = box(world, 130, 560, 70, 26, 'steel', '#c0392b', 6);
      rover.data.rover = true;
      const w1 = spawnPart(world, 'wheel', 108, 588, 0);
      const w2 = spawnPart(world, 'wheel', 152, 588, 0);
      world.addJoint(new Joint('revolute', rover, w1, { ax: -22, ay: 12, bx: 0, by: 0, stiffness: 0.9 }));
      world.addJoint(new Joint('revolute', rover, w2, { ax: 22, ay: 12, bx: 0, by: 0, stiffness: 0.9 }));
      w1.data.motor = 3.0; w2.data.motor = 3.0;
      const rocket = spawnPart(world, 'rocket', 130, 520, -Math.PI / 2 + 0.5);
      world.addJoint(new Joint('weld', rover, rocket, { stiffness: 0.8, breakAt: 60 }));
      rocket.data.burning = true;
      return { rover, startX: 130 };
    },
    check(game, rig) {
      const r = rig.rover;
      if (!r || r.dead) return { progress: 0, done: false };
      const dist = Math.max(0, r.x - rig.startX);
      return { progress: Math.min(1, dist / 900), done: r.x > 1030 };
    },
  },
  {
    id: 'topple', title: 'Topple the Tower', stars: 0, best: 0,
    blurb: 'Knock the 9-storey stack with one wrecking ball.',
    setup(world) {
      const blocks = [];
      for (let s = 0; s < 9; s++) {
        const y = 640 - s * 26;
        const w = 90 - (s % 2) * 15;
        const b = box(world, 880 + (s % 2 ? 12 : -12), y, w, 22, s % 2 ? 'wood' : 'steel', s % 2 ? '#d9a55c' : '#aebfd0', 3);
        b.data.towerBlock = true; b.data.homeX = 880; b.data.homeY = y;
        blocks.push(b);
      }
      const ball = spawnPart(world, 'wreckball', 760, 570, 0);
      ball.data.wreckBall = true;
      ball.vx = 700;
      return { blocks };
    },
    check(game, rig) {
      let fallen = 0;
      for (const b of rig.blocks) {
        if (b.dead || Math.abs(b.x - b.data.homeX) > 60 || Math.abs(b.y - b.data.homeY) > 60 || Math.abs(b.angle) > 0.6) fallen++;
      }
      return { progress: fallen / rig.blocks.length, done: fallen >= 6 };
    },
  },
  {
    id: 'balloon', title: 'Balloon Lift 500', stars: 0, best: 0,
    blurb: 'Lift the anvil 500 pixels with balloons.',
    setup(world) {
      const anvil = box(world, 640, 600, 90, 50, 'steel', '#4a5058', 22);
      anvil.data.anvil = true; anvil.data.startY = 600;
      anvil.label = 'anvil';
      for (let i = -1; i <= 1; i++) {
        const bl = spawnPart(world, 'balloon', 640 + i * 46, 540, 0);
        world.addJoint(new Joint('rope', anvil, bl, { ax: i * 30, ay: -20, bx: 0, by: 10, rest: 46, stiffness: 0.5, breakAt: 999 }));
      }
      return { anvil };
    },
    check(game, rig) {
      const a = rig.anvil;
      if (!a || a.dead) return { progress: 0, done: false };
      const lifted = Math.max(0, a.data.startY - a.y);
      return { progress: Math.min(1, lifted / 500), done: lifted >= 500 };
    },
  },
  {
    id: 'egg', title: 'Protect the Egg', stars: 0, best: 0,
    blurb: 'Build a cradle so the egg survives the 3-storey drop.',
    setup(world) {
      platform(world, 1060, 330, 200);
      const egg = ball(world, 1060, 300, 16, 'egg', '#fff8e1', 1);
      egg.data.egg = true; egg.data.dropped = false; egg.restitution = 0.2;
      egg.hp = 30;
      // a hay bale and a spring pad waiting below as a hint
      box(world, 1060, 632, 120, 26, 'wood', '#d9b36c', 2).data.hay = true;
      return { egg, judged: false };
    },
    check(game, rig) {
      const e = rig.egg;
      if (!e || e.dead) return { progress: 0, done: false };
      if (!rig.judged && e.y > 620 && e.speed < 40) {
        rig.judged = true;
        return { progress: 1, done: true };
      }
      if (e.y > 600) return { progress: 0.7, done: false };
      return { progress: 0.3, done: false };
    },
  },
  {
    id: 'chain', title: 'Chain Reaction', stars: 0, best: 0,
    blurb: 'One TNT sets off the whole domino line.',
    setup(world) {
      const dominos = [];
      for (let i = 0; i < 12; i++) {
        const d = box(world, 300 + i * 62, 626, 12, 66, 'wood', i % 2 ? '#f7b731' : '#d9a55c', 1.5);
        d.data.domino = true; d.data.tripped = false;
        dominos.push(d);
      }
      const tnt = spawnPart(world, 'tnt', 240, 624, 0);
      tnt.data.firstTnt = true;
      const last = spawnPart(world, 'tnt', 300 + 12 * 62, 624, 0);
      last.data.lastTnt = true;
      return { dominos, tnt, last, fired: false };
    },
    check(game, rig) {
      let tripped = 0;
      for (const d of rig.dominos) if (Math.abs(d.angle) > 0.5 || d.dead) tripped++;
      const lastGone = !rig.last || rig.last.dead;
      const p = Math.min(1, (tripped / rig.dominos.length) * 0.85 + (lastGone ? 0.15 : 0));
      return { progress: p, done: tripped >= 10 && lastGone };
    },
  },
];

export function starsFor(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.8) return 2;
  if (progress >= 0.5) return 1;
  return 0;
}

// Score model: destruction points + challenge stars + airtime + blasts.
export function computeScore(game) {
  const s = game.stats;
  return Math.round(
    s.broken * 25 + s.explosions * 150 + s.challengeStars * 500
    + s.maxAirtime * 10 + s.topples * 40 + s.placed * 2
  );
}

// Best-score bookkeeping (in-session only) + the WRECK REPORT summary.
export function recordChallengeResult(game, ch, progress, done) {
  const stars = starsFor(progress);
  if (stars > (ch.stars || 0)) ch.stars = stars;
  const score = Math.round(progress * 1000) + (done ? 500 : 0);
  if (score > (ch.best || 0)) ch.best = score;
  if (done && !ch.celebrated) {
    ch.celebrated = true;
    game.stats.challengeStars += stars;
    game.say(ch.title + ' complete — ' + stars + ' stars! Boss Rivet is impressed.', 'Boss Rivet');
    game.effects.celebrate();
  }
  return { stars, score };
}

export function wreckReport(game) {
  const s = game.stats;
  return {
    score: computeScore(game),
    partsBroken: s.broken,
    partsPlaced: s.placed,
    explosions: s.explosions,
    maxAirtime: Math.round(s.maxAirtime * 10) / 10,
    biggestBlast: s.biggestBlast,
    topples: s.topples,
    stars: s.challengeStars,
    bolts: game.bolts,
  };
}
