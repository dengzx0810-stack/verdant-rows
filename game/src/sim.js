// Core simulation: gardener movement, tool actions, economy, day-end growth, and weather/particles.

import {
  CROP_BY_ID,
  CROPS,
  DAY_END_MIN,
  DAY_START_MIN,
  DAYS_PER_SEASON,
  GARDEN_W,
  getPlotRect,
  SEASONS,
  TOOLS,
  TOP_BAR_H,
  WEATHER_INFO,
} from './config.js';
import {
  computeDailyPrices,
  generateSeasonOrders,
  getPlotStage,
  getSeasonName,
  getSeasonPalette,
  isPlotRipe,
  rollWeather,
} from './state.js';

const GARDENER_SPEED = 215;

export function spawnFloatingText(state, x, y, text, color = '#fff7d6') {
  state.floatingTexts.push({
    x,
    y,
    vy: -34,
    text,
    color,
    life: 1.35,
    maxLife: 1.35,
  });
}

export function spawnWaterDroplets(state, x, y, count = 16, fromSpout = false) {
  for (let i = 0; i < count; i++) {
    const spread = (state.rng.next() - 0.5) * (fromSpout ? 28 : 44);
    state.particles.push({
      kind: 'droplet',
      x: x + (fromSpout ? spread * 0.35 : spread),
      y: y + (fromSpout ? -8 + state.rng.next() * 10 : -14 + state.rng.next() * 8),
      vx: (fromSpout ? state.gardener.facing * state.rng.range(24, 58) : spread * 0.6),
      vy: fromSpout ? state.rng.range(22, 68) : state.rng.range(-48, -12),
      g: 230,
      size: state.rng.range(2.4, 4.4),
      color: i % 3 === 0 ? '#b7ebff' : '#43a8f5',
      life: state.rng.range(0.38, 0.72),
      maxLife: 0.72,
    });
  }
}

export function spawnSparkles(state, x, y, color = '#ffe56b', count = 14) {
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + state.rng.range(-0.2, 0.2);
    const spd = state.rng.range(36, 95);
    state.particles.push({
      kind: 'sparkle',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 22,
      g: 110,
      size: state.rng.range(3, 5.5),
      color: i % 2 === 0 ? color : '#fff9db',
      life: state.rng.range(0.45, 0.85),
      maxLife: 0.85,
    });
  }
}

export function spawnSoilPuffs(state, x, y, color = '#8d5d38', count = 10) {
  for (let i = 0; i < count; i++) {
    const ang = state.rng.range(-Math.PI, 0);
    const spd = state.rng.range(24, 72);
    state.particles.push({
      kind: 'soil',
      x: x + state.rng.range(-12, 12),
      y: y + state.rng.range(-4, 6),
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 12,
      g: 210,
      size: state.rng.range(2.5, 4.6),
      color,
      life: state.rng.range(0.35, 0.62),
      maxLife: 0.62,
    });
  }
}

export function findNearestPlotId(state, x, y, maxDist = 76) {
  let bestId = -1;
  let bestDist = maxDist;
  for (const plot of state.plots) {
    const r = getPlotRect(plot);
    const d = Math.hypot(x - r.cx, y - r.cy);
    if (d < bestDist) {
      bestDist = d;
      bestId = plot.id;
    }
  }
  return bestId;
}

export function plotAtPoint(state, x, y) {
  for (const plot of state.plots) {
    const r = getPlotRect(plot);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return plot;
    }
  }
  return null;
}

export function commandWalkToPlot(state, plotId) {
  const plot = state.plots[plotId];
  if (!plot) return;
  const r = getPlotRect(plot);
  const g = state.gardener;
  // Stand right beside the plot so the character and tool remain clearly visible.
  const offsetX = g.x <= r.cx ? -30 : 30;
  g.targetX = Math.max(46, Math.min(GARDEN_W - 46, r.cx + offsetX));
  g.targetY = Math.max(TOP_BAR_H + 106, Math.min(622, r.cy + 10));
  g.pendingPlotId = plotId;
  state.selectedPlotId = plotId;
}

function advanceClock(state, minutes, audio) {
  state.timeMinutes += minutes;
  if (state.timeMinutes >= DAY_END_MIN) {
    state.timeMinutes = DAY_END_MIN;
    endDay(state, audio);
  }
}

