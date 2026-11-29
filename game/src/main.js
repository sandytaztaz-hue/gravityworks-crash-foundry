// GRAVITYWORKS — main.js
// Game loop, UI wiring, ?shot= demo scenes, challenge rigs, Destruction
// Score / Chaos Meter / parts counter, and the WRECK REPORT panel.
// Fixed timestep 1/60 with an accumulator; seeded demo scenes are fully
// deterministic (mulberry32, seed from ?seed=, default 20261129).
import { World, Body, Joint, mulberry32 } from './physics.js';
import { PARTS, spawnPart, applyAmbientForces } from './parts.js';
import { Toolbar } from './tools.js';
import { CHALLENGES, starsFor, computeScore, recordChallengeResult, wreckReport } from './challenges.js';
import { Effects } from './effects.js';
import { renderFrame } from './render.js';
import { attachInput, attachButtons } from './input.js';

const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const SHOT = parseInt(params.get('shot') || '0', 10) || 0;
const SEED = parseInt(params.get('seed') || '20261129', 10) || 20261129;

class Game {
  constructor() {
    this.W = W; this.H = H;
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.world = new World({ width: W, height: H, groundY: 660 });
    this.effects = new Effects();
    this.toolbar = new Toolbar(this);
    this.bolts = 500;
    this.running = true;
    this.slowMo = false;
    this.heatView = false;
    this.shotMode = SHOT > 0;
    this.mouse = { x: 0, y: 0, inside: false, down: false };
    this.stats = { placed: 0, deleted: 0, broken: 0, explosions: 0, maxAirtime: 0, biggestBlast: 0, topples: 0, challengeStars: 0 };
    this.bubble = null; this.bubbleUntil = 0;
    this.challengeIndex = 0;
    this.activeRig = null;
    this.activeChallenge = null;
    this.airtime = new Map();
    this.chaos = 0;
    this.last = performance.now();
    this.acc = 0;
    this.reportShown = false;
    this.rng = mulberry32(SEED);
    this.world.onImpact = (a, b, mag, x, y) => this.handleImpact(a, b, mag, x, y);
    this.world.onBreak = (j, x, y) => this.handleBreak(j, x, y);
    this.world.onExplode = (x, y, r) => this.effects.explosion(x, y);
    attachInput(this);
    attachButtons(this);
    this.buildHud();
    this.buildChallengePanel();
    window.__gw = this; // debug hook for headless play-testing
    if (this.shotMode) this.runShot(SHOT);
    else this.loadDemo();
    this.updateHud();
    requestAnimationFrame((t) => this.frame(t));
  }
  say(text, who) {
    this.bubble = { text, who: who || 'Boss Rivet' };
    this.bubbleUntil = performance.now() + 4200;
    const el = document.getElementById('bubble-log');
    if (el) {
      const line = document.createElement('div');
      line.textContent = who + ': ' + text;
      el.prepend(line);
      while (el.children.length > 3) el.removeChild(el.lastChild);
    }
  }
  toggleRun() {
    this.running = !this.running;
    const b = document.getElementById('btn-play');
    if (b) b.textContent = this.running ? '⏸ Pause' : '▶ Play';
    this.updateHud();
  }
  toggleSlowMo() {
    this.slowMo = !this.slowMo;
    this.world.timeScale = this.slowMo ? 0.35 : 1;
    this.say(this.slowMo ? 'Slow motion on — watch every rivet pop.' : 'Full speed again.', 'Mira');
    this.updateHud();
  }
  resetYard() {
    this.world = new World({ width: W, height: H, groundY: 660 });
    this.world.onImpact = (a, b, mag, x, y) => this.handleImpact(a, b, mag, x, y);
    this.world.onBreak = (j, x, y) => this.handleBreak(j, x, y);
    this.world.onExplode = (x, y, r) => this.effects.explosion(x, y);
    this.world.groundBody();
    this.bolts = 500;
    this.stats = { placed: 0, deleted: 0, broken: 0, explosions: 0, maxAirtime: 0, biggestBlast: 0, topples: 0, challengeStars: 0 };
    this.chaos = 0; this.reportShown = false;
    this.activeRig = null; this.activeChallenge = null;
    this.say('Fresh yard. 500 bolts. Build something reckless.', 'Boss Rivet');
    this.updateHud();
    this.updateChallengePanel();
  }
  loadDemo() {
    this.resetYard();
    const rng = mulberry32(SEED);
    const w = this.world;
    // half-built crane on the left, scaffolds, crates and barrels everywhere
    spawnPart(w, 'girder', 200, 420, 0.1);
    spawnPart(w, 'girder', 260, 380, -0.4);
    spawnPart(w, 'plank', 300, 430, 0);
    spawnPart(w, 'girder', 150, 470, 0);
    spawnPart(w, 'wheel', 420, 620, 0);
    spawnPart(w, 'boulder', 480, 600, 0);
    spawnPart(w, 'tnt', 540, 624, 0);
    spawnPart(w, 'tnt', 590, 624, 0);
    // a small tower of crates mid-yard
    for (let i = 0; i < 4; i++) spawnPart(w, 'plank', 760, 620 - i * 16, (rng() - 0.5) * 0.1);
    spawnPart(w, 'balloon', 700, 480, 0);
    spawnPart(w, 'balloon', 820, 470, 0);
    spawnPart(w, 'rocket', 980, 560, -0.9);
    spawnPart(w, 'fan', 1080, 600, -Math.PI / 2);
    spawnPart(w, 'magnet', 1140, 540, 0);
    spawnPart(w, 'conveyor', 620, 640, 0);
    spawnPart(w, 'spring', 380, 620, 0);
    // a rocket car: girder chassis + wheels + rocket
    const chassis = spawnPart(w, 'girder', 1050, 560, 0);
    const rw1 = spawnPart(w, 'wheel', 1010, 596, 0);
    const rw2 = spawnPart(w, 'wheel', 1090, 596, 0);
    w.addJoint(new Joint('revolute', chassis, rw1, { ax: -40, ay: 6, bx: 0, by: 0, stiffness: 0.9 }));
    w.addJoint(new Joint('revolute', chassis, rw2, { ax: 40, ay: 6, bx: 0, by: 0, stiffness: 0.9 }));
    rw1.data.motor = 2; rw2.data.motor = 2;
    const rk = spawnPart(w, 'rocket', 1050, 520, -Math.PI / 2 + 0.3);
    w.addJoint(new Joint('weld', chassis, rk, { stiffness: 0.8, breakAt: 60 }));
    this.say('Demo yard loaded — press Space to run it, D to reload.', 'Boss Rivet');
    this.updateHud();
  }

