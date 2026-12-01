// World renderer: seasonal garden backdrop, greenhouse, tree, fence, raised beds, crops, gardener, and weather.

import {
  BED_H,
  BED_W,
  BEDS,
  BOTTOM_BAR_H,
  DAY_END_MIN,
  DAY_START_MIN,
  GARDEN_W,
  getPlotRect,
  HEIGHT,
  PATH_CENTER_X,
  PATH_CENTER_Y,
  TOP_BAR_H,
} from './config.js';
import { drawCropInPlot } from './crops.js';
import { getPlotStage, getSeasonName, getSeasonPalette } from './state.js';

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function soilColor(moisture, fertility, seasonName) {
  const m = Math.max(0, Math.min(1, moisture / 100));
  const f = Math.max(0, Math.min(1, fertility / 100));
  // Dry/depleted = warm dusty tan; wet/fertile = deep rich espresso loam.
  let r = lerp(164, 82, m) - f * 18;
  let g = lerp(124, 56, m) - f * 12;
  let b = lerp(84, 38, m) - f * 10;
  if (seasonName === 'Autumn') {
    r += 10;
    g += 2;
  } else if (seasonName === 'Winter') {
    r += 4;
    g += 8;
    b += 14;
  }
  return `rgb(${Math.round(Math.max(38, r))}, ${Math.round(Math.max(26, g))}, ${Math.round(Math.max(18, b))})`;
}