export function applyToolToPlot(state, plotId, audio) {
  const plot = state.plots[plotId];
  if (!plot) return false;
  const r = getPlotRect(plot);
  const g = state.gardener;
  const tool = TOOLS.find((t) => t.id === state.selectedTool) || TOOLS[0];
  g.facing = r.cx >= g.x ? 1 : -1;
  state.selectedPlotId = plotId;

  if (tool.id === 'plant') {
    if (plot.cropId) {
      spawnFloatingText(state, r.cx, r.cy - 14, 'Plot occupied', '#ffd0b3');
      if (audio) audio.playError();
      return false;
    }
    const cropId = state.selectedSeed;
    const crop = CROP_BY_ID[cropId];
    if (!crop || (state.seeds[cropId] || 0) <= 0) {
      spawnFloatingText(state, r.cx, r.cy - 14, 'No seeds left!', '#ffb3b3');
      if (audio) audio.playError();
      return false;
    }
    state.seeds[cropId] -= 1;
    plot.cropId = cropId;
    plot.growthDays = 0;
    plot.growthPop = 1.0;
    plot.frostHit = false;
    g.actionAnim = 1.0;
    g.actionKind = 'plant';
    spawnSoilPuffs(state, r.cx, r.cy + 8, '#7a4e2c', 11);
    spawnSparkles(state, r.cx, r.cy, crop.color, 6);
    spawnFloatingText(state, r.cx, r.cy - 18, `Planted ${crop.short}`, '#e8ffd6');
    if (audio) audio.playPlant();
    advanceClock(state, tool.timeCost, audio);
    return true;
  }

  if (tool.id === 'water') {
    const before = plot.moisture;
    plot.moisture = Math.min(100, plot.moisture + 45);
    plot.waterAnim = 1.0;
    plot.frostHit = false;
    g.actionAnim = 1.0;
    g.actionKind = 'water';
    const spoutX = g.x + g.facing * 26;
    const spoutY = g.y - 6;
    spawnWaterDroplets(state, spoutX, spoutY, 16, true);
    spawnWaterDroplets(state, r.cx, r.cy + 4, 8, false);
    const gained = Math.round(plot.moisture - before);
    spawnFloatingText(state, r.cx, r.cy - 18, gained > 0 ? `+${gained} Water` : 'Soaked!', '#a3e4ff');
    if (audio) audio.playWater();
    advanceClock(state, tool.timeCost, audio);
    return true;
  }

  if (tool.id === 'harvest') {
    if (!plot.cropId || !isPlotRipe(plot)) {
      spawnFloatingText(state, r.cx, r.cy - 14, plot.cropId ? 'Not ripe yet' : 'Nothing to pick', '#ffe0b3');
      if (audio) audio.playError();
      return false;
    }
    const crop = CROP_BY_ID[plot.cropId];
    // Rich soil (>= 75 fertility) yields a bonus crop 35% of the time.
    const bonusYield = plot.fertility >= 75 && state.rng.next() < 0.35 ? 1 : 0;
    const qty = 1 + bonusYield;
    state.harvest[crop.id] = (state.harvest[crop.id] || 0) + qty;
    state.totalHarvests += qty;
    state.dayHarvested += qty;
    state.seasonStats.cropsHarvested += qty;
    state.lifetimeHarvestValue += (state.prices[crop.id] || crop.baseSell) * qty;

    // Earn 1 compost every 5 harvests.
    state.harvestsTowardCompost += qty;
    let earnedCompost = 0;
    while (state.harvestsTowardCompost >= 5) {
      state.harvestsTowardCompost -= 5;
      state.compost += 1;
      earnedCompost += 1;
    }

    plot.fertility = Math.max(0, plot.fertility - 12);
    if (crop.regrows) {
      plot.growthDays = crop.regrowStage || 2;
      plot.growthPop = 0.8;
    } else {
      plot.cropId = null;
      plot.growthDays = 0;
    }
    g.actionAnim = 1.0;
    g.actionKind = 'harvest';
    g.basketFull = Math.min(1, g.basketFull + 0.35);

    spawnSparkles(state, r.cx, r.cy - 4, crop.color, 16);
    spawnFloatingText(
      state,
      r.cx,
      r.cy - 20,
      `+${qty} ${crop.name}${bonusYield ? '!' : ''}`,
      '#fff08a',
    );
    if (earnedCompost > 0) {
      spawnFloatingText(state, r.cx, r.cy - 40, `+${earnedCompost} Compost`, '#b5f59c');
    }
    if (audio) audio.playHarvest();
    advanceClock(state, tool.timeCost, audio);
    return true;
  }

  if (tool.id === 'compost') {
    if (plot.cropId) {
      const oldCrop = CROP_BY_ID[plot.cropId];
      plot.cropId = null;
      plot.growthDays = 0;
      plot.frostHit = false;
      plot.fertility = Math.min(100, plot.fertility + 6);
      g.actionAnim = 1.0;
      g.actionKind = 'compost';
      spawnSoilPuffs(state, r.cx, r.cy + 4, '#6d4a2d', 14);
      spawnFloatingText(state, r.cx, r.cy - 18, `Cleared ${oldCrop.short}`, '#f0d8b6');
      if (audio) audio.playCompost();
      advanceClock(state, tool.timeCost, audio);
      return true;
    }
    if (state.compost <= 0) {
      spawnFloatingText(state, r.cx, r.cy - 14, 'No compost (5 harvests = 1)', '#ffd1b3');
      if (audio) audio.playError();
      return false;
    }
    if (plot.fertility >= 100) {
      spawnFloatingText(state, r.cx, r.cy - 14, 'Soil already rich!', '#c9f5b3');
      if (audio) audio.playError();
      return false;
    }
    state.compost -= 1;
    const before = plot.fertility;
    plot.fertility = Math.min(100, plot.fertility + 30);
    g.actionAnim = 1.0;
    g.actionKind = 'compost';
    spawnSoilPuffs(state, r.cx, r.cy + 6, '#4f351e', 12);
    spawnSparkles(state, r.cx, r.cy - 2, '#9bf075', 10);
    spawnFloatingText(state, r.cx, r.cy - 18, `+${Math.round(plot.fertility - before)} Fertility`, '#b4f79c');
    if (audio) audio.playCompost();
    advanceClock(state, tool.timeCost, audio);
    return true;
  }

  return false;
}

