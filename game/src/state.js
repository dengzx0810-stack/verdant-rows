// Game state creation, plot lookup, daily weather & market prices, and seasonal orders.

import {
  BED_COLS,
  BED_ROWS,
  BEDS,
  CROP_BY_ID,
  CROPS,
  DAY_START_MIN,
  GARDEN_W,
  PATH_CENTER_X,
  PATH_CENTER_Y,
  SEASON_PALETTES,
  SEASONS,
  START_COINS,
  TOP_BAR_H,
  WEATHER_INFO,
} from './config.js';
import { createRng } from './rng.js';

export function getSeasonName(state) {
  return SEASONS[state.seasonIndex % SEASONS.length];
}

export function getSeasonPalette(state) {
  return SEASON_PALETTES[getSeasonName(state)];
}

export function getPlotStage(plot) {
  if (!plot.cropId) return -1;
  const crop = CROP_BY_ID[plot.cropId];
  if (plot.growthDays <= 0) return 0;
  if (plot.growthDays >= crop.days) return 4;
  const ratio = plot.growthDays / crop.days;
  if (ratio < 0.35) return 1;
  if (ratio < 0.66) return 2;
  return 3;
}

export function isPlotRipe(plot) {
  return getPlotStage(plot) === 4;
}

export function getScore(state) {
  return Math.round(state.coins + state.lifetimeHarvestValue);
}

export function rollWeather(rng, seasonName) {
  const palette = SEASON_PALETTES[seasonName];
  return rng.weighted(palette.weatherWeights);
}

export function computeDailyPrices(state, rng) {
  const season = getSeasonName(state);
  const prev = state.prices || {};
  const prices = {};
  const trends = {};
  for (const crop of CROPS) {
    const seasonMult = crop.season === season ? 1.25 : 1.0;
    const drift = rng.range(0.85, 1.17);
    const price = Math.max(4, Math.round(crop.baseSell * seasonMult * drift));
    prices[crop.id] = price;
    if (prev[crop.id] !== undefined) {
      trends[crop.id] = price > prev[crop.id] ? 1 : price < prev[crop.id] ? -1 : 0;
    } else {
      trends[crop.id] = crop.season === season ? 1 : 0;
    }
  }
  state.prices = prices;
  state.priceTrends = trends;
}

export function generateSeasonOrders(seasonName, year, rng) {
  const pools = {
    Spring: [
      { cropId: 'radish', min: 5, max: 7 },
      { cropId: 'carrot', min: 3, max: 5 },
      { cropId: 'wheat',  min: 3, max: 5 },
    ],
    Summer: [
      { cropId: 'wheat', min: 4, max: 6 },
      { cropId: 'berry', min: 4, max: 6 },
      { cropId: 'melon', min: 2, max: 3 },
    ],
    Autumn: [
      { cropId: 'carrot', min: 4, max: 6 },
      { cropId: 'radish', min: 5, max: 7 },
      { cropId: 'berry',  min: 3, max: 5 },
    ],
    Winter: [
      { cropId: 'carrot', min: 3, max: 5 },
      { cropId: 'radish', min: 4, max: 6 },
      { cropId: 'melon',  min: 1, max: 2 },
    ],
  };
  const scale = 1 + Math.min(0.5, (year - 1) * 0.25);
  return pools[seasonName].map((tpl, idx) => {
    const crop = CROP_BY_ID[tpl.cropId];
    const required = Math.max(1, Math.round(rng.int(tpl.min, tpl.max) * scale));
    const bonusMult = crop.season === seasonName ? 1.75 : 1.55;
    const reward = Math.round(crop.baseSell * required * bonusMult);
    return {
      id: `${seasonName}-${year}-${idx}`,
      cropId: tpl.cropId,
      required,
      reward,
      completed: false,
    };
  });
}

