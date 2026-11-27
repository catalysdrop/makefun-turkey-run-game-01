// Gobble Dash — the scene renderer: autumn sunset sky, parallax farm,
// the ground the turkey sprints over, and every actor in the frame.
import { CFG } from './config.js';
import { drawTurkey, drawFarmer } from './turkey.js';
import { drawObstacle, drawPickup } from './obstacles.js';
import { drawHud, drawTitle, drawEnd, drawPaused } from './hud.js';

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let ox = 0;
  let oy = 0;

  function resize(w, h) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    scale = Math.min(canvas.width / CFG.width, canvas.height / CFG.height);
    ox = (canvas.width - CFG.width * scale) / 2;
    oy = (canvas.height - CFG.height * scale) / 2;
  }

  function drawSky(time) {
    const sky = ctx.createLinearGradient(0, 0, 0, CFG.height);
    sky.addColorStop(0, '#ff9a3c');
    sky.addColorStop(0.45, '#ffb85e');
    sky.addColorStop(0.75, '#ffd98e');
    sky.addColorStop(1, '#ffe9b0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CFG.width, CFG.height);
    // Low sun.
    const sunX = 1010;
    const sunY = 150;
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 180);
    glow.addColorStop(0, 'rgba(255,240,180,0.95)');
    glow.addColorStop(0.4, 'rgba(255,200,90,0.45)');
    glow.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 190, sunY - 190, 380, 380);
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
    ctx.fill();
    // A few birds.
    ctx.strokeStyle = 'rgba(90,40,10,0.6)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const bx = 300 + i * 120 + Math.sin(time * 0.4 + i) * 20;
      const by = 90 + i * 26;
      ctx.beginPath();
      ctx.moveTo(bx - 12, by);
      ctx.quadraticCurveTo(bx - 4, by - 8, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 8, bx + 12, by);
      ctx.stroke();
    }
  }

  function drawClouds(world, scrollX) {
    ctx.fillStyle = 'rgba(255,244,220,0.85)';
    for (const c of world.clouds) {
      const x = ((c.x - scrollX * c.speed) % 2600 + 2600) % 2600 - 200;
      ctx.beginPath();
      ctx.ellipse(x, c.y, 70 * c.s, 22 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 40 * c.s, c.y + 6, 48 * c.s, 18 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 44 * c.s, c.y + 8, 42 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFarm(world, scrollX, time) {
    // Distant red barn + windmill, drifting slowly.
    const bx = ((900 - scrollX * 0.25) % 2600 + 2600) % 2600 - 300;
    ctx.fillStyle = '#a83a28';
    ctx.fillRect(bx, 380, 190, 120);
    ctx.fillStyle = '#7a2a1a';
    ctx.beginPath();
    ctx.moveTo(bx - 14, 382);
    ctx.lineTo(bx + 95, 300);
    ctx.lineTo(bx + 204, 382);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d0';
    ctx.fillRect(bx + 76, 420, 38, 80);
    ctx.strokeStyle = '#5a1a10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 76, 460);
    ctx.lineTo(bx + 114, 460);
    ctx.moveTo(bx + 95, 420);
    ctx.lineTo(bx + 95, 500);
    ctx.stroke();
    // Windmill.
    const wx = bx + 260;
    ctx.strokeStyle = '#6a4a2a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(wx - 24, 500);
    ctx.lineTo(wx, 380);
    ctx.lineTo(wx + 24, 500);
    ctx.stroke();
    ctx.save();
    ctx.translate(wx, 372);
    ctx.rotate(time * 0.5);
    ctx.fillStyle = '#e8d8b0';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(8, -52);
      ctx.lineTo(-8, -52);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Cornfield rows.
    for (const s of world.cornstalks) {
      const x = ((s.x - scrollX * 0.55) % 2600 + 2600) % 2600 - 100;
      ctx.strokeStyle = s.shade > 0.5 ? '#4a7a2a' : '#5a8a32';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, CFG.groundY);
      ctx.quadraticCurveTo(x + s.lean * 40, CFG.groundY - s.h * 0.6, x + s.lean * 60, CFG.groundY - s.h);
      ctx.stroke();
      ctx.fillStyle = '#e8c838';
      ctx.beginPath();
      ctx.ellipse(x + s.lean * 40, CFG.groundY - s.h * 0.55, 6, 12, s.lean, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pumpkins near the ground.
    for (const p of world.pumpkins) {
      const x = ((p.x - scrollX * 0.8) % 2600 + 2600) % 2600 - 100;
      ctx.fillStyle = '#e87018';
      ctx.beginPath();
      ctx.ellipse(x, CFG.groundY - 12 * p.s, 22 * p.s, 15 * p.s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85008';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, CFG.groundY - 26 * p.s);
      ctx.lineTo(x, CFG.groundY - 2 * p.s);
      ctx.stroke();
    }
  }

  function drawGround(world, scrollX, time) {
    // Dirt track + grass tufts + fence posts scrolling by.
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(0, CFG.groundY, CFG.width, CFG.height - CFG.groundY);
    ctx.fillStyle = '#6a8a3a';
    ctx.fillRect(0, CFG.groundY - 8, CFG.width, 14);
    ctx.fillStyle = '#5a7a2a';
    for (let x = -((scrollX * 1.4) % 46); x < CFG.width; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, CFG.groundY - 8);
      ctx.lineTo(x + 5, CFG.groundY - 20);
      ctx.lineTo(x + 10, CFG.groundY - 8);
      ctx.closePath();
      ctx.fill();
    }
    // Scuff marks.
    ctx.fillStyle = 'rgba(60,40,16,0.35)';
    for (let x = -((scrollX) % 180); x < CFG.width; x += 180) {
      ctx.beginPath();
      ctx.ellipse(x + 40, CFG.groundY + 40, 34, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Far fence line.
    ctx.fillStyle = '#7a5a30';
    for (const p of world.fencePosts) {
      const x = ((p.x - scrollX) % 2600 + 2600) % 2600 - 100;
      ctx.fillRect(x, CFG.groundY - 44, 8, 44);
    }
    ctx.fillRect(0, CFG.groundY - 40, CFG.width, 6);
  }

  function drawGate(scrollX, distance) {
    // The Freedom Forest gate appears as the turkey nears 1,500 m.
    const remaining = CFG.escapeDistance - distance;
    if (remaining > 120) return;
    const gateX = 1150 + remaining * 4;
    ctx.fillStyle = '#2a5a2a';
    ctx.fillRect(gateX - 90, 300, 26, CFG.groundY - 300);
    ctx.fillRect(gateX + 64, 300, 26, CFG.groundY - 300);
    ctx.fillStyle = '#3a7a3a';
    ctx.beginPath();
    ctx.arc(gateX - 60, 300, 70, Math.PI, 0);
    ctx.fill();
    // Wooden sign above the gate.
    ctx.fillStyle = '#7a5a30';
    ctx.beginPath();
    ctx.roundRect(gateX - 78, 208, 156, 52, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM', gateX, 230);
    ctx.fillText('FOREST', gateX, 252);
    // Pine trees behind.
    ctx.fillStyle = '#1e4a1e';
    for (let i = 0; i < 5; i++) {
      const tx = gateX + 130 + i * 46;
      ctx.beginPath();
      ctx.moveTo(tx - 26, CFG.groundY);
      ctx.lineTo(tx, CFG.groundY - 150);
      ctx.lineTo(tx + 26, CFG.groundY);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawFeatherBurst(ctx2, g, time) {
    if (g.phase !== 'escaped') return;
    for (const f of g.feathers) {
      ctx2.save();
      ctx2.translate(f.x, f.y);
      ctx2.rotate(f.rot);
      ctx2.fillStyle = f.color;
      ctx2.beginPath();
      ctx2.ellipse(0, 0, 7, 16, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.restore();
    }
  }

  return {
    resize,
    render(g, world, turkey, farmer, time) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#1a1208';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      const scrollX = g.scrollX;
      drawSky(time);
      drawClouds(world, scrollX);
      drawFarm(world, scrollX, time);
      drawGround(world, scrollX, time);
      drawGate(scrollX, g.distance);
      // Pickups and obstacles (world x minus scroll = screen x).
      for (const p of world.pickups) {
        if (p.taken) continue;
        const sx = p.x - scrollX;
        if (sx < -80 || sx > CFG.width + 80) continue;
        drawPickup(ctx, { ...p, x: sx }, time);
      }
      for (const ob of world.obstacles) {
        const sx = ob.x - scrollX;
        if (sx < -220 || sx > CFG.width + 220) continue;
        drawObstacle(ctx, { ...ob, x: sx }, time);
      }
      // Farmer first (behind), then the turkey.
      if (g.phase === 'playing' || g.phase === 'caught' || g.phase === 'paused') {
        drawFarmer(ctx, { ...farmer, x: farmer.x }, time, g.phase === 'caught');
      }
      if (g.phase !== 'title') {
        drawTurkey(ctx, turkey, time);
      }
      drawFeatherBurst(ctx, g, time);
      if (g.phase === 'playing' || g.phase === 'paused') drawHud(ctx, g);
      if (g.phase === 'title') drawTitle(ctx, g, time);
      if (g.phase === 'caught' || g.phase === 'escaped') drawEnd(ctx, g, time);
      if (g.phase === 'paused') drawPaused(ctx);
    },
  };
}
