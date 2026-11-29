// GRAVITYWORKS — render.js
// Canvas renderer: foundry sunset backdrop (sun, crane + scaffolding
// silhouettes, hazard stripes, warning signs), textured materials
// (brushed steel, wood grain, glass shine), rivets, the named crew with
// speech bubbles, snap grid, ghost preview, rocket trajectory, stress heat
// view, HUD panels and the WRECK REPORT overlay. Everything is drawn code —
// no images, no external assets.
import { ghostInfo, rocketTrajectory } from './tools.js';
import { shakeOffset } from './effects.js';

export const CREW = [
  { name: 'Boss Rivet', role: 'Foreman', x: 90, y: 606, color: '#f5a623', hat: '#e5484d', tip: 'Weld it twice, test it once!' },
  { name: 'Ms. Torque', role: 'Inspector', x: 1180, y: 606, color: '#5b6ee1', hat: '#fff', tip: 'That joint is over-stressed. Fix it.' },
  { name: 'Gus', role: 'Riveter', x: 1050, y: 606, color: '#4fc3a1', hat: '#f5c542', tip: 'Gus loves a good collapse!' },
  { name: 'Mira', role: 'Crane Operator', x: 382, y: 272, color: '#e5484d', hat: '#f5c542', tip: 'Crane is ready when you are.' },
];

