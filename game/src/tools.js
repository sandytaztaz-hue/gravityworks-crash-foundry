// GRAVITYWORKS — tools.js
// Toolbar UI (all 14 tools with canvas-drawn icons, names and bolt costs),
// mouse placement with snap grid + weld highlights, scroll-wheel rotation,
// right-click delete, hotkeys 1-9/0, and the ghost preview.
import { PARTS, partById, spawnPart, weldNeighbours, drawPartIcon } from './parts.js';

export const GRID = 20;

export function snap(v) { return Math.round(v / GRID) * GRID; }

export class Toolbar {
  constructor(game) {
    this.game = game;
    this.selected = 'girder';
    this.angle = 0;
    this.el = document.getElementById('toolbar');
    this.build();
  }
  build() {
    this.el.innerHTML = '';
    PARTS.forEach((p, i) => {
      const btn = document.createElement('button');
      btn.className = 'tool';
      btn.dataset.id = p.id;
      btn.title = p.name + ' — ' + p.desc + ' (' + p.cost + ' bolts)';
      const cv = document.createElement('canvas');
      cv.width = 44; cv.height = 44;
      drawPartIcon(cv, p.id);
      const nm = document.createElement('span');
      nm.className = 'tname'; nm.textContent = p.name;
      const cost = document.createElement('span');
      cost.className = 'tcost'; cost.textContent = p.cost + ' ⬡';
      const key = document.createElement('span');
      key.className = 'tkey'; key.textContent = i < 9 ? String(i + 1) : '0';
      btn.append(cv, nm, cost, key);
      btn.addEventListener('click', () => this.select(p.id));
      this.el.appendChild(btn);
    });
    this.select(this.selected);
  }
  select(id) {
    this.selected = id;
    for (const b of this.el.querySelectorAll('.tool')) {
      b.classList.toggle('sel', b.dataset.id === id);
    }
    const def = partById(id);
    const hint = document.getElementById('hint');
    if (hint) hint.textContent = def.name + ' — ' + def.desc + ' · ' + def.cost + ' bolts · drag to place, wheel rotates, right-click deletes';
  }
  rotate(dir) {
    this.angle += dir * Math.PI / 12;
    if (this.angle > Math.PI) this.angle -= Math.PI * 2;
    if (this.angle < -Math.PI) this.angle += Math.PI * 2;
  }
  // Place the selected part at canvas coords. Returns the body or null.
  place(x, y) {
    const game = this.game;
    const def = partById(this.selected);
    if (game.bolts < def.cost) {
      game.say('Not enough bolts! Wreck stuff to earn more.', 'Ms. Torque');
      game.effects.deny();
      return null;
    }
    const px = snap(x), py = snap(y);
    const body = spawnPart(game.world, def.id, px, py, this.angle);
    body.bornAt = game.world.time;
    game.bolts -= def.cost;
    game.stats.placed++;
    const welds = weldNeighbours(game.world, body);
    if (welds > 0) game.effects.weldFlash(px, py);
    game.effects.placePuff(px, py);
    game.updateHud();
    return body;
  }
  // Find the topmost non-fixed, non-ground body near a point.
  pickAt(x, y) {
    const bodies = this.game.world.bodies;
    for (let i = bodies.length - 1; i >= 0; i--) {
      const b = bodies[i];
      if (b.fixed || b.label === 'ground' || b.dead) continue;
      const dx = x - b.x, dy = y - b.y;
      if (b.kind === 'circle') { if (Math.hypot(dx, dy) <= b.r + 6) return b; }
      else {
        const c = Math.cos(-b.angle), s = Math.sin(-b.angle);
        const lx = dx * c - dy * s, ly = dx * s + dy * c;
        if (Math.abs(lx) <= b.w / 2 + 6 && Math.abs(ly) <= b.h / 2 + 6) return b;
      }
    }
    return null;
  }
  deleteAt(x, y) {
    const b = this.pickAt(x, y);
    if (!b) return false;
    const game = this.game;
    game.world.remove(b);
    game.effects.deletePuff(b.x, b.y);
    game.stats.deleted++;
    const def = partById(b.data.partId || 'girder');
    game.bolts += Math.floor(def.cost / 2); // half refund
    game.updateHud();
    return true;
  }
}

// Ghost preview: where the selected part would land, with snap position and
// weld-neighbour highlight. Drawn by render.js via game.ghost.
export function ghostInfo(game, mx, my) {
  const def = partById(game.toolbar.selected);
  const gx = snap(mx), gy = snap(my);
  const neighbours = [];
  for (const b of game.world.bodies) {
    if (b.dead || b.fixed) continue;
    const dx = b.x - gx, dy = b.y - gy;
    const reach = (def.shape === 'circle' ? def.r : Math.max(def.w, def.h) / 2)
      + (b.kind === 'circle' ? b.r : Math.max(b.w, b.h) / 2);
    if (Math.hypot(dx, dy) < reach * 0.95) neighbours.push(b);
  }
  return { def, x: gx, y: gy, angle: game.toolbar.angle, welds: neighbours.length };
}

// Trajectory ghost for an aimed rocket: simulate the rocket body forward
// for a short while and return the sampled points.
export function rocketTrajectory(world, rocketBody, steps = 24) {
  const pts = [];
  let x = rocketBody.x, y = rocketBody.y, vx = rocketBody.vx, vy = rocketBody.vy;
  const th = rocketBody.data.thrust || 2600;
  const ax = Math.cos(rocketBody.angle - Math.PI / 2) * th / (rocketBody.mass || 5);
  const ay = Math.sin(rocketBody.angle - Math.PI / 2) * th / (rocketBody.mass || 5);
  for (let i = 0; i < steps; i++) {
    vx += ax * (1 / 60); vy += (world.gravity + ay) * (1 / 60);
    x += vx * (1 / 60); y += vy * (1 / 60);
    pts.push({ x, y });
    if (y > world.groundY) break;
  }
  return pts;
}
