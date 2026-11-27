// Gobble Dash — the farmyard world: parallax scenery and the obstacle
// stream. Everything the turkey runs past is generated from a seeded RNG so
// a run is fair and a screenshot preset is repeatable.
import { mulberry32, pick, range } from './random.js';

export function makeWorld(seed) {
  const rng = mulberry32(seed);
  // Parallax layers: clouds, distant barn + windmill, cornfield rows, fence.
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    clouds.push({
      x: rng() * 2600,
      y: 40 + rng() * 130,
      s: 0.7 + rng() * 0.9,
      speed: 0.12 + rng() * 0.1,
    });
  }
  const cornstalks = [];
  for (let i = 0; i < 60; i++) {
    cornstalks.push({
      x: rng() * 2600,
      h: 46 + rng() * 42,
      lean: (rng() - 0.5) * 0.35,
      shade: rng(),
    });
  }
  const pumpkins = [];
  for (let i = 0; i < 14; i++) {
    pumpkins.push({ x: rng() * 2600, s: 0.7 + rng() * 0.7 });
  }
  const fencePosts = [];
  for (let i = 0; i < 40; i++) fencePosts.push({ x: i * 64 + rng() * 20 });

  let nextSpawnX = 900;
  const obstacles = [];
  const pickups = [];

  function spawnAt(x, distance) {
    const roll = rng();
    const kind =
      distance < 120
        ? pick(rng, ['fence', 'hay', 'oven'])
        : roll < 0.26
          ? 'oven'
          : roll < 0.46
            ? 'fence'
            : roll < 0.62
              ? 'hay'
              : roll < 0.8
                ? 'knives'
                : 'gravy';
    const ob = { kind, x, passed: false, bob: rng() * Math.PI * 2 };
    if (kind === 'oven') {
      ob.w = 92;
      ob.h = 118;
    } else if (kind === 'fence') {
      ob.w = 74;
      ob.h = 62;
    } else if (kind === 'hay') {
      ob.w = 96;
      ob.h = 78;
    } else if (kind === 'knives') {
      ob.w = 110;
      ob.h = 150; // hanging blade rack: slide under it
    } else {
      ob.w = 120;
      ob.h = 26; // gravy puddle: jump it or get slowed
    }
    obstacles.push(ob);
    // Sometimes a corn trail arcs over the obstacle.
    if (rng() < 0.6) {
      const n = 2 + Math.floor(rng() * 2);
      for (let i = 0; i < n; i++) {
        pickups.push({
          kind: 'corn',
          x: x + 10 + i * 44,
          y: ob.h > 90 ? 430 - i * 18 : 500,
          taken: false,
          bob: rng() * Math.PI * 2,
        });
      }
    }
    if (rng() < 0.09) {
      pickups.push({
        kind: 'feather',
        x: x + 130,
        y: 400,
        taken: false,
        bob: rng() * Math.PI * 2,
      });
    }
    if (rng() < 0.35) {
      pickups.push({
        kind: 'cranberry',
        x: x + 60 + rng() * 160,
        y: 520,
        taken: false,
        bob: rng() * Math.PI * 2,
      });
    }
  }

  return {
    clouds,
    cornstalks,
    pumpkins,
    fencePosts,
    obstacles,
    pickups,
    reset(seed2) {
      obstacles.length = 0;
      pickups.length = 0;
      nextSpawnX = 900;
    },
    // Keep the stream full ahead of the camera; drop what scrolled past.
    update(scrollX, distance, gapMin, gapMax) {
      while (nextSpawnX < scrollX + 1400) {
        spawnAt(nextSpawnX, distance);
        nextSpawnX += range(rng, gapMin, gapMax);
      }
      for (let i = obstacles.length - 1; i >= 0; i--) {
        if (obstacles[i].x < scrollX - 260) obstacles.splice(i, 1);
      }
      for (let i = pickups.length - 1; i >= 0; i--) {
        if (pickups[i].x < scrollX - 200) pickups.splice(i, 1);
      }
    },
  };
}
