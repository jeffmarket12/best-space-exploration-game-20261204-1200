export function setupInput(handlers) {
  const keys = {
    left: false,
    right: false,
    thrust: false,
    enter: false,
    restart: false
  };

  window.addEventListener('keydown', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.thrust = true;
    if (e.code === 'Enter') {
      keys.enter = true;
      if (handlers.onEnter) handlers.onEnter();
    }
    if (e.code === 'KeyR') {
      keys.restart = true;
      if (handlers.onRestart) handlers.onRestart();
    }
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.thrust = false;
    if (e.code === 'Enter') keys.enter = false;
    if (e.code === 'KeyR') keys.restart = false;
  });

  return keys;
}
