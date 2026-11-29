// GRAVITYWORKS — input.js
// Mouse + keyboard input: drag to place, wheel rotates, right-click deletes,
// Space play/pause, R reset, 1-9/0 select tools, S slow-mo, D demo yard,
// G stress heat view, C cycle challenges, M mute.
import { PARTS } from './parts.js';

export function attachInput(game) {
  const cv = game.canvas;
  const toCanvas = (e) => {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (game.W / r.width), y: (e.clientY - r.top) * (game.H / r.height) };
  };
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('mousedown', (e) => {
    game.effects.ensureAudio();
    const p = toCanvas(e);
    if (e.button === 2) { game.toolbar.deleteAt(p.x, p.y); return; }
    game.mouse.down = true;
    game.mouse.x = p.x; game.mouse.y = p.y;
    game.toolbar.place(p.x, p.y);
  });
  // Double-click a wheel to toggle its motor, or a rocket to re-ignite it.
  cv.addEventListener('dblclick', (e) => {
    const p = toCanvas(e);
    const b = game.toolbar.pickAt(p.x, p.y);
    if (!b) return;
    if (b.data.partId === 'wheel' || b.data.roverWheel) {
      b.data.motorOn = !b.data.motorOn;
      b.data.motor = b.data.motorOn ? 2.5 : 0;
      game.say(b.data.motorOn ? 'Wheel motor ON — hold on tight.' : 'Wheel motor off.', 'Gus');
    } else if (b.data.partId === 'rocket') {
      b.data.burning = true; b.data.burnLeft = 2.2;
      game.say('Rocket re-ignited!', 'Mira');
    }
  });
  cv.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    game.mouse.x = p.x; game.mouse.y = p.y; game.mouse.inside = true;
  });
  cv.addEventListener('mouseleave', () => { game.mouse.inside = false; game.mouse.down = false; });
  window.addEventListener('mouseup', () => { game.mouse.down = false; });
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    game.toolbar.rotate(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); game.toggleRun(); }
    else if (k === 'r') game.resetYard();
    else if (k === 's') game.toggleSlowMo();
    else if (k === 'd') game.loadDemo();
    else if (k === 'g') { game.heatView = !game.heatView; game.say(game.heatView ? 'Heat view on — red means about to break.' : 'Heat view off.', 'Ms. Torque'); }
    else if (k === 'c') game.cycleChallenge();
    else if (k === 'm') { game.effects.muted = !game.effects.muted; game.say(game.effects.muted ? 'Sound off.' : 'Sound on.', 'Gus'); }
    else if (k >= '0' && k <= '9') {
      const idx = k === '0' ? 9 : parseInt(k, 10) - 1;
      if (PARTS[idx]) game.toolbar.select(PARTS[idx].id);
    }
  });
}

// Button wiring for the header controls (Play, Reset, Demo, Slow-mo, Heat).
export function attachButtons(game) {
  const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  bind('btn-play', () => game.toggleRun());
  bind('btn-reset', () => game.resetYard());
  bind('btn-demo', () => game.loadDemo());
  bind('btn-slowmo', () => game.toggleSlowMo());
  bind('btn-heat', () => { game.heatView = !game.heatView; game.updateHud(); });
  bind('btn-challenge', () => game.cycleChallenge());
  bind('btn-report', () => game.showReport());
  bind('btn-mute', () => { game.effects.muted = !game.effects.muted; game.updateHud(); });
}