export function buySeed(state, cropId, audio) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return false;
  if (state.coins < crop.seedPrice) {
    spawnFloatingText(state, state.gardener.x, state.gardener.y - 38, 'Need more coins', '#ffb3b3');
    if (audio) audio.playError();
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.selectedSeed = cropId;
  if (audio) audio.playCoin();
  return true;
}

export function sellHarvest(state, cropId, all = false, audio) {
  const crop = CROP_BY_ID[cropId];
  const owned = state.harvest[cropId] || 0;
  if (!crop || owned <= 0) return false;
  const qty = all ? owned : 1;
  const unitPrice = state.prices[cropId] || crop.baseSell;
  const total = unitPrice * qty;
  state.harvest[cropId] = owned - qty;
  state.coins += total;
  state.dayEarned += total;
  state.seasonStats.coinsEarned += total;
  if (audio) audio.playCoin();
  spawnFloatingText(state, state.gardener.x, state.gardener.y - 42, `+${total}c`, '#ffe66d');
  return true;
}

export function fulfillOrder(state, orderIndex, audio) {
  const order = state.orders[orderIndex];
  if (!order || order.completed) return false;
  const owned = state.harvest[order.cropId] || 0;
  if (owned < order.required) {
    if (audio) audio.playError();
    return false;
  }
  state.harvest[order.cropId] = owned - order.required;
  order.completed = true;
  state.coins += order.reward;
  state.dayEarned += order.reward;
  state.seasonStats.coinsEarned += order.reward;
  state.seasonStats.ordersDone += 1;
  spawnSparkles(state, state.gardener.x, state.gardener.y - 18, '#ffd84d', 20);
  spawnFloatingText(state, state.gardener.x, state.gardener.y - 48, `Order Complete! +${order.reward}c`, '#ffea75');
  if (audio) {
    audio.playHarvest();
    audio.playCoin();
  }
  return true;
}

