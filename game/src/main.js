// Entry point: responsive 1280x720 canvas scaling, staging query support, and main game loop.

import { createAudio } from './audio.js';
import { HEIGHT, WIDTH } from './config.js';
import { attachInput } from './input.js';
import { renderGardenWorld } from './render.js';
import { updateSimulation } from './sim.js';
import { buildStagedState } from './staging.js';
import { createInitialState } from './state.js';
import { renderUI } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = createAudio();

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = params.get('seed');

let state = shotParam
  ? buildStagedState(shotParam, seedParam)
  : createInitialState(seedParam || 'verdant-rows-2026');

let latestHits = [];

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / WIDTH, window.innerHeight / HEIGHT);
  const cssW = Math.max(320, Math.floor(WIDTH * scale));
  const cssH = Math.max(180, Math.floor(HEIGHT * scale));
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  const targetW = Math.round(WIDTH * dpr);
  const targetH = Math.round(HEIGHT * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

attachInput(
  canvas,
  () => state,
  () => {
    state = createInitialState(seedParam || 'verdant-rows-2026');
  },
  () => latestHits,
  audio,
);

function renderFrame() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  renderGardenWorld(ctx, state);
  latestHits = renderUI(ctx, state, audio);
}

let loopRunning = false;
let lastTime = performance.now();

function startLoop() {
  if (loopRunning) return;
  loopRunning = true;
  lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    updateSimulation(state, dt, audio);
    renderFrame();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

// For deterministic screenshot staging, freeze the vivid staged moment on frame 1
// and seamlessly wake up the live loop upon any player interaction.
if (shotParam) {
  renderFrame();
  window.addEventListener('mousedown', startLoop, { once: true });
  window.addEventListener('keydown', startLoop, { once: true });
} else {
  startLoop();
}
