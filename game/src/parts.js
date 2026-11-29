// GRAVITYWORKS — parts.js
// The part catalog: all 14 snap-together parts. Each entry carries a name,
// bolt cost, size, material, behaviour flags and a spawn() that builds the
// physics bodies for one placed part. Costs are the in-game economy; the
// player starts each yard with 500 bolts and earns more by wrecking things.
import { Body, Joint } from './physics.js';

export const PARTS = [
  { id: 'girder', name: 'Steel Girder', cost: 20, w: 120, h: 14, material: 'steel', color: '#aebfd0', desc: 'Rigid beam, welds to neighbours', shape: 'box', mass: 6, hp: 400, breakStress: 0.95 },
  { id: 'plank', name: 'Wood Plank', cost: 10, w: 110, h: 12, material: 'wood', color: '#d9a55c', desc: 'Light, snaps under stress', shape: 'box', mass: 2, hp: 120, breakStress: 0.45 },
  { id: 'glass', name: 'Glass Pane', cost: 15, w: 90, h: 10, material: 'glass', color: '#cfeef7', desc: 'Shatters on hard impact', shape: 'box', mass: 2, hp: 40, breakStress: 0.25 },
  { id: 'wheel', name: 'Wheel', cost: 25, w: 0, h: 0, r: 26, material: 'rubber', color: '#2b2f36', desc: 'Rolls — toggle the motor', shape: 'circle', mass: 4, hp: 200, breakStress: 0.9 },
  { id: 'balloon', name: 'Balloon', cost: 30, w: 0, h: 0, r: 30, material: 'balloon', color: '#d0342c', desc: 'Lifts loads, pops on sharp hits', shape: 'circle', mass: 0.5, hp: 60, breakStress: 0.35 },
  { id: 'rocket', name: 'Rocket', cost: 60, w: 26, h: 64, material: 'rocket', color: '#eef2f7', desc: 'Timed thrust burn, aim it', shape: 'box', mass: 5, hp: 150, breakStress: 0.8 },
  { id: 'spring', name: 'Spring', cost: 20, w: 46, h: 46, material: 'spring', color: '#f7c948', desc: 'Compresses, then launches', shape: 'box', mass: 2, hp: 150, breakStress: 0.9 },
  { id: 'rope', name: 'Rope', cost: 8, w: 90, h: 6, material: 'rope', color: '#c9a86a', desc: 'Flexible link between parts', shape: 'box', mass: 0.5, hp: 200, breakStress: 0.6 },
  { id: 'tnt', name: 'TNT Crate', cost: 40, w: 44, h: 44, material: 'tnt', color: '#d0342c', desc: 'Explodes — chain-reacts', shape: 'box', mass: 5, hp: 30, breakStress: 0.2 },
  { id: 'boulder', name: 'Boulder', cost: 15, w: 0, h: 0, r: 30, material: 'stone', color: '#8a8f96', desc: 'Heavy ball, pure momentum', shape: 'circle', mass: 14, hp: 500, breakStress: 1 },
  { id: 'wreckball', name: 'Wrecking Ball', cost: 45, w: 0, h: 0, r: 34, material: 'steel', color: '#4a5058', desc: 'Ball on a chain — swing it', shape: 'circle', mass: 18, hp: 500, breakStress: 1 },
  { id: 'magnet', name: 'Magnet', cost: 35, w: 40, h: 40, material: 'magnet', color: '#2f4a8f', desc: 'Pulls metal parts close', shape: 'box', mass: 6, hp: 200, breakStress: 0.9 },
  { id: 'fan', name: 'Fan', cost: 30, w: 52, h: 52, material: 'fan', color: '#1f9d7a', desc: 'Blows a strong wind cone', shape: 'box', mass: 4, hp: 150, breakStress: 0.9 },
  { id: 'conveyor', name: 'Conveyor', cost: 35, w: 130, h: 18, material: 'conveyor', color: '#f7b731', desc: 'Belt carries parts along', shape: 'box', mass: 8, hp: 300, breakStress: 0.95 },
];

export function partById(id) { return PARTS.find(p => p.id === id) || PARTS[0]; }