export function endDay(state, audio) {
  if (state.screen === 'dayEnd' || state.screen === 'seasonEnd') return;

  const seasonName = getSeasonName(state);
  const weatherInfo = WEATHER_INFO[state.weather];
  let grewCount = 0;
  let driedCount = 0;
  let frostCount = 0;
  let ripenedCount = 0;

  for (const plot of state.plots) {
    plot.frostHit = false;
    if (plot.cropId) {
      const crop = CROP_BY_ID[plot.cropId];
      const beforeStage = getPlotStage(plot);
      if (plot.moisture >= 25) {
        // Low fertility (<25) can stall growth; favoured season grows 1 extra stage every other day.
        const depletedStall = plot.fertility < 25 && state.rng.next() < 0.45;
        if (!depletedStall && plot.growthDays < crop.days) {
          let step = 1;
          if (crop.season === seasonName && state.day % 2 === 0) {
            step += 1;
          }
          plot.growthDays = Math.min(crop.days, plot.growthDays + step);
          const afterStage = getPlotStage(plot);
          if (afterStage > beforeStage) {
            plot.growthPop = 1.0;
            grewCount += 1;
            if (afterStage === 4) ripenedCount += 1;
          }
        }
      } else if (plot.growthDays < crop.days) {
        driedCount += 1;
      }

      // Winter frost can nip unripe crops, especially when soil is dry.
      if (state.weather === 'Frost' && plot.growthDays < crop.days) {
        const chance = plot.moisture < 35 ? 0.5 : 0.25;
        if (state.rng.next() < chance) {
          plot.frostHit = true;
          frostCount += 1;
          if (plot.growthDays > 0) {
            plot.growthDays = Math.max(0, plot.growthDays - 1);
          }
        }
      }
    }

    // Soil moisture decays daily; rain waters every plot overnight/morning.
    const decay = weatherInfo.moistureDecay;
    plot.moisture = Math.max(0, plot.moisture - decay);
    if (plot.moisture < 20) {
      if (!plot.cropId) driedCount += 1;
    }
  }

  state.daySummary = {
    completedDay: state.day,
    seasonName,
    year: state.year,
    grew: grewCount,
    ripened: ripenedCount,
    dried: driedCount,
    frosted: frostCount,
    earned: state.dayEarned,
    harvested: state.dayHarvested,
    nextWeather: state.forecast,
    isSeasonEnd: state.day >= DAYS_PER_SEASON,
  };
  state.screen = 'dayEnd';
  if (audio) audio.playDayJingle();
}

export function startNextDay(state, audio) {
  const endingSeason = state.day >= DAYS_PER_SEASON;
  if (endingSeason) {
    const seasonName = getSeasonName(state);
    state.seasonReport = {
      seasonName,
      year: state.year,
      coinsEarned: state.seasonStats.coinsEarned,
      cropsHarvested: state.seasonStats.cropsHarvested,
      ordersDone: state.seasonStats.ordersDone,
      totalOrders: state.orders.length,
      nextSeason: SEASONS[(state.seasonIndex + 1) % SEASONS.length],
    };
    state.screen = 'seasonEnd';
    if (audio) audio.playSeasonJingle();
    return;
  }

  state.day += 1;
  state.timeMinutes = DAY_START_MIN;
  state.dayEarned = 0;
  state.dayHarvested = 0;
  state.weather = state.forecast;
  state.forecast = rollWeather(state.rng, getSeasonName(state));

  // Rain waters every plot +35 at morning start.
  if (state.weather === 'Rain') {
    for (const plot of state.plots) {
      plot.moisture = Math.min(100, plot.moisture + WEATHER_INFO.Rain.rainBonus);
      plot.waterAnim = 0.7;
    }
  }

  computeDailyPrices(state, state.rng);
  state.gardener.basketFull = Math.max(0, state.gardener.basketFull - 0.3);
  state.daySummary = null;
  state.screen = 'playing';
}

export function startNextSeason(state) {
  state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
  if (state.seasonIndex === 0) state.year += 1;
  state.day = 1;
  state.timeMinutes = DAY_START_MIN;
  state.dayEarned = 0;
  state.dayHarvested = 0;
  state.seasonStats = { coinsEarned: 0, cropsHarvested: 0, ordersDone: 0 };

  const newSeason = getSeasonName(state);
  state.weather = rollWeather(state.rng, newSeason);
  state.forecast = rollWeather(state.rng, newSeason);
  if (state.weather === 'Rain') {
    for (const plot of state.plots) {
      plot.moisture = Math.min(100, plot.moisture + WEATHER_INFO.Rain.rainBonus);
    }
  }
  state.orders = generateSeasonOrders(newSeason, state.year, state.rng);
  computeDailyPrices(state, state.rng);
  state.seasonReport = null;
  state.daySummary = null;
  state.screen = 'playing';
}

