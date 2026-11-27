// Gobble Dash — screenshot staging.
// ?shot=title|play|dash|escaped puts the turkey, the farmer and the HUD in
// a fixed, flattering pose so the screenshots are real renders of the game
// in a repeatable state. The main loop renders one frame and stops.
import { CFG } from './config.js';

export function setupShot(game, name) {
  const g = game.state;
  const t = game.turkey;
  const f = game.farmer;
  const w = game.world;

  function stagePlaying(distance, score, lives, farmerGap, scrollX) {
    g.phase = 'playing';
    g.distance = distance;
    g.score = score;
    g.lives = lives;
    g.farmerGap = farmerGap;
    g.scrollX = scrollX;
    g.speed = 420;
    g.invuln = 0;
    g.slowT = 0;
    t.y = CFG.groundY;
    t.vy = 0;
    t.jumps = 0;
    t.sliding = false;
    t.runPhase = 1.2;
    f.x = CFG.turkeyX - farmerGap;
    f.runPhase = 0.8;
    w.update(scrollX, distance, CFG.spawnGapMin, CFG.spawnGapMax);
  }

  if (name === 'title') {
    g.phase = 'title';
    g.best = 842;
    g.bestScore = 12480;
    t.runPhase = 0.6;
    return true;
  }
  if (name === 'play') {
    // Mid-run: oven ahead, corn arc above it, farmer closing in.
    stagePlaying(486, 5120, 3, 118, 2400);
    g.message = 'RUN, TURKEY, RUN!';
    g.messageT = 99;
    return true;
  }
  if (name === 'dash') {
    // The turkey leaps the glowing oven, cleavers ahead, one heart lost.
    stagePlaying(973, 10440, 2, 74, 5200);
    t.y = CFG.groundY - 150;
    t.vy = -320;
    t.jumps = 1;
    t.runPhase = 2.4;
    g.message = 'OW! That oven is HOT!';
    g.messageT = 99;
    // Guarantee a glowing oven right under the leap + a corn arc over it.
    w.obstacles.push({ kind: 'oven', x: 5200 + 330, passed: false, bob: 0.5, w: 92, h: 118 });
    for (let i = 0; i < 3; i++) {
      w.pickups.push({ kind: 'corn', x: 5200 + 300 + i * 44, y: 430 - i * 18, taken: false, bob: i });
    }
    return true;
  }
  if (name === 'escaped') {
    stagePlaying(CFG.escapeDistance, 18230, 2, 200, 75000);
    // Reuse the real escape path so the feathers and banner are genuine.
    g.distance = CFG.escapeDistance;
    g.score += 1000;
    g.phase = 'escaped';
    for (let i = 0; i < 46; i++) {
      const colors = ['#f8c838', '#e8a020', '#fff0a0', '#d8a038', '#f8e878'];
      g.feathers.push({
        x: t.x + (Math.sin(i * 2.7) * 160),
        y: t.y - 60 - ((i * 37) % 220),
        vx: Math.cos(i * 1.9) * 60,
        vy: -30 - (i % 5) * 20,
        rot: i * 0.7,
        vr: (i % 3 - 1) * 2,
        color: colors[i % colors.length],
      });
    }
    g.bestScore = 19230;
    return true;
  }
  return false;
}
