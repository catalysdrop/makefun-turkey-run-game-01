// Gobble Dash — the HUD: score, distance, hearts, the farmer-danger bar
// and the escape progress to the Freedom Forest.
import { CFG } from './config.js';

function hearts(ctx, x, y, lives, maxLives) {
  for (let i = 0; i < maxLives; i++) {
    const hx = x + i * 34;
    ctx.fillStyle = i < lives ? '#e83a4a' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, y + 8);
    ctx.bezierCurveTo(hx - 12, y - 4, hx - 4, y - 12, hx, y - 4);
    ctx.bezierCurveTo(hx + 4, y - 12, hx + 12, y - 4, hx, y + 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawHud(ctx, g) {
  const W = CFG.width;
  // Top bar.
  ctx.fillStyle = 'rgba(30,18,8,0.55)';
  ctx.beginPath();
  ctx.roundRect(14, 12, W - 28, 64, 14);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`SCORE ${Math.floor(g.score).toLocaleString('en-US')}`, 30, 42);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(g.distance)} m`, 30, 66);

  // Hearts.
  hearts(ctx, 330, 30, g.lives, CFG.lives);

  // Escape progress: turkey icon travels toward a forest gate.
  const px = 480;
  const pw = 330;
  const prog = Math.min(1, g.distance / CFG.escapeDistance);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(px, 34, pw, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#58c858';
  ctx.beginPath();
  ctx.roundRect(px, 34, pw * prog, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('TO FREEDOM FOREST', px, 28);
  // Gate.
  ctx.fillStyle = '#2a6a2a';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('🌲', px + pw + 4, 48);
  // Turkey marker.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(px + pw * prog, 40, 8, 0, Math.PI * 2);
  ctx.fill();

  // Farmer danger bar (right side): how close the farmer is.
  const bx = W - 300;
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FARMER', bx + 250, 28);
  const gap = Math.max(0, Math.min(1, g.farmerGap / 220));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(bx, 34, 250, 12, 6);
  ctx.fill();
  const danger = 1 - gap;
  ctx.fillStyle = danger > 0.66 ? '#e83a2a' : danger > 0.33 ? '#f8a020' : '#58c858';
  ctx.beginPath();
  ctx.roundRect(bx, 34, 250 * danger, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(danger > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : danger > 0.33 ? 'Keep running!' : 'Safe… for now', bx + 250, 66);

  // Message line.
  if (g.message && g.messageT > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(30,18,8,0.6)';
    const mw = ctx.measureText(g.message).width + 36;
    ctx.beginPath();
    ctx.roundRect(W / 2 - mw / 2, 92, mw, 36, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText(g.message, W / 2, 116);
  }
}

export function drawTitle(ctx, g, time) {
  const W = CFG.width;
  const H = CFG.height;
  ctx.fillStyle = 'rgba(20,10,4,0.45)';
  ctx.fillRect(0, 0, W, H);
  const bob = Math.sin(time * 2) * 8;
  ctx.textAlign = 'center';
  // Big juicy title.
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#5a2a08';
  ctx.strokeText('GOBBLE DASH', W / 2, 190 + bob);
  const grad = ctx.createLinearGradient(0, 110, 0, 200);
  grad.addColorStop(0, '#ffe9a0');
  grad.addColorStop(0.55, '#f8a020');
  grad.addColorStop(1, '#e86018');
  ctx.fillStyle = grad;
  ctx.fillText('GOBBLE DASH', W / 2, 190 + bob);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText("The turkey's great escape from Thanksgiving dinner", W / 2, 238 + bob);
  // How to play card.
  ctx.fillStyle = 'rgba(30,18,8,0.72)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 330, 280, 660, 168, 18);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    'SPACE / ↑ / click — jump (twice = double jump)',
    '↓ — slide under the hanging cleavers',
    'Grab corn (+100), cranberries (+50), golden feathers (+250)',
    'Dodge ovens, fences, hay & gravy — or the farmer grabs you!',
    'Reach the Freedom Forest at 1,500 m to escape.',
  ];
  lines.forEach((ln, i) => ctx.fillText('•  ' + ln, W / 2 - 306, 316 + i * 28));
  // Start prompt, pulsing.
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.fillStyle = `rgba(255,233,176,${pulse})`;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press SPACE or click to run!', W / 2, 510);
  if (g.best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`Best escape so far: ${Math.floor(g.best)} m  •  Best score: ${Math.floor(g.bestScore).toLocaleString('en-US')}`, W / 2, 548);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('P pause   •   M mute   •   R restart', W / 2, 668);
}

export function drawEnd(ctx, g, time) {
  const W = CFG.width;
  const H = CFG.height;
  ctx.fillStyle = g.phase === 'escaped' ? 'rgba(10,40,16,0.55)' : 'rgba(40,8,4,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  const bob = Math.sin(time * 2) * 6;
  if (g.phase === 'escaped') {
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#0a3a10';
    ctx.strokeText('ESCAPED!', W / 2, 220 + bob);
    ctx.fillStyle = '#a0f8a0';
    ctx.fillText('ESCAPED!', W / 2, 220 + bob);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('The turkey made it to the Freedom Forest!', W / 2, 272);
    ctx.fillText('Thanksgiving dinner is cancelled this year.', W / 2, 306);
  } else {
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#3a0a04';
    ctx.strokeText('CAUGHT!', W / 2, 220 + bob);
    ctx.fillStyle = '#ff9a80';
    ctx.fillText('CAUGHT!', W / 2, 220 + bob);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('The farmer got his turkey after all…', W / 2, 272);
    ctx.fillText('…but a turkey never stops trying.', W / 2, 306);
  }
  // Score card.
  ctx.fillStyle = 'rgba(30,18,8,0.72)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 250, 340, 500, 132, 18);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`Distance: ${Math.floor(g.distance)} m`, W / 2, 380);
  ctx.fillText(`Score: ${Math.floor(g.score).toLocaleString('en-US')}`, W / 2, 420);
  ctx.fillStyle = g.score >= g.bestScore && g.score > 0 ? '#a0f8a0' : '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(
    g.score >= g.bestScore && g.score > 0 ? '★ New best score!' : `Best score: ${Math.floor(g.bestScore).toLocaleString('en-US')}`,
    W / 2,
    452,
  );
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.fillStyle = `rgba(255,233,176,${pulse})`;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('Press R or click to run again', W / 2, 530);
}

export function drawPaused(ctx) {
  const W = CFG.width;
  const H = CFG.height;
  ctx.fillStyle = 'rgba(20,10,4,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillText('PAUSED', W / 2, H / 2 - 10);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press P to keep running', W / 2, H / 2 + 34);
}