// Spawn one placed part into the world. Returns the primary body.
// x, y are the placement point, angle the current rotation.
export function spawnPart(world, partId, x, y, angle = 0) {
  const def = partById(partId);
  const base = {
    x, y, angle, material: def.material, label: def.id,
    color: def.color, mass: def.mass, hp: def.hp,
    data: { partId: def.id, breakStress: def.breakStress },
  };
  let body;
  if (def.shape === 'circle') {
    body = new Body({ ...base, kind: 'circle', r: def.r, restitution: def.id === 'boulder' ? 0.25 : 0.35 });
  } else {
    body = new Body({ ...base, kind: 'box', w: def.w, h: def.h, restitution: 0.1 });
  }
  if (def.id === 'balloon') {
    body.data.lift = 620; body.data.gravityScale = 0.12;
    body.restitution = 0.5;
  }
  if (def.id === 'rocket') {
    body.data.thrust = 2600; body.data.burnLeft = 2.2; body.data.burning = true;
  }
  if (def.id === 'wheel') {
    body.data.motor = 0; body.data.motorOn = false; body.friction = 0.9;
  }
  if (def.id === 'tnt') { body.data.explosive = true; }
  if (def.id === 'spring') { body.data.springy = true; body.restitution = 0.9; }
  if (def.id === 'magnet') { body.data.magnet = true; body.fixed = true; body.invMass = 0; }
  if (def.id === 'fan') { body.data.fan = true; body.fixed = true; body.invMass = 0; }
  if (def.id === 'conveyor') { body.data.conveyor = true; body.fixed = true; body.invMass = 0; }
  if (def.id === 'wreckball') {
    // ball on a chain: anchor above it with a rope joint
    const anchor = new Body({ kind: 'circle', r: 4, x, y: y - 150, mass: 0, fixed: true, material: 'anchor', label: 'anchor', color: '#333' });
    world.add(anchor);
    world.add(body);
    const j = new Joint('rope', anchor, body, { rest: 150, stiffness: 0.5, breakAt: 999 });
    world.addJoint(j);
    body.data.chainAnchor = anchor;
    return body;
  }
  world.add(body);
  return body;
}

// Weld a newly placed part to any overlapping / touching neighbour of a
// weldable material (steel, wood, glass, rope ends). Returns joint count.
export function weldNeighbours(world, body) {
  let n = 0;
  const weldable = new Set(['steel', 'wood', 'glass', 'rope', 'conveyor', 'spring']);
  if (!weldable.has(body.material)) return 0;
  for (const other of world.bodies) {
    if (other === body || other.dead || other.fixed) continue;
    if (!weldable.has(other.material)) continue;
    const dx = other.x - body.x, dy = other.y - body.y;
    const reach = (body.kind === 'circle' ? body.r : Math.max(body.w, body.h) / 2)
      + (other.kind === 'circle' ? other.r : Math.max(other.w, other.h) / 2);
    if (Math.hypot(dx, dy) < reach * 0.95) {
      const bs = Math.min(body.data.breakStress ?? 0.9, other.data.breakStress ?? 0.9);
      const j = new Joint('weld', body, other, { stiffness: 0.55, breakAt: 26 + bs * 40 });
      world.addJoint(j);
      n++;
    }
  }
  return n;
}

// Ambient per-frame forces: magnets pull metal, fans blow, conveyors carry.
export function applyAmbientForces(world, dt) {
  for (const b of world.bodies) {
    if (b.dead) continue;
    if (b.data.magnet) {
      for (const o of world.bodies) {
        if (o === b || o.dead || o.fixed) continue;
        if (o.material !== 'steel' && o.material !== 'rubber') continue;
        const dx = b.x - o.x, dy = b.y - o.y;
        const d = Math.hypot(dx, dy);
        if (d > 10 && d < 260) {
          const f = 90000 / (d * d + 400);
          o.vx += (dx / d) * f * dt; o.vy += (dy / d) * f * dt;
          o.sleeping = false;
        }
      }
    }
    if (b.data.fan) {
      const dir = Math.cos(b.angle), dirY = Math.sin(b.angle);
      for (const o of world.bodies) {
        if (o === b || o.dead || o.fixed) continue;
        const dx = o.x - b.x, dy = o.y - b.y;
        const along = dx * dir + dy * dirY;
        const across = Math.abs(-dx * dirY + dy * dir);
        if (along > 0 && along < 420 && across < 90) {
          o.vx += dir * 520 * dt; o.vy += dirY * 520 * dt;
          o.sleeping = false;
        }
      }
    }
    if (b.data.conveyor) {
      for (const o of world.bodies) {
        if (o.dead || o.fixed || o === b) continue;
        if (Math.abs(o.y - (b.y - b.h / 2)) < 26 && Math.abs(o.x - b.x) < b.w / 2 + 20) {
          o.vx += 260 * dt; o.sleeping = false;
        }
      }
    }
  }
}

