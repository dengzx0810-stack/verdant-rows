// Deterministic screenshot staging (?shot=garden|harvest|season|title&seed=...) using real game systems.

import { CROP_BY_ID, DAY_START_MIN, getPlotRect } from './config.js';
import { createRng } from './rng.js';
import {
  applyToolToPlot,
  spawnFloatingText,
  spawnSparkles,
  spawnWaterDroplets,
} from './sim.js';
import {
  computeDailyPrices,
  createInitialState,
  generateSeasonOrders,
} from './state.js';

function setPlotCrop(state, plotId, cropId, growthDays, moisture, fertility) {
  const p = state.plots[plotId];
  p.cropId = cropId;
  p.growthDays = growthDays;
  p.moisture = moisture;
  p.fertility = fertility;
  p.growthPop = 0;
  p.waterAnim = 0;
}

function populateLushSummerGarden(state) {
  state.seasonIndex = 1; // Summer
  state.day = 12;
  state.timeMinutes = DAY_START_MIN + 275; // 10:35
  state.weather = 'Sunny';
  state.forecast = 'Rain';
  state.coins = 184;
  state.lifetimeHarvestValue = 412;
  state.compost = 2;
  state.harvestsTowardCompost = 3;
  state.seeds = { radish: 5, carrot: 4, wheat: 6, berry: 3, melon: 2 };
  state.harvest = { radish: 3, carrot: 2, wheat: 5, berry: 4, melon: 1 };
  state.orders = generateSeasonOrders('Summer', 1, createRng(`${state.seed}-sum-ord`));
  state.orders[0].completed = true;
  computeDailyPrices(state, createRng(`${state.seed}-sum-px`));

  // Bed 0 (NW): Dawn Radishes & Ember Carrots across all 5 growth stages
  setPlotCrop(state, 0, 'radish', 0, 74, 82);   // Stage 0: seeds
  setPlotCrop(state, 1, 'radish', 0.5, 78, 80); // Stage 1: sprout
  setPlotCrop(state, 2, 'radish', 1, 82, 76);   // Stage 2: young
  setPlotCrop(state, 3, 'radish', 2, 70, 72);   // Stage 4: ripe
  setPlotCrop(state, 4, 'carrot', 1, 66, 80);   // Stage 1: sprout
  setPlotCrop(state, 5, 'carrot', 1.6, 62, 78); // Stage 2: young
  setPlotCrop(state, 6, 'carrot', 2.2, 68, 76); // Stage 3: mature
  setPlotCrop(state, 7, 'carrot', 3, 72, 74);   // Stage 4: ripe

  // Bed 1 (NE): Sun Wheat across stages + Berry Vines maturing/ripe
  setPlotCrop(state, 8,  'wheat', 0, 62, 82);   // Stage 0: seeds
  setPlotCrop(state, 9,  'wheat', 1, 76, 80);   // Stage 1: sprout
  setPlotCrop(state, 10, 'wheat', 1.7, 74, 78); // Stage 2: young
  setPlotCrop(state, 11, 'wheat', 3, 66, 76);   // Stage 4: ripe golden wheat
  setPlotCrop(state, 12, 'wheat', 3, 68, 74);   // Stage 4: ripe golden wheat
  setPlotCrop(state, 13, 'berry', 2, 72, 78);   // Stage 2: young vine
  setPlotCrop(state, 14, 'berry', 3, 78, 75);   // Stage 3: blossoming
  setPlotCrop(state, 15, 'berry', 4, 80, 72);   // Stage 4: ripe berries

  // Bed 2 (SW): Berry Vines & Moon Melons (some thirsty, one being watered right now!)
  setPlotCrop(state, 16, 'berry', 1, 56, 82);   // Stage 1: sprout
  setPlotCrop(state, 17, 'berry', 4, 78, 74);   // Stage 4: ripe
  setPlotCrop(state, 18, 'berry', 4, 76, 70);   // Stage 4: ripe
  setPlotCrop(state, 19, 'melon', 2, 22, 80);   // Thirsty young melon (target for watering)
  setPlotCrop(state, 20, 'melon', 0, 58, 86);   // Stage 0: seeds
  setPlotCrop(state, 21, 'melon', 3, 70, 84);   // Stage 2: young leaves
  setPlotCrop(state, 22, 'melon', 5, 76, 80);   // Stage 3: mature bud
  setPlotCrop(state, 23, 'melon', 7, 82, 78);   // Stage 4: ripe Moon Melon!

  // Bed 3 (SE): Lush mix of Moon Melons, Sun Wheat, Dawn Radishes & freshly composted empty plot
  setPlotCrop(state, 24, 'melon', 7, 84, 80);   // Ripe Moon Melon
  setPlotCrop(state, 25, 'melon', 5, 72, 78);   // Mature Moon Melon
  setPlotCrop(state, 26, 'wheat', 3, 65, 74);   // Ripe Sun Wheat
  setPlotCrop(state, 27, 'radish', 2, 70, 68);  // Ripe Dawn Radish
  setPlotCrop(state, 28, 'carrot', 3, 68, 72);  // Ripe Ember Carrot
  setPlotCrop(state, 29, 'berry', 3, 74, 76);   // Blossoming Berry Vine
  setPlotCrop(state, 30, 'wheat', 2.2, 66, 78); // Mature Sun Wheat
  state.plots[31].moisture = 52;
  state.plots[31].fertility = 94;
}

