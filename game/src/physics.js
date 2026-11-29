// GRAVITYWORKS — physics.js
// A small hand-rolled 2D rigid-body engine: vectors, circle + rectangle
// bodies, gravity, impulse collisions, weld / revolute / spring / rope
// joints, breakable joints with a stress threshold, sleeping bodies and a
// fixed 1/60 timestep with an accumulator. No libraries, no network.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Vec2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  static add(a, b) { return new Vec2(a.x + b.x, a.y + b.y); }
  static sub(a, b) { return new Vec2(a.x - b.x, a.y - b.y); }
  static scale(a, s) { return new Vec2(a.x * s, a.y * s); }
  static dot(a, b) { return a.x * b.x + a.y * b.y; }
  static len(a) { return Math.hypot(a.x, a.y); }
  static norm(a) { const l = Vec2.len(a) || 1; return new Vec2(a.x / l, a.y / l); }
  static rot(a, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return new Vec2(a.x * c - a.y * s, a.x * s + a.y * c);
  }
}

let NEXT_ID = 1;

export class Body {
  constructor(opts) {
    this.id = NEXT_ID++;
    this.kind = opts.kind || 'box'; // 'box' | 'circle'
    this.x = opts.x || 0; this.y = opts.y || 0;
    this.vx = opts.vx || 0; this.vy = opts.vy || 0;
    this.angle = opts.angle || 0; this.av = opts.av || 0;
    this.w = opts.w || 40; this.h = opts.h || 20;
    this.r = opts.r || 0;
    this.mass = opts.mass || 1;
    this.invMass = (opts.fixed || this.mass === 0) ? 0 : 1 / this.mass;
    this.fixed = !!opts.fixed;
    this.restitution = opts.restitution ?? 0.15;
    this.friction = opts.friction ?? 0.6;
    this.material = opts.material || 'steel';
    this.label = opts.label || '';
    this.color = opts.color || '#9aa5b1';
    this.hp = opts.hp ?? 100;
    this.maxHp = this.hp;
    this.stress = 0; // smoothed impact stress, 0..1
    this.sleeping = false;
    this.sleepTimer = 0;
    this.dead = false;
    this.data = opts.data || {}; // part-specific payload (thrust, lift, ...)
    this.broken = false;
    this.bornAt = 0;
  }
  get speed() { return Math.hypot(this.vx, this.vy); }
  applyImpulse(ix, iy, px, py) {
    if (this.invMass === 0) return;
    this.vx += ix * this.invMass;
    this.vy += iy * this.invMass;
    if (px !== undefined) {
      const rx = px - this.x, ry = py - this.y;
      this.av += (rx * iy - ry * ix) * this.invMass * 0.0004;
    }
    this.sleeping = false; this.sleepTimer = 0;
  }
}

// A joint links two bodies. type: 'weld' | 'revolute' | 'spring' | 'rope'.
// breakAt: stress (impulse magnitude) above which the joint snaps.
export class Joint {
  constructor(type, a, b, opts = {}) {
    this.type = type;
    this.a = a; this.b = b;
    this.ax = opts.ax || 0; this.ay = opts.ay || 0; // local anchor on a
    this.bx = opts.bx || 0; this.by = opts.by || 0; // local anchor on b
    this.rest = opts.rest ?? 0;
    this.stiffness = opts.stiffness ?? 0.2;
    this.breakAt = opts.breakAt ?? Infinity;
    this.stress = 0;
    this.broken = false;
  }
  worldAnchor(body, lx, ly) {
    const c = Math.cos(body.angle), s = Math.sin(body.angle);
    return { x: body.x + lx * c - ly * s, y: body.y + lx * s + ly * c };
  }
}