function createAmbientEntities(rng) {
  const floaters = [];
  for (let i = 0; i < 24; i++) {
    floaters.push({
      x: rng.range(16, GARDEN_W - 16),
      y: rng.range(TOP_BAR_H + 8, 640),
      vx: rng.range(-14, 18),
      vy: rng.range(10, 26),
      phase: rng.range(0, Math.PI * 2),
      size: rng.range(2.5, 5.2),
      rot: rng.range(0, Math.PI * 2),
    });
  }
  const butterflies = [];
  for (let i = 0; i < 4; i++) {
    butterflies.push({
      x: rng.range(90, GARDEN_W - 90),
      y: rng.range(130, 580),
      angle: rng.range(0, Math.PI * 2),
      speed: rng.range(24, 38),
      wingPhase: rng.range(0, Math.PI * 2),
      color: i % 2 === 0 ? '#ffd86b' : '#ff9cc2',
    });
  }
  const grassTufts = [];
  for (let i = 0; i < 65; i++) {
    grassTufts.push({
      x: rng.range(14, GARDEN_W - 14),
      y: rng.range(TOP_BAR_H + 92, 640),
      h: rng.range(5, 10),
      lean: rng.range(-3, 3),
    });
  }
  const borderFlowers = [];
  for (let i = 0; i < 26; i++) {
    const edge = i % 3;
    let x, y;
    if (edge === 0) {
      x = rng.range(228, 770);
      y = rng.range(148, 174);
    } else if (edge === 1) {
      x = rng.range(18, 56);
      y = rng.range(200, 610);
    } else {
      x = rng.range(882, 922);
      y = rng.range(220, 610);
    }
    borderFlowers.push({
      x,
      y,
      colorIdx: i % 4,
      size: rng.range(4.2, 6.6),
      phase: rng.range(0, Math.PI * 2),
    });
  }
  return { floaters, butterflies, grassTufts, borderFlowers };
}

export function createInitialState(seed = 'verdant-rows-2026') {
  const rng = createRng(seed);
  const plots = [];
  let id = 0;
  for (let bed = 0; bed < BEDS.length; bed++) {
    for (let row = 0; row < BED_ROWS; row++) {
      for (let col = 0; col < BED_COLS; col++) {
        plots.push({
          id: id++,
          bed,
          row,
          col,
          moisture: rng.int(44, 58),
          fertility: rng.int(72, 84),
          cropId: null,
          growthDays: 0,
          growthPop: 0,
          waterAnim: 0,
          frostHit: false,
        });
      }
    }
  }

  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = crop.startSeeds;
    harvest[crop.id] = 0;
  }

  const seasonName = SEASONS[0];
  const todayWeather = 'Sunny';
  const tomorrowWeather = rollWeather(rng, seasonName);

  const state = {
    seed,
    rng,
    screen: 'title', // 'title' | 'playing' | 'paused' | 'help' | 'dayEnd' | 'seasonEnd'
    year: 1,
    seasonIndex: 0,
    day: 1,
    timeMinutes: DAY_START_MIN,
    weather: todayWeather,
    forecast: tomorrowWeather,
    coins: START_COINS,
    lifetimeHarvestValue: 0,
    totalHarvests: 0,
    compost: 1,
    harvestsTowardCompost: 0,
    seeds,
    harvest,
    prices: {},
    priceTrends: {},
    orders: generateSeasonOrders(seasonName, 1, rng),
    selectedTool: 'plant',
    selectedSeed: 'radish',
    hoveredPlotId: -1,
    selectedPlotId: 0,
    plots,
    gardener: {
      x: PATH_CENTER_X,
      y: PATH_CENTER_Y,
      facing: 1, // 1 right, -1 left
      walkPhase: 0,
      moving: false,
      targetX: null,
      targetY: null,
      pendingPlotId: -1,
      actionAnim: 0, // 0..1 active tool swing/pour
      actionKind: null,
      basketFull: 0,
    },
    keys: {
      up: false,
      down: false,
      left: false,
      right: false,
    },
    particles: [],
    floatingTexts: [],
    ambient: createAmbientEntities(rng),
    dayEarned: 0,
    dayHarvested: 0,
    seasonStats: {
      coinsEarned: 0,
      cropsHarvested: 0,
      ordersDone: 0,
    },
    daySummary: null,
    seasonReport: null,
    clockTick: 0,
    toast: null,
    weatherDecayPreview: WEATHER_INFO[todayWeather].moistureDecay,
  };

  computeDailyPrices(state, rng);
  return state;
}