  handleImpact(a, b, mag, x, y) {
    if (mag > 240) {
      this.effects.dust(x, y, Math.min(10, Math.floor(mag / 120)));
      this.effects.thud(mag);
      this.chaos = Math.min(100, this.chaos + mag / 60);
    }
    // glass shatters, balloons pop, TNT detonates on hard hits
    for (const body of [a, b]) {
      if (body.dead || body.fixed) continue;
      const bs = body.data.breakStress ?? 0.9;
      if (mag > 900 * bs && body.hp > 0) {
        body.hp -= mag / 8;
        if (body.hp <= 0) this.destroyBody(body, x, y);
      }
      if (body.data.explosive && mag > 260 && !body.data.detonated) {
        body.data.detonated = true;
        this.detonate(body);
      }
      if (body.material === 'balloon' && mag > 320) { this.effects.pop(); this.destroyBody(body, x, y); }
      if (body.material === 'glass' && mag > 230) this.destroyBody(body, x, y);
    }
    // airtime tracking for the wreck report
    for (const body of [a, b]) {
      if (!body.fixed && body.y < 480 && body.vy < -80) {
        this.airtime.set(body.id, (this.airtime.get(body.id) || 0) + 1 / 60);
      }
    }
  }
  handleBreak(j, x, y) {
    this.stats.broken++;
    this.effects.dust(x, y, 8);
    this.effects.creak();
    this.bolts += 5; // salvage
    if (j.a.data && j.a.data.towerBlock) this.stats.topples++;
    this.say('A joint snapped! Salvaged 5 bolts.', 'Ms. Torque');
    this.updateHud();
  }
  destroyBody(body, x, y) {
    if (body.dead) return;
    body.dead = true;
    this.stats.broken++;
    this.effects.dust(body.x, body.y, 12);
    if (body.data.explosive && !body.data.detonated) { body.data.detonated = true; this.detonate(body); }
    if (body.data.towerBlock) this.stats.topples++;
    if (body.data.egg) this.say('The egg... did not make it. Try a softer cradle.', 'Gus');
    this.world.remove(body);
    this.updateHud();
  }
  detonate(body) {
    const x = body.x, y = body.y;
    this.stats.explosions++;
    this.stats.biggestBlast = Math.max(this.stats.biggestBlast, 180);
    this.world.explode(x, y, 190, 900, (other) => {
      if (other.data.explosive && !other.data.detonated) {
        other.data.detonated = true;
        setTimeout(() => { if (!other.dead) this.detonate(other); }, 90);
      }
    });
    this.effects.explosion(x, y);
    this.chaos = 100;
    this.say('BOOM! Chain reaction incoming...', 'Gus');
    this.bolts += 10;
    this.updateHud();
  }
  // ---- challenges ----
  cycleChallenge() {
    this.challengeIndex = (this.challengeIndex + 1) % CHALLENGES.length;
    this.startChallenge(CHALLENGES[this.challengeIndex]);
  }
  startChallenge(ch) {
    this.resetYard();
    this.activeChallenge = ch;
    this.activeRig = ch.setup(this.world, this.rng);
    this.say(ch.title + ' — ' + ch.blurb, 'Ms. Torque');
    this.updateChallengePanel();
  }
  tickChallenges() {
    if (!this.activeChallenge || !this.activeRig) return;
    const res = this.activeChallenge.check(this, this.activeRig);
    const el = document.getElementById('ch-progress');
    if (el) el.style.width = Math.round(res.progress * 100) + '%';
    const lbl = document.getElementById('ch-progress-label');
    if (lbl) lbl.textContent = Math.round(res.progress * 100) + '%';
    if (res.done) {
      recordChallengeResult(this, this.activeChallenge, res.progress, true);
      this.updateChallengePanel();
      this.showReport();
    }
  }
  // ---- HUD ----
  buildHud() {
    const hud = document.getElementById('hud');
    if (!hud) return;
    hud.innerHTML =
      '<div class="hud-box"><span class="hud-label">SHIFT</span><span>09:00</span></div>' +
      '<div class="hud-box"><span class="hud-label">BOLTS</span><span id="hud-bolts">500</span></div>' +
      '<div class="hud-box"><span class="hud-label">SCORE</span><span id="hud-score">0</span></div>' +
      '<div class="hud-box"><span class="hud-label">CHAOS</span><div class="meter"><div id="hud-chaos" class="meter-fill"></div></div></div>' +
      '<div class="hud-box"><span class="hud-label">PARTS</span><span id="hud-parts">0</span></div>' +
      '<div class="hud-box"><span class="hud-label">BROKEN</span><span id="hud-broken">0</span></div>';
  }
  buildChallengePanel() {
    const el = document.getElementById('challenges');
    if (!el) return;
    el.innerHTML = '<h3>CHALLENGE RIGS</h3>';
    CHALLENGES.forEach((c, i) => {
      const row = document.createElement('button');
      row.className = 'ch-row';
      row.innerHTML = '<span class="ch-title">' + (i + 1) + '. ' + c.title + '</span>' +
        '<span class="ch-stars">' + '★'.repeat(c.stars || 0) + '☆'.repeat(3 - (c.stars || 0)) + '</span>' +
        '<span class="ch-best">best ' + (c.best || 0) + '</span>';
      row.title = c.blurb;
      row.addEventListener('click', () => { this.challengeIndex = i; this.startChallenge(c); });
      el.appendChild(row);
    });
    const prog = document.createElement('div');
    prog.id = 'ch-progress-wrap';
    prog.className = 'ch-progress-wrap';
    prog.style.display = 'none'; // no active rig in free play: no bar, no 0%
    prog.innerHTML = '<div class="ch-progress"><div id="ch-progress"></div></div><span id="ch-progress-label">0%</span>';
    el.appendChild(prog);
    const cur = document.createElement('div');
    cur.id = 'ch-current';
    cur.className = 'ch-current';
    cur.textContent = 'Free play — pick a rig above, or press C to cycle.';
    el.appendChild(cur);
  }
  updateChallengePanel() {
    const cur = document.getElementById('ch-current');
    if (cur) cur.textContent = this.activeChallenge
      ? 'ACTIVE: ' + this.activeChallenge.title
      : 'Free play — pick a rig above, or press C to cycle.';
    const pw = document.getElementById('ch-progress-wrap');
    if (pw) pw.style.display = this.activeChallenge ? '' : 'none';
    const el = document.getElementById('challenges');
    if (el) {
      const rows = el.querySelectorAll('.ch-row');
      CHALLENGES.forEach((c, i) => {
        if (rows[i]) {
          rows[i].querySelector('.ch-stars').textContent = '★'.repeat(c.stars || 0) + '☆'.repeat(3 - (c.stars || 0));
          rows[i].querySelector('.ch-best').textContent = 'best ' + (c.best || 0);
        }
      });
    }
  }
  updateHud() {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = String(v); };
    set('hud-bolts', this.bolts);
    set('hud-score', computeScore(this));
    set('hud-parts', this.world.bodies.filter(b => !b.fixed && b.label !== 'ground').length);
    set('hud-broken', this.stats.broken);
    const ch = document.getElementById('hud-chaos');
    if (ch) ch.style.width = Math.round(this.chaos) + '%';
    this.updateCrewPanel();
    this.updateObjectives();
    const play = document.getElementById('btn-play');
    if (play) play.textContent = this.running ? '⏸ Pause' : '▶ Play';
    const heat = document.getElementById('btn-heat');
    if (heat) heat.classList.toggle('on', this.heatView);
  }
  // Crew mood panel (right): each member's live state follows the yard —
  // chaos high = cheering and swinging, a wreck in progress = watching.
  updateCrewPanel() {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    const wrecking = this.stats.broken > 0 || this.chaos > 40;
    const testing = this.running && !this.shotMode;
    set('mood-boss', this.chaos > 60 ? 'CHEERING' : wrecking ? 'SHOUTING' : 'WATCHING');
    set('mood-gus', this.stats.explosions > 0 ? 'CELEBRATING' : testing ? 'SWINGING' : 'READY');
    set('mood-mira', this.stats.explosions > 0 ? 'DUCKING' : 'LIFTING');
    set('mood-torque', this.stats.broken > 5 ? 'WRITING IT UP' : this.chaos > 40 ? 'WORRIED' : 'WATCHING');
  }
  // Shift checklist (left): ticks fill in as the player actually does them.
  updateObjectives() {
    const mark = (id, done) => { const e = document.getElementById(id); if (e) e.classList.toggle('done', !!done); };
    mark('obj-tower', this.stats.placed >= 5);
    mark('obj-snap', this.stats.broken >= 1 || this.world.joints.length > 0);
    mark('obj-boom', this.stats.explosions >= 1);
    mark('obj-score', computeScore(this) >= 1000);
    const h = document.querySelector('#objectives h3');
    if (h) {
      const n = ['obj-tower', 'obj-snap', 'obj-boom', 'obj-score'].filter(id => {
        const e = document.getElementById(id); return e && e.classList.contains('done');
      }).length;
      h.innerHTML = 'SHIFT CHECKLIST <b>' + n + '/4</b>';
    }
    const fill = document.getElementById('progress-fill');
    if (fill) fill.style.width = Math.min(100, 15 + this.stats.placed * 6 + this.stats.broken * 3) + '%';
    const lbl = document.getElementById('progress-label');
    if (lbl) lbl.textContent = this.stats.explosions > 0 ? 'Shift 1 · wreck phase'
      : this.stats.placed >= 5 ? 'Shift 1 · test phase'
      : 'Shift 1 · build phase';
  }
  showReport() {
    const rep = wreckReport(this);
    const panel = document.getElementById('report');
    if (!panel) return;
    panel.classList.remove('hidden');
    panel.innerHTML =
      '<h2>💥 WRECK REPORT</h2>' +
      '<div class="rep-score">DESTRUCTION SCORE <b>' + rep.score + '</b></div>' +
      '<div class="rep-grid">' +
      '<div>Parts broken <b>' + rep.partsBroken + '</b></div>' +
      '<div>Parts placed <b>' + rep.partsPlaced + '</b></div>' +
      '<div>Explosions <b>' + rep.explosions + '</b></div>' +
      '<div>Max airtime <b>' + rep.maxAirtime + 's</b></div>' +
      '<div>Biggest blast <b>' + rep.biggestBlast + '</b></div>' +
      '<div>Tower topples <b>' + rep.topples + '</b></div>' +
      '<div>Challenge stars <b>' + '★'.repeat(rep.stars) + '☆'.repeat(Math.max(0, 18 - rep.stars)) + '</b></div>' +
      '<div>Bolts banked <b>' + rep.bolts + '</b></div>' +
      '</div>' +
      '<p class="rep-note">Boss Rivet: ' + (rep.score > 800 ? 'That was a beautiful disaster. Promotion material.' : rep.score > 300 ? 'Decent wreckage. The foundry wants more.' : 'Barely a dent. Build bigger, break harder.') + '</p>' +
      '<button id="btn-close-report">Back to the yard</button>';
    const close = document.getElementById('btn-close-report');
    if (close) close.addEventListener('click', () => { panel.classList.add('hidden'); this.reportShown = false; });
    this.reportShown = true;
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.running && !this.shotMode) {
      this.acc += dt;
      const step = 1 / 60;
      let n = 0;
      while (this.acc >= step && n < 5) {
        applyAmbientForces(this.world, step);
        this.world.step(step);
        this.acc -= step; n++;
      }
      this.effects.update(dt);
      this.chaos = Math.max(0, this.chaos - dt * 6);
      // max airtime bookkeeping
      for (const [id, t] of this.airtime) {
        if (t > this.stats.maxAirtime) this.stats.maxAirtime = t;
      }
      this.tickChallenges();
      if (this.world.stepCount % 30 === 0) this.updateHud();
    }
    renderFrame(this.ctx, this);
    requestAnimationFrame((t) => this.frame(t));
  }
  // ---- deterministic demo shots (?shot=N&seed=) ----
  runShot(n) {
    const rng = mulberry32(SEED);
    let w = this.world;
    const runSteps = (k) => { for (let i = 0; i < k; i++) { applyAmbientForces(w, 1 / 60); w.step(1 / 60); } };
    if (n === 1) {
      // COVER: full yard mid-chaos — tower collapsing, rocket car mid-flight,
      // balloons lifting the anvil, TNT mid-blast.
      this.loadDemo();
      w = this.world;
      const tower = [];
      for (let s = 0; s < 9; s++) {
        const b = new Body({ kind: 'box', x: 620 + (rng() - 0.5) * 8, y: 640 - s * 26, w: 110 - (s % 2) * 20, h: 22, material: s % 2 ? 'wood' : 'steel', color: s % 2 ? '#d9a55c' : '#aebfd0', mass: 3, label: 'rig' });
        b.data.towerBlock = true;
        b.hp = 5000; b.maxHp = 5000; // demo tower topples, it does not vaporise
        w.add(b); tower.push(b);
      }
      const ball = spawnPart(w, 'wreckball', 700, 490, 0);
      ball.hp = 5000; ball.maxHp = 5000;
      ball.vx = -420;
      const anvil = new Body({ kind: 'box', x: 880, y: 560, w: 90, h: 50, material: 'steel', color: '#4a5058', mass: 22, label: 'anvil' });
      anvil.hp = 5000; anvil.maxHp = 5000;
      w.add(anvil);
      for (let i = -1; i <= 1; i++) {
        const bl = spawnPart(w, 'balloon', 880 + i * 46, 500, 0);
        w.addJoint(new Joint('rope', anvil, bl, { ax: i * 30, ay: -20, bx: 0, by: 10, rest: 46, stiffness: 0.5, breakAt: 999 }));
      }
      const tnt = spawnPart(w, 'tnt', 300, 624, 0);
      tnt.data.detonated = true;
      this.detonate(tnt);
      runSteps(70);
      // rocket car mid-flight: lift the chassis
      for (const b of w.bodies) if (b.data && b.data.roverWheel) { b.vy = -260; }
      runSteps(26);
      // R2 — the wreck, frozen at its loudest second: dust hanging over the
      // yard, smoke columns over the tower and the blast site, sparks off
      // the wrecking ball, debris chips still in the air, crew reacting.
      this.effects.dust(620, 600, 14);
      this.effects.dust(300, 620, 12);
      this.effects.dust(880, 600, 8);
      this.effects.smoke(620, 470, 10);
      this.effects.smoke(300, 580, 8);
      this.effects.smoke(880, 520, 6);
      this.effects.sparks(660, 540, 14);
      this.effects.sparks(300, 600, 10);
      this.effects.debrisBurst(620, 520, 16);
      this.effects.debrisBurst(760, 560, 10);
      // loose wreckage scattered across the yard floor
      const wreck = [[520, 636, 0.5], [560, 644, -0.3], [740, 640, 0.9], [950, 638, -0.6], [1010, 646, 0.2]];
      for (const [wx, wy, wa] of wreck) {
        const d = new Body({ kind: 'box', x: wx, y: wy, w: 70, h: 12, material: 'wood', color: '#d9a55c', mass: 2, label: 'rig' });
        d.angle = wa; d.hp = 5000; d.maxHp = 5000; w.add(d);
      }
      this.crewPose = { 'Boss Rivet': 'cheer', 'Gus': 'swing', 'Ms. Torque': 'flinch', 'Mira': 'point' };
      this.shotTitle = { text: 'WRECK!', sub: 'CHAIN REACTION x3  ·  +4200', color: '#d0342c' };
      this.say('Full yard, full chaos — welcome to Gravityworks.', 'Boss Rivet');
      this.stats.placed = 12; this.stats.broken = 14; this.stats.explosions = 3; this.stats.maxAirtime = 2.4; this.stats.biggestBlast = 180; this.stats.topples = 7;
      this.chaos = 82;
    } else if (n === 2) {
      // BRIDGE: a real arched bridge spans the gorge between two visible
      // cliff platforms, the boulder sits on it mid-sag, the rover crosses.
      // Planks are edge-to-edge (110 wide, 110 spacing) with welds anchored
      // at the plank EDGES (ax=+55 / bx=-55) so the joints hold the arch
      // instead of yanking the plank centres together; end welds anchor the
      // deck to the cliff tops. Strong welds: this is a photo, not a collapse.
      this.resetYard();
      w = this.world;
      const left = new Body({ kind: 'box', x: 220, y: 560, w: 360, h: 24, mass: 0, fixed: true, material: 'ground', color: '#8f887a', label: 'rig' });
      const right = new Body({ kind: 'box', x: 1060, y: 560, w: 360, h: 24, mass: 0, fixed: true, material: 'ground', color: '#8f887a', label: 'rig' });
      w.add(left); w.add(right);
      // shallow upward arch: ends at y 540, crown 16px higher
      let prev = null;
      const bridgePlanks = [];
      for (let i = 0; i < 6; i++) {
        const y = 540 - 16 * Math.sin(i / 5 * Math.PI);
        const p = spawnPart(w, 'plank', 365 + i * 110, y, (i - 2.5) * 0.06);
        p.hp = 5000; p.maxHp = 5000; // demo bridge sags, it does not vaporise
        if (prev) w.addJoint(new Joint('weld', prev, p, { ax: 55, ay: 0, bx: -55, by: 0, stiffness: 0.9, breakAt: 999 }));
        bridgePlanks.push(p);
        prev = p;
      }
      w.addJoint(new Joint('weld', left, bridgePlanks[0], { ax: 90, ay: -12, bx: -55, by: 0, stiffness: 0.9, breakAt: 999 }));
      w.addJoint(new Joint('weld', right, bridgePlanks[5], { ax: -140, ay: -12, bx: 55, by: 0, stiffness: 0.9, breakAt: 999 }));
      const boulder = spawnPart(w, 'boulder', 615, 455, 0);
      boulder.vy = 30;
      const rover = new Body({ kind: 'box', x: 470, y: 468, w: 84, h: 30, material: 'steel', color: '#c0392b', mass: 6, label: 'rig' });
      rover.hp = 5000; rover.maxHp = 5000;
      w.add(rover);
      const rw1 = spawnPart(w, 'wheel', 448, 505, 0);
      const rw2 = spawnPart(w, 'wheel', 492, 505, 0);
      rw1.hp = 5000; rw1.maxHp = 5000; rw2.hp = 5000; rw2.maxHp = 5000;
      w.addJoint(new Joint('revolute', rover, rw1, { ax: -22, ay: 30, bx: 0, by: 0, stiffness: 0.9 }));
      w.addJoint(new Joint('revolute', rover, rw2, { ax: 22, ay: 30, bx: 0, by: 0, stiffness: 0.9 }));
      rw1.data.motor = 2.2; rw2.data.motor = 2.2;
      rover.vx = 120;
      runSteps(40);
      // R2 — the bridge at its breaking second: the centre weld is
      // over-stressed (amber edges + cracks on the two middle planks),
      // sparks spit from the joint, a snapped plank already lies in the
      // gorge below, dust puffs where the deck meets the cliffs.
      bridgePlanks[2].stress = 0.95; bridgePlanks[3].stress = 0.9;
      bridgePlanks[2].angle += 0.1; bridgePlanks[3].angle -= 0.1;
      rover.angle = 0.16;
      const fallen = spawnPart(w, 'plank', 640, 636, 0.7);
      fallen.hp = 5000; fallen.maxHp = 5000;
      this.effects.sparks(640, 528, 12);
      this.effects.dust(640, 540, 10);
      this.effects.dust(400, 545, 6);
      this.effects.dust(915, 545, 6);
      this.effects.smoke(640, 500, 4);
      this.crewPose = { 'Ms. Torque': 'point', 'Boss Rivet': 'flinch', 'Gus': 'swing', 'Mira': 'idle' };
      this.shotTitle = { text: 'HOLD… HOLD…', sub: 'BRIDGE UNDER LOAD  ·  BOULDER 480 kg', color: '#1d2f4a' };
      this.say('The bridge is holding... mostly. Hold your breath.', 'Ms. Torque');
      this.stats.placed = 8;
      this.chaos = 46;
    } else if (n === 3) {
      // TOOLBAR: half-built crane + snap preview ghost, toolbar open.
      this.resetYard();
      w = this.world;
      spawnPart(w, 'girder', 420, 300, 0);
      spawnPart(w, 'girder', 480, 300, 0.5);
      spawnPart(w, 'girder', 420, 360, 0);
      spawnPart(w, 'plank', 480, 360, -0.3);
      spawnPart(w, 'girder', 420, 420, 0);
      spawnPart(w, 'wheel', 420, 620, 0);
      spawnPart(w, 'boulder', 500, 620, 0);
      spawnPart(w, 'tnt', 560, 624, 0);
      spawnPart(w, 'balloon', 700, 480, 0);
      spawnPart(w, 'spring', 380, 620, 0);
      // R2 — a machine mid-build: the crane jib swings a girder in on a
      // rope, a balloon lifts a plank toward the frame, staged parts wait
      // on the floor (conveyor, fan, TNT), weld sparks spit at the ghost.
      const jib = spawnPart(w, 'girder', 540, 260, 0.08);
      jib.hp = 5000; jib.maxHp = 5000;
      const hung = spawnPart(w, 'girder', 540, 345, 0.1);
      hung.hp = 5000; hung.maxHp = 5000;
      w.addJoint(new Joint('rope', jib, hung, { ax: 0, ay: 6, bx: 0, by: -6, rest: 75, stiffness: 0.6, breakAt: 999 }));
      const liftPlank = spawnPart(w, 'plank', 760, 560, 0.1);
      liftPlank.hp = 5000; liftPlank.maxHp = 5000;
      const liftBalloon = spawnPart(w, 'balloon', 760, 470, 0);
      w.addJoint(new Joint('rope', liftPlank, liftBalloon, { ax: 0, ay: -6, bx: 0, by: 10, rest: 70, stiffness: 0.5, breakAt: 999 }));
      spawnPart(w, 'conveyor', 880, 640, 0);
      spawnPart(w, 'fan', 980, 620, -Math.PI / 2);
      this.effects.sparks(620, 330, 10);
      this.effects.weldFlash(620, 330);
      this.effects.dust(420, 620, 4);
      this.crewPose = { 'Gus': 'swing', 'Mira': 'point', 'Boss Rivet': 'idle', 'Ms. Torque': 'idle' };
      this.shotTitle = { text: 'BUILD IT RIGHT', sub: 'GHOST PREVIEW  ·  WELD x2  ·  SNAP TO GRID', color: '#0f6f5c' };
      this.toolbar.select('girder');
      this.toolbar.angle = 0.35;
      this.mouse = { x: 620, y: 330, inside: true, down: false };
      // ghost preview is drawn from game.mouse; running stays false so the
      // scene is frozen, and shotMode stays off so the ghost renders.
      this.shotMode = false;
      this.noPauseBanner = true; // no PAUSED overlay on the toolbar shot
      runSteps(10);
      this.say('Snap it to the grid — the ghost shows the weld.', 'Gus');
      this.stats.placed = 6;
    } else if (n === 4) {
      // WRECK REPORT: stars + score after the tower topples.
      this.resetYard();
      w = this.world;
      const blocks = [];
      for (let s = 0; s < 9; s++) {
        const b = new Body({ kind: 'box', x: 880 + (s % 2 ? 40 : -40), y: 640 - s * 14, w: 100, h: 22, material: s % 2 ? 'wood' : 'steel', color: s % 2 ? '#d9a55c' : '#aebfd0', mass: 3, label: 'rig' });
        b.angle = (s % 2 ? 0.5 : -0.4) * (s / 9);
        b.data.towerBlock = true;
        b.hp = 5000; b.maxHp = 5000; // demo tower topples, it does not vaporise
        w.add(b); blocks.push(b);
      }
      const ball = spawnPart(w, 'wreckball', 760, 550, 0);
      ball.hp = 5000; ball.maxHp = 5000;
      ball.vx = 480;
      runSteps(70);
      // R2 — the aftermath, denser: wreckage strewn across the whole yard
      // floor on BOTH sides of the report, smoke columns rising, a toppled
      // scaffold beam, dust still settling, crew cheering the disaster.
      const debris = [
        [140, 640, 0.6, 'wood', '#d9a55c', 90], [220, 648, -0.4, 'steel', '#aebfd0', 100],
        [300, 636, 0.9, 'wood', '#d9a55c', 80], [1000, 642, -0.7, 'steel', '#aebfd0', 110],
        [1090, 650, 0.4, 'wood', '#d9a55c', 90], [1180, 638, -0.5, 'steel', '#aebfd0', 80],
        [60, 652, 0.2, 'wood', '#d9a55c', 70],
      ];
      for (const [dx, dy, da, mat, col, dw] of debris) {
        const d = new Body({ kind: 'box', x: dx, y: dy, w: dw, h: 14, material: mat, color: col, mass: 2, label: 'rig' });
        d.angle = da; d.hp = 5000; d.maxHp = 5000; w.add(d);
      }
      const beam = spawnPart(w, 'girder', 180, 570, 1.1);
      beam.hp = 5000; beam.maxHp = 5000;
      this.effects.smoke(980, 560, 9);
      this.effects.smoke(240, 580, 8);
      this.effects.dust(1090, 630, 10);
      this.effects.dust(220, 630, 8);
      this.effects.sparks(1000, 600, 8);
      this.effects.debrisBurst(300, 600, 8);
      this.crewPose = { 'Gus': 'cheer', 'Boss Rivet': 'cheer', 'Ms. Torque': 'point', 'Mira': 'cheer' };
      this.stats.broken = 17; this.stats.explosions = 2; this.stats.maxAirtime = 3.1;
      this.stats.biggestBlast = 180; this.stats.topples = 9; this.stats.challengeStars = 6;
      this.stats.placed = 42;
      this.bolts = 640;
      this.showReport();
      this.say('Nine storeys, one ball. Beautiful.', 'Gus');
    }
    this.running = false;
    this.updateHud();
  }
}

new Game();
