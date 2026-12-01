// Keyboard and mouse input handling mapped to logical 1280x720 coordinates.

import { CROPS, HEIGHT, TOOLS, WIDTH } from './config.js';
import {
  applyToolToPlot,
  buySeed,
  commandWalkToPlot,
  endDay,
  findNearestPlotId,
  fulfillOrder,
  plotAtPoint,
  sellHarvest,
  startNextDay,
  startNextSeason,
} from './sim.js';

export function attachInput(canvas, getState, resetState, getHits, audio) {
  function canvasPoint(ev) {
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * WIDTH;
    const y = ((ev.clientY - rect.top) / rect.height) * HEIGHT;
    return { x, y };
  }

  function handleAction(hit) {
    const state = getState();
    switch (hit.action) {
      case 'startGame':
      case 'resume':
        state.screen = 'playing';
        break;
      case 'restart':
        resetState();
        getState().screen = 'playing';
        break;
      case 'pause':
        state.screen = state.screen === 'paused' ? 'playing' : 'paused';
        break;
      case 'help':
        state.screen = state.screen === 'help' ? 'playing' : 'help';
        break;
      case 'mute':
        audio.toggleMute();
        break;
      case 'tool':
        state.selectedTool = hit.value;
        break;
      case 'selectSeed':
        state.selectedSeed = hit.value;
        state.selectedTool = 'plant';
        break;
      case 'buySeed':
        buySeed(state, hit.value, audio);
        break;
      case 'sellOne':
        sellHarvest(state, hit.value, false, audio);
        break;
      case 'sellAll':
        sellHarvest(state, hit.value, true, audio);
        break;
      case 'deliverOrder':
        fulfillOrder(state, hit.value, audio);
        break;
      case 'sleep':
        if (state.screen === 'playing') endDay(state, audio);
        break;
      case 'nextDay':
        startNextDay(state, audio);
        break;
      case 'nextSeason':
        startNextSeason(state);
        break;
      default:
        break;
    }
  }

  canvas.addEventListener('mousemove', (ev) => {
    const state = getState();
    if (state.screen !== 'playing') {
      state.hoveredPlotId = -1;
      return;
    }
    const { x, y } = canvasPoint(ev);
    const plot = plotAtPoint(state, x, y);
    state.hoveredPlotId = plot ? plot.id : -1;
  });

  canvas.addEventListener('mouseleave', () => {
    getState().hoveredPlotId = -1;
  });

  canvas.addEventListener('mousedown', (ev) => {
    if (ev.button !== 0) return;
    const state = getState();
    const { x, y } = canvasPoint(ev);
    const hits = getHits();
    for (let i = hits.length - 1; i >= 0; i--) {
      const h = hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        handleAction(h);
        return;
      }
    }
    if (state.screen !== 'playing') return;
    const plot = plotAtPoint(state, x, y);
    if (plot) {
      const dist = Math.hypot(state.gardener.x - x, state.gardener.y - y);
      if (dist < 62) {
        applyToolToPlot(state, plot.id, audio);
      } else {
        commandWalkToPlot(state, plot.id);
      }
    }
  });

  window.addEventListener('keydown', (ev) => {
    const state = getState();
    const k = ev.key;

    if (k === 'm' || k === 'M') {
      audio.toggleMute();
      return;
    }
    if (k === 'h' || k === 'H') {
      if (state.screen === 'playing' || state.screen === 'paused') state.screen = 'help';
      else if (state.screen === 'help') state.screen = 'playing';
      return;
    }
    if (k === 'p' || k === 'P' || k === 'Escape') {
      if (state.screen === 'playing') state.screen = 'paused';
      else if (state.screen === 'paused' || state.screen === 'help') state.screen = 'playing';
      return;
    }
    if (k === 'Enter') {
      ev.preventDefault();
      if (state.screen === 'title') {
        state.screen = 'playing';
      } else if (state.screen === 'playing') {
        endDay(state, audio);
      } else if (state.screen === 'dayEnd') {
        startNextDay(state, audio);
      } else if (state.screen === 'seasonEnd') {
        startNextSeason(state);
      }
      return;
    }

    if (state.screen !== 'playing') return;

    if (k === 'w' || k === 'W' || k === 'ArrowUp') { state.keys.up = true; ev.preventDefault(); }
    if (k === 's' || k === 'S' || k === 'ArrowDown') { state.keys.down = true; ev.preventDefault(); }
    if (k === 'a' || k === 'A' || k === 'ArrowLeft') { state.keys.left = true; ev.preventDefault(); }
    if (k === 'd' || k === 'D' || k === 'ArrowRight') { state.keys.right = true; ev.preventDefault(); }

    if (k >= '1' && k <= '4') {
      const tool = TOOLS[Number(k) - 1];
      if (tool) state.selectedTool = tool.id;
    }
    if (k === 'q' || k === 'Q' || k === 'Tab') {
      ev.preventDefault();
      const idx = CROPS.findIndex((c) => c.id === state.selectedSeed);
      state.selectedSeed = CROPS[(idx + 1) % CROPS.length].id;
    }
    if (k === ' ' || k === 'e' || k === 'E') {
      ev.preventDefault();
      const targetId = state.hoveredPlotId >= 0
        ? state.hoveredPlotId
        : findNearestPlotId(state, state.gardener.x, state.gardener.y, 85);
      if (targetId >= 0) applyToolToPlot(state, targetId, audio);
    }
  });

  window.addEventListener('keyup', (ev) => {
    const state = getState();
    const k = ev.key;
    if (k === 'w' || k === 'W' || k === 'ArrowUp') state.keys.up = false;
    if (k === 's' || k === 'S' || k === 'ArrowDown') state.keys.down = false;
    if (k === 'a' || k === 'A' || k === 'ArrowLeft') state.keys.left = false;
    if (k === 'd' || k === 'D' || k === 'ArrowRight') state.keys.right = false;
  });
}