// Draw the little toolbar icon for one part onto a 44x44 canvas.
export function drawPartIcon(canvas, partId) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 44, 44);
  ctx.save();
  ctx.translate(22, 22);
  switch (partId) {
    case 'girder':
      ctx.fillStyle = '#aebfd0'; ctx.fillRect(-19, -5, 38, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-19, -5, 38, 3);
      ctx.fillStyle = '#5d6b7a';
      for (let i = -15; i <= 15; i += 10) { ctx.beginPath(); ctx.arc(i, 0, 2.4, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5; ctx.strokeRect(-19, -5, 38, 10);
      break;
    case 'plank':
      ctx.fillStyle = '#d9a55c'; ctx.fillRect(-19, -5, 38, 10);
      ctx.strokeStyle = '#7d5222'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-18, -1); ctx.lineTo(18, -1); ctx.moveTo(-18, 2); ctx.lineTo(18, 2); ctx.stroke();
      ctx.fillStyle = '#7d5222'; ctx.beginPath(); ctx.ellipse(-8, 0, 3, 2, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5; ctx.strokeRect(-19, -5, 38, 10);
      break;
    case 'glass':
      ctx.fillStyle = 'rgba(207,238,247,0.95)'; ctx.fillRect(-19, -6, 38, 12);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-14, 5); ctx.lineTo(6, -5); ctx.stroke();
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5; ctx.strokeRect(-19, -6, 38, 12);
      break;
    case 'wheel':
      ctx.fillStyle = '#2b2f36'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
      ctx.fillStyle = '#c8d2dc'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c8d2dc'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.stroke(); }
      break;
    case 'balloon':
      ctx.fillStyle = '#d0342c'; ctx.beginPath(); ctx.ellipse(0, -4, 13, 15, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-5, -9, 3, 6, -0.4, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7d5222'; ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, 19); ctx.stroke();
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(-6, 18, 12, 5);
      break;
    case 'rocket':
      ctx.fillStyle = '#eef2f7'; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(8, -4); ctx.lineTo(8, 12); ctx.lineTo(-8, 12); ctx.lineTo(-8, -4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#d0342c'; ctx.beginPath(); ctx.moveTo(-8, 2); ctx.lineTo(-15, 12); ctx.lineTo(-8, 12); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8, 2); ctx.lineTo(15, 12); ctx.lineTo(8, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f7c948'; ctx.beginPath(); ctx.moveTo(-5, 12); ctx.lineTo(5, 12); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill();
      break;
    case 'spring':
      ctx.strokeStyle = '#8a6d00'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 6; i++) { const x = -15 + i * 5; const y = (i % 2 === 0 ? -8 : 8); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
      break;
    case 'rope':
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(-18, 6); ctx.quadraticCurveTo(0, -12, 18, 6); ctx.stroke();
      break;
    case 'tnt':
      ctx.fillStyle = '#d0342c'; ctx.fillRect(-15, -13, 30, 26);
      ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 1; ctx.strokeRect(-12, -10, 24, 20);
      ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TNT', 0, 4);
      ctx.strokeStyle = '#333'; ctx.beginPath(); ctx.moveTo(8, -13); ctx.lineTo(14, -19); ctx.stroke();
      break;
    case 'boulder':
      ctx.fillStyle = '#8a8f96'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(0, -13); ctx.lineTo(6, -3); ctx.lineTo(-2, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(29,47,74,0.35)'; ctx.beginPath(); ctx.moveTo(6, -3); ctx.lineTo(13, 6); ctx.lineTo(2, 13); ctx.lineTo(-2, 2); ctx.closePath(); ctx.fill();
      break;
    case 'wreckball':
      ctx.strokeStyle = '#5d6b7a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -8); ctx.stroke();
      ctx.fillStyle = '#4a5058'; ctx.beginPath(); ctx.arc(0, 4, 13, 0, 7); ctx.fill();
      ctx.fillStyle = '#9aa5b1'; ctx.beginPath(); ctx.arc(-4, 0, 3, 0, 7); ctx.fill();
      break;
    case 'magnet':
      ctx.strokeStyle = '#d0342c'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -2, 12, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = '#2f4a8f'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(-12, 8); ctx.stroke();
      ctx.strokeStyle = '#d8dee9'; ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(12, 8); ctx.stroke();
      break;
    case 'fan':
      ctx.fillStyle = '#1f9d7a'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
      ctx.fillStyle = '#f7c948'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#0f6f5c';
      for (let i = 0; i < 3; i++) { const a = i * 2.1; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 6, Math.sin(a) * 6, 8, 4, a, 0, 7); ctx.fill(); }
      break;
    case 'conveyor':
      ctx.fillStyle = '#f7b731'; ctx.fillRect(-19, -6, 38, 12);
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5; ctx.strokeRect(-19, -6, 38, 12);
      ctx.fillStyle = '#1d2f4a';
      for (let i = -14; i <= 14; i += 9) { ctx.beginPath(); ctx.arc(i, 0, 2.6, 0, 7); ctx.fill(); }
      break;
    default:
      ctx.fillStyle = '#999'; ctx.fillRect(-12, -12, 24, 24);
  }
  ctx.restore();
}
