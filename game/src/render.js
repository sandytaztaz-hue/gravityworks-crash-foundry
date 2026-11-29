// GRAVITYWORKS — render.js
// Canvas renderer: floodlit night-yard backdrop (ink-teal sky, moon,
// lamp pools, dark skyline, gunmetal cranes), textured materials
// (brushed steel, wood grain, glass glare), rivets, the named crew with
// speech bubbles, snap grid, ghost preview, rocket trajectory, stress heat
// view, HUD panels and the WRECK REPORT overlay — everything drawn in code,
// no images and no external assets.
import { ghostInfo, rocketTrajectory } from './tools.js';
import { shakeOffset } from './effects.js';

export const CREW = [
  { name: 'Boss Rivet', role: 'Foreman', x: 90, y: 606, color: '#ffb020', hat: '#d0342c', tip: 'Weld it twice, test it once!' },
  { name: 'Ms. Torque', role: 'Inspector', x: 1180, y: 606, color: '#4a6a8f', hat: '#ffe9c4', tip: 'That joint is over-stressed. Fix it.' },
  { name: 'Gus', role: 'Riveter', x: 1050, y: 606, color: '#2fa8a0', hat: '#ffb020', tip: 'Gus loves a good collapse!' },
  { name: 'Mira', role: 'Crane Operator', x: 382, y: 272, color: '#ff5a3c', hat: '#ffb020', tip: 'Crane is ready when you are.' },
];