export function updateSimulation(state, dt, audio) {
  state.clockTick += dt;

  // Ambient seasonal drift (petals, pollen, leaves, snow, butterflies) animates even on title screen.
  const palette = getSeasonPalette(state);
  for (const f of state.ambient.floaters) {
    f.phase += dt * 1.8;
    const wind = state.weather === 'Rain' ? 38 : state.weather === 'Frost' ? 14 : 18;
    f.x += (f.vx + Math.sin(f.phase) * 14 + wind * 0.35) * dt;
    f.y += f.vy * dt;
    f.rot += dt * 1.4;
    if (f.x > GARDEN_W + 14) f.x = -10;
    if (f.x < -14) f.x = GARDEN_W + 10;
    if (f.y > 652) {
      f.y = TOP_BAR_H + 4;
      f.x = state.rng.range(10, GARDEN_W - 10);
    }
  }
  if (palette.butterflies) {
    for (const b of state.ambient.butterflies) {
      b.wingPhase += dt * 13;
      b.angle += Math.sin(state.clockTick * 1.4 + b.wingPhase * 0.05) * dt * 1.9;
      b.x += Math.cos(b.angle) * b.speed * dt;
      b.y += Math.sin(b.angle) * b.speed * dt;
      if (b.x < 40) b.angle = 0;
      if (b.x > GARDEN_W - 40) b.angle = Math.PI;
      if (b.y < 110) b.angle = Math.PI * 0.5;
      if (b.y > 610) b.angle = -Math.PI * 0.5;
    }
  }

  // Update plot pop / splash animations.
  for (const plot of state.plots) {
    if (plot.growthPop > 0) plot.growthPop = Math.max(0, plot.growthPop - dt * 1.8);
    if (plot.waterAnim > 0) plot.waterAnim = Math.max(0, plot.waterAnim - dt * 1.6);
  }

  // Update particles.
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  // Update floating texts.
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const t = state.floatingTexts[i];
    t.life -= dt;
    if (t.life <= 0) {
      state.floatingTexts.splice(i, 1);
      continue;
    }
    t.y += t.vy * dt;
    t.vy *= 0.96;
  }

  if (state.screen !== 'playing') return;

  const g = state.gardener;
  if (g.actionAnim > 0) {
    g.actionAnim = Math.max(0, g.actionAnim - dt * 2.2);
  }

  // Keyboard movement overrides click-to-walk target.
  let dx = (state.keys.right ? 1 : 0) - (state.keys.left ? 1 : 0);
  let dy = (state.keys.down ? 1 : 0) - (state.keys.up ? 1 : 0);

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    g.targetX = null;
    g.targetY = null;
    g.pendingPlotId = -1;
    g.x = Math.max(42, Math.min(GARDEN_W - 42, g.x + dx * GARDENER_SPEED * dt));
    g.y = Math.max(TOP_BAR_H + 104, Math.min(626, g.y + dy * GARDENER_SPEED * dt));
    if (dx !== 0) g.facing = dx > 0 ? 1 : -1;
    g.moving = true;
    g.walkPhase += dt * 11;
    const near = findNearestPlotId(state, g.x, g.y, 72);
    if (near >= 0) state.selectedPlotId = near;
  } else if (g.targetX !== null && g.targetY !== null) {
    const tx = g.targetX - g.x;
    const ty = g.targetY - g.y;
    const dist = Math.hypot(tx, ty);
    if (dist <= 6) {
      g.x = g.targetX;
      g.y = g.targetY;
      g.targetX = null;
      g.targetY = null;
      g.moving = false;
      if (g.pendingPlotId >= 0) {
        const pid = g.pendingPlotId;
        g.pendingPlotId = -1;
        applyToolToPlot(state, pid, audio);
      }
    } else {
      const step = Math.min(dist, GARDENER_SPEED * 1.12 * dt);
      g.x += (tx / dist) * step;
      g.y += (ty / dist) * step;
      if (Math.abs(tx) > 2) g.facing = tx > 0 ? 1 : -1;
      g.moving = true;
      g.walkPhase += dt * 11;
    }
  } else {
    g.moving = false;
  }
}