export function drawBackdrop(ctx, W, H, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2b1d4e');
  sky.addColorStop(0.45, '#b34a5e');
  sky.addColorStop(0.75, '#e87f3f');
  sky.addColorStop(1, '#f5b942');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // low sun
  const sun = ctx.createRadialGradient(980, 420, 10, 980, 420, 180);
  sun.addColorStop(0, 'rgba(255,236,170,0.95)');
  sun.addColorStop(0.4, 'rgba(255,180,90,0.55)');
  sun.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(780, 220, 400, 400);
  ctx.fillStyle = '#ffdf8e';
  ctx.beginPath(); ctx.arc(980, 420, 46, 0, 7); ctx.fill();
  // distant crane silhouette
  ctx.fillStyle = 'rgba(43,29,78,0.55)';
  ctx.fillRect(150, 180, 14, 420);
  ctx.fillRect(150, 180, 260, 12);
  ctx.fillRect(380, 192, 4, 90);
  ctx.fillRect(360, 282, 44, 30);
  ctx.fillRect(60, 330, 200, 10);
  // scaffolding silhouettes
  ctx.fillStyle = 'rgba(43,29,78,0.45)';
  for (const sx of [520, 700, 1120]) {
    ctx.fillRect(sx, 380, 8, 260);
    ctx.fillRect(sx + 90, 380, 8, 260);
    for (let y = 400; y < 620; y += 44) ctx.fillRect(sx, y, 98, 6);
    ctx.beginPath(); ctx.moveTo(sx, 380); ctx.lineTo(sx + 98, 640); ctx.lineTo(sx + 90, 640); ctx.lineTo(sx + 8, 380); ctx.fill();
  }
  // smokestacks with drifting smoke (left yard, behind the crane)
  ctx.fillStyle = 'rgba(43,29,78,0.5)';
  ctx.fillRect(60, 240, 26, 360);
  ctx.fillRect(66, 228, 14, 14);
  ctx.fillRect(100, 300, 22, 300);
  ctx.fillStyle = 'rgba(230,220,205,0.20)';
  for (const [sx, sy, sr] of [[86, 205, 14], [102, 178, 18], [124, 152, 23], [150, 128, 27], [118, 268, 12], [134, 244, 16]]) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
  }
  // container stacks + barrels on the right, behind the rigs panel
  ctx.fillStyle = 'rgba(43,29,78,0.42)';
  ctx.fillRect(1010, 520, 120, 40); ctx.fillRect(1030, 480, 100, 40);
  ctx.fillRect(1160, 540, 60, 60);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(1150 + i * 26, 585, 11, 0, 7); ctx.fill(); }
  // hanging chain + hook from the crane jib
  ctx.strokeStyle = 'rgba(43,29,78,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(382, 192);
  for (let y = 192; y < 250; y += 8) { ctx.lineTo(382 + ((y / 8) % 2 ? 3 : -3), y); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(43,29,78,0.6)';
  ctx.beginPath(); ctx.arc(382, 262, 7, 0, 7); ctx.fill();
  // blinking beacons on the crane + stacks (static warm dots read as lights)
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath(); ctx.arc(157, 176, 4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(73, 224, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(410, 176, 3, 0, 7); ctx.fill();
  // ground
  const g = ctx.createLinearGradient(0, 600, 0, H);
  g.addColorStop(0, '#6b5a44'); g.addColorStop(1, '#4a3d2c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 600, W, H - 600);
  ctx.fillStyle = '#7d6b52';
  ctx.fillRect(0, 600, W, 6);
  // hazard stripe along the ground edge
  for (let x = 0; x < W; x += 48) {
    ctx.fillStyle = (x / 48) % 2 === 0 ? '#f5c542' : '#222';
    ctx.save();
    ctx.beginPath(); ctx.rect(x, 606, 48, 10); ctx.clip();
    ctx.translate(x + 24, 611);
    ctx.rotate(0.6);
    ctx.fillRect(-30, -8, 60, 10);
    ctx.restore();
  }
  // ground clutter: oil stains, scattered rivets, a reflective puddle
  ctx.fillStyle = 'rgba(20,16,12,0.35)';
  ctx.beginPath(); ctx.ellipse(240, 668, 46, 8, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(900, 690, 60, 9, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1150, 660, 34, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,180,90,0.16)';
  ctx.beginPath(); ctx.ellipse(470, 680, 70, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#c8b98a';
  for (const [bx, by] of [[180, 640], [205, 652], [640, 648], [668, 636], [1010, 644], [60, 690], [1220, 690]]) {
    ctx.beginPath(); ctx.arc(bx, by, 2.5, 0, 7); ctx.fill();
  }
  // warning signs are drawn in renderFrame, AFTER the bodies, so falling
  // debris can never cover the text (see drawSign calls there)
}

function drawSign(ctx, x, y, a, b) {
  ctx.fillStyle = '#f5f0dc';
  ctx.fillRect(x, y, 74, 40);
  ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 74, 40);
  ctx.fillStyle = '#c0392b'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(a, x + 37, y + 15);
  ctx.fillStyle = '#222'; ctx.font = '8px sans-serif';
  ctx.fillText(b, x + 37, y + 30);
}

function materialTexture(ctx, b) {
  if (b.material === 'wood') {
    ctx.strokeStyle = 'rgba(125,82,34,0.8)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-b.w / 2 + 4, -b.h / 4); ctx.lineTo(b.w / 2 - 4, -b.h / 4);
    ctx.moveTo(-b.w / 2 + 4, b.h / 4); ctx.lineTo(b.w / 2 - 4, b.h / 4);
    // wavy grain + a knot: wood you can read at a glance
    ctx.strokeStyle = 'rgba(125,82,34,0.45)';
    ctx.beginPath();
    ctx.moveTo(-b.w / 2 + 6, 0);
    ctx.quadraticCurveTo(0, -3, b.w / 2 - 6, 1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(90,55,20,0.7)';
    ctx.beginPath(); ctx.ellipse(-b.w / 4, 0, 4, 2.5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(90,55,20,0.5)';
    ctx.beginPath(); ctx.ellipse(-b.w / 4, 0, 7, 4.5, 0, 0, 7); ctx.stroke();
  } else if (b.material === 'steel') {
    // top light + rust blotches: steel that has worked a shift
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-b.w / 2 + 6, -b.h / 2 + 3); ctx.lineTo(b.w / 2 - 6, -b.h / 2 + 3);
    ctx.stroke();
    ctx.fillStyle = 'rgba(139,69,19,0.45)';
    ctx.beginPath(); ctx.ellipse(-b.w / 4, b.h / 4, Math.min(9, b.w / 8), 3, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(b.w / 3, -b.h / 5, Math.min(6, b.w / 10), 2.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (const rx of [-b.w / 2 + 10, b.w / 2 - 10]) {
      ctx.beginPath(); ctx.arc(rx, 0, 2.5, 0, 7); ctx.fill();
    }
    // rivet row along the top edge on long girders
    if (b.w > 80) {
      ctx.fillStyle = 'rgba(220,225,235,0.8)';
      for (let x = -b.w / 2 + 16; x < b.w / 2 - 8; x += 22) {
        ctx.beginPath(); ctx.arc(x, -b.h / 2 + 5, 1.8, 0, 7); ctx.fill();
      }
    }
  } else if (b.material === 'glass') {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-b.w / 3, b.h / 2 - 2); ctx.lineTo(b.w / 4, -b.h / 2 + 2); ctx.stroke();
  } else if (b.material === 'ground' || b.material === 'concrete') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (const [cx, cy] of [[-b.w / 4, -4], [b.w / 5, 3], [0, -5], [-b.w / 6, 5]]) {
      ctx.beginPath(); ctx.arc(cx, cy, 2, 0, 7); ctx.fill();
    }
  }
  // top light / bottom shade on every box: flat fills become solid objects
  const shade = ctx.createLinearGradient(0, -b.h / 2, 0, b.h / 2);
  shade.addColorStop(0, 'rgba(255,255,255,0.14)');
  shade.addColorStop(0.5, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = shade;
  ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
}

export function drawBody(ctx, b, heatView) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.angle);
  if (b.kind === 'circle') {
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    if (b.material === 'balloon') {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.ellipse(-b.r * 0.3, -b.r * 0.35, b.r * 0.25, b.r * 0.4, -0.4, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7d5222'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, b.r - 2); ctx.lineTo(0, b.r + 12); ctx.stroke();
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(-8, b.r + 10, 16, 7);
    } else if (b.material === 'rubber') {
      ctx.fillStyle = '#8d9aa8'; ctx.beginPath(); ctx.arc(0, 0, b.r * 0.35, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8d9aa8'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + b.angle;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * b.r * 0.9, Math.sin(a) * b.r * 0.9); ctx.stroke();
      }
    } else if (b.material === 'egg') {
      ctx.fillStyle = '#fff8e1'; ctx.beginPath(); ctx.ellipse(0, 0, b.r * 0.8, b.r, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-4, -3, 1.8, 0, 7); ctx.arc(4, -3, 1.8, 0, 7); ctx.fill();
    } else if (b.material === 'stone') {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.arc(-b.r * 0.3, -b.r * 0.3, b.r * 0.25, 0, 7); ctx.arc(b.r * 0.35, b.r * 0.3, b.r * 0.2, 0, 7); ctx.fill();
    }
  } else {
    ctx.fillStyle = b.color;
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    materialTexture(ctx, b);
    if (b.material === 'tnt') {
      ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.min(16, b.w / 2.4) + 'px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('TNT', 0, 5);
    }
    if (b.material === 'rocket') {
      ctx.fillStyle = '#e5484d';
      ctx.beginPath(); ctx.moveTo(-b.w / 2, 0); ctx.lineTo(-b.w / 2 - 10, b.h / 2); ctx.lineTo(-b.w / 2, b.h / 2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(b.w / 2, 0); ctx.lineTo(b.w / 2 + 10, b.h / 2); ctx.lineTo(b.w / 2, b.h / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2b2f36'; ctx.beginPath(); ctx.arc(0, -b.h / 4, 4, 0, 7); ctx.fill();
      if (b.data.burning) {
        ctx.fillStyle = '#f5a623';
        ctx.beginPath(); ctx.moveTo(-6, b.h / 2); ctx.lineTo(6, b.h / 2); ctx.lineTo(0, b.h / 2 + 22 + Math.random() * 14); ctx.closePath(); ctx.fill();
      }
    }
    if (b.material === 'spring') {
      ctx.strokeStyle = '#8a6d00'; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i <= 5; i++) {
        const x = -b.w / 2 + 4 + (i * (b.w - 8)) / 5;
        const y = (i % 2 === 0 ? -b.h / 4 : b.h / 4);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    if (b.material === 'magnet') {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -2, 10, Math.PI, 0); ctx.stroke();
    }
    if (b.material === 'fan') {
      ctx.fillStyle = '#1f7a5c';
      for (let i = 0; i < 3; i++) {
        const a = i * 2.1 + b.angle;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 7, Math.sin(a) * 7, 10, 5, a, 0, 7); ctx.fill();
      }
    }
    if (b.material === 'conveyor') {
      ctx.fillStyle = '#333';
      for (let x = -b.w / 2 + 10; x < b.w / 2; x += 18) { ctx.beginPath(); ctx.arc(x, 0, 3, 0, 7); ctx.fill(); }
    }
  }
  ctx.restore();
  // stress heat glow (G toggles): parts glow red as they near breaking
  if (heatView && b.stress > 0.15 && !b.fixed) {
    ctx.save();
    ctx.globalAlpha = b.stress * 0.75;
    ctx.fillStyle = '#ff2d00';
    ctx.beginPath(); ctx.arc(b.x, b.y, (b.kind === 'circle' ? b.r : Math.max(b.w, b.h) / 2) + 6, 0, 7); ctx.fill();
    ctx.restore();
  }
  // STRAIN, always visible: a part under load glows amber at its edges and
  // shows jagged stress cracks before it snaps — the wreck you can see coming
  if (!b.fixed && b.stress > 0.45 && b.kind !== 'circle') {
    ctx.save();
    ctx.translate(b.x, b.y); ctx.rotate(b.angle);
    ctx.globalAlpha = (b.stress - 0.45) * 0.9;
    ctx.strokeStyle = '#ff5a1e'; ctx.lineWidth = 2;
    ctx.strokeRect(-b.w / 2 + 1, -b.h / 2 + 1, b.w - 2, b.h - 2);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(20,8,4,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-b.w / 4, -b.h / 2 + 2);
    ctx.lineTo(-b.w / 8, 0); ctx.lineTo(b.w / 8, -2); ctx.lineTo(b.w / 4, b.h / 2 - 2);
    ctx.stroke();
    if (b.stress > 0.7) {
      ctx.beginPath();
      ctx.moveTo(b.w / 3, -b.h / 2 + 2); ctx.lineTo(b.w / 6, 2); ctx.lineTo(b.w / 2 - 4, b.h / 2 - 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  // damage cracks
  if (b.hp < b.maxHp * 0.6 && !b.fixed) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(b.x - 8, b.y - 6); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x + 8, b.y + 4);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawCrew(ctx, game) {
  for (const c of CREW) {
    // when the WRECK REPORT modal is open, skip any crew member standing
    // behind it — otherwise their name tag peeks out half-cut at its edge
    if (game.reportShown && c.x > 350 && c.x < 930 && c.y > 170 && c.y < 550) continue;
    const pose = (game.crewPose && game.crewPose[c.name]) || 'idle';
    ctx.save();
    ctx.translate(c.x, c.y);
    // ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 11, 16, 4, 0, 0, 7); ctx.fill();
    // arms FIRST (behind the torso): the pose reads the reaction —
    // cheer = both arms up, flinch = hands over the hard hat,
    // point = one arm out toward the action, idle = arms down
    ctx.strokeStyle = c.color; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    if (pose === 'cheer') {
      ctx.moveTo(-10, -20); ctx.lineTo(-19, -44);
      ctx.moveTo(10, -20); ctx.lineTo(19, -44);
    } else if (pose === 'flinch') {
      ctx.moveTo(-10, -20); ctx.lineTo(-7, -46);
      ctx.moveTo(10, -20); ctx.lineTo(7, -46);
    } else if (pose === 'point') {
      const dir = c.x < 640 ? 1 : -1;
      ctx.moveTo(dir * 10, -20); ctx.lineTo(dir * 28, -24);
      ctx.moveTo(-dir * 10, -20); ctx.lineTo(-dir * 13, -6);
    } else {
      ctx.moveTo(-10, -20); ctx.lineTo(-13, -4);
      ctx.moveTo(10, -20); ctx.lineTo(13, -4);
    }
    ctx.stroke();
    // body
    ctx.fillStyle = c.color;
    ctx.fillRect(-11, -26, 22, 26);
    // head
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath(); ctx.arc(0, -34, 10, 0, 7); ctx.fill();
    // hard hat
    ctx.fillStyle = c.hat;
    ctx.beginPath(); ctx.arc(0, -36, 10, Math.PI, 0); ctx.fill();
    ctx.fillRect(-12, -38, 24, 4);
    // legs
    ctx.fillStyle = '#2b2f36';
    ctx.fillRect(-9, 0, 7, 10); ctx.fillRect(2, 0, 7, 10);
    ctx.restore();
    // name tag
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(c.x - 42, c.y + 14, 84, 15);
    ctx.fillStyle = '#fff'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(c.name + ' · ' + c.role, c.x, c.y + 25);
  }
  // speech bubble for the current speaker
  if (game.bubble && game.bubbleUntil > performance.now()) {
    const sp = CREW.find(c => c.name === game.bubble.who) || CREW[0];
    const w = Math.min(300, 14 + game.bubble.text.length * 5.4);
    // clamp the bubble CENTRE by half its width so the box never leaves the frame
    let bx = Math.max(w / 2 + 6, Math.min(1280 - w / 2 - 6, sp.x - 10));
    const by = sp.y - 118;
    // keep the bubble clear of the challenges panel (x 982..1270, y 318..590):
    // shift it left, but keep the tail pointing at the speaker
    if (by + 46 > 318 && by < 590) bx = Math.min(bx, 970 - w / 2);
    const tailX = Math.max(bx - w / 2 + 14, Math.min(bx + w / 2 - 14, sp.x));
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5;
    roundRect(ctx, bx - w / 2, by, w, 34, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tailX - 8, by + 33); ctx.lineTo(tailX + 8, by + 33); ctx.lineTo(tailX, by + 46); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#222'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(game.bubble.text, bx, by + 21);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// Full frame render for the game state.
export function renderFrame(ctx, game) {
  const W = game.W, H = game.H;
  const off = shakeOffset(game.effects);
  ctx.save();
  ctx.translate(off.x, off.y);
  drawBackdrop(ctx, W, H, game.world.time);
  // snap grid (faint)
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 20) { ctx.moveTo(x, 0); ctx.lineTo(x, 600); }
  for (let y = 0; y <= 600; y += 20) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
  // joints (ropes / welds)
  for (const j of game.world.joints) {
    const pa = j.worldAnchor(j.a, j.ax, j.ay);
    const pb = j.worldAnchor(j.b, j.bx, j.by);
    if (j.type === 'rope') {
      ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y);
      ctx.quadraticCurveTo((pa.x + pb.x) / 2, Math.max(pa.y, pb.y) + 14, pb.x, pb.y); ctx.stroke();
    } else if (j.type === 'spring') {
      ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    } else if (j.type === 'weld') {
      ctx.strokeStyle = j.stress > 0.6 ? '#ff5a3c' : 'rgba(255,209,102,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      ctx.fillStyle = j.stress > 0.6 ? '#ff5a3c' : '#ffd166';
      ctx.beginPath(); ctx.arc((pa.x + pb.x) / 2, (pa.y + pb.y) / 2, 3, 0, 7); ctx.fill();
    }
  }
  // bodies
  for (const b of game.world.bodies) {
    if (b.label === 'ground' || b.label === 'rig-ground' || b.label === 'anchor') continue;
    drawBody(ctx, b, game.heatView);
  }
  // warning signs last among world art, so debris can never cover the text.
  // DANGER sits at x 270 (clear of the centred WRECK REPORT panel, x 360..920).
  drawSign(ctx, 270, 490, 'DANGER', 'FALLING STEEL');
  drawSign(ctx, 700, 560, 'CAUTION', 'HOT RIVETS'); // under the bridge, clear of the rigs panel
  // ghost preview + rocket trajectory
  if (game.mouse && game.mouse.inside && !game.shotMode) {
    const g = ghostInfo(game, game.mouse.x, game.mouse.y);
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.translate(g.x, g.y); ctx.rotate(g.angle);
    ctx.fillStyle = g.def.color;
    if (g.def.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, g.def.r, 0, 7); ctx.fill(); }
    else ctx.fillRect(-g.def.w / 2, -g.def.h / 2, g.def.w, g.def.h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    if (g.def.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, g.def.r + 3, 0, 7); ctx.stroke(); }
    else ctx.strokeRect(-g.def.w / 2 - 3, -g.def.h / 2 - 3, g.def.w + 6, g.def.h + 6);
    ctx.setLineDash([]);
    ctx.restore();
    ctx.globalAlpha = 1;
    if (g.welds > 0) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
      ctx.strokeRect(g.x - (g.def.w || g.def.r * 2) / 2 - 4, g.y - (g.def.h || g.def.r * 2) / 2 - 4, (g.def.w || g.def.r * 2) + 8, (g.def.h || g.def.r * 2) + 8);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('WELD x' + g.welds, Math.min(g.x + 24, 1180), Math.max(g.y - 14, 168)); // never under the toolbar or off-frame
    }
    if (g.def.id === 'rocket') {
      const fake = { x: g.x, y: g.y, vx: 0, vy: 0, angle: g.angle, mass: 5, data: { thrust: 2600 } };
      const pts = rocketTrajectory(game.world, fake);
      ctx.strokeStyle = 'rgba(245,166,35,0.9)'; ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  drawCrew(ctx, game);
  game.effects.draw(ctx);
  ctx.restore();
  // impact title moment (?shot= scenes): the Turkey-style big readable
  // title across the top-centre, clear of the toolbar and the rigs panel
  if (game.shotTitle) {
    const t = game.shotTitle;
    ctx.textAlign = 'center';
    ctx.font = '900 44px sans-serif';
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(20,8,4,0.9)';
    ctx.strokeText(t.text, 640, 208);
    ctx.fillStyle = t.color || '#ffd166';
    ctx.fillText(t.text, 640, 208);
    if (t.sub) {
      ctx.font = 'bold 17px sans-serif';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,8,4,0.9)';
      ctx.strokeText(t.sub, 640, 236);
      ctx.fillStyle = '#fff';
      ctx.fillText(t.sub, 640, 236);
    }
  }
  // slow-mo vignette + paused banner
  if (game.slowMo) {
    ctx.fillStyle = 'rgba(91,110,225,0.08)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#5b6ee1'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('SLOW-MO x0.35', 14, 170); // below the toolbar, never under it
  }
  if (!game.running && !game.shotMode && !game.noPauseBanner) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED — press Space to run the yard', W / 2, H / 2 - 8);
    ctx.font = '15px sans-serif';
    ctx.fillText('Drag parts from the toolbar · wheel rotates · right-click deletes', W / 2, H / 2 + 22);
  }
}