export function drawBackdrop(ctx, W, H, t) {
  // FLOODLIT NIGHT YARD: ink-teal sky over a warm horizon glow, a low
  // moon, lamp pools on the asphalt, dark skyline and gunmetal cranes.
  // No daylight, no cream, no sunset anywhere in this yard.
  const sky = ctx.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, '#0b2233');
  sky.addColorStop(0.5, '#12394b');
  sky.addColorStop(0.82, '#1a5560');
  sky.addColorStop(1, '#2a6a5c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // warm horizon glow where the yard lamps hit the haze
  const glow = ctx.createLinearGradient(0, 440, 0, 610);
  glow.addColorStop(0, 'rgba(255,170,60,0)');
  glow.addColorStop(1, 'rgba(255,170,60,0.32)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 440, W, 170);
  // stars in a fixed pattern
  ctx.fillStyle = 'rgba(220,240,245,0.9)';
  for (let i = 0; i < 42; i++) {
    const sx = (i * 173 + 41) % 1280;
    const sy = (i * 67 + 19) % 250;
    ctx.beginPath(); ctx.arc(sx, sy, i % 5 === 0 ? 2 : 1, 0, 7); ctx.fill();
  }
  // low moon with a cool halo, clear of the toolbar and the crew panel
  const halo = ctx.createRadialGradient(935, 205, 12, 935, 205, 150);
  halo.addColorStop(0, 'rgba(244,234,208,0.28)');
  halo.addColorStop(1, 'rgba(244,234,208,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(785, 55, 300, 300);
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath(); ctx.arc(935, 205, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(180,170,140,0.5)';
  ctx.beginPath(); ctx.arc(922, 196, 6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(947, 216, 4, 0, 7); ctx.fill();
  // thin night clouds, darker than the sky
  ctx.fillStyle = 'rgba(6,20,30,0.55)';
  for (const [cx, cy, s] of [[140, 80, 1.1], [420, 130, 0.9], [760, 70, 1], [240, 190, 0.7], [980, 150, 0.8], [1120, 60, 0.9]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 22 * s, 0, 7);
    ctx.arc(cx + 24 * s, cy - 8 * s, 18 * s, 0, 7);
    ctx.arc(cx + 48 * s, cy, 20 * s, 0, 7);
    ctx.arc(cx + 24 * s, cy + 8 * s, 18 * s, 0, 7);
    ctx.fill();
  }
  // distant skyline: dark blocks, only some windows lit amber
  ctx.fillStyle = '#102a3a';
  for (const [bx, by, bw, bh] of [[30, 480, 64, 120], [120, 505, 60, 95], [570, 495, 76, 105], [930, 505, 60, 95], [1200, 485, 66, 115]]) {
    ctx.fillRect(bx, by, bw, bh);
  }
  ctx.fillStyle = 'rgba(255,196,107,0.85)';
  for (const [bx, by, bw, bh] of [[30, 480, 64, 120], [120, 505, 60, 95], [570, 495, 76, 105], [930, 505, 60, 95], [1200, 485, 66, 115]]) {
    for (let wy = by + 12; wy < by + bh - 8; wy += 22) {
      for (let wx = bx + 10; wx < bx + bw - 10; wx += 20) {
        if ((wx + wy) % 3 === 0) ctx.fillRect(wx, wy, 9, 12);
      }
    }
  }
  // lamp pools on the asphalt where the floodlights land
  ctx.fillStyle = 'rgba(255,190,80,0.20)';
  ctx.beginPath(); ctx.ellipse(420, 645, 150, 18, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(880, 645, 150, 18, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,80,0.10)';
  ctx.beginPath(); ctx.ellipse(640, 650, 220, 20, 0, 0, 7); ctx.fill();
  // gunmetal tower crane, mid-yard left, with a hanging hook line
  ctx.fillStyle = '#4a6a7a';
  ctx.strokeStyle = '#0a141b'; ctx.lineWidth = 2;
  ctx.fillRect(150, 180, 16, 420);
  ctx.strokeRect(150, 180, 16, 420);
  ctx.fillRect(150, 180, 270, 14);
  ctx.strokeRect(150, 180, 270, 14);
  ctx.fillStyle = '#ffb020';
  ctx.fillRect(150, 180, 270, 3);
  ctx.fillRect(150, 180, 14, 60);
  ctx.fillStyle = '#b04a2e';
  ctx.fillRect(360, 194, 46, 30);
  ctx.strokeStyle = '#0a141b'; ctx.strokeRect(360, 194, 46, 30);
  ctx.fillStyle = '#ffb020';
  ctx.fillRect(400, 176, 18, 6);
  ctx.strokeStyle = '#0a141b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(382, 194);
  for (let y = 194; y < 252; y += 8) { ctx.lineTo(382 + ((y / 8) % 2 ? 3 : -3), y); }
  ctx.stroke();
  ctx.fillStyle = '#0a141b';
  ctx.beginPath(); ctx.arc(382, 262, 7, 0, 7); ctx.fill();
  // second crane, far right, smaller and darker (distance haze)
  ctx.fillStyle = '#2c3f4d';
  ctx.fillRect(1120, 300, 12, 300);
  ctx.fillRect(1120, 300, 150, 10);
  ctx.fillStyle = '#ffb020';
  ctx.beginPath(); ctx.arc(1127, 296, 4, 0, 7); ctx.fill();
  // scaffold frames in dark teal steel
  ctx.fillStyle = '#35606e';
  for (const sx of [300, 520, 700]) {
    ctx.fillRect(sx, 380, 8, 220);
    ctx.fillRect(sx + 90, 380, 8, 220);
    for (let y = 400; y < 600; y += 44) ctx.fillRect(sx, y, 98, 6);
    ctx.beginPath(); ctx.moveTo(sx, 380); ctx.lineTo(sx + 98, 600); ctx.lineTo(sx + 90, 600); ctx.lineTo(sx + 8, 380); ctx.fill();
  }
  // container stacks + barrels, deep teal and rust at night
  ctx.fillStyle = '#1d6a72';
  ctx.fillRect(1010, 520, 120, 40); ctx.fillRect(1030, 480, 100, 40);
  ctx.fillStyle = '#a04a2a';
  ctx.fillRect(1160, 540, 60, 60);
  ctx.fillStyle = '#c98a2e';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(1150 + i * 26, 585, 11, 0, 7); ctx.fill(); }
  // beacons on the crane tops (red + amber dots read as lights)
  ctx.fillStyle = '#e8542f';
  ctx.beginPath(); ctx.arc(158, 174, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb020';
  ctx.beginPath(); ctx.arc(412, 174, 3, 0, 7); ctx.fill();
  // GROUND: dark asphalt with a moss kerb strip at the back, expansion joints
  ctx.fillStyle = '#1d3a2a';
  ctx.fillRect(0, 600, W, 14);
  ctx.fillStyle = '#2c4a38';
  for (let x = 20; x < W; x += 90) { ctx.beginPath(); ctx.arc(x, 607, 3, 0, 7); ctx.fill(); }
  const g = ctx.createLinearGradient(0, 614, 0, H);
  g.addColorStop(0, '#2c3840'); g.addColorStop(1, '#1b2329');
  ctx.fillStyle = g;
  ctx.fillRect(0, 614, W, H - 614);
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 2;
  for (const x of [320, 640, 960]) { ctx.beginPath(); ctx.moveTo(x, 614); ctx.lineTo(x, H); ctx.stroke(); }
  // hazard stripe along the asphalt edge, below the crew name tags
  for (let x = 0; x < W; x += 48) {
    ctx.fillStyle = (x / 48) % 2 === 0 ? '#ffb020' : '#0b1418';
    ctx.save();
    ctx.beginPath(); ctx.rect(x, 644, 48, 10); ctx.clip();
    ctx.translate(x + 24, 649);
    ctx.rotate(0.6);
    ctx.fillRect(-30, -8, 60, 10);
    ctx.restore();
  }
  // ground clutter: oil stains, lamp-lit puddles, scattered bolts, cones, tools
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(240, 688, 46, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(900, 700, 60, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,80,0.22)';
  ctx.beginPath(); ctx.ellipse(470, 692, 70, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(80,200,210,0.16)';
  ctx.beginPath(); ctx.ellipse(1150, 672, 34, 6, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(470, 692, 52, 6, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#7d8a96';
  for (const [bx, by] of [[180, 652], [205, 664], [640, 660], [668, 648], [1010, 656], [60, 700], [1220, 700]]) {
    ctx.beginPath(); ctx.arc(bx, by, 2.5, 0, 7); ctx.fill();
  }
  // traffic cones + a toolbox + a coiled rope on the asphalt — kept clear
  // of the crew name tags at x 35..145, 1000..1100 and 1130..1230
  for (const cx of [230, 890, 1252]) {
    ctx.fillStyle = '#e8542f';
    ctx.beginPath(); ctx.moveTo(cx - 10, 660); ctx.lineTo(cx, 636); ctx.lineTo(cx + 10, 660); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#0a141b'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffe9c4'; ctx.fillRect(cx - 7, 648, 14, 5);
    ctx.fillStyle = '#e8542f'; ctx.fillRect(cx - 14, 660, 28, 5);
  }
  ctx.fillStyle = '#14555e';
  ctx.fillRect(336, 650, 32, 15);
  ctx.strokeStyle = '#0a141b'; ctx.lineWidth = 1.5; ctx.strokeRect(336, 650, 32, 15);
  ctx.fillStyle = '#ffb020'; ctx.fillRect(348, 644, 6, 6);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(850, 670, 12, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(850, 670, 7, 0, 7); ctx.stroke();
  // warning signs are painted in renderFrame, AFTER the bodies, so falling
  // debris can never cover the text (see drawSign calls there)
}

function drawSign(ctx, x, y, a, b) {
  ctx.fillStyle = '#fff8e6';
  ctx.fillRect(x, y, 74, 40);
  ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 74, 40);
  ctx.fillStyle = '#d0342c'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(a, x + 37, y + 15);
  ctx.fillStyle = '#1d2f4a'; ctx.font = '8px sans-serif';
  ctx.fillText(b, x + 37, y + 30);
}

function materialTexture(ctx, b) {
  // every material gets a lit top, a shaded bottom and a dark outline so
  // parts read as solid objects in daylight, never flat fills
  const shade = ctx.createLinearGradient(0, -b.h / 2, 0, b.h / 2);
  shade.addColorStop(0, 'rgba(255,255,255,0.28)');
  shade.addColorStop(0.5, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(29,47,74,0.28)');
  if (b.material === 'wood') {
    // honey planks: long grain lines, a knot with rings, darker end grain
    ctx.strokeStyle = 'rgba(122,74,24,0.75)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-b.w / 2 + 4, -b.h / 4); ctx.lineTo(b.w / 2 - 4, -b.h / 4);
    ctx.moveTo(-b.w / 2 + 4, b.h / 4); ctx.lineTo(b.w / 2 - 4, b.h / 4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122,74,24,0.45)';
    ctx.beginPath();
    ctx.moveTo(-b.w / 2 + 6, 0);
    ctx.quadraticCurveTo(0, -3, b.w / 2 - 6, 1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(90,55,20,0.8)';
    ctx.beginPath(); ctx.ellipse(-b.w / 4, 0, 4, 2.5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(90,55,20,0.55)';
    ctx.beginPath(); ctx.ellipse(-b.w / 4, 0, 7, 4.5, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(90,55,20,0.55)';
    ctx.fillRect(-b.w / 2, -b.h / 2, 3, b.h);
    ctx.fillRect(b.w / 2 - 3, -b.h / 2, 3, b.h);
  } else if (b.material === 'steel') {
    // brushed daylight steel: vertical sheen, rivet row with highlight dots
    const sheen = ctx.createLinearGradient(-b.w / 2, 0, b.w / 2, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
    sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.7, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(1, 'rgba(29,47,74,0.18)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-b.w / 2 + 6, -b.h / 2 + 3); ctx.lineTo(b.w / 2 - 6, -b.h / 2 + 3);
    ctx.stroke();
    if (b.w > 80) {
      for (let x = -b.w / 2 + 16; x < b.w / 2 - 8; x += 22) {
        ctx.fillStyle = '#5d6b7a';
        ctx.beginPath(); ctx.arc(x, 0, 3, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(x - 1, -1, 1.2, 0, 7); ctx.fill();
      }
    } else {
      ctx.fillStyle = '#5d6b7a';
      for (const rx of [-b.w / 2 + 10, b.w / 2 - 10]) {
        ctx.beginPath(); ctx.arc(rx, 0, 2.5, 0, 7); ctx.fill();
      }
    }
  } else if (b.material === 'glass') {
    // pale blue glass: two diagonal glare bands + a bright edge
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(-b.w / 4, b.h / 2); ctx.lineTo(0, -b.h / 2);
    ctx.lineTo(b.w / 6, -b.h / 2); ctx.lineTo(-b.w / 12, b.h / 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(b.w / 8, b.h / 2); ctx.lineTo(b.w / 3, -b.h / 2);
    ctx.lineTo(b.w / 3 + 8, -b.h / 2); ctx.lineTo(b.w / 8 + 8, b.h / 2);
    ctx.closePath(); ctx.fill();
  } else if (b.material === 'ground' || b.material === 'concrete') {
    ctx.fillStyle = 'rgba(29,47,74,0.2)';
    for (const [cx, cy] of [[-b.w / 4, -4], [b.w / 5, 3], [0, -5], [-b.w / 6, 5]]) {
      ctx.beginPath(); ctx.arc(cx, cy, 2, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, 3);
  } else if (b.material === 'tnt') {
    // stencilled crate: plank seams + a fuse hole at the top corner
    ctx.strokeStyle = 'rgba(90,10,8,0.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-b.w / 2, 0); ctx.lineTo(b.w / 2, 0); ctx.stroke();
    ctx.fillStyle = '#5a0f0c';
    ctx.beginPath(); ctx.arc(b.w / 2 - 6, -b.h / 2 + 6, 2.5, 0, 7); ctx.fill();
  } else if (b.material === 'rope') {
    ctx.strokeStyle = 'rgba(122,90,40,0.7)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -b.w / 2 + 4; x < b.w / 2; x += 8) {
      ctx.moveTo(x, -b.h / 2 + 1); ctx.lineTo(x + 4, b.h / 2 - 1);
    }
    ctx.stroke();
  }
  ctx.fillStyle = shade;
  ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
}

export function drawBody(ctx, b, heatView) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.angle);
  if (b.kind === 'circle') {
    // drop shadow under round parts, then a shaded sphere: lit top-left,
    // dark rim, specular dot — a ball, not a flat disc
    ctx.fillStyle = 'rgba(29,47,74,0.18)';
    ctx.beginPath(); ctx.ellipse(3, b.r * 0.85, b.r * 0.9, b.r * 0.22, 0, 0, 7); ctx.fill();
    const orb = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.1, 0, 0, b.r * 1.05);
    orb.addColorStop(0, 'rgba(255,255,255,0.5)');
    orb.addColorStop(0.35, b.color);
    orb.addColorStop(1, 'rgba(29,47,74,0.45)');
    ctx.fillStyle = orb;
    ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(29,47,74,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(-b.r * 0.35, -b.r * 0.42, b.r * 0.16, b.r * 0.1, -0.5, 0, 7); ctx.fill();
    if (b.material === 'balloon') {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.ellipse(-b.r * 0.3, -b.r * 0.35, b.r * 0.25, b.r * 0.4, -0.4, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7d5222'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, b.r - 2); ctx.lineTo(0, b.r + 12); ctx.stroke();
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(-8, b.r + 10, 16, 7);
    } else if (b.material === 'rubber') {
      ctx.fillStyle = '#c8d2dc'; ctx.beginPath(); ctx.arc(0, 0, b.r * 0.35, 0, 7); ctx.fill();
      ctx.fillStyle = '#1d2f4a'; ctx.beginPath(); ctx.arc(0, 0, b.r * 0.14, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c8d2dc'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + b.angle;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * b.r * 0.3, Math.sin(a) * b.r * 0.3); ctx.lineTo(Math.cos(a) * b.r * 0.88, Math.sin(a) * b.r * 0.88); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, b.r - 3, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
    } else if (b.material === 'egg') {
      ctx.fillStyle = '#fff8e1'; ctx.beginPath(); ctx.ellipse(0, 0, b.r * 0.8, b.r, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(29,47,74,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#1d2f4a'; ctx.beginPath(); ctx.arc(-4, -3, 1.8, 0, 7); ctx.arc(4, -3, 1.8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 2, 3, 0.2, Math.PI - 0.2); ctx.stroke();
    } else if (b.material === 'stone') {
      // faceted boulder: light facet, mid facet, dark facet, pale crack
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath(); ctx.moveTo(-b.r * 0.7, -b.r * 0.5); ctx.lineTo(0, -b.r * 0.85); ctx.lineTo(b.r * 0.4, -b.r * 0.2); ctx.lineTo(-b.r * 0.1, b.r * 0.1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(29,47,74,0.3)';
      ctx.beginPath(); ctx.moveTo(b.r * 0.4, -b.r * 0.2); ctx.lineTo(b.r * 0.85, b.r * 0.4); ctx.lineTo(b.r * 0.1, b.r * 0.85); ctx.lineTo(-b.r * 0.1, b.r * 0.1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-b.r * 0.5, b.r * 0.3); ctx.lineTo(-b.r * 0.1, b.r * 0.05); ctx.lineTo(b.r * 0.3, b.r * 0.35); ctx.stroke();
    } else if (b.material === 'steel') {
      // wrecking ball: brushed dark steel, chain-link studs, bright glint
      ctx.fillStyle = '#6b7280';
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5 + 0.4;
        ctx.beginPath(); ctx.arc(Math.cos(a) * b.r * 0.55, Math.sin(a) * b.r * 0.55, 3, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, b.r - 5, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke();
    }
  } else {
    // drop shadow first so the part lifts off the yard
    ctx.fillStyle = 'rgba(29,47,74,0.16)';
    ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 4, b.w, b.h);
    ctx.fillStyle = b.color;
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.strokeStyle = 'rgba(29,47,74,0.65)'; ctx.lineWidth = 2;
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    materialTexture(ctx, b);
    if (b.material === 'tnt') {
      ctx.fillStyle = '#fff8e6'; ctx.font = 'bold ' + Math.min(16, b.w / 2.4) + 'px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('TNT', 0, 5);
      ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 1;
      ctx.strokeRect(-b.w / 2 + 3, -b.h / 2 + 3, b.w - 6, b.h - 6);
    }
    if (b.material === 'rocket') {
      ctx.fillStyle = '#d0342c';
      ctx.beginPath(); ctx.moveTo(-b.w / 2, 0); ctx.lineTo(-b.w / 2 - 10, b.h / 2); ctx.lineTo(-b.w / 2, b.h / 2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(b.w / 2, 0); ctx.lineTo(b.w / 2 + 10, b.h / 2); ctx.lineTo(b.w / 2, b.h / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1d2f4a'; ctx.beginPath(); ctx.arc(0, -b.h / 4, 4, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 2, 4, b.h - 4);
      if (b.data.burning) {
        ctx.fillStyle = '#f7c948';
        ctx.beginPath(); ctx.moveTo(-6, b.h / 2); ctx.lineTo(6, b.h / 2); ctx.lineTo(0, b.h / 2 + 22 + Math.random() * 14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d0342c';
        ctx.beginPath(); ctx.moveTo(-3, b.h / 2); ctx.lineTo(3, b.h / 2); ctx.lineTo(0, b.h / 2 + 12); ctx.closePath(); ctx.fill();
      }
    }
    if (b.material === 'spring') {
      ctx.fillStyle = '#fff8e6';
      ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 3, b.w - 6, b.h - 6);
      ctx.strokeStyle = '#8a6d00'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 5; i++) {
        const x = -b.w / 2 + 4 + (i * (b.w - 8)) / 5;
        const y = (i % 2 === 0 ? -b.h / 4 : b.h / 4);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    if (b.material === 'magnet') {
      ctx.fillStyle = '#fff8e6';
      ctx.fillRect(-b.w / 2 + 4, -b.h / 2 + 4, b.w - 8, b.h - 8);
      ctx.strokeStyle = '#d0342c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -2, 10, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = '#2f4a8f'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-10, 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(10, 8); ctx.stroke();
    }
    if (b.material === 'fan') {
      ctx.fillStyle = '#1f7a5c';
      for (let i = 0; i < 3; i++) {
        const a = i * 2.1 + b.angle;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 7, Math.sin(a) * 7, 10, 5, a, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#f7c948'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
    }
    if (b.material === 'conveyor') {
      ctx.fillStyle = '#1d2f4a';
      for (let x = -b.w / 2 + 10; x < b.w / 2; x += 18) { ctx.beginPath(); ctx.arc(x, 0, 3, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, 2);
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
    ctx.strokeStyle = '#d0342c'; ctx.lineWidth = 2;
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
    const isMira = c.name === 'Mira';
    const sh = (game.crewShift && game.crewShift[c.name]) || null;
    const px = c.x + (sh ? sh.dx : 0);
    const py = c.y + (sh ? sh.dy : 0);
    ctx.save();
    ctx.translate(px, py);
    // cast shadow on the concrete (Mira hangs in her crane cab instead)
    if (!isMira) {
      ctx.fillStyle = 'rgba(29,47,74,0.25)';
      ctx.beginPath(); ctx.ellipse(2, 12, 18, 5, 0, 0, 7); ctx.fill();
    }
    if (isMira) {
      // crane cab: safety-yellow box with a glass window, Mira inside
      ctx.fillStyle = '#f7c948';
      ctx.fillRect(-20, -30, 40, 34);
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 2; ctx.strokeRect(-20, -30, 40, 34);
      ctx.fillStyle = '#cfeef7';
      ctx.fillRect(-16, -26, 32, 16);
      ctx.strokeStyle = 'rgba(29,47,74,0.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, -10); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-2, -26); ctx.lineTo(2, -26); ctx.lineTo(-8, -10); ctx.closePath(); ctx.fill();
    }
    // ARMS, drawn behind the torso so the pose reads: cheer = both arms
    // up, flinch = hands over the hard hat, point = one arm out toward
    // the action, swing = hammer raised high, idle = arms down
    const arm = (x1, y1, x2, y2) => {
      ctx.strokeStyle = c.color; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = 'rgba(29,47,74,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x1, y1 + 2); ctx.lineTo(x2, y2 + 2); ctx.stroke();
    };
    const skinArm = (x1, y1, x2, y2) => {
      ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    };
    if (pose === 'cheer') {
      arm(-10, -20, -20, -46); arm(10, -20, 20, -46);
      skinArm(-20, -46, -22, -50); skinArm(20, -46, 22, -50);
    } else if (pose === 'flinch') {
      arm(-10, -20, -8, -44); arm(10, -20, 8, -44);
      skinArm(-8, -44, -6, -48); skinArm(8, -44, 6, -48);
    } else if (pose === 'point') {
      const dir = c.x < 640 ? 1 : -1;
      arm(dir * 10, -20, dir * 30, -26);
      skinArm(dir * 30, -26, dir * 34, -26);
      arm(-dir * 10, -20, -dir * 14, -6);
    } else if (pose === 'swing') {
      // Gus mid hammer-swing: hammer raised high, motion lines behind it
      arm(-10, -20, -18, -40); arm(10, -20, 16, -42);
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(16, -42); ctx.lineTo(26, -56); ctx.stroke();
      ctx.fillStyle = '#5d6b7a';
      ctx.fillRect(20, -62, 14, 8);
      ctx.strokeStyle = 'rgba(29,47,74,0.6)'; ctx.lineWidth = 2;
      ctx.strokeRect(20, -62, 14, 8);
      ctx.strokeStyle = 'rgba(29,47,74,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(30, -52); ctx.quadraticCurveTo(38, -58, 40, -66); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(34, -46); ctx.quadraticCurveTo(42, -52, 44, -60); ctx.stroke();
    } else {
      arm(-10, -20, -13, -4); arm(10, -20, 13, -4);
      skinArm(-13, -4, -13, 0); skinArm(13, -4, 13, 0);
    }
    if (!isMira) {
      // TORSO: base colour, darker shade side, light highlight, thick outline
      ctx.fillStyle = c.color;
      ctx.fillRect(-12, -26, 24, 26);
      ctx.fillStyle = 'rgba(29,47,74,0.25)';
      ctx.fillRect(4, -26, 8, 26);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(-12, -26, 4, 26);
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 2;
      ctx.strokeRect(-12, -26, 24, 26);
      // hi-vis vest stripe / overalls pocket
      ctx.fillStyle = '#f7c948';
      ctx.fillRect(-12, -14, 24, 4);
      ctx.fillStyle = 'rgba(29,47,74,0.3)';
      ctx.fillRect(-6, -8, 12, 6);
      // LEGS: dark work trousers with boots
      ctx.fillStyle = '#2b2f36';
      ctx.fillRect(-10, 0, 8, 10); ctx.fillRect(2, 0, 8, 10);
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-11, 8, 10, 4); ctx.fillRect(1, 8, 10, 4);
      // HEAD: skin, eyes, smile, blush — a face, not a blank disc
      ctx.fillStyle = '#f2c79b';
      ctx.beginPath(); ctx.arc(0, -34, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -34, 11, 0, 7); ctx.stroke();
      ctx.fillStyle = '#1d2f4a';
      if (pose === 'flinch') {
        ctx.beginPath(); ctx.arc(-4, -36, 1.4, 0, 7); ctx.arc(4, -36, 1.4, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -29, 2.5, Math.PI, 0); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(-4, -36, 1.6, 0, 7); ctx.arc(4, -36, 1.6, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -31, 3.5, 0.2, Math.PI - 0.2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(208,52,44,0.35)';
      ctx.beginPath(); ctx.arc(-7, -31, 2, 0, 7); ctx.arc(7, -31, 2, 0, 7); ctx.fill();
      // HARD HAT: dome + brim + centre ridge + highlight
      ctx.fillStyle = c.hat;
      ctx.beginPath(); ctx.arc(0, -37, 11, Math.PI, 0); ctx.fill();
      ctx.fillRect(-13, -39, 26, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(-3, -44, 5, Math.PI * 1.1, Math.PI * 1.7); ctx.fill();
      ctx.fillStyle = 'rgba(29,47,74,0.25)';
      ctx.fillRect(-2, -48, 4, 10);
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -37, 11, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-13, -35); ctx.lineTo(13, -35); ctx.stroke();
    } else {
      // Mira, half out of the cab window: head + shoulders + pointing arm
      ctx.fillStyle = '#d0342c';
      ctx.fillRect(-11, -12, 22, 12);
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5;
      ctx.strokeRect(-11, -12, 22, 12);
      ctx.fillStyle = '#f2c79b';
      ctx.beginPath(); ctx.arc(0, -20, 10, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -20, 10, 0, 7); ctx.stroke();
      ctx.fillStyle = '#1d2f4a';
      ctx.beginPath(); ctx.arc(-4, -22, 1.5, 0, 7); ctx.arc(4, -22, 1.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -17, 3, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.fillStyle = '#f7c948';
      ctx.beginPath(); ctx.arc(0, -23, 10, Math.PI, 0); ctx.fill();
      ctx.fillRect(-12, -25, 24, 4);
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -23, 10, Math.PI, 0); ctx.stroke();
      // pointing arm out of the cab toward the yard
      ctx.strokeStyle = '#d0342c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(28, -14); ctx.stroke();
      ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(28, -14); ctx.lineTo(33, -15); ctx.stroke();
    }
    // clipboard for Ms. Torque
    if (c.name === 'Ms. Torque') {
      ctx.fillStyle = '#fff8e6';
      ctx.fillRect(10, -12, 12, 16);
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5; ctx.strokeRect(10, -12, 12, 16);
      ctx.strokeStyle = '#5a6b80'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(20, -8); ctx.moveTo(12, -4); ctx.lineTo(20, -4); ctx.moveTo(12, 0); ctx.lineTo(17, 0); ctx.stroke();
      ctx.fillStyle = '#d0342c'; ctx.fillRect(14, -15, 4, 4);
    }
    ctx.restore();
    // name tag: cream card sized to the measured text, navy text, thick
    // border — the card is always wider than the label, so no letter can
    // spill onto the hazard stripe or the debris behind it
    ctx.font = 'bold 9px sans-serif';
    const tagText = c.name + ' · ' + c.role;
    const tagW = Math.ceil(ctx.measureText(tagText).width) + 16;
    ctx.fillStyle = '#fff8e6';
    ctx.fillRect(px - tagW / 2, py + 14, tagW, 16);
    ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5;
    ctx.strokeRect(px - tagW / 2, py + 14, tagW, 16);
    ctx.fillStyle = '#1d2f4a'; ctx.textAlign = 'center';
    ctx.fillText(tagText, px, py + 25);
  }
  // speech bubble for the current speaker
  if (game.bubble && game.bubbleUntil > performance.now()) {
    const sp = CREW.find(c => c.name === game.bubble.who) || CREW[0];
    const w = Math.min(300, 14 + game.bubble.text.length * 5.4);
    // clamp the bubble CENTRE by half its width so the box never leaves the frame
    let bx = Math.max(w / 2 + 6, Math.min(1280 - w / 2 - 6, sp.x - 10));
    const by = sp.y - 118;
    // keep the bubble clear of the challenges panel (x 982..1270, y 330..582):
    // shift it left, but keep the tail pointing at the speaker
    if (by + 46 > 330 && by < 582) bx = Math.min(bx, 970 - w / 2);
    const tailX = Math.max(bx - w / 2 + 14, Math.min(bx + w / 2 - 14, sp.x));
    ctx.fillStyle = '#fff8e6';
    ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 2;
    roundRect(ctx, bx - w / 2, by, w, 34, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tailX - 8, by + 33); ctx.lineTo(tailX + 8, by + 33); ctx.lineTo(tailX, by + 46); ctx.closePath();
    ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d2f4a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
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
  // snap grid (faint pale cyan on the night sky)
  ctx.strokeStyle = 'rgba(150,220,235,0.09)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 20) { ctx.moveTo(x, 0); ctx.lineTo(x, 600); }
  for (let y = 0; y <= 600; y += 20) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
  // joints (ropes / welds)
  for (const j of game.world.joints) {
    const pa = j.worldAnchor(j.a, j.ax, j.ay);
    const pb = j.worldAnchor(j.b, j.bx, j.by);
    if (j.type === 'rope') {
      // chain links for the wrecking ball, twisted rope for the rest
      if (j.b && j.b.data && j.b.data.chainAnchor) {
        ctx.fillStyle = '#5d6b7a';
        const n = 7;
        for (let i = 0; i <= n; i++) {
          const lx = pa.x + (pb.x - pa.x) * (i / n);
          const ly = pa.y + (pb.y - pa.y) * (i / n);
          ctx.beginPath(); ctx.ellipse(lx, ly, 4, 6, i % 2 ? 0.5 : -0.5, 0, 7); ctx.fill();
          ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(lx, ly, 4, 6, i % 2 ? 0.5 : -0.5, 0, 7); ctx.stroke();
        }
      } else {
        ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y);
        ctx.quadraticCurveTo((pa.x + pb.x) / 2, Math.max(pa.y, pb.y) + 14, pb.x, pb.y); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y);
        ctx.quadraticCurveTo((pa.x + pb.x) / 2, Math.max(pa.y, pb.y) + 10, pb.x, pb.y); ctx.stroke();
      }
    } else if (j.type === 'spring') {
      ctx.strokeStyle = '#d0342c'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    } else if (j.type === 'weld') {
      ctx.strokeStyle = j.stress > 0.6 ? '#d0342c' : 'rgba(138,109,0,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      ctx.fillStyle = j.stress > 0.6 ? '#d0342c' : '#f7c948';
      ctx.beginPath(); ctx.arc((pa.x + pb.x) / 2, (pa.y + pb.y) / 2, 3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc((pa.x + pb.x) / 2, (pa.y + pb.y) / 2, 3, 0, 7); ctx.stroke();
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
    ctx.strokeStyle = '#d0342c'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    if (g.def.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, g.def.r + 3, 0, 7); ctx.stroke(); }
    else ctx.strokeRect(-g.def.w / 2 - 3, -g.def.h / 2 - 3, g.def.w + 6, g.def.h + 6);
    ctx.setLineDash([]);
    ctx.restore();
    ctx.globalAlpha = 1;
    if (g.welds > 0) {
      ctx.strokeStyle = '#d0342c'; ctx.lineWidth = 2;
      ctx.strokeRect(g.x - (g.def.w || g.def.r * 2) / 2 - 4, g.y - (g.def.h || g.def.r * 2) / 2 - 4, (g.def.w || g.def.r * 2) + 8, (g.def.h || g.def.r * 2) + 8);
      ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
      const wt = 'WELD x' + g.welds;
      const ww = ctx.measureText(wt).width + 12;
      ctx.fillRect(Math.min(g.x + 20, 1180) - 4, Math.max(g.y - 14, 168) - 11, ww, 16);
      ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.min(g.x + 20, 1180) - 4, Math.max(g.y - 14, 168) - 11, ww, 16);
      ctx.fillStyle = '#1d2f4a';
      ctx.fillText(wt, Math.min(g.x + 24, 1180), Math.max(g.y - 14, 168)); // never under the toolbar or off-frame
    }
    if (g.def.id === 'rocket') {
      const fake = { x: g.x, y: g.y, vx: 0, vy: 0, angle: g.angle, mass: 5, data: { thrust: 2600 } };
      const pts = rocketTrajectory(game.world, fake);
      ctx.strokeStyle = 'rgba(208,52,44,0.9)'; ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  drawCrew(ctx, game);
  game.effects.draw(ctx);
  ctx.restore();
  // impact title moment (?shot= scenes): Turkey-style big readable title
  // on a cream banner across the top-centre, clear of the toolbar and
  // the rigs panel — the banner keeps the text legible over any wreck
  if (game.shotTitle) {
    const t = game.shotTitle;
    ctx.textAlign = 'center';
    ctx.font = '900 44px sans-serif';
    const tw = ctx.measureText(t.text).width;
    ctx.font = 'bold 17px sans-serif';
    const sw = t.sub ? ctx.measureText(t.sub).width : 0;
    const bw = Math.max(tw, sw) + 44;
    ctx.fillStyle = '#fff8e6';
    ctx.strokeStyle = '#1d2f4a'; ctx.lineWidth = 3;
    roundRect(ctx, 640 - bw / 2, 168, bw, 78, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f7c948';
    ctx.fillRect(640 - bw / 2 + 6, 172, bw - 12, 4);
    ctx.font = '900 44px sans-serif';
    ctx.lineWidth = 6; ctx.strokeStyle = '#1d2f4a';
    ctx.strokeText(t.text, 640, 212);
    ctx.fillStyle = t.color || '#d0342c';
    ctx.fillText(t.text, 640, 212);
    if (t.sub) {
      ctx.font = 'bold 17px sans-serif';
      ctx.fillStyle = '#1d2f4a';
      ctx.fillText(t.sub, 640, 238);
    }
  }
  // slow-mo vignette + paused banner
  if (game.slowMo) {
    ctx.fillStyle = 'rgba(47,74,143,0.10)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2f4a8f'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('SLOW-MO x0.35', 14, 170); // below the toolbar, never under it
  }
  if (!game.running && !game.shotMode && !game.noPauseBanner) {
    ctx.fillStyle = 'rgba(29,47,74,0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED — press Space to run the yard', W / 2, H / 2 - 8);
    ctx.font = '15px sans-serif';
    ctx.fillText('Drag parts from the toolbar · wheel rotates · right-click deletes', W / 2, H / 2 + 22);
  }
}
