// Gobble Dash — the hazards and treats, drawn with canvas shapes.
// Ovens glow red-hot, cleavers gleam, gravy puddles shine: every hazard
// reads at a glance while the turkey sprints past.
import { CFG } from './config.js';

export function drawObstacle(ctx, ob, time) {
  const x = ob.x;
  const ground = CFG.groundY;
  ctx.save();
  if (ob.kind === 'oven') {
    // A farmhouse oven, door glowing, chimney puffing smoke.
    const flick = 0.7 + Math.sin(time * 9 + ob.bob) * 0.3;
    ctx.fillStyle = '#5a3a28';
    ctx.fillRect(x - 46, ground - 118, 92, 118);
    ctx.fillStyle = '#7a4a30';
    ctx.fillRect(x - 52, ground - 126, 104, 14);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x - 20, ground - 150, 40, 26);
    // Smoke puffs.
    ctx.fillStyle = 'rgba(220,220,220,0.5)';
    for (let i = 0; i < 3; i++) {
      const sy = ground - 160 - ((time * 22 + i * 26) % 78);
      ctx.beginPath();
      ctx.arc(x + Math.sin(time * 2 + i) * 8, sy, 7 + i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Glowing door.
    ctx.fillStyle = `rgba(255,${Math.floor(120 + 80 * flick)},20,0.95)`;
    ctx.beginPath();
    ctx.roundRect(x - 28, ground - 78, 56, 62, 8);
    ctx.fill();
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(x - 28, ground - 52, 56, 5);
    ctx.fillRect(x - 4, ground - 78, 5, 62);
    // Heat waves.
    ctx.strokeStyle = `rgba(255,180,60,${0.4 + 0.3 * flick})`;
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 22, ground - 84);
      ctx.quadraticCurveTo(x + i * 22 + 8, ground - 96, x + i * 22, ground - 108);
      ctx.stroke();
    }
    // "HOT!" sign.
    ctx.fillStyle = '#fff3d0';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', x, ground - 130);
  } else if (ob.kind === 'fence') {
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(x - 37, ground - 62, 10, 62);
    ctx.fillRect(x + 27, ground - 62, 10, 62);
    ctx.fillRect(x - 40, ground - 58, 80, 9);
    ctx.fillRect(x - 40, ground - 34, 80, 9);
    ctx.fillStyle = '#a08048';
    ctx.beginPath();
    ctx.moveTo(x - 37, ground - 62);
    ctx.lineTo(x - 32, ground - 74);
    ctx.lineTo(x - 27, ground - 62);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 27, ground - 62);
    ctx.lineTo(x + 32, ground - 74);
    ctx.lineTo(x + 37, ground - 62);
    ctx.closePath();
    ctx.fill();
  } else if (ob.kind === 'hay') {
    ctx.fillStyle = '#d8a838';
    ctx.beginPath();
    ctx.arc(x, ground - 38, 48, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e8c860';
    ctx.beginPath();
    ctx.arc(x - 12, ground - 44, 30, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#b89028';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 18, ground - 76 + Math.abs(i) * 6);
      ctx.lineTo(x + i * 18, ground - 8);
      ctx.stroke();
    }
  } else if (ob.kind === 'knives') {
    // Hanging cleaver rack: the blades dangle low — slide underneath.
    ctx.fillStyle = '#6a4a2a';
    ctx.fillRect(x - 55, ground - 150, 110, 10);
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(x - 52, ground - 150, 6, 26);
    ctx.fillRect(x + 46, ground - 150, 6, 26);
    for (let i = -1; i <= 1; i++) {
      const bx = x + i * 34;
      const sway = Math.sin(time * 3 + ob.bob + i) * 6;
      // Rope.
      ctx.strokeStyle = '#c0a060';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, ground - 140);
      ctx.lineTo(bx + sway, ground - 108);
      ctx.stroke();
      // Cleaver blade.
      ctx.save();
      ctx.translate(bx + sway, ground - 108);
      ctx.rotate(Math.sin(time * 3 + ob.bob + i) * 0.12);
      ctx.fillStyle = '#d8d8e0';
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(16, 0);
      ctx.lineTo(12, 34);
      ctx.lineTo(-12, 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a2a1a';
      ctx.fillRect(-16, -8, 32, 10);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.lineTo(12, 4);
      ctx.lineTo(8, 10);
      ctx.lineTo(-8, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fff3d0';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SLIDE!', x, ground - 158);
  } else {
    // Gravy puddle.
    ctx.fillStyle = '#a86828';
    ctx.beginPath();
    ctx.ellipse(x, ground - 8, 60, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c89040';
    ctx.beginPath();
    ctx.ellipse(x - 10, ground - 10, 42, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(x - 18, ground - 13, 14, 3, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPickup(ctx, p, time) {
  const bobY = Math.sin(time * 4 + p.bob) * 5;
  const y = p.y + bobY;
  ctx.save();
  if (p.kind === 'corn') {
    ctx.translate(p.x, y);
    ctx.rotate(0.5);
    ctx.fillStyle = '#f8d838';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b820';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(i * 6 - 1, -14, 2, 28);
    }
    ctx.fillStyle = '#58a838';
    ctx.beginPath();
    ctx.moveTo(-8, 16);
    ctx.lineTo(0, 30);
    ctx.lineTo(8, 16);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === 'cranberry') {
    ctx.fillStyle = '#c02040';
    ctx.beginPath();
    ctx.arc(p.x, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e04060';
    ctx.beginPath();
    ctx.arc(p.x - 3, y - 3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#58a838';
    ctx.beginPath();
    ctx.ellipse(p.x + 4, y - 11, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Golden feather.
    ctx.translate(p.x, y);
    ctx.rotate(Math.sin(time * 2 + p.bob) * 0.3);
    ctx.fillStyle = '#f8c838';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 22, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0a0';
    ctx.beginPath();
    ctx.ellipse(-2, -4, 4, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c89018';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 18);
    ctx.lineTo(-6, -20);
    ctx.stroke();
  }
  ctx.restore();
}