export function buildStagedState(shotName, seedParam) {
  const seed = seedParam || `shot-${shotName}-2026`;
  const state = createInitialState(seed);

  if (shotName === 'title') {
    populateLushSummerGarden(state);
    state.seasonIndex = 0; // Spring blossom palette for welcoming title
    state.day = 4;
    state.weather = 'Sunny';
    state.forecast = 'Sunny';
    state.gardener.x = 470;
    state.gardener.y = 398;
    state.gardener.facing = 1;
    state.selectedTool = 'water';
    state.screen = 'title';
    return state;
  }

  if (shotName === 'garden') {
    populateLushSummerGarden(state);
    state.screen = 'playing';
    state.selectedTool = 'water';
    state.selectedSeed = 'melon';
    // Stand on the bright central stone walkway facing right into Bed 3 Plot 25 (maturing Moon Melon),
    // giving crisp silhouette contrast behind the gardener, tilted blue watering can, and arcing water stream!
    const targetPlot = state.plots[24];
    const r = getPlotRect(targetPlot);
    targetPlot.moisture = 32;
    state.gardener.x = r.x - 42;
    state.gardener.y = r.cy + 14;
    state.gardener.facing = 1;
    state.hoveredPlotId = 24;
    state.selectedPlotId = 24;
    applyToolToPlot(state, 24, null);
    // Keep pouring pose vivid and droplets visibly arcing into the plot, with text floating clear above the crop
    state.gardener.actionAnim = 0.82;
    state.gardener.actionKind = 'water';
    targetPlot.waterAnim = 0.72;
    state.floatingTexts.length = 0;
    spawnFloatingText(state, r.cx + 8, r.y - 10, '+45 Water', '#b3ecff');
    spawnWaterDroplets(state, state.gardener.x + 36, state.gardener.y - 8, 16, true);
    state.clockTick = 1.6;
    return state;
  }

  if (shotName === 'harvest') {
    populateLushSummerGarden(state);
    state.day = 16;
    state.timeMinutes = DAY_START_MIN + 380; // 12:20
    state.coins = 264;
    state.lifetimeHarvestValue = 740;
    state.harvest = { radish: 6, carrot: 4, wheat: 7, berry: 6, melon: 3 };
    state.screen = 'playing';
    state.selectedTool = 'harvest';
    state.gardener.basketFull = 1.0;

    // Stand on the central stone walkway beside ripe Moon Melon plot 24, harvesting with sparkles!
    const r24 = getPlotRect(state.plots[24]);
    const r17 = getPlotRect(state.plots[17]);
    state.gardener.x = r24.x - 38;
    state.gardener.y = r24.cy + 12;
    state.gardener.facing = 1;
    state.hoveredPlotId = 24;
    state.selectedPlotId = 24;
    applyToolToPlot(state, 24, null);
    // Re-center floating text neatly above the harvested plots so it never overlaps the gardener
    state.floatingTexts.length = 0;
    state.gardener.actionAnim = 0.85;
    spawnSparkles(state, r24.cx, r24.cy - 4, CROP_BY_ID.melon.color, 20);
    spawnSparkles(state, r17.cx, r17.cy - 4, CROP_BY_ID.berry.color, 14);
    spawnFloatingText(state, r24.cx + 12, r24.y - 12, '+2 Moon Melon!', '#fff08a');
    spawnFloatingText(state, r17.cx, r17.y - 12, '+1 Berry Vine', '#f4b8ff');
    state.clockTick = 2.4;
    return state;
  }

  if (shotName === 'season') {
    state.seasonIndex = 2; // Autumn amber palette
    state.day = 25;        // Near season end!
    state.timeMinutes = DAY_START_MIN + 560; // 15:20 golden afternoon
    state.weather = 'Sunny';
    state.forecast = 'Cloudy';
    state.coins = 492;
    state.lifetimeHarvestValue = 1280;
    state.compost = 3;
    state.harvestsTowardCompost = 4;
    state.seeds = { radish: 4, carrot: 8, wheat: 3, berry: 2, melon: 1 };
    state.harvest = { radish: 6, carrot: 6, wheat: 3, berry: 4, melon: 1 };
    state.orders = generateSeasonOrders('Autumn', 1, createRng(`${seed}-aut-ord`));
    state.orders[0].completed = true;
    state.orders[1].completed = true;
    // Order 2 is ready to deliver!
    state.harvest[state.orders[2].cropId] = Math.max(
      state.harvest[state.orders[2].cropId] || 0,
      state.orders[2].required,
    );
    computeDailyPrices(state, createRng(`${seed}-aut-px`));

    // Autumn beds packed with glowing amber Ember Carrots, golden Sun Wheat, Dawn Radishes & Berry Vines
    for (let i = 0; i < 32; i++) {
      if (i < 12) {
        const g = [3, 3, 2.3, 3, 3, 1.6, 3, 3, 2.3, 3, 1, 3][i];
        setPlotCrop(state, i, 'carrot', g, 64 + (i % 4) * 6, 74);
      } else if (i < 20) {
        const g = [3, 3, 2.2, 3, 1.8, 3, 3, 3][i - 12];
        setPlotCrop(state, i, 'wheat', g, 58 + (i % 3) * 8, 70);
      } else if (i < 26) {
        const g = [4, 4, 3, 4, 2, 4][i - 20];
        setPlotCrop(state, i, 'berry', g, 70, 76);
      } else {
        const g = [2, 2, 1, 2, 2, 0][i - 26];
        setPlotCrop(state, i, 'radish', g, 66, 72);
      }
    }

    state.screen = 'playing';
    state.selectedTool = 'harvest';
    state.selectedSeed = 'carrot';
    const r = getPlotRect(state.plots[9]);
    state.gardener.x = r.cx - 42;
    state.gardener.y = r.cy + 10;
    state.gardener.facing = 1;
    state.gardener.basketFull = 0.85;
    state.hoveredPlotId = 9;
    state.selectedPlotId = 9;
    state.clockTick = 3.2;
    return state;
  }

  return state;
}
