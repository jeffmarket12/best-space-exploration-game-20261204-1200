import { World } from './world.js';
import { render } from './render.js';
import { setupInput } from './input.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '1', 10);
const shotMode = params.get('shot');

let world = new World(seed, shotMode);

const input = setupInput({
  onRestart: () => {
    world = new World(seed, null);
  }
});

let lastTime = performance.now();

function gameLoop(timestamp) {
  const dt = Math.min(0.1, (timestamp - lastTime) / 1000);
  lastTime = timestamp;

  world.update(input, dt);
  render(ctx, world);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
