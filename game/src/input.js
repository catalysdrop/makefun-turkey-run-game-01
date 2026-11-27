// Gobble Dash — keyboard + mouse input.
// Space / ArrowUp / W: jump (twice for a double jump). ArrowDown / S: slide.
// Click or tap: jump (and start the game from the title / end screens).
// P: pause, M: mute, R: restart from an end screen. Enter: start.
export function makeInput(canvas, hooks) {
  const keys = {};
  let pointerDownAt = 0;

  function pressJump() {
    hooks.onJump();
  }

  function onKeyDown(e) {
    if (e.repeat) return;
    const k = e.code;
    keys[k] = true;
    if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') {
      e.preventDefault();
      pressJump();
    } else if (k === 'ArrowDown' || k === 'KeyS') {
      e.preventDefault();
      hooks.onSlide(true);
    } else if (k === 'Enter') {
      hooks.onStart();
    } else if (k === 'KeyR') {
      hooks.onRestart();
    } else if (k === 'KeyP') {
      hooks.onPause();
    } else if (k === 'KeyM') {
      hooks.onMute();
    }
  }

  function onKeyUp(e) {
    keys[e.code] = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') hooks.onSlide(false);
  }

  function onPointerDown(e) {
    pointerDownAt = performance.now();
    hooks.onPointer(e.clientX, e.clientY);
  }

  function onPointerUp(e) {
    if (performance.now() - pointerDownAt < 350) hooks.onTap(e.clientX, e.clientY);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    get sliding() {
      return !!(keys.ArrowDown || keys.KeyS);
    },
  };
}
