// Gobble Dash — boot and main loop.
// Builds the farm, starts the render loop, and draws the HUD. With ?shot=
// it stages one frozen frame instead. Exposes window.__gd for probes.
import { CFG } from './config.js';
import { makeGame } from './game.js';
import { makeRenderer } from './render.js';
import { makeInput } from './input.js';
import { setupShot } from './shots.js';

(function () {
  const canvas = document.getElementById('game');
  const renderer = makeRenderer(canvas);
  const game = makeGame();
  const g = game.state;

  const params = new URLSearchParams(location.search);
  const shotName = params.get('shot');
  const frozen = !!shotName;

  function resize() {
    renderer.resize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', resize);
  resize();

  window.__gd = { game, renderer };

  function canvasPos(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    return { x: clientX - r.left, y: clientY - r.top };
  }

  makeInput(canvas, {
    onJump() {
      game.jump();
    },
    onSlide(on) {
      game.setSlide(on);
    },
    onStart() {
      game.start();
    },
    onRestart() {
      if (g.phase === 'caught' || g.phase === 'escaped') game.start();
    },
    onPause() {
      game.togglePause();
    },
    onMute() {
      game.toggleMute();
    },
    onPointer() {
      game.audio.unlock();
    },
    onTap() {
      // A tap jumps; on title/end screens it starts (jump() starts too).
      game.jump();
    },
  });

  // Clicking the end-screen "run again" area also restarts: jump() already
  // starts from title/caught/escaped, so taps are enough everywhere.

  let last = performance.now();
  let firstFrame = true;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (firstFrame) {
      firstFrame = false;
      if (frozen) {
        setupShot(game, shotName);
        renderer.render(g, game.world, game.turkey, game.farmer, g.time);
        document.title = 'Gobble Dash — shot ' + shotName;
        return;
      }
    }
    if (!frozen) {
      game.update(dt);
      renderer.render(g, game.world, game.turkey, game.farmer, g.time);
      requestAnimationFrame(frame);
    }
  }
  requestAnimationFrame(frame);
})();