function drawLawnAndPaths(ctx, state, palette) {
  const gardenH = HEIGHT - TOP_BAR_H - BOTTOM_BAR_H;
  const lawnGrad = ctx.createLinearGradient(0, TOP_BAR_H, 0, TOP_BAR_H + gardenH);
  lawnGrad.addColorStop(0, palette.grassLight);
  lawnGrad.addColorStop(0.55, palette.grassBase);
  lawnGrad.addColorStop(1, palette.grassDark);
  ctx.fillStyle = lawnGrad;
  ctx.fillRect(0, TOP_BAR_H, GARDEN_W, gardenH);

  // Subtle sunlit patches on the grass
  ctx.fillStyle = 'rgba(255, 255, 225, 0.08)';
  ctx.beginPath();
  ctx.ellipse(270, 380, 210, 120, -0.2, 0, Math.PI * 2);
  ctx.ellipse(680, 330, 190, 110, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Gravel walkway base (cross path between the 4 raised beds)
  ctx.fillStyle = palette.pathGrout;
  roundRectPath(ctx, PATH_CENTER_X - 34, 152, 68, 492, 16);
  ctx.fill();
  roundRectPath(ctx, 48, PATH_CENTER_Y - 26, 844, 52, 16);
  ctx.fill();

  // Individual warm flagstones along vertical & horizontal paths
  ctx.fillStyle = palette.pathStone;
  for (let py = 166; py <= 622; py += 36) {
    const wobble = Math.sin(py * 0.2) * 3;
    roundRectPath(ctx, PATH_CENTER_X - 24 + wobble, py, 48, 24, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  for (let px = 66; px <= 834; px += 46) {
    if (Math.abs(px + 18 - PATH_CENTER_X) < 36) continue;
    const wobble = Math.cos(px * 0.15) * 2.5;
    roundRectPath(ctx, px, PATH_CENTER_Y - 17 + wobble, 34, 34, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Grass tufts
  ctx.strokeStyle = palette.grassDark;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (const t of state.ambient.grassTufts) {
    // Skip tufts inside beds or paths
    if (Math.abs(t.x - PATH_CENTER_X) < 40 || Math.abs(t.y - PATH_CENTER_Y) < 32) continue;
    let inBed = false;
    for (const b of BEDS) {
      if (t.x > b.x - 6 && t.x < b.x + BED_W + 6 && t.y > b.y - 6 && t.y < b.y + BED_H + 6) {
        inBed = true;
        break;
      }
    }
    if (inBed) continue;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + t.lean - 2, t.y - t.h);
    ctx.moveTo(t.x + 3, t.y);
    ctx.lineTo(t.x + 3 + t.lean + 2, t.y - t.h * 0.85);
    ctx.stroke();
  }
}

function drawFenceAndBarrel(ctx, palette) {
  const fenceY = 148;
  // Soft shadow under fence
  ctx.fillStyle = 'rgba(20, 35, 18, 0.22)';
  ctx.fillRect(205, fenceY + 6, 590, 9);

  // Horizontal wooden rails (leaving an archway gap over central path)
  const segments = [
    [206, PATH_CENTER_X - 42],
    [PATH_CENTER_X + 42, 795],
  ];
  for (const [x1, x2] of segments) {
    ctx.fillStyle = palette.fenceWood;
    ctx.fillRect(x1, fenceY - 22, x2 - x1, 7);
    ctx.fillRect(x1, fenceY - 9, x2 - x1, 7);
    ctx.fillStyle = palette.fenceDark;
    ctx.fillRect(x1, fenceY - 16, x2 - x1, 2);
    ctx.fillRect(x1, fenceY - 3, x2 - x1, 2);

    for (let px = x1; px <= x2; px += 46) {
      ctx.fillStyle = palette.fenceWood;
      roundRectPath(ctx, px - 5, fenceY - 32, 10, 42, 3);
      ctx.fill();
      ctx.strokeStyle = palette.fenceDark;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // Gate posts flanking the central stone path
  for (const gx of [PATH_CENTER_X - 42, PATH_CENTER_X + 42]) {
    ctx.fillStyle = palette.fenceWood;
    roundRectPath(ctx, gx - 7, fenceY - 40, 14, 52, 4);
    ctx.fill();
    ctx.strokeStyle = palette.fenceDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Little wooden finial cap
    ctx.fillStyle = '#e5cf9e';
    ctx.beginPath();
    ctx.arc(gx, fenceY - 42, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rainwater barrel beside the greenhouse
  const bx = 232;
  const by = 136;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(bx, by + 18, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const bGrad = ctx.createLinearGradient(bx - 16, by, bx + 16, by);
  bGrad.addColorStop(0, '#6e4526');
  bGrad.addColorStop(0.5, '#9b673c');
  bGrad.addColorStop(1, '#5d381d');
  ctx.fillStyle = bGrad;
  roundRectPath(ctx, bx - 15, by - 16, 30, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#3b3c42';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(bx - 15, by - 6);
  ctx.lineTo(bx + 15, by - 6);
  ctx.moveTo(bx - 15, by + 8);
  ctx.lineTo(bx + 15, by + 8);
  ctx.stroke();
  // Blue water top inside barrel
  ctx.fillStyle = '#4ba8e6';
  ctx.beginPath();
  ctx.ellipse(bx, by - 14, 12, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(bx - 4, by - 15, 4, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGreenhouseCorner(ctx, palette) {
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(18, 35, 22, 0.25)';
  roundRectPath(ctx, 18, 148, 188, 22, 10);
  ctx.fill();

  // Brick/stone dwarf wall base
  ctx.fillStyle = '#c49674';
  roundRectPath(ctx, 14, 134, 188, 28, 4);
  ctx.fill();
  ctx.strokeStyle = '#7e583d';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Glass walls
  const glassGrad = ctx.createLinearGradient(14, 72, 198, 136);
  glassGrad.addColorStop(0, 'rgba(218, 246, 255, 0.72)');
  glassGrad.addColorStop(0.55, 'rgba(176, 228, 232, 0.56)');
  glassGrad.addColorStop(1, 'rgba(142, 206, 202, 0.65)');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(14, 136);
  ctx.lineTo(14, 78);
  ctx.lineTo(108, 66);
  ctx.lineTo(202, 82);
  ctx.lineTo(202, 136);
  ctx.closePath();
  ctx.fill();

  // Potted seedlings visible inside greenhouse
  for (let i = 0; i < 4; i++) {
    const px = 36 + i * 42;
    ctx.fillStyle = '#b95f38';
    ctx.fillRect(px - 7, 122, 14, 11);
    ctx.fillStyle = '#48a84f';
    ctx.beginPath();
    ctx.arc(px, 117, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ad673';
    ctx.beginPath();
    ctx.arc(px - 4, 115, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Diagonal sunlight glare streaks on glass
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.moveTo(42, 76);
  ctx.lineTo(66, 73);
  ctx.lineTo(36, 134);
  ctx.lineTo(18, 134);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(126, 70);
  ctx.lineTo(148, 74);
  ctx.lineTo(118, 134);
  ctx.lineTo(100, 134);
  ctx.closePath();
  ctx.fill();

  // White/cream wooden mullions & roof rafters
  ctx.strokeStyle = '#f2ede0';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(14, 136);
  ctx.lineTo(14, 78);
  ctx.lineTo(108, 66);
  ctx.lineTo(202, 82);
  ctx.lineTo(202, 136);
  ctx.moveTo(14, 136);
  ctx.lineTo(202, 136);
  ctx.moveTo(14, 104);
  ctx.lineTo(202, 104);
  for (const mx of [58, 108, 156]) {
    ctx.moveTo(mx, mx === 108 ? 66 : 74);
    ctx.lineTo(mx, 136);
  }
  ctx.stroke();

  // Subtle roof outline
  ctx.strokeStyle = palette.fenceDark;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawGardenTree(ctx, palette, tick) {
  const tx = 865;
  const ty = 158;
  const sway = Math.sin(tick * 1.4) * 2.2;

  ctx.save();
  // Dappled canopy shadow on lawn
  ctx.fillStyle = 'rgba(18, 36, 18, 0.24)';
  ctx.beginPath();
  ctx.ellipse(tx - 10, ty + 14, 62, 20, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Warm wooden trunk
  const trunkGrad = ctx.createLinearGradient(tx - 12, ty, tx + 12, ty);
  trunkGrad.addColorStop(0, '#5a3a22');
  trunkGrad.addColorStop(0.55, '#855834');
  trunkGrad.addColorStop(1, '#4c2e19');
  ctx.fillStyle = trunkGrad;
  ctx.beginPath();
  ctx.moveTo(tx - 13, ty + 12);
  ctx.quadraticCurveTo(tx - 9, ty - 16, tx - 10, ty - 42);
  ctx.lineTo(tx + 10, ty - 42);
  ctx.quadraticCurveTo(tx + 10, ty - 14, tx + 16, ty + 12);
  ctx.closePath();
  ctx.fill();

  // Layered leafy canopy puffs
  const backPuffs = [
    [tx - 38 + sway, ty - 48, 34],
    [tx + 34 + sway, ty - 46, 32],
    [tx + sway, ty - 74, 40],
  ];
  ctx.fillStyle = palette.treeLeaf1;
  for (const [cx, cy, r] of backPuffs) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const frontPuffs = [
    [tx - 24 + sway * 1.1, ty - 60, 28],
    [tx + 22 + sway * 1.1, ty - 58, 27],
    [tx + sway * 1.2, ty - 44, 31],
  ];
  ctx.fillStyle = palette.treeLeaf2;
  for (const [cx, cy, r] of frontPuffs) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Seasonal accents (blossoms / sun-tips / autumn gold / snow caps)
  ctx.fillStyle = palette.treeAccent;
  const accents = [
    [-32, -58, 6], [-10, -76, 7], [18, -68, 6.5],
    [34, -48, 5.5], [-16, -42, 5.5], [10, -44, 6],
  ];
  for (const [ox, oy, r] of accents) {
    ctx.beginPath();
    ctx.arc(tx + ox + sway * 1.2, ty + oy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBorderFlowers(ctx, state, palette) {
  for (const fl of state.ambient.borderFlowers) {
    const sway = Math.sin(state.clockTick * 2.1 + fl.phase) * 1.5;
    const col = palette.flowerColors[fl.colorIdx % palette.flowerColors.length];
    ctx.strokeStyle = '#387d36';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fl.x, fl.y + 6);
    ctx.lineTo(fl.x + sway, fl.y);
    ctx.stroke();

    ctx.fillStyle = col;
    for (let k = 0; k < 5; k++) {
      const a = (Math.PI * 2 * k) / 5 + fl.phase * 0.2;
      ctx.beginPath();
      ctx.arc(fl.x + sway + Math.cos(a) * fl.size * 0.52, fl.y + Math.sin(a) * fl.size * 0.52, fl.size * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd84d';
    ctx.beginPath();
    ctx.arc(fl.x + sway, fl.y, fl.size * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRaisedBeds(ctx, state, palette) {
  const seasonName = getSeasonName(state);

  for (const bed of BEDS) {
    // Ground drop shadow
    ctx.fillStyle = 'rgba(18, 30, 16, 0.32)';
    roundRectPath(ctx, bed.x + 5, bed.y + 8, BED_W, BED_H, 10);
    ctx.fill();

    // Raised timber outer frame
    const frameGrad = ctx.createLinearGradient(bed.x, bed.y, bed.x, bed.y + BED_H);
    frameGrad.addColorStop(0, palette.bedTimber);
    frameGrad.addColorStop(1, palette.bedTimberDark);
    ctx.fillStyle = frameGrad;
    roundRectPath(ctx, bed.x, bed.y, BED_W, BED_H, 9);
    ctx.fill();

    // Inner recessed soil box
    ctx.fillStyle = '#3d2514';
    roundRectPath(ctx, bed.x + 8, bed.y + 8, BED_W - 16, BED_H - 16, 5);
    ctx.fill();

    // Subtle timber highlight edge & corner posts
    ctx.strokeStyle = 'rgba(255, 232, 195, 0.34)';
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, bed.x + 1.5, bed.y + 1.5, BED_W - 3, BED_H - 3, 8);
    ctx.stroke();

    ctx.fillStyle = palette.bedTimberDark;
    const corners = [
      [bed.x - 1, bed.y - 1],
      [bed.x + BED_W - 11, bed.y - 1],
      [bed.x - 1, bed.y + BED_H - 11],
      [bed.x + BED_W - 11, bed.y + BED_H - 11],
    ];
    for (const [cx, cy] of corners) {
      roundRectPath(ctx, cx, cy, 12, 12, 3);
      ctx.fill();
    }
  }

  // Draw all 32 plots inside the beds
  for (const plot of state.plots) {
    const r = getPlotRect(plot);
    const hovered = plot.id === state.hoveredPlotId;
    const selected = plot.id === state.selectedPlotId;

    // Soil tile coloured by moisture & fertility
    ctx.fillStyle = soilColor(plot.moisture, plot.fertility, seasonName);
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 5);
    ctx.fill();

    // Subtle tilled soil furrow lines
    ctx.strokeStyle = 'rgba(32, 18, 8, 0.22)';
    ctx.lineWidth = 1.2;
    for (let fy = r.y + 16; fy < r.y + r.h - 10; fy += 16) {
      ctx.beginPath();
      ctx.moveTo(r.x + 7, fy);
      ctx.lineTo(r.x + r.w - 7, fy);
      ctx.stroke();
    }

    // Moisture sheen on wet soil (>= 55)
    if (plot.moisture >= 55) {
      const alpha = ((plot.moisture - 50) / 50) * 0.28;
      const sheen = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
      sheen.addColorStop(0, `rgba(145, 215, 255, ${alpha})`);
      sheen.addColorStop(0.5, 'rgba(145, 215, 255, 0)');
      sheen.addColorStop(1, `rgba(145, 215, 255, ${alpha * 0.7})`);
      ctx.fillStyle = sheen;
      roundRectPath(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 4);
      ctx.fill();
    }

    // Dry crack hint when moisture < 25
    if (plot.moisture < 25) {
      ctx.strokeStyle = 'rgba(225, 192, 145, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(r.x + 14, r.y + 14);
      ctx.lineTo(r.x + 23, r.y + 22);
      ctx.lineTo(r.x + 18, r.y + 30);
      ctx.stroke();
    }

    // Watering splash ring animation
    if (plot.waterAnim > 0) {
      const p = 1 - plot.waterAnim;
      ctx.strokeStyle = `rgba(140, 222, 255, ${plot.waterAnim * 0.85})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(r.cx, r.cy + 4, 10 + p * 26, 6 + p * 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crop art
    const stage = getPlotStage(plot);
    if (stage >= 0) {
      drawCropInPlot(ctx, plot.cropId, stage, r.cx, r.cy - 2, state.clockTick, plot.growthPop, plot.frostHit);
    }

    // Highlight border for hovered / selected plot
    if (hovered || selected) {
      ctx.strokeStyle = hovered ? '#fff185' : 'rgba(255, 240, 150, 0.72)';
      ctx.lineWidth = hovered ? 2.8 : 1.8;
      roundRectPath(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 5);
      ctx.stroke();

      // Labelled compact moisture (W) and fertility (F) bars on hovered/selected plot
      const barW = r.w - 20;
      const bx = r.x + 15;
      const byM = r.y + r.h - 15;
      const byF = r.y + r.h - 8;
      ctx.fillStyle = 'rgba(15, 18, 22, 0.78)';
      roundRectPath(ctx, r.x + 3, byM - 2, r.w - 6, 15, 3);
      ctx.fill();

      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#8ad8ff';
      ctx.fillText('W', r.x + 5, byM + 5);
      ctx.fillStyle = '#9cf089';
      ctx.fillText('F', r.x + 6, byF + 5);

      // Bar tracks
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(bx, byM, barW, 4);
      ctx.fillRect(bx, byF, barW, 4);

      // Moisture bar
      ctx.fillStyle = plot.moisture < 25 ? '#f06e54' : '#4db8ff';
      ctx.fillRect(bx, byM, (barW * plot.moisture) / 100, 4);
      // Fertility bar
      ctx.fillStyle = plot.fertility < 30 ? '#e3a542' : '#7ae064';
      ctx.fillRect(bx, byF, (barW * plot.fertility) / 100, 4);
    } else if (plot.moisture < 25 && plot.cropId) {
      // Tiny thirst droplet alert on dry planted plots
      ctx.fillStyle = '#ff9866';
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 9, r.y + 6);
      ctx.quadraticCurveTo(r.x + r.w - 4, r.y + 13, r.x + r.w - 9, r.y + 16);
      ctx.quadraticCurveTo(r.x + r.w - 14, r.y + 13, r.x + r.w - 9, r.y + 6);
      ctx.fill();
    }
  }
}

function drawToolInHand(ctx, state, toolId, actionAnim) {
  ctx.save();
  // Hand origin is at (10, -14) in facing-flipped local coordinates
  ctx.translate(11, -13);

  if (toolId === 'water') {
    // Blue watering can with handle, spout, and brass rose; tilts forward when pouring
    const pouring = actionAnim > 0 && state.gardener.actionKind === 'water';
    const tilt = pouring ? 0.5 + Math.sin(actionAnim * Math.PI) * 0.18 : 0.08;
    ctx.rotate(tilt);

    // Curved handle
    ctx.strokeStyle = '#145594';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-5, -4, 8.5, Math.PI * 0.72, Math.PI * 2.08);
    ctx.stroke();

    // Long angled spout
    ctx.strokeStyle = '#2d90e6';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(9, 3);
    ctx.lineTo(25, -8);
    ctx.stroke();

    // Brass sprinkler rose at tip of spout
    ctx.fillStyle = '#f5ca47';
    ctx.beginPath();
    ctx.ellipse(26.5, -9, 3.6, 5.8, -0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#946812';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Arcing sparkling water streams directly from the brass rose when pouring
    if (pouring) {
      ctx.save();
      ctx.rotate(-tilt);
      const sx = 24;
      const sy = 5;
      const streamColors = ['rgba(150, 228, 255, 0.92)', 'rgba(72, 180, 255, 0.88)', 'rgba(205, 244, 255, 0.9)'];
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = streamColors[i];
        ctx.lineWidth = 2.1 - i * 0.25;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -(state.clockTick * 42 + i * 5);
        ctx.beginPath();
        ctx.moveTo(sx + i * 1.8, sy - 2 + i * 2);
        ctx.quadraticCurveTo(sx + 16 + i * 4, sy + 2 + i * 2, sx + 24 + i * 6, sy + 22 + i * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Watering can body (vibrant sky-blue gradient so it stands out unmistakably)
    const canGrad = ctx.createLinearGradient(-9, -8, 12, 12);
    canGrad.addColorStop(0, '#72cdff');
    canGrad.addColorStop(0.5, '#2b8ae0');
    canGrad.addColorStop(1, '#154e8a');
    ctx.fillStyle = canGrad;
    roundRectPath(ctx, -10, -6, 21, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#0e3763';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Gloss highlight stripe
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(-5.5, -2.5, 4, 11);

    // Top opening rim
    ctx.fillStyle = '#9be0ff';
    ctx.beginPath();
    ctx.ellipse(0.5, -6, 7.5, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (toolId === 'plant') {
    const tilt = actionAnim > 0 ? 0.55 : 0.1;
    ctx.rotate(tilt);
    // Burlap seed pouch
    ctx.fillStyle = '#d4a96a';
    ctx.beginPath();
    ctx.ellipse(4, 2, 8.5, 10, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a5429';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Tied green ribbon & pouch collar
    ctx.fillStyle = '#48a64c';
    ctx.fillRect(-2, -7, 12, 3.5);
    ctx.fillStyle = '#e8c48b';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(-3, -12);
    ctx.lineTo(11, -12);
    ctx.lineTo(8, -7);
    ctx.closePath();
    ctx.fill();
    // Small leaf emblem on pouch
    ctx.fillStyle = '#3d8f40';
    ctx.beginPath();
    ctx.ellipse(4, 3, 4, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (toolId === 'harvest') {
    const bob = actionAnim > 0 ? -4 : 0;
    ctx.translate(2, bob);
    // Arched basket handle
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(6, -2, 9, Math.PI, 0);
    ctx.stroke();
    // Peeking veggies in basket when harvesting / filled
    if (state.gardener.basketFull > 0.1 || actionAnim > 0) {
      ctx.fillStyle = '#e54d6d';
      ctx.beginPath();
      ctx.arc(2, -1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f27829';
      ctx.beginPath();
      ctx.arc(8, -2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5ec9b0';
      ctx.beginPath();
      ctx.arc(12, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Woven wicker basket body
    ctx.fillStyle = '#cf9854';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(16, 0);
    ctx.lineTo(13, 11);
    ctx.lineTo(-1, 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#754b20';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(14, 5);
    ctx.stroke();
  } else {
    // Hoe / Compost fork
    const swing = actionAnim > 0 ? 0.65 : -0.15;
    ctx.rotate(swing);
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 14);
    ctx.lineTo(14, -14);
    ctx.stroke();
    // Steel hoe blade
    ctx.fillStyle = '#a3b3bf';
    ctx.beginPath();
    ctx.moveTo(11, -13);
    ctx.lineTo(22, -8);
    ctx.lineTo(18, -2);
    ctx.lineTo(10, -9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#53626e';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawGardener(ctx, state, palette) {
  const g = state.gardener;
  const bob = g.moving ? Math.abs(Math.sin(g.walkPhase)) * 4.5 : Math.sin(state.clockTick * 2.4) * 1.1;
  const legSwing = g.moving ? Math.sin(g.walkPhase) * 5.5 : 0;

  ctx.save();
  ctx.translate(g.x, g.y);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(18, 30, 16, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 7, 19, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(g.facing * 1.12, 1.12);
  ctx.translate(0, -bob);

  // Boots
  ctx.fillStyle = '#5c3822';
  roundRectPath(ctx, -8 + legSwing * 0.5, -5, 7, 10, 3);
  ctx.fill();
  roundRectPath(ctx, 1 - legSwing * 0.5, -5, 7, 10, 3);
  ctx.fill();

  // Cream blouse sleeves & torso
  ctx.fillStyle = '#faf0d7';
  roundRectPath(ctx, -11, -26, 22, 18, 6);
  ctx.fill();

  // Denim / sage overalls
  ctx.fillStyle = '#3b6a82';
  roundRectPath(ctx, -10, -18, 20, 15, 5);
  ctx.fill();
  ctx.fillRect(-7, -25, 4, 9);
  ctx.fillRect(3, -25, 4, 9);
  // Brass overall buttons
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(-5, -18, 1.5, 0, Math.PI * 2);
  ctx.arc(5, -18, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Back arm
  ctx.strokeStyle = '#faf0d7';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -21);
  ctx.lineTo(-13, -12);
  ctx.stroke();

  // Head & warm hair braid
  ctx.fillStyle = '#734224';
  ctx.beginPath();
  ctx.arc(-9, -28, 5, 0, Math.PI * 2);
  ctx.arc(-11, -22, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f5c7a3';
  ctx.beginPath();
  ctx.arc(0, -33, 10.5, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheek & bright eyes
  ctx.fillStyle = '#2d231c';
  ctx.beginPath();
  ctx.arc(4.2, -33.5, 1.6, 0, Math.PI * 2);
  ctx.arc(-1.2, -33.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232, 118, 118, 0.5)';
  ctx.beginPath();
  ctx.ellipse(6.5, -30.5, 2.4, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8c4b3a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(2.5, -30.5, 2.5, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Wide woven straw sun-hat
  ctx.fillStyle = '#e8c46b';
  ctx.beginPath();
  ctx.ellipse(0, -40, 18.5, 5.8, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a87d2e';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = '#f0d07e';
  ctx.beginPath();
  ctx.arc(0, -41, 10.5, Math.PI, 0);
  ctx.fill();
  // Hat ribbon in season accent color
  ctx.fillStyle = palette.headerAccent;
  ctx.fillRect(-10, -43, 20, 3.5);

  // Front arm holding tool
  ctx.strokeStyle = '#faf0d7';
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(6, -21);
  ctx.lineTo(12, -13);
  ctx.stroke();
  ctx.fillStyle = '#f5c7a3';
  ctx.beginPath();
  ctx.arc(12, -13, 3.2, 0, Math.PI * 2);
  ctx.fill();

  drawToolInHand(ctx, state, state.selectedTool, g.actionAnim);
  ctx.restore();
}

function drawParticlesAndEffects(ctx, state, palette) {
  // Seasonal drifting petals / pollen / autumn leaves / snow
  for (const f of state.ambient.floaters) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    if (palette.ambientKind === 'petals') {
      ctx.fillStyle = 'rgba(255, 205, 224, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size, f.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (palette.ambientKind === 'leaves') {
      ctx.fillStyle = f.size > 3.8 ? '#e36a2c' : '#f2b838';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size * 1.3, f.size * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (palette.ambientKind === 'snow') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.arc(0, 0, f.size * 0.72, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255, 248, 190, 0.65)';
      ctx.beginPath();
      ctx.arc(0, 0, f.size * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Fluttering butterflies in Spring & Summer
  if (palette.butterflies) {
    for (const b of state.ambient.butterflies) {
      const flap = Math.abs(Math.sin(b.wingPhase));
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle + Math.PI * 0.5);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.ellipse(-4.5 * flap, -1, 4.8 * flap + 1, 3.6, -0.3, 0, Math.PI * 2);
      ctx.ellipse(4.5 * flap, -1, 4.8 * flap + 1, 3.6, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3d2a22';
      ctx.fillRect(-0.8, -3.5, 1.6, 7);
      ctx.restore();
    }
  }

  // Action particles (water droplets, harvest sparkles, soil puffs)
  for (const p of state.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    if (p.kind === 'droplet') {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 0.72, p.size * 1.15, Math.atan2(p.vy, p.vx) - Math.PI * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(p.x - 0.8, p.y - 0.8, p.size * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'sparkle') {
      const s = p.size * (0.6 + alpha * 0.6);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - s);
      ctx.lineTo(p.x + s * 0.35, p.y - s * 0.35);
      ctx.lineTo(p.x + s, p.y);
      ctx.lineTo(p.x + s * 0.35, p.y + s * 0.35);
      ctx.lineTo(p.x, p.y + s);
      ctx.lineTo(p.x - s * 0.35, p.y + s * 0.35);
      ctx.lineTo(p.x - s, p.y);
      ctx.lineTo(p.x - s * 0.35, p.y - s * 0.35);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Weather overlays (Sunny sunbeams, Rain streaks + ground splashes, Heatwave shimmer, Frost crystals)
  if (state.weather === 'Sunny') {
    ctx.save();
    const beamGrad = ctx.createLinearGradient(0, TOP_BAR_H, 420, 440);
    beamGrad.addColorStop(0, 'rgba(255, 245, 190, 0.13)');
    beamGrad.addColorStop(1, 'rgba(255, 245, 190, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, TOP_BAR_H);
    ctx.lineTo(260, TOP_BAR_H);
    ctx.lineTo(540, HEIGHT - BOTTOM_BAR_H);
    ctx.lineTo(140, HEIGHT - BOTTOM_BAR_H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (state.weather === 'Rain') {
    ctx.save();
    ctx.strokeStyle = 'rgba(185, 228, 255, 0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 64; i++) {
      const rx = ((i * 83 + state.clockTick * 230) % (GARDEN_W + 60)) - 30;
      const ry = TOP_BAR_H + ((i * 57 + state.clockTick * 520) % (HEIGHT - TOP_BAR_H - BOTTOM_BAR_H));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 18);
      ctx.stroke();
    }
    // Raindrop splash rings on flagstones & beds
    ctx.strokeStyle = 'rgba(200, 236, 255, 0.42)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 12; i++) {
      const phase = (state.clockTick * 2.2 + i * 0.37) % 1;
      const sx = 65 + ((i * 79) % (GARDEN_W - 130));
      const sy = 175 + ((i * 113) % 430);
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3 + phase * 10, 1.5 + phase * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (state.weather === 'Heatwave') {
    ctx.fillStyle = 'rgba(255, 165, 65, 0.11)';
    ctx.fillRect(0, TOP_BAR_H, GARDEN_W, HEIGHT - TOP_BAR_H - BOTTOM_BAR_H);
  } else if (state.weather === 'Frost') {
    const frostGrad = ctx.createRadialGradient(GARDEN_W * 0.5, 360, 220, GARDEN_W * 0.5, 360, 540);
    frostGrad.addColorStop(0, 'rgba(200, 238, 255, 0)');
    frostGrad.addColorStop(1, 'rgba(185, 230, 255, 0.26)');
    ctx.fillStyle = frostGrad;
    ctx.fillRect(0, TOP_BAR_H, GARDEN_W, HEIGHT - TOP_BAR_H - BOTTOM_BAR_H);
  }

  // Smooth daylight tint (warm dawn -> crisp midday -> golden dusk)
  const dayT = (state.timeMinutes - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN);
  if (dayT > 0.68) {
    const dusk = Math.min(1, (dayT - 0.68) / 0.32);
    ctx.fillStyle = `rgba(38, 28, 72, ${dusk * 0.26})`;
    ctx.fillRect(0, TOP_BAR_H, GARDEN_W, HEIGHT - TOP_BAR_H - BOTTOM_BAR_H);
  } else if (dayT < 0.12) {
    const dawn = 1 - dayT / 0.12;
    ctx.fillStyle = `rgba(255, 206, 145, ${dawn * 0.12})`;
    ctx.fillRect(0, TOP_BAR_H, GARDEN_W, HEIGHT - TOP_BAR_H - BOTTOM_BAR_H);
  }
  ctx.fillStyle = palette.skyTint;
  ctx.fillRect(0, TOP_BAR_H, GARDEN_W, HEIGHT - TOP_BAR_H - BOTTOM_BAR_H);

  // Floating feedback text ("+1 Moon Melon", "+45 Water", etc.)
  for (const ft of state.floatingTexts) {
    const alpha = Math.max(0, Math.min(1, ft.life / (ft.maxLife * 0.45)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(26, 20, 14, 0.85)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

export function renderGardenWorld(ctx, state) {
  const palette = getSeasonPalette(state);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, TOP_BAR_H, GARDEN_W, HEIGHT - TOP_BAR_H - BOTTOM_BAR_H);
  ctx.clip();

  drawLawnAndPaths(ctx, state, palette);
  drawFenceAndBarrel(ctx, palette);
  drawGreenhouseCorner(ctx, palette);
  drawBorderFlowers(ctx, state, palette);
  drawRaisedBeds(ctx, state, palette);
  drawGardener(ctx, state, palette);
  drawGardenTree(ctx, palette, state.clockTick);
  drawParticlesAndEffects(ctx, state, palette);

  ctx.restore();
}
