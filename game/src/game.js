// Gobble Dash — the game itself: state machine, physics, collisions,
// scoring and the farmer's relentless pursuit.
import { CFG, SCORE } from './config.js';
import { makeWorld } from './world.js';
import { makeTurkey, makeFarmer } from './turkey.js';
import { makeAudio } from './audio.js';

export function makeGame() {
  const audio = makeAudio();
  const world = makeWorld(20261127);
  const turkey = makeTurkey();
  const farmer = makeFarmer();
  let best = 0;
  let bestScore = 0;
  try {
    best = Number(localStorage.getItem('gobble-best') || 0);
    bestScore = Number(localStorage.getItem('gobble-best-score') || 0);
  } catch (e) {
    /* storage unavailable: bests stay 0 */
  }

  const g = {
    phase: 'title', // title | playing | paused | caught | escaped
    time: 0,
    scrollX: 0,
    distance: 0,
    score: 0,
    lives: CFG.lives,
    speed: 0,
    farmerGap: CFG.farmerBaseGap,
    message: '',
    messageT: 0,
    best,
    bestScore,
    invuln: 0,
    slowT: 0,
    feathers: [],
  };

  function say(text, secs = 2.2) {
    g.message = text;
    g.messageT = secs;
  }

  function saveBest() {
    try {
      localStorage.setItem('gobble-best', String(Math.max(g.best, Math.floor(g.distance))));
      localStorage.setItem('gobble-best-score', String(Math.max(g.bestScore, g.score)));
    } catch (e) {
      /* ignore */
    }
    g.best = Math.max(g.best, Math.floor(g.distance));
    g.bestScore = Math.max(g.bestScore, g.score);
  }

  function reset() {
    g.phase = 'playing';
    g.scrollX = 0;
    g.distance = 0;
    g.score = 0;
    g.lives = CFG.lives;
    g.speed = CFG.baseSpeed;
    g.farmerGap = CFG.farmerBaseGap;
    g.message = '';
    g.messageT = 0;
    g.invuln = 0;
    g.slowT = 0;
    g.feathers = [];
    turkey.y = CFG.groundY;
    turkey.vy = 0;
    turkey.jumps = 0;
    turkey.sliding = false;
    turkey.stumble = 0;
    farmer.x = CFG.turkeyX - CFG.farmerBaseGap;
    farmer.grab = 0;
    world.reset(20261127);
    audio.gobble();
    say('RUN, TURKEY, RUN!', 2.4);
  }

  function start() {
    if (g.phase === 'title' || g.phase === 'caught' || g.phase === 'escaped') {
      audio.unlock();
      reset();
    }
  }

  function jump() {
    audio.unlock();
    if (g.phase === 'title' || g.phase === 'caught' || g.phase === 'escaped') {
      start();
      return;
    }
    if (g.phase !== 'playing') return;
    if (turkey.sliding) turkey.sliding = false;
    if (turkey.jumps === 0 && turkey.y >= CFG.groundY - 1) {
      turkey.vy = CFG.jumpVel;
      turkey.jumps = 1;
      audio.jump();
    } else if (turkey.jumps === 1) {
      turkey.vy = CFG.doubleJumpVel;
      turkey.jumps = 2;
      audio.doubleJump();
    }
  }

  function setSlide(on) {
    if (g.phase !== 'playing') return;
    if (on && turkey.y >= CFG.groundY - 1) turkey.sliding = true;
    if (!on) turkey.sliding = false;
  }

  function hitObstacle(ob) {
    if (g.invuln > 0) return;
    g.lives -= 1;
    g.invuln = 1.3;
    turkey.stumble = 0.7;
    g.farmerGap = Math.max(30, g.farmerGap - CFG.farmerGainOnHit);
    audio.hit();
    if (ob.kind === 'oven') say('OW! That oven is HOT!');
    else if (ob.kind === 'knives') say('Careful — the cleavers!');
    else if (ob.kind === 'gravy') say('Gravy! Slippery!');
    else say('Ouch! Stumbled!');
    if (g.lives <= 0) {
      endCaught();
    }
  }

  function endCaught() {
    g.phase = 'caught';
    farmer.grab = 0;
    audio.caught();
    saveBest();
  }

  function endEscaped() {
    g.phase = 'escaped';
    g.score += SCORE.escapeBonus;
    audio.escaped();
    saveBest();
    const colors = ['#f8c838', '#e8a020', '#fff0a0', '#d8a038', '#f8e878'];
    for (let i = 0; i < 46; i++) {
      g.feathers.push({
        x: turkey.x + (Math.random() - 0.5) * 120,
        y: turkey.y - 40 - Math.random() * 160,
        vx: (Math.random() - 0.5) * 160,
        vy: -40 - Math.random() * 140,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 6,
        color: colors[i % colors.length],
      });
    }
  }

  function obstacleBox(ob) {
    const sx = ob.x - g.scrollX;
    if (ob.kind === 'knives') {
      return { x: sx - 40, y: CFG.groundY - 140, w: 80, h: 66 };
    }
    if (ob.kind === 'gravy') {
      return { x: sx - ob.w / 2, y: CFG.groundY - ob.h, w: ob.w, h: ob.h };
    }
    return { x: sx - ob.w / 2, y: CFG.groundY - ob.h, w: ob.w, h: ob.h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function update(dt) {
    g.time += dt;
    if (g.messageT > 0) g.messageT -= dt;
    turkey.runPhase += dt * 14;
    farmer.runPhase += dt * 15;

    if (g.phase === 'caught') {
      farmer.grab = Math.min(1, farmer.grab + dt * 2.2);
      farmer.x += (turkey.x - 30 - farmer.x) * Math.min(1, dt * 6);
      return;
    }
    if (g.phase === 'escaped') {
      for (const f of g.feathers) {
        f.x += f.vx * dt + Math.sin(g.time * 3 + f.rot) * 20 * dt;
        f.y += f.vy * dt;
        f.vy += 60 * dt;
        f.rot += f.vr * dt;
        if (f.y > CFG.groundY) {
          f.y = CFG.groundY;
          f.vy = 0;
          f.vx *= 0.9;
        }
      }
      return;
    }
    if (g.phase !== 'playing') return;

    if (g.invuln > 0) g.invuln -= dt;
    if (turkey.stumble > 0) turkey.stumble -= dt;

    // Speed ramps with distance; stumble and gravy slow the turkey.
    const target = Math.min(
      CFG.maxSpeed,
      CFG.baseSpeed + (g.distance / 10) * CFG.speedRamp,
    );
    let mul = 1;
    if (turkey.stumble > 0) mul *= CFG.stumbleSlow;
    if (g.slowT > 0) {
      mul *= 0.6;
      g.slowT -= dt;
    }
    g.speed += (target * mul - g.speed) * Math.min(1, dt * 2);
    const step = g.speed * dt;
    g.scrollX += step;
    g.distance += step / CFG.pxPerMetre;
    g.score += (step / CFG.pxPerMetre) * SCORE.perMetre;

    // The farmer gains slowly when the turkey is slow, loses ground when
    // the turkey sprints — but never falls further back than his start gap.
    const farmerSpeed = 300 + g.distance * 0.06;
    g.farmerGap += (g.speed - farmerSpeed) * dt * 0.55;
    g.farmerGap = Math.min(CFG.farmerBaseGap + 60, Math.max(20, g.farmerGap));
    farmer.x = turkey.x - g.farmerGap;

    // Gravity + landing.
    turkey.vy += CFG.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= CFG.groundY) {
      turkey.y = CFG.groundY;
      turkey.vy = 0;
      turkey.jumps = 0;
    }

    // Keep the world populated ahead of the camera.
    world.update(g.scrollX, g.distance, CFG.spawnGapMin, CFG.spawnGapMax);

    // Collisions.
    const tb = turkey.box();
    for (const ob of world.obstacles) {
      const sx = ob.x - g.scrollX;
      if (sx < -260 || sx > CFG.width + 260) continue;
      if (ob.kind === 'gravy') {
        if (overlaps(tb, obstacleBox(ob)) && turkey.y >= CFG.groundY - 1) {
          g.slowT = 0.35;
        }
        continue;
      }
      if (!ob.passed && sx + ob.w / 2 < turkey.x - 40) {
        ob.passed = true;
      }
      if (overlaps(tb, obstacleBox(ob))) {
        if (!ob.hit) {
          ob.hit = true;
          hitObstacle(ob);
        }
      } else if (ob.hit && sx < turkey.x - 120) {
        ob.hit = false;
      }
    }
    for (const p of world.pickups) {
      if (p.taken) continue;
      const sx = p.x - g.scrollX;
      if (Math.abs(sx - turkey.x) < 52 && Math.abs(p.y - (turkey.y - 40)) < 58) {
        p.taken = true;
        const pts = p.kind === 'corn' ? SCORE.corn : p.kind === 'cranberry' ? SCORE.cranberry : SCORE.feather;
        g.score += pts;
        audio.pickup(p.kind);
        if (p.kind === 'feather') say('GOLDEN FEATHER! +250');
      }
    }

    if (g.farmerGap <= CFG.farmerCatchGap) {
      endCaught();
      return;
    }
    if (g.distance >= CFG.escapeDistance) {
      endEscaped();
    }
  }

  return {
    state: g,
    world,
    turkey,
    farmer,
    audio,
    update,
    start,
    jump,
    setSlide,
    say,
    reset,
    togglePause() {
      if (g.phase === 'playing') g.phase = 'paused';
      else if (g.phase === 'paused') g.phase = 'playing';
    },
    toggleMute() {
      return audio.toggleMute();
    },
  };
}
