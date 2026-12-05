export function setupInput(handlers) {
  const keys = {
    left: false,
    right: false,
    thrust: false,
    interact: false,
    enter: false,
    restart: false,
    upgrade: null
  };

  window.addEventListener('keydown', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.thrust = true;
    if (e.code === 'KeyE') keys.interact = true;
    if (e.code === 'Enter') {
      keys.enter = true;
      if (handlers.onEnter) handlers.onEnter();
    }
    if (e.code === 'KeyR') {
      keys.restart = true;
      if (handlers.onRestart) handlers.onRestart();
    }
    if (e.code === 'KeyB') {
      if (handlers.onToggleUpgrades) handlers.onToggleUpgrades();
    }
    if (e.code === 'Digit1') if (handlers.onUpgrade) handlers.onUpgrade('engine');
    if (e.code === 'Digit2') if (handlers.onUpgrade) handlers.onUpgrade('scanner');
    if (e.code === 'Digit3') if (handlers.onUpgrade) handlers.onUpgrade('shield');
    if (e.code === 'Digit4') if (handlers.onUpgrade) handlers.onUpgrade('tank');
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.thrust = false;
    if (e.code === 'KeyE') keys.interact = false;
    if (e.code === 'Enter') keys.enter = false;
    if (e.code === 'KeyR') keys.restart = false;
  });

  return keys;
}