export class World {
  constructor(opts = {}) {
    this.gravity = opts.gravity ?? 900;
    this.width = opts.width ?? 1280;
    this.height = opts.height ?? 720;
    this.groundY = opts.groundY ?? 660;
    this.bodies = [];
    this.joints = [];
    this.time = 0;
    this.stepCount = 0;
    this.onImpact = null; // (a, b, mag, x, y) => void
    this.onBreak = null; // (jointOrBody, x, y) => void
    this.onExplode = null;
    this.wind = 0;
    this.timeScale = 1;
  }
  add(body) { this.bodies.push(body); return body; }
  remove(body) {
    body.dead = true;
    this.joints = this.joints.filter(j => j.a !== body && j.b !== body);
  }
  addJoint(j) { this.joints.push(j); return j; }
  groundBody() {
    const g = new Body({ kind: 'box', x: this.width / 2, y: this.groundY + 30, w: this.width * 2, h: 60, mass: 0, fixed: true, material: 'ground', color: '#5b4636', label: 'ground' });
    this.add(g); return g;
  }
  // ---- collision helpers ----
  closestPointOnRect(b, px, py) {
    const c = Math.cos(-b.angle), s = Math.sin(-b.angle);
    const dx = px - b.x, dy = py - b.y;
    const lx = dx * c - dy * s, ly = dx * s + dy * c;
    const cx = Math.max(-b.w / 2, Math.min(b.w / 2, lx));
    const cy = Math.max(-b.h / 2, Math.min(b.h / 2, ly));
    const wc = Math.cos(b.angle), ws = Math.sin(b.angle);
    return { x: b.x + cx * wc - cy * ws, y: b.y + cx * ws + cy * wc, lx, ly };
  }
  collidePair(a, b) {
    if (a.dead || b.dead || (a.invMass === 0 && b.invMass === 0)) return;
    if (a.kind === 'circle' && b.kind === 'circle') return this.circleCircle(a, b);
    if (a.kind === 'circle' && b.kind === 'box') return this.circleBox(a, b);
    if (a.kind === 'box' && b.kind === 'circle') return this.circleBox(b, a);
    return this.boxBox(a, b);
  }
  resolve(a, b, nx, ny, pen, px, py) {
    const inv = a.invMass + b.invMass;
    if (inv === 0) return;
    const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
    const vn = rvx * nx + rvy * ny;
    const mag = Math.abs(vn);
    if (mag > 60 && this.onImpact) this.onImpact(a, b, mag, px, py);
    // positional correction
    const corr = Math.max(pen - 0.5, 0) / inv;
    a.x -= nx * corr * a.invMass * 0.8; a.y -= ny * corr * a.invMass * 0.8;
    b.x += nx * corr * b.invMass * 0.8; b.y += ny * corr * b.invMass * 0.8;
    if (vn < 0) {
      const e = Math.min(a.restitution, b.restitution);
      const j = -(1 + e) * vn / inv;
      a.applyImpulse(-nx * j, -ny * j);
      b.applyImpulse(nx * j, ny * j);
      // friction
      const tx = -ny, ty = nx;
      const vt = rvx * tx + rvy * ty;
      const mu = Math.sqrt(a.friction * b.friction);
      const jt = Math.max(-mu * Math.abs(j), Math.min(mu * Math.abs(j), -vt / inv));
      a.applyImpulse(-tx * jt, -ty * jt);
      b.applyImpulse(tx * jt, ty * jt);
    }
    // stress tracking (for heat view + breakables)
    const s = Math.min(1, mag / 900);
    if (s > a.stress) a.stress = s;
    if (s > b.stress) b.stress = s;
  }
  circleCircle(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d >= min || d === 0) return;
    const nx = dx / d, ny = dy / d;
    this.resolve(a, b, nx, ny, min - d, a.x + nx * a.r, a.y + ny * a.r);
  }
  circleBox(c, b) {
    const cp = this.closestPointOnRect(b, c.x, c.y);
    const dx = c.x - cp.x, dy = c.y - cp.y;
    const d = Math.hypot(dx, dy);
    if (d >= c.r) return;
    let nx, ny, pen;
    if (d < 0.001) { nx = 0; ny = -1; pen = c.r; }
    else { nx = dx / d; ny = dy / d; pen = c.r - d; }
    this.resolve(b, c, nx, ny, pen, cp.x, cp.y);
  }
  boxBox(a, b) {
    // SAT on the two local axes of each box
    const axes = [];
    for (const bd of [a, b]) {
      const c = Math.cos(bd.angle), s = Math.sin(bd.angle);
      axes.push({ x: c, y: s }, { x: -s, y: c });
    }
    let minPen = Infinity, best = null;
    for (const ax of axes) {
      const pa = this.project(a, ax), pb = this.project(b, ax);
      const overlap = Math.min(pa.max, pb.max) - Math.max(pa.min, pb.min);
      if (overlap <= 0) return;
      if (overlap < minPen) { minPen = overlap; best = ax; }
    }
    let nx = best.x, ny = best.y;
    if ((b.x - a.x) * nx + (b.y - a.y) * ny < 0) { nx = -nx; ny = -ny; }
    this.resolve(a, b, nx, ny, minPen, (a.x + b.x) / 2, (a.y + b.y) / 2);
  }
  project(b, ax) {
    const c = Math.cos(b.angle), s = Math.sin(b.angle);
    const hw = b.w / 2, hh = b.h / 2;
    const corners = [
      { x: -hw, y: -hh }, { x: hw, y: -hh }, { x: hw, y: hh }, { x: -hw, y: hh },
    ];
    let min = Infinity, max = -Infinity;
    for (const p of corners) {
      const wx = b.x + p.x * c - p.y * s, wy = b.y + p.x * s + p.y * c;
      const d = wx * ax.x + wy * ax.y;
      if (d < min) min = d; if (d > max) max = d;
    }
    return { min, max };
  }
  solveJoint(j) {
    if (j.broken) return;
    const pa = j.worldAnchor(j.a, j.ax, j.ay);
    const pb = j.worldAnchor(j.b, j.bx, j.by);
    const dx = pb.x - pa.x, dy = pb.y - pa.y;
    const d = Math.hypot(dx, dy);
    if (j.type === 'spring') {
      const stretch = d - j.rest;
      const k = j.stiffness;
      const fx = (dx / (d || 1)) * stretch * k;
      const fy = (dy / (d || 1)) * stretch * k;
      j.a.applyImpulse(fx, fy); j.b.applyImpulse(-fx, -fy);
      j.stress = Math.min(1, Math.abs(stretch) / 120);
      return;
    }
    if (j.type === 'rope') {
      if (d <= j.rest) return; // slack rope does nothing
    }
    if (d < 0.001) return;
    const nx = dx / d, ny = dy / d;
    const inv = j.a.invMass + j.b.invMass;
    if (inv === 0) return;
    const target = j.type === 'weld' || j.type === 'revolute' ? 0 : j.rest;
    const err = d - target;
    const corr = err * j.stiffness / inv;
    j.a.x += nx * corr * j.a.invMass; j.a.y += ny * corr * j.a.invMass;
    j.b.x -= nx * corr * j.b.invMass; j.b.y -= ny * corr * j.b.invMass;
    const rel = (j.b.vx - j.a.vx) * nx + (j.b.vy - j.a.vy) * ny;
    const imp = -rel / inv * 0.4;
    j.a.applyImpulse(-nx * imp, -ny * imp);
    j.b.applyImpulse(nx * imp, ny * imp);
    j.stress = Math.min(1, Math.abs(err) / 90 + Math.abs(rel) / 1200);
    if (j.breakAt !== Infinity && (Math.abs(err) > j.breakAt || Math.abs(rel) > j.breakAt * 14)) {
      j.broken = true;
      if (this.onBreak) this.onBreak(j, (pa.x + pb.x) / 2, (pa.y + pb.y) / 2);
    }
  }
  step(dt) {
    const h = dt * this.timeScale;
    this.time += h; this.stepCount++;
    for (const b of this.bodies) {
      if (b.dead || b.fixed) continue;
      if (b.sleeping) continue;
      b.vy += this.gravity * h * (b.data.gravityScale ?? 1);
      b.vx += this.wind * h;
      // part behaviours
      if (b.data.lift && b.vy > -300 && b.y > 120) b.vy -= b.data.lift * h; // balloon (hovers near the top)
      if (b.data.thrust && b.data.burning) {
        b.vx += Math.cos(b.angle - Math.PI / 2) * b.data.thrust * h;
        b.vy += Math.sin(b.angle - Math.PI / 2) * b.data.thrust * h;
        b.data.burnLeft -= h;
        if (b.data.burnLeft <= 0) b.data.burning = false;
      }
      if (b.data.motor) { b.av += b.data.motor * h; }
      b.x += b.vx * h; b.y += b.vy * h;
      b.angle += b.av * h;
      b.av *= 0.995; b.vx *= 0.999; b.vy *= 0.999;
      b.stress *= 0.92;
      // sleep
      if (b.speed < 4 && Math.abs(b.av) < 0.05) { b.sleepTimer += h; if (b.sleepTimer > 1.2) b.sleeping = true; }
      else b.sleepTimer = 0;
      // bounds
      if (b.y > this.groundY + 400) { b.y = this.groundY + 400; b.vy = 0; }
      if (b.x < -80) { b.x = -80; b.vx = Math.abs(b.vx) * 0.3; }
      if (b.x > this.width + 80) { b.x = this.width + 80; b.vx = -Math.abs(b.vx) * 0.3; }
    }
    for (let i = 0; i < 4; i++) {
      for (let a = 0; a < this.bodies.length; a++) {
        for (let c = a + 1; c < this.bodies.length; c++) {
          this.collidePair(this.bodies[a], this.bodies[c]);
        }
      }
      for (const j of this.joints) this.solveJoint(j);
    }
    // Balloons lift whatever they are roped to: the rope transmits most of
    // the lift to the load, so a balloon cluster can hoist a heavy anvil.
    // Capped: the load rises at most ~260 px/s and never above the yard top.
    for (const j of this.joints) {
      const bl = (j.a.data && j.a.data.lift) ? j.a : ((j.b.data && j.b.data.lift) ? j.b : null);
      if (!bl) continue;
      const other = bl === j.a ? j.b : j.a;
      if (!other.fixed && !other.dead && other.vy > -260 && other.y > 110) other.vy -= bl.data.lift * 0.6 * h;
    }
    this.bodies = this.bodies.filter(b => !b.dead);
    this.joints = this.joints.filter(j => !j.broken);
  }
  explode(x, y, radius, power, onBlast) {
    for (const b of this.bodies) {
      if (b.fixed || b.dead) continue;
      const dx = b.x - x, dy = b.y - y;
      const d = Math.hypot(dx, dy);
      if (d < radius) {
        const f = (1 - d / radius) * power;
        const nx = dx / (d || 1), ny = dy / (d || 1) - 0.35;
        b.applyImpulse(nx * f * b.mass, ny * f * b.mass);
        b.sleeping = false;
        if (b.data.explosive && d < radius * 0.7 && onBlast) onBlast(b);
      }
    }
    if (this.onExplode) this.onExplode(x, y, radius);
  }
}
