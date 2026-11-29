// GRAVITYWORKS — effects.js
// Dust + debris particles, explosion flashes, screen shake, weld flashes,
// and WebAudio-synthesised sound (thuds, booms, creaks, pops). All audio is
// generated with oscillators and filtered noise — no audio files, no loads.
import { mulberry32 } from './physics.js';

export class Effects {
  constructor() {
    this.particles = [];
    this.shake = 0;
    this.flash = 0;
    this.flashX = 0; this.flashY = 0;
    this.audio = null;
    this.audioOn = true;
    this.rng = mulberry32(20261129);
    this.muted = false;
  }
  ensureAudio() {
    if (this.audio || typeof window === 'undefined') return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.audio = new AC();
    } catch (e) { this.audio = null; }
  }
  tone(freq, dur, type, vol, slideTo) {
    if (!this.audio || this.muted) return;
    try {
      const t = this.audio.currentTime;
      const o = this.audio.createOscillator();
      const g = this.audio.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      g.gain.setValueAtTime(vol || 0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(this.audio.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* audio is best-effort */ }
  }
  noise(dur, vol, cutoff) {
    if (!this.audio || this.muted) return;
    try {
      const t = this.audio.currentTime;
      const len = Math.floor(this.audio.sampleRate * dur);
      const buf = this.audio.createBuffer(1, len, this.audio.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.audio.createBufferSource();
      src.buffer = buf;
      const f = this.audio.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = cutoff || 800;
      const g = this.audio.createGain();
      g.gain.setValueAtTime(vol || 0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f); f.connect(g); g.connect(this.audio.destination);
      src.start(t);
    } catch (e) { /* best-effort */ }
  }
  thud(mag) { this.noise(0.12, Math.min(0.4, 0.05 + mag / 3000), 300); this.tone(70, 0.12, 'sine', 0.2, 40); }
  boom() { this.noise(0.7, 0.5, 500); this.tone(55, 0.6, 'sine', 0.4, 28); this.shake = Math.max(this.shake, 18); }
  creak() { this.tone(180 + this.rng() * 120, 0.25, 'sawtooth', 0.05, 90); }
  pop() { this.tone(500, 0.1, 'square', 0.12, 900); }
  deny() { this.tone(160, 0.15, 'square', 0.1, 110); }
  celebrate() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'triangle', 0.18), i * 110)); }
  placePuff(x, y) { this.spawn(x, y, 8, '#cbb98f', 60, 2.5); }
  deletePuff(x, y) { this.spawn(x, y, 10, '#9aa5b1', 90, 3); }
  weldFlash(x, y) { this.spawn(x, y, 6, '#ffd166', 40, 2); this.tone(880, 0.06, 'triangle', 0.06); }
  dust(x, y, n = 6) { this.spawn(x, y, n, '#b8a888', 50, 3); }
  // slow grey smoke that rises and fattens — the aftermath of a wreck
  smoke(x, y, n = 8) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: x + (this.rng() - 0.5) * 60, y: y + (this.rng() - 0.5) * 16,
        vx: (this.rng() - 0.5) * 14, vy: -14 - this.rng() * 22,
        life: 3.5 + this.rng() * 2, maxLife: 5.5, size: 9 + this.rng() * 12,
        color: '#8a8378', kind: 'smoke', grav: -30, rot: 0, vr: 0,
      });
    }
  }
  // bright weld/impact sparks: fast streaks with gravity
  sparks(x, y, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const s = 140 + this.rng() * 260;
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
        life: 0.7 + this.rng() * 0.7, maxLife: 1.4, size: 2 + this.rng() * 2,
        color: this.rng() < 0.6 ? '#ffd166' : '#ff8c1a', kind: 'spark', grav: 420, rot: a, vr: 0,
      });
    }
  }
  // tumbling debris chips: small rotating rects in material colours
  debrisBurst(x, y, n = 12) {
    const cols = ['#8d9aa8', '#b07a3e', '#6b6f78', '#c0392b', '#5a5148'];
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const s = 90 + this.rng() * 260;
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 140,
        life: 1.6 + this.rng() * 1.2, maxLife: 2.8, size: 3 + this.rng() * 5,
        color: cols[Math.floor(this.rng() * cols.length)], kind: 'debris', grav: 520,
        rot: this.rng() * 6.28, vr: (this.rng() - 0.5) * 14,
      });
    }
  }
  explosion(x, y) {
    this.spawn(x, y, 26, '#ff9f1c', 260, 4);
    this.spawn(x, y, 18, '#e5484d', 200, 4);
    this.spawn(x, y, 14, '#5b5b5b', 120, 5);
    this.flash = 1; this.flashX = x; this.flashY = y;
    this.boom();
  }
  spawn(x, y, n, color, speed, life) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const s = speed * (0.3 + this.rng() * 0.9);
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
        life: life * (0.5 + this.rng()), maxLife: life,
        size: 2 + this.rng() * 4, color, kind: 'puff', grav: 300, rot: 0, vr: 0,
      });
    }
    if (this.particles.length > 600) this.particles.splice(0, this.particles.length - 600);
  }
  update(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += (p.grav ?? 300) * dt; p.vx *= 0.98;
      p.rot += (p.vr || 0) * dt;
      if (p.kind === 'smoke') p.size += dt * 9; // smoke fattens as it rises
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);
    this.shake *= Math.pow(0.02, dt);
    if (this.shake < 0.2) this.shake = 0;
    this.flash = Math.max(0, this.flash - dt * 2.4);
  }
  draw(ctx) {
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      if (p.kind === 'smoke') {
        ctx.globalAlpha = a * 0.34;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
      } else if (p.kind === 'spark') {
        ctx.globalAlpha = a;
        ctx.strokeStyle = p.color; ctx.lineWidth = p.size * 0.8;
        ctx.beginPath(); ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
      } else if (p.kind === 'debris') {
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else {
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
    if (this.flash > 0) {
      const g = ctx.createRadialGradient(this.flashX, this.flashY, 4, this.flashX, this.flashY, 220);
      g.addColorStop(0, 'rgba(255,220,120,' + (this.flash * 0.85) + ')');
      g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g;
      ctx.fillRect(this.flashX - 220, this.flashY - 220, 440, 440);
    }
  }
}

// Screen-shake offset for the renderer to apply each frame.
export function shakeOffset(effects) {
  if (!effects.shake) return { x: 0, y: 0 };
  const s = effects.shake;
  return {
    x: (Math.random() * 2 - 1) * s,
    y: (Math.random() * 2 - 1) * s,
  };
}
