// Gobble Dash — the two runners, drawn entirely with canvas shapes.
// The turkey: a plump brown bird with a fanned tail, red wattle and a
// determined beak. The farmer: straw hat, overalls, pitchfork, and a face
// that says dinner is NOT getting away.
import { CFG } from './config.js';

export function makeTurkey() {
  return {
    x: CFG.turkeyX,
    y: CFG.groundY, // feet on the ground
    vy: 0,
    jumps: 0,
    sliding: false,
    runPhase: 0,
    stumble: 0, // seconds of stumble wobble left
    // Body box used for collisions (feet-anchored).
    box() {
      const h = this.sliding ? 44 : 74;
      const w = this.sliding ? 92 : 62;
      return { x: this.x - w / 2 + 6, y: this.y - h, w, h };
    },
  };
}

export function makeFarmer() {
  return {
    x: CFG.turkeyX - CFG.farmerBaseGap,
    y: CFG.groundY,
    runPhase: 0,
    grab: 0, // 0..1 grab animation on a catch
  };
}

function drawLegs(ctx, x, y, phase, speed, color) {
  const swing = Math.sin(phase) * 14 * Math.min(1, speed / 300);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 26);
  ctx.lineTo(x - 6 + swing, y);
  ctx.moveTo(x + 8, y - 26);
  ctx.lineTo(x + 8 - swing, y);
  ctx.stroke();
}

export function drawTurkey(ctx, t, time) {
  const x = t.x;
  const y = t.y;
  const airborne = t.jumps > 0 && t.y < CFG.groundY - 2;
  const wobble = t.stumble > 0 ? Math.sin(time * 30) * 4 : 0;
  ctx.save();
  ctx.translate(x + wobble, y);
  if (airborne) ctx.rotate(-0.12);
  else if (t.sliding) ctx.rotate(0.05);

  if (t.sliding) {
    // Low slide: body stretched flat, tail streaming behind.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(0, -20, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06a33';
    ctx.beginPath();
    ctx.ellipse(8, -26, 30, 12, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // Tail feathers streaming.
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#c07a2e' : '#7a4a1e';
      ctx.beginPath();
      ctx.ellipse(-44 - i * 8, -22 - i * 2, 16, 6, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    // Head low, beak forward.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(42, -24, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a020';
    ctx.beginPath();
    ctx.moveTo(52, -28);
    ctx.lineTo(66, -22);
    ctx.lineTo(52, -18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d23b2e';
    ctx.beginPath();
    ctx.ellipse(50, -12, 4, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Tail fan.
    for (let i = -2; i <= 2; i++) {
      const a = -Math.PI / 2 + i * 0.42;
      ctx.fillStyle = i % 2 === 0 ? '#b06a28' : '#8a4f1c';
      ctx.save();
      ctx.translate(-14, -52);
      ctx.rotate(a + Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, -26, 13, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8c060';
      ctx.beginPath();
      ctx.ellipse(0, -40, 5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(0, -38, 34, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06a33';
    ctx.beginPath();
    ctx.ellipse(4, -42, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping when airborne.
    const flap = airborne ? Math.sin(time * 22) * 0.9 : Math.sin(t.runPhase) * 0.25;
    ctx.save();
    ctx.translate(-6, -44);
    ctx.rotate(-0.5 - flap * 0.5);
    ctx.fillStyle = '#6e451f';
    ctx.beginPath();
    ctx.ellipse(-12, 0, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Head + beak + wattle + eye.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(24, -72, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a020';
    ctx.beginPath();
    ctx.moveTo(36, -76);
    ctx.lineTo(52, -70);
    ctx.lineTo(36, -64);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d23b2e';
    ctx.beginPath();
    ctx.ellipse(38, -58, 4, 9, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(28, -76, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(29, -76, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Snood.
    ctx.strokeStyle = '#d23b2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, -72);
    ctx.quadraticCurveTo(46, -64, 42, -58);
    ctx.stroke();
  }

  drawLegs(ctx, 0, 0, t.runPhase, 300, '#e8a020');
  ctx.restore();
}

export function drawFarmer(ctx, f, time, catching) {
  const x = f.x;
  const y = f.y;
  ctx.save();
  ctx.translate(x, y);
  if (catching) ctx.scale(1 + f.grab * 0.15, 1 + f.grab * 0.15);
  // Legs (blue overalls).
  drawLegs(ctx, 0, 0, f.runPhase, 340, '#3a5a8c');
  // Body: checked shirt + overalls.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(0, -52, 26, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(-22, -58, 44, 34);
  ctx.fillStyle = '#2c4a74';
  ctx.fillRect(-22, -58, 10, 34);
  ctx.fillRect(12, -58, 10, 34);
  // Arms pumping; one holds a pitchfork.
  const swing = Math.sin(f.runPhase) * 10;
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -58);
  ctx.lineTo(-30, -38 + swing);
  ctx.moveTo(14, -58);
  ctx.lineTo(34, -44 - swing);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(34, -44 - swing);
  ctx.lineTo(58, -108 - swing);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(58 + i * 7, -108 - swing);
    ctx.lineTo(58 + i * 7, -126 - swing);
    ctx.stroke();
  }
  // Head: angry eyes, moustache, straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -84, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath();
  ctx.ellipse(0, -74, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-6, -88, 3.5, 0, Math.PI * 2);
  ctx.arc(7, -88, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-5, -88, 1.8, 0, Math.PI * 2);
  ctx.arc(8, -88, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c860';
  ctx.beginPath();
  ctx.ellipse(0, -96, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -100, 15, 9, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-15, -102, 30, 4);
  ctx.restore();
}
