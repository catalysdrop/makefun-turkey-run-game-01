// Gobble Dash — configuration.
// One place for every tunable number: speeds, sizes, spawn odds, scoring.
// The farm is 1280x720 logical; the canvas scales to the window.
export const CFG = {
  width: 1280,
  height: 720,
  groundY: 592,
  turkeyX: 230,
  gravity: 2600,
  jumpVel: -880,
  doubleJumpVel: -780,
  baseSpeed: 330,
  maxSpeed: 640,
  speedRamp: 5.2, // extra px/s per 10 m travelled
  escapeDistance: 1500, // metres to the Freedom Forest gate
  pxPerMetre: 50,
  lives: 3,
  spawnGapMin: 300,
  spawnGapMax: 560,
  cornChance: 0.55,
  featherChance: 0.06,
  stumbleSlow: 0.55, // speed multiplier right after a hit
  farmerGainOnHit: 95, // px the farmer closes in when the turkey stumbles
  farmerBaseGap: 190, // px behind the turkey when the run starts
  farmerCatchGap: 46, // px gap at which the farmer grabs the turkey
};

export const SCORE = {
  perMetre: 10,
  corn: 100,
  cranberry: 50,
  feather: 250,
  escapeBonus: 1000,
};
