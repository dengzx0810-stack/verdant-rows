// HUD panels (calendar strip, sidebar inventories, season orders, toolbar) and modal screens.

import {
  BOTTOM_BAR_H,
  CROP_BY_ID,
  CROPS,
  DAYS_PER_SEASON,
  formatClock,
  GARDEN_W,
  HEIGHT,
  SIDEBAR_W,
  SIDEBAR_X,
  STAGE_NAMES,
  TOOLS,
  TOP_BAR_H,
  WEATHER_INFO,
  WIDTH,
} from './config.js';
import { drawCropIcon } from './crops.js';
import { getPlotStage, getScore, getSeasonName, getSeasonPalette } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSeasonIcon(ctx, season, x, y, r = 13) {
  ctx.save();
  ctx.translate(x, y);
  if (season === 'Spring') {
    // Pink five-petal blossom
    ctx.fillStyle = '#ffb3cc';
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5 - Math.PI * 0.5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (season === 'Summer') {
    // Golden radiant sun
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffca28';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (season === 'Autumn') {
    // Amber maple leaf
    ctx.fillStyle = '#f28735';
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.45, -r * 0.35);
    ctx.lineTo(r * 0.9, -r * 0.15);
    ctx.lineTo(r * 0.45, r * 0.35);
    ctx.lineTo(r * 0.55, r * 0.72);
    ctx.lineTo(0, r * 0.45);
    ctx.lineTo(-r * 0.55, r * 0.72);
    ctx.lineTo(-r * 0.45, r * 0.35);
    ctx.lineTo(-r * 0.9, -r * 0.15);
    ctx.lineTo(-r * 0.45, -r * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd06b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.85);
    ctx.lineTo(0, -r * 0.45);
    ctx.stroke();
  } else {
    // Crisp winter snowflake
    ctx.strokeStyle = '#b5ecff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * i) / 3;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(a) * r * 0.9, -Math.sin(a) * r * 0.9);
      ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWeatherIcon(ctx, weather, x, y, r = 10) {
  ctx.save();
  ctx.translate(x, y);
  if (weather === 'Sunny' || weather === 'Heatwave') {
    const col = weather === 'Heatwave' ? '#ff6f3c' : '#ffd54f';
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.fillStyle = weather === 'Heatwave' ? '#ff9f43' : '#ffca28';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (weather === 'Cloudy' || weather === 'Rain') {
    ctx.fillStyle = weather === 'Rain' ? '#8ea8bd' : '#d2dde6';
    ctx.beginPath();
    ctx.arc(-4, 0, r * 0.46, 0, Math.PI * 2);
    ctx.arc(3, -1.5, r * 0.52, 0, Math.PI * 2);
    ctx.arc(6.5, 1, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    if (weather === 'Rain') {
      ctx.strokeStyle = '#6ec8ff';
      ctx.lineWidth = 1.7;
      for (const rx of [-4, 1, 6]) {
        ctx.beginPath();
        ctx.moveTo(rx, 4);
        ctx.lineTo(rx - 2, 10);
        ctx.stroke();
      }
    }
  } else {
    drawSeasonIcon(ctx, 'Winter', 0, 0, r * 0.92);
  }
  ctx.restore();
}

function drawToolMiniIcon(ctx, toolId, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (toolId === 'plant') {
    ctx.fillStyle = '#d4a96a';
    ctx.beginPath();
    ctx.arc(0, 2, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#48a64c';
    ctx.fillRect(-5, -6, 10, 3);
    ctx.fillStyle = '#7de376';
    ctx.beginPath();
    ctx.ellipse(0, 2, 3.5, 2.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (toolId === 'water') {
    ctx.strokeStyle = '#73ccff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(4, 2);
    ctx.lineTo(11, -5);
    ctx.stroke();
    ctx.fillStyle = '#2d8ee0';
    roundRect(ctx, -8, -4, 13, 11, 3);
    ctx.fill();
    ctx.fillStyle = '#f2c74b';
    ctx.beginPath();
    ctx.arc(11.5, -5.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (toolId === 'harvest') {
    ctx.strokeStyle = '#c48d49';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -1, 6.5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#d69d54';
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.lineTo(6, 8);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e54d6d';
    ctx.beginPath();
    ctx.arc(-2.5, -1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f27829';
    ctx.beginPath();
    ctx.arc(2.8, -1, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#b5804d';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-7, 8);
    ctx.lineTo(6, -7);
    ctx.stroke();
    ctx.fillStyle = '#b9c9d4';
    ctx.beginPath();
    ctx.moveTo(4, -7);
    ctx.lineTo(11, -3);
    ctx.lineTo(8, 1);
    ctx.lineTo(3, -4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawTopCalendarBar(ctx, state, palette, hits, audio) {
  const seasonName = getSeasonName(state);

  // Header bar fill & bottom trim
  const grad = ctx.createLinearGradient(0, 0, 0, TOP_BAR_H);
  grad.addColorStop(0, palette.headerBg);
  grad.addColorStop(1, '#1a2a1d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WIDTH, TOP_BAR_H);
  ctx.fillStyle = '#c7a458';
  ctx.fillRect(0, TOP_BAR_H - 3, WIDTH, 3);

  // Season emblem + name + Day X of 28 + Clock
  drawSeasonIcon(ctx, seasonName, 32, 31, 16);
  ctx.fillStyle = '#fff9eb';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(seasonName, 56, 27);

  ctx.fillStyle = palette.headerAccent;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`Day ${state.day} of ${DAYS_PER_SEASON}  ·  Yr ${state.year}`, 56, 48);

  // Clock pill
  roundRect(ctx, 212, 14, 96, 36, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.11)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,238,180,0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe585';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(formatClock(state.timeMinutes), 260, 38);

  // 28-cell mini calendar (2 rows x 14 cols)
  const calX = 324;
  const calY = 8;
  const cellW = 28;
  const cellH = 22;
  const gap = 3;
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const col = (d - 1) % 14;
    const row = Math.floor((d - 1) / 14);
    const x = calX + col * (cellW + gap);
    const y = calY + row * (cellH + gap);
    const isToday = d === state.day;
    const isPast = d < state.day;

    roundRect(ctx, x, y, cellW, cellH, 4);
    if (isToday) {
      ctx.fillStyle = '#f8d354';
    } else if (isPast) {
      ctx.fillStyle = 'rgba(130, 175, 130, 0.25)';
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    }
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.fillStyle = isToday ? '#261b0b' : isPast ? 'rgba(230,245,230,0.52)' : '#e7efe6';
    ctx.font = isToday ? 'bold 12px sans-serif' : '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cellW * 0.5, y + 15);
  }

  // Weather today & tomorrow's forecast
  const wx = 772;
  roundRect(ctx, wx, 10, 152, 44, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fill();
  drawWeatherIcon(ctx, state.weather, wx + 22, 32, 11);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(240,245,235,0.72)';
  ctx.font = '10px sans-serif';
  ctx.fillText('TODAY', wx + 42, 24);
  ctx.fillStyle = WEATHER_INFO[state.weather].color;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(state.weather, wx + 42, 43);

  // Arrow
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('›', wx + 164, 38);

  const fx = wx + 176;
  roundRect(ctx, fx, 10, 158, 44, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  drawWeatherIcon(ctx, state.forecast, fx + 22, 32, 11);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(240,245,235,0.72)';
  ctx.font = '10px sans-serif';
  ctx.fillText('TOMORROW', fx + 42, 24);
  ctx.fillStyle = WEATHER_INFO[state.forecast].color;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(state.forecast, fx + 42, 43);

  // Utility buttons: Mute (M), Help (H), Pause (P) with crisp vector icons
  const btns = [
    { id: 'mute',  key: 'M', x: 1122 },
    { id: 'help',  key: 'H', x: 1172 },
    { id: 'pause', key: 'P', x: 1222 },
  ];
  for (const b of btns) {
    roundRect(ctx, b.x, 14, 44, 36, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.save();
    if (b.id === 'mute') {
      const muted = audio && audio.muted;
      ctx.fillStyle = muted ? '#ff9e8a' : '#fff8e7';
      ctx.beginPath();
      ctx.moveTo(b.x + 8, 29);
      ctx.lineTo(b.x + 12, 29);
      ctx.lineTo(b.x + 17, 24);
      ctx.lineTo(b.x + 17, 40);
      ctx.lineTo(b.x + 12, 35);
      ctx.lineTo(b.x + 8, 35);
      ctx.closePath();
      ctx.fill();
      if (muted) {
        ctx.strokeStyle = '#ff9e8a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(b.x + 19, 27);
        ctx.lineTo(b.x + 25, 37);
        ctx.moveTo(b.x + 25, 27);
        ctx.lineTo(b.x + 19, 37);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#ffe585';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.x + 17, 32, 4.5, -0.7, 0.7);
        ctx.stroke();
      }
    } else if (b.id === 'help') {
      ctx.fillStyle = '#ffe585';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', b.x + 14, 38);
    } else {
      ctx.fillStyle = '#fff8e7';
      ctx.fillRect(b.x + 10, 25, 3.5, 14);
      ctx.fillRect(b.x + 16, 25, 3.5, 14);
    }
    ctx.fillStyle = '#e8e2d0';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(b.key, b.x + 38, 36);
    ctx.restore();
    hits.push({ x: b.x, y: 14, w: 44, h: 36, action: b.id });
  }
}

function drawBottomToolbar(ctx, state, hits) {
  const y0 = HEIGHT - BOTTOM_BAR_H;
  ctx.fillStyle = '#261e16';
  ctx.fillRect(0, y0, GARDEN_W, BOTTOM_BAR_H);
  ctx.fillStyle = '#b9934c';
  ctx.fillRect(0, y0, GARDEN_W, 2.5);

  const widths = [122, 122, 130, 178];
  let cx = 14;
  TOOLS.forEach((tool, idx) => {
    const w = widths[idx];
    const h = 50;
    const ty = y0 + 11;
    const active = state.selectedTool === tool.id;
    roundRect(ctx, cx, ty, w, h, 8);
    ctx.fillStyle = active ? '#496e3f' : '#3a2f24';
    ctx.fill();
    ctx.strokeStyle = active ? '#ffe270' : '#665340';
    ctx.lineWidth = active ? 2.4 : 1.2;
    ctx.stroke();

    // Key badge
    roundRect(ctx, cx + 7, ty + 7, 18, 18, 4);
    ctx.fillStyle = active ? '#ffe270' : 'rgba(255,255,255,0.14)';
    ctx.fill();
    ctx.fillStyle = active ? '#261d0e' : '#eee2cb';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.key, cx + 16, ty + 20);

    drawToolMiniIcon(ctx, tool.id, cx + 38, ty + 26);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff9ec';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(tool.label, cx + 54, ty + 23);

    ctx.fillStyle = '#cfc2a7';
    ctx.font = '10.5px sans-serif';
    if (tool.id === 'plant') {
      const sel = CROP_BY_ID[state.selectedSeed];
      ctx.fillText(`${sel.short} (${state.seeds[sel.id] || 0})`, cx + 54, ty + 39);
    } else if (tool.id === 'compost') {
      ctx.fillText(`Compost: ${state.compost} (+30)`, cx + 54, ty + 39);
    } else {
      ctx.fillText(tool.desc, cx + 54, ty + 39);
    }

    hits.push({ x: cx, y: ty, w, h, action: 'tool', value: tool.id });
    cx += w + 8;
  });

  // Focused plot soil & crop readout
  const inspectId = state.hoveredPlotId >= 0 ? state.hoveredPlotId : state.selectedPlotId;
  const plot = state.plots[inspectId];
  const ix = 594;
  roundRect(ctx, ix, y0 + 11, 206, 50, 8);
  ctx.fillStyle = '#33291f';
  ctx.fill();
  ctx.strokeStyle = '#5c4b39';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  if (plot) {
    const stage = getPlotStage(plot);
    const crop = plot.cropId ? CROP_BY_ID[plot.cropId] : null;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff5dc';
    ctx.font = 'bold 12.5px sans-serif';
    ctx.fillText(crop ? `${crop.name} · ${STAGE_NAMES[stage]}` : 'Empty Plot · Ready', ix + 10, y0 + 30);

    ctx.font = '11.5px sans-serif';
    ctx.fillStyle = plot.moisture < 25 ? '#ff9370' : '#7fd0ff';
    ctx.fillText(`Water ${Math.round(plot.moisture)}%`, ix + 10, y0 + 49);
    ctx.fillStyle = plot.fertility < 30 ? '#f0ba59' : '#94eb82';
    ctx.fillText(`Fertility ${Math.round(plot.fertility)}%`, ix + 104, y0 + 49);
  }

  // Sleep / End Day button
  const sx = 810;
  const sy = y0 + 11;
  roundRect(ctx, sx, sy, 118, 50, 8);
  const sGrad = ctx.createLinearGradient(sx, sy, sx, sy + 50);
  sGrad.addColorStop(0, '#44588a');
  sGrad.addColorStop(1, '#2b395c');
  ctx.fillStyle = sGrad;
  ctx.fill();
  ctx.strokeStyle = '#9bb8f5';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#ffe585';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('☾ End Day', sx + 59, sy + 24);
  ctx.fillStyle = '#d3dff7';
  ctx.font = '11px sans-serif';
  ctx.fillText('[Enter]', sx + 59, sy + 41);
  hits.push({ x: sx, y: sy, w: 118, h: 50, action: 'sleep' });
}

function drawRightSidebar(ctx, state, hits) {
  const seasonName = getSeasonName(state);

  // Warm parchment ledger backdrop
  ctx.fillStyle = '#f4ecd8';
  ctx.fillRect(SIDEBAR_X, TOP_BAR_H, SIDEBAR_W, HEIGHT - TOP_BAR_H);
  ctx.fillStyle = '#5c3f24';
  ctx.fillRect(SIDEBAR_X, TOP_BAR_H, 3, HEIGHT - TOP_BAR_H);

  // 1. Coins / Score / Compost strip
  const statY = TOP_BAR_H + 8;
  roundRect(ctx, SIDEBAR_X + 10, statY, SIDEBAR_W - 20, 42, 8);
  ctx.fillStyle = '#2d4731';
  ctx.fill();

  // Coin icon
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(SIDEBAR_X + 29, statY + 21, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c6c10';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', SIDEBAR_X + 29, statY + 25);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff5cf';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`${state.coins}c`, SIDEBAR_X + 44, statY + 27);

  ctx.fillStyle = '#b9d6bc';
  ctx.font = '11px sans-serif';
  ctx.fillText('SCORE', SIDEBAR_X + 124, statY + 17);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(String(getScore(state)), SIDEBAR_X + 124, statY + 34);

  ctx.fillStyle = '#b9d6bc';
  ctx.font = '11px sans-serif';
  ctx.fillText('COMPOST', SIDEBAR_X + 224, statY + 17);
  ctx.fillStyle = '#a4f08e';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`${state.compost} (${state.harvestsTowardCompost}/5)`, SIDEBAR_X + 224, statY + 34);

  // 2. Seeds & Buy panel
  const seedPanelY = statY + 48;
  roundRect(ctx, SIDEBAR_X + 10, seedPanelY, SIDEBAR_W - 20, 192, 8);
  ctx.fillStyle = '#fcf8ec';
  ctx.fill();
  ctx.strokeStyle = '#d6c6a8';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#3b2c1d';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEEDS  (click row to select)', SIDEBAR_X + 20, seedPanelY + 19);

  CROPS.forEach((crop, i) => {
    const ry = seedPanelY + 26 + i * 32;
    const rx = SIDEBAR_X + 16;
    const rw = SIDEBAR_W - 32;
    const isSelected = state.selectedSeed === crop.id;
    const inSeason = crop.season === seasonName;

    roundRect(ctx, rx, ry, rw - 74, 28, 6);
    ctx.fillStyle = isSelected ? '#e8f5d6' : '#f4ecd9';
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#459640' : '#dfd2b8';
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.stroke();
    hits.push({ x: rx, y: ry, w: rw - 74, h: 28, action: 'selectSeed', value: crop.id });

    drawCropIcon(ctx, crop.id, rx + 16, ry + 14, 9.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#2d2217';
    ctx.font = isSelected ? 'bold 12.5px sans-serif' : '12px sans-serif';
    ctx.fillText(crop.name, rx + 31, ry + 14);

    ctx.fillStyle = inSeason ? '#2f8236' : '#7b6c58';
    ctx.font = '10px sans-serif';
    const seasonTag = `${crop.days}d · ${crop.season.slice(0, 3)}${inSeason ? ' ★' : ''}${crop.regrows ? ' ↻' : ''}`;
    ctx.fillText(seasonTag, rx + 31, ry + 25);

    // Seed count
    const cnt = state.seeds[crop.id] || 0;
    ctx.textAlign = 'right';
    ctx.fillStyle = cnt > 0 ? '#2b4728' : '#a66253';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`x${cnt}`, rx + rw - 82, ry + 19);

    // Buy button
    const bx = rx + rw - 70;
    const canBuy = state.coins >= crop.seedPrice;
    roundRect(ctx, bx, ry, 70, 28, 6);
    ctx.fillStyle = canBuy ? '#4a8a43' : '#c7bda8';
    ctx.fill();
    ctx.fillStyle = canBuy ? '#ffffff' : '#706758';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Buy ${crop.seedPrice}c`, bx + 35, ry + 18);
    hits.push({ x: bx, y: ry, w: 70, h: 28, action: 'buySeed', value: crop.id });
  });

  // 3. Harvest Inventory & Market Sell panel
  const harvY = seedPanelY + 198;
  roundRect(ctx, SIDEBAR_X + 10, harvY, SIDEBAR_W - 20, 192, 8);
  ctx.fillStyle = '#fcf8ec';
  ctx.fill();
  ctx.strokeStyle = '#d6c6a8';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#3b2c1d';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('HARVEST BASKET  (market prices)', SIDEBAR_X + 20, harvY + 19);

  CROPS.forEach((crop, i) => {
    const ry = harvY + 26 + i * 32;
    const rx = SIDEBAR_X + 16;
    const rw = SIDEBAR_W - 32;
    const count = state.harvest[crop.id] || 0;
    const price = state.prices[crop.id] || crop.baseSell;
    const trend = state.priceTrends[crop.id] || 0;
    const inSeason = crop.season === seasonName;

    roundRect(ctx, rx, ry, rw, 28, 6);
    ctx.fillStyle = count > 0 ? '#f6efe0' : '#f7f3e8';
    ctx.fill();

    drawCropIcon(ctx, crop.id, rx + 16, ry + 14, 9.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#2d2217';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`${crop.short} x${count}`, rx + 31, ry + 18);

    // Today's sell price & trend arrow
    const arrow = trend > 0 ? '↑' : trend < 0 ? '↓' : '·';
    ctx.fillStyle = inSeason ? '#2f8236' : trend > 0 ? '#3e7a2b' : trend < 0 ? '#a84b38' : '#6b5e4d';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${price}c ${arrow}${inSeason ? '★' : ''}`, rx + rw - 92, ry + 18);

    // Sell 1 button
    const s1x = rx + rw - 86;
    roundRect(ctx, s1x, ry + 2, 44, 24, 5);
    ctx.fillStyle = count > 0 ? '#d98c2b' : '#d6ccb8';
    ctx.fill();
    ctx.fillStyle = count > 0 ? '#ffffff' : '#857b6b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sell', s1x + 22, ry + 18);
    if (count > 0) hits.push({ x: s1x, y: ry + 2, w: 44, h: 24, action: 'sellOne', value: crop.id });

    // Sell All button
    const sax = rx + rw - 38;
    roundRect(ctx, sax, ry + 2, 36, 24, 5);
    ctx.fillStyle = count > 0 ? '#b8681f' : '#dfd6c5';
    ctx.fill();
    ctx.fillStyle = count > 0 ? '#fff6e0' : '#968c7c';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('All', sax + 18, ry + 18);
    if (count > 0) hits.push({ x: sax, y: ry + 2, w: 36, h: 24, action: 'sellAll', value: crop.id });
  });

  // 4. Season Orders panel
  const ordY = harvY + 198;
  const ordH = HEIGHT - ordY - 10;
  roundRect(ctx, SIDEBAR_X + 10, ordY, SIDEBAR_W - 20, ordH, 8);
  ctx.fillStyle = '#fcf8ec';
  ctx.fill();
  ctx.strokeStyle = '#d6c6a8';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const doneCount = state.orders.filter((o) => o.completed).length;
  ctx.fillStyle = '#3b2c1d';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SEASON ORDERS  (${doneCount}/${state.orders.length})`, SIDEBAR_X + 20, ordY + 19);

  state.orders.forEach((order, i) => {
    const crop = CROP_BY_ID[order.cropId];
    const owned = state.harvest[order.cropId] || 0;
    const ready = !order.completed && owned >= order.required;
    const ry = ordY + 26 + i * 54;
    const rx = SIDEBAR_X + 16;
    const rw = SIDEBAR_W - 32;

    roundRect(ctx, rx, ry, rw, 48, 7);
    ctx.fillStyle = order.completed ? '#e6f4e1' : ready ? '#fff4d4' : '#f4ecd9';
    ctx.fill();
    ctx.strokeStyle = order.completed ? '#69b360' : ready ? '#e6a52c' : '#dfd2b8';
    ctx.lineWidth = ready ? 1.8 : 1;
    ctx.stroke();

    drawCropIcon(ctx, crop.id, rx + 18, ry + 24, 11);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#2d2217';
    ctx.font = 'bold 12.5px sans-serif';
    ctx.fillText(`Deliver ${order.required} ${crop.name}`, rx + 36, ry + 19);

    ctx.fillStyle = '#6c5c49';
    ctx.font = '11px sans-serif';
    const progressText = order.completed ? 'Fulfilled!' : `In basket: ${owned}/${order.required}`;
    ctx.fillText(`${progressText}  ·  +${order.reward}c`, rx + 36, ry + 36);

    const bx = rx + rw - 72;
    roundRect(ctx, bx, ry + 11, 64, 26, 6);
    if (order.completed) {
      ctx.fillStyle = '#4c9944';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Done ✓', bx + 32, ry + 28);
    } else {
      ctx.fillStyle = ready ? '#3d8f3c' : '#cfc5b0';
      ctx.fill();
      ctx.fillStyle = ready ? '#ffffff' : '#7b7162';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Deliver', bx + 32, ry + 28);
      if (ready) hits.push({ x: bx, y: ry + 11, w: 64, h: 26, action: 'deliverOrder', value: i });
    }
  });
}

function drawTitleOverlay(ctx, hits) {
  ctx.fillStyle = 'rgba(18, 30, 18, 0.44)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const pw = 620;
  const ph = 370;
  const px = (WIDTH - pw) * 0.5;
  const py = (HEIGHT - ph) * 0.5;

  // Card drop shadow & parchment card
  ctx.fillStyle = 'rgba(10, 18, 10, 0.45)';
  roundRect(ctx, px + 8, py + 12, pw, ph, 18);
  ctx.fill();

  const cardGrad = ctx.createLinearGradient(px, py, px, py + ph);
  cardGrad.addColorStop(0, '#fcf6e6');
  cardGrad.addColorStop(1, '#ede1c4');
  ctx.fillStyle = cardGrad;
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.fill();
  ctx.strokeStyle = '#6f4b28';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#d4af5e';
  ctx.lineWidth = 1.6;
  roundRect(ctx, px + 8, py + 8, pw - 16, ph - 16, 13);
  ctx.stroke();

  // Crop icons garland above title
  CROPS.forEach((c, idx) => {
    drawCropIcon(ctx, c.id, px + pw * 0.5 + (idx - 2) * 44, py + 48, 12);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#294a2d';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('Verdant Rows', px + pw * 0.5, py + 118);

  ctx.fillStyle = '#5c4632';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Sow, water, and harvest four raised beds across shifting seasons.', px + pw * 0.5, py + 154);

  // Controls grid
  roundRect(ctx, px + 44, py + 178, pw - 88, 92, 10);
  ctx.fillStyle = 'rgba(65, 96, 58, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(65, 96, 58, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const lines = [
    'WASD / Arrows or Click a plot  —  Walk & tend beds',
    'Keys 1–4 or Toolbar  —  Plant · Water · Harvest · Clear / Compost',
    'Space / E  —  Use tool     ·     Enter  —  End Day     ·     H Help · P Pause · M Mute',
  ];
  ctx.fillStyle = '#382a1c';
  ctx.font = '13.5px sans-serif';
  lines.forEach((line, idx) => {
    ctx.fillText(line, px + pw * 0.5, py + 206 + idx * 24);
  });

  // Start button
  const bw = 248;
  const bh = 54;
  const bx = px + (pw - bw) * 0.5;
  const by = py + 292;
  const bGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
  bGrad.addColorStop(0, '#55a64d');
  bGrad.addColorStop(1, '#337532');
  ctx.fillStyle = bGrad;
  roundRect(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffe585';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('Start Gardening', bx + bw * 0.5, by + 35);
  hits.push({ x: bx, y: by, w: bw, h: bh, action: 'startGame' });
}

function drawDayEndBanner(ctx, state, hits) {
  const s = state.daySummary;
  if (!s) return;
  ctx.fillStyle = 'rgba(14, 20, 26, 0.52)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const pw = 500;
  const ph = 310;
  const px = (WIDTH - pw) * 0.5;
  const py = (HEIGHT - ph) * 0.5;

  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fillStyle = '#fbf4e2';
  ctx.fill();
  ctx.strokeStyle = '#6c4928';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#29472d';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`Day ${s.completedDay} Complete`, px + pw * 0.5, py + 52);

  ctx.fillStyle = '#755c42';
  ctx.font = '14px sans-serif';
  ctx.fillText(`${s.seasonName}, Year ${s.year}`, px + pw * 0.5, py + 76);

  const stats = [
    ['Crops Grew', String(s.grew), '#3b8c3f'],
    ['Newly Ripe', String(s.ripened), '#d48b24'],
    ['Dried Plots', String(s.dried), '#c45b43'],
    ['Coins Earned', `+${s.earned}c`, '#b88618'],
  ];
  stats.forEach(([label, val, col], i) => {
    const sx = px + 34 + (i % 2) * 222;
    const sy = py + 98 + Math.floor(i / 2) * 58;
    roundRect(ctx, sx, sy, 210, 48, 8);
    ctx.fillStyle = '#f0e6ce';
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#665643';
    ctx.font = '12px sans-serif';
    ctx.fillText(label, sx + 14, sy + 20);
    ctx.fillStyle = col;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(val, sx + 14, sy + 40);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#47392b';
  ctx.font = '13.5px sans-serif';
  const frostNote = s.frosted > 0 ? `  ·  Frost nipped ${s.frosted} plot${s.frosted > 1 ? 's' : ''}` : '';
  ctx.fillText(`Tomorrow's Forecast: ${s.nextWeather}${frostNote}`, px + pw * 0.5, py + 232);

  const bw = 240;
  const bh = 44;
  const bx = px + (pw - bw) * 0.5;
  const by = py + 248;
  roundRect(ctx, bx, by, bw, bh, 10);
  ctx.fillStyle = '#3d8a42';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(s.isSeasonEnd ? 'View Season Report [Enter]' : `Start Day ${s.completedDay + 1} [Enter]`, bx + bw * 0.5, by + 28);
  hits.push({ x: bx, y: by, w: bw, h: bh, action: 'nextDay' });
}

function drawSeasonEndReport(ctx, state, hits) {
  const rep = state.seasonReport;
  if (!rep) return;
  ctx.fillStyle = 'rgba(14, 20, 26, 0.58)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const pw = 540;
  const ph = 340;
  const px = (WIDTH - pw) * 0.5;
  const py = (HEIGHT - ph) * 0.5;

  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fillStyle = '#fbf4e2';
  ctx.fill();
  ctx.strokeStyle = '#6c4928';
  ctx.lineWidth = 4;
  ctx.stroke();

  drawSeasonIcon(ctx, rep.seasonName, px + pw * 0.5, py + 44, 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#29472d';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`${rep.seasonName} Report`, px + pw * 0.5, py + 94);

  const rows = [
    ['Coins Earned This Season', `${rep.coinsEarned}c`],
    ['Crops Harvested', String(rep.cropsHarvested)],
    ['Season Orders Fulfilled', `${rep.ordersDone} / ${rep.totalOrders}`],
    ['Total Garden Score', String(getScore(state))],
  ];
  rows.forEach(([k, v], i) => {
    const ry = py + 118 + i * 36;
    roundRect(ctx, px + 44, ry, pw - 88, 30, 6);
    ctx.fillStyle = i % 2 === 0 ? '#f0e5cb' : '#f7f0de';
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#554433';
    ctx.font = '14px sans-serif';
    ctx.fillText(k, px + 60, ry + 20);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#284d2c';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(v, px + pw - 60, ry + 20);
  });

  const bw = 250;
  const bh = 46;
  const bx = px + (pw - bw) * 0.5;
  const by = py + 276;
  roundRect(ctx, bx, by, bw, bh, 10);
  ctx.fillStyle = '#3d8a42';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Continue to ${rep.nextSeason} [Enter]`, bx + bw * 0.5, by + 29);
  hits.push({ x: bx, y: by, w: bw, h: bh, action: 'nextSeason' });
}

function drawHelpOverlay(ctx, hits) {
  ctx.fillStyle = 'rgba(14, 20, 26, 0.6)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const pw = 680;
  const ph = 470;
  const px = (WIDTH - pw) * 0.5;
  const py = (HEIGHT - ph) * 0.5;

  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fillStyle = '#fbf4e2';
  ctx.fill();
  ctx.strokeStyle = '#6c4928';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#29472d';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Gardener\'s Almanac & Controls', px + pw * 0.5, py + 42);

  const tips = [
    '• Walk with WASD/Arrows or click any plot to walk there and use your active tool.',
    '• Tools: [1] Plant selected seed · [2] Water (+45 moisture) · [3] Harvest ripe crop · [4] Clear/Compost.',
    '• Crops grow overnight only if moisture ≥ 25. Rain adds +35 water; Heatwaves double drying.',
    '• Favoured-season crops (★) grow 1 stage faster every other day and sell for +25%.',
    '• Harvesting uses 12 fertility. Every 5 harvests earns 1 Compost (+30 fertility on empty plots).',
    '• Fulfill the 3 Season Orders from your Harvest Basket for generous bonus coins!',
  ];
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3b2e21';
  ctx.font = '13.5px sans-serif';
  tips.forEach((line, i) => {
    ctx.fillText(line, px + 34, py + 78 + i * 26);
  });

  // Mini crop reference table
  ctx.fillStyle = '#29472d';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('Crop Guide', px + 34, py + 248);

  CROPS.forEach((c, i) => {
    const ry = py + 260 + i * 29;
    roundRect(ctx, px + 34, ry, pw - 68, 25, 5);
    ctx.fillStyle = i % 2 === 0 ? '#efe4cb' : '#f7f0de';
    ctx.fill();
    drawCropIcon(ctx, c.id, px + 50, ry + 12.5, 8.5);
    ctx.fillStyle = '#2d2217';
    ctx.font = 'bold 12.5px sans-serif';
    ctx.fillText(c.name, px + 68, ry + 17);
    ctx.fillStyle = '#5a4a38';
    ctx.font = '12px sans-serif';
    ctx.fillText(
      `Seed ${c.seedPrice}c  ·  Base Sell ${c.baseSell}c  ·  ${c.days} days  ·  Favours ${c.season}${c.regrows ? '  ·  Regrows!' : ''}`,
      px + 186,
      ry + 17,
    );
  });

  const bx = px + (pw - 180) * 0.5;
  const by = py + ph - 54;
  roundRect(ctx, bx, by, 180, 38, 9);
  ctx.fillStyle = '#3d8a42';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Close [H / Esc]', bx + 90, by + 24);
  hits.push({ x: bx, y: by, w: 180, h: 38, action: 'resume' });
}

function drawPauseOverlay(ctx, hits, audio) {
  ctx.fillStyle = 'rgba(14, 20, 26, 0.55)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const pw = 360;
  const ph = 270;
  const px = (WIDTH - pw) * 0.5;
  const py = (HEIGHT - ph) * 0.5;

  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fillStyle = '#fbf4e2';
  ctx.fill();
  ctx.strokeStyle = '#6c4928';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#29472d';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('Garden Paused', px + pw * 0.5, py + 52);

  const buttons = [
    { label: 'Resume Gardening [P]', action: 'resume', color: '#3d8a42' },
    { label: 'Almanac & Help [H]',   action: 'help',   color: '#4e6f8c' },
    { label: audio && audio.muted ? 'Unmute Sound [M]' : 'Mute Sound [M]', action: 'mute', color: '#7a6246' },
    { label: 'Restart Garden',       action: 'restart', color: '#a84f3e' },
  ];
  buttons.forEach((b, i) => {
    const by = py + 76 + i * 44;
    roundRect(ctx, px + 46, by, pw - 92, 36, 8);
    ctx.fillStyle = b.color;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(b.label, px + pw * 0.5, by + 23);
    hits.push({ x: px + 46, y: by, w: pw - 92, h: 36, action: b.action });
  });
}

export function renderUI(ctx, state, audio) {
  const palette = getSeasonPalette(state);
  const hits = [];

  drawTopCalendarBar(ctx, state, palette, hits, audio);
  drawBottomToolbar(ctx, state, hits);
  drawRightSidebar(ctx, state, hits);

  if (state.screen === 'title') {
    hits.length = 0;
    drawTitleOverlay(ctx, hits);
  } else if (state.screen === 'dayEnd') {
    hits.length = 0;
    drawDayEndBanner(ctx, state, hits);
  } else if (state.screen === 'seasonEnd') {
    hits.length = 0;
    drawSeasonEndReport(ctx, state, hits);
  } else if (state.screen === 'help') {
    hits.length = 0;
    drawHelpOverlay(ctx, hits);
  } else if (state.screen === 'paused') {
    hits.length = 0;
    drawPauseOverlay(ctx, hits, audio);
  }

  return hits;
}
