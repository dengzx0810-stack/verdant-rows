// Botanical canvas art for all 5 crops across all 5 growth stages plus crisp inventory icons.

function drawSeedFurrows(ctx, cx, cy, seedColor, count = 5) {
  ctx.save();
  ctx.fillStyle = 'rgba(35, 20, 10, 0.35)';
  ctx.beginPath();
  ctx.ellipse(cx - 12, cy + 5, 11, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 12, cy + 5, 11, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  const offsets = count === 3
    ? [[-10, 4], [0, 8], [11, 3]]
    : [[-15, 4], [-7, 7], [2, 3], [10, 7], [16, 4]];
  for (const [ox, oy] of offsets) {
    ctx.fillStyle = seedColor;
    ctx.beginPath();
    ctx.ellipse(cx + ox, cy + oy, 3.1, 2.2, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(cx + ox - 0.8, cy + oy - 0.6, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSproutPair(ctx, cx, cy, leafColor, stemH = 12, leafW = 7, leafH = 4.2) {
  ctx.save();
  ctx.strokeStyle = '#3b7c32';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 8);
  ctx.quadraticCurveTo(cx - 1, cy + 8 - stemH * 0.6, cx, cy + 8 - stemH);
  ctx.stroke();

  ctx.fillStyle = leafColor;
  ctx.beginPath();
  ctx.ellipse(cx - leafW * 0.8, cy + 7 - stemH, leafW, leafH, -0.45, 0, Math.PI * 2);
  ctx.ellipse(cx + leafW * 0.8, cy + 7 - stemH, leafW, leafH, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRadish(ctx, cx, cy, stage, sway) {
  if (stage === 0) {
    drawSeedFurrows(ctx, cx, cy, '#e8a2ad', 5);
    return;
  }
  if (stage === 1) {
    drawSproutPair(ctx, cx - 10, cy + 2, '#7fd65a', 11, 6.5, 4);
    drawSproutPair(ctx, cx + 10, cy + 4, '#6bc74a', 10, 6, 3.8);
    return;
  }

  const drawRosette = (x, y, scale, withBulb, ripe) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway * 0.04);
    // Leaves
    const leaves = [-0.95, -0.45, 0, 0.45, 0.95];
    for (const ang of leaves) {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = ang === 0 ? '#5bc44d' : '#43a33f';
      ctx.beginPath();
      ctx.ellipse(0, -13 * scale, 5.2 * scale, 11 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8be374';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -3 * scale);
      ctx.lineTo(0, -18 * scale);
      ctx.stroke();
      ctx.restore();
    }
    if (withBulb) {
      const r = ripe ? 10.5 * scale : 6.2 * scale;
      const grad = ctx.createRadialGradient(-2, -1, 1, 0, 2, r + 2);
      grad.addColorStop(0, '#ff7d99');
      grad.addColorStop(0.55, '#d93259');
      grad.addColorStop(1, '#941a39');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 3, r, 0, Math.PI * 2);
      ctx.fill();
      if (ripe) {
        // Creamy ivory bottom tip
        ctx.fillStyle = '#fff0f3';
        ctx.beginPath();
        ctx.arc(0, 8.2, r * 0.48, 0.1, Math.PI - 0.1);
        ctx.fill();
        // Gloss highlight
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.ellipse(-3.2, -0.5, 2.4, 3.8, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  if (stage === 2) {
    drawRosette(cx - 11, cy + 4, 0.72, false, false);
    drawRosette(cx + 11, cy + 5, 0.75, false, false);
  } else if (stage === 3) {
    drawRosette(cx - 11, cy + 3, 0.88, true, false);
    drawRosette(cx + 12, cy + 5, 0.92, true, false);
  } else {
    drawRosette(cx - 12, cy + 2, 1.0, true, true);
    drawRosette(cx + 12, cy + 5, 1.05, true, true);
  }
}

function drawCarrot(ctx, cx, cy, stage, sway) {
  if (stage === 0) {
    drawSeedFurrows(ctx, cx, cy, '#d9984e', 5);
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = '#62bd46';
    ctx.lineWidth = 2;
    for (const ox of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.moveTo(cx + ox, cy + 9);
      ctx.quadraticCurveTo(cx + ox - 3, cy - 1, cx + ox - 6, cy - 5);
      ctx.moveTo(cx + ox, cy + 9);
      ctx.quadraticCurveTo(cx + ox + 3, cy - 2, cx + ox + 5, cy - 6);
      ctx.stroke();
    }
    return;
  }

  const drawFrondBundle = (x, y, scale, showRoot, ripe) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway * 0.05);
    const stems = [-0.7, -0.3, 0.05, 0.38, 0.72];
    for (const ang of stems) {
      ctx.save();
      ctx.rotate(ang);
      ctx.strokeStyle = '#388e3c';
      ctx.lineWidth = 2.1 * scale;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -18 * scale);
      ctx.stroke();
      ctx.fillStyle = '#5ec454';
      for (let k = 1; k <= 3; k++) {
        const fy = -5 * k * scale;
        ctx.beginPath();
        ctx.ellipse(-3.5 * scale, fy, 3.6 * scale, 1.6 * scale, -0.4, 0, Math.PI * 2);
        ctx.ellipse(3.5 * scale, fy, 3.6 * scale, 1.6 * scale, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (showRoot) {
      const grad = ctx.createLinearGradient(-7, 0, 7, 15);
      grad.addColorStop(0, '#ffa336');
      grad.addColorStop(0.55, '#ee6a1c');
      grad.addColorStop(1, '#c74510');
      ctx.fillStyle = grad;
      ctx.beginPath();
      if (ripe) {
        ctx.moveTo(-8.5 * scale, 0);
        ctx.quadraticCurveTo(0, -4.5 * scale, 8.5 * scale, 0);
        ctx.lineTo(2.4 * scale, 16 * scale);
        ctx.quadraticCurveTo(0, 18.5 * scale, -2.4 * scale, 16 * scale);
        ctx.closePath();
      } else {
        ctx.ellipse(0, 2, 5.5 * scale, 3.5 * scale, 0, 0, Math.PI * 2);
      }
      ctx.fill();
      if (ripe) {
        ctx.strokeStyle = 'rgba(130, 38, 8, 0.45)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-4.5, 4);
        ctx.lineTo(2, 4.5);
        ctx.moveTo(-2, 9);
        ctx.lineTo(3.5, 9.2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,235,175,0.55)';
        ctx.beginPath();
        ctx.ellipse(-3, 2, 1.6, 4.2, -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  if (stage === 2) {
    drawFrondBundle(cx - 11, cy + 5, 0.72, false, false);
    drawFrondBundle(cx + 11, cy + 6, 0.75, false, false);
  } else if (stage === 3) {
    drawFrondBundle(cx - 11, cy + 4, 0.88, true, false);
    drawFrondBundle(cx + 12, cy + 6, 0.9, true, false);
  } else {
    drawFrondBundle(cx - 12, cy + 1, 1.0, true, true);
    drawFrondBundle(cx + 12, cy + 2, 1.02, true, true);
  }
}

function drawWheat(ctx, cx, cy, stage, sway) {
  if (stage === 0) {
    drawSeedFurrows(ctx, cx, cy, '#e8cb6e', 5);
    return;
  }
  const stalkCount = stage === 1 ? 5 : stage === 2 ? 7 : 9;
  const height = stage === 1 ? 15 : stage === 2 ? 25 : stage === 3 ? 33 : 38;
  const ripe = stage === 4;
  const mature = stage >= 3;

  ctx.save();
  for (let i = 0; i < stalkCount; i++) {
    const t = (i / Math.max(1, stalkCount - 1)) - 0.5;
    const bx = cx + t * 38;
    const by = cy + 13 + (i % 2) * 3;
    const lean = t * 14 + sway * (stage >= 2 ? 4.5 : 1.5);
    const tipX = bx + lean;
    const tipY = by - height + Math.abs(t) * 5;

    ctx.strokeStyle = ripe ? '#c99726' : mature ? '#8bb038' : '#65b33e';
    ctx.lineWidth = stage === 1 ? 1.8 : 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + lean * 0.4, by - height * 0.55, tipX, tipY);
    ctx.stroke();

    if (mature) {
      // Grain ear composed of beaded kernels
      const earColor = ripe ? '#f2c338' : '#a8c94c';
      const hiColor = ripe ? '#fff2a6' : '#d5eb7f';
      const angle = Math.atan2(tipY - (by - height * 0.55), tipX - (bx + lean * 0.4));
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(angle + Math.PI * 0.5);
      for (let k = 0; k < 4; k++) {
        const ky = k * 3.8;
        ctx.fillStyle = earColor;
        ctx.beginPath();
        ctx.ellipse(-2.2, ky, 2.3, 3.2, -0.3, 0, Math.PI * 2);
        ctx.ellipse(2.2, ky + 1.2, 2.3, 3.2, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = hiColor;
      ctx.beginPath();
      ctx.ellipse(0, 1, 1.8, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      if (ripe) {
        // Whiskers / awns
        ctx.strokeStyle = '#ffea8c';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-1, -2);
        ctx.lineTo(-4, -9);
        ctx.moveTo(1, -2);
        ctx.lineTo(4, -9);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawBerry(ctx, cx, cy, stage, sway) {
  if (stage === 0) {
    drawSeedFurrows(ctx, cx, cy, '#9654ad', 4);
    // Tiny starter stake
    ctx.fillStyle = '#8b5d38';
    ctx.fillRect(cx - 18, cy - 4, 3, 14);
    ctx.fillRect(cx + 15, cy - 4, 3, 14);
    return;
  }

  ctx.save();
  // Mini wooden trellis frame
  ctx.strokeStyle = '#8b5d38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy + 14);
  ctx.lineTo(cx - 18, cy - 18);
  ctx.moveTo(cx + 18, cy + 14);
  ctx.lineTo(cx + 18, cy - 18);
  ctx.moveTo(cx - 21, cy - 12);
  ctx.lineTo(cx + 21, cy - 12);
  if (stage >= 2) {
    ctx.moveTo(cx - 20, cy + 1);
    ctx.lineTo(cx + 20, cy + 1);
  }
  ctx.stroke();

  if (stage === 1) {
    drawSproutPair(ctx, cx - 12, cy + 6, '#58b84f', 14, 6, 3.5);
    drawSproutPair(ctx, cx + 10, cy + 6, '#52ad49', 11, 5.5, 3.4);
    ctx.restore();
    return;
  }

  // Vine canopy clusters
  const bushR = stage === 2 ? 12 : stage === 3 ? 16 : 18;
  const nodes = [
    [-13, -6, 0.85], [0, -13, 0.95], [13, -6, 0.85],
    [-10, 4, 0.8], [10, 4, 0.8], [0, -1, 1.0],
  ];
  for (const [ox, oy, sc] of nodes) {
    ctx.fillStyle = ox < 0 ? '#2f7f42' : '#3d9950';
    ctx.beginPath();
    ctx.arc(cx + ox + sway * 0.8, cy + oy, bushR * 0.62 * sc, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bright leaf highlights
  ctx.fillStyle = '#5dc269';
  for (const [ox, oy] of [[-10, -11], [6, -15], [14, -4], [-4, -2]]) {
    ctx.beginPath();
    ctx.ellipse(cx + ox + sway, cy + oy, 5.2, 3.2, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (stage === 3) {
    // Pale pink-white blossoms
    for (const [bx, by] of [[-12, -8], [2, -14], [12, -5], [-4, 4], [9, 5]]) {
      ctx.fillStyle = '#ffeaf5';
      ctx.beginPath();
      ctx.arc(cx + bx + sway, cy + by, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd95e';
      ctx.beginPath();
      ctx.arc(cx + bx + sway, cy + by, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 4) {
    // Plump glossy violet-berry clusters
    const clusters = [[-13, -7], [1, -13], [13, -5], [-8, 5], [9, 5], [0, -1]];
    for (const [bx, by] of clusters) {
      const gx = cx + bx + sway;
      const gy = cy + by;
      ctx.fillStyle = '#6c1f87';
      ctx.beginPath();
      ctx.arc(gx - 2.4, gy + 1.5, 3.8, 0, Math.PI * 2);
      ctx.arc(gx + 2.4, gy + 1.5, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9c36bf';
      ctx.beginPath();
      ctx.arc(gx, gy - 1.5, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2b8ff';
      ctx.beginPath();
      ctx.arc(gx - 1.2, gy - 2.6, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawMelon(ctx, cx, cy, stage, sway) {
  if (stage === 0) {
    drawSeedFurrows(ctx, cx, cy, '#d9f2e6', 3);
    return;
  }
  if (stage === 1) {
    drawSproutPair(ctx, cx, cy + 4, '#4eb86e', 13, 9, 5.2);
    return;
  }

  ctx.save();
  // Broad lobed vine leaves hugging the soil
  const leafSpots = stage === 2
    ? [[-14, 5, -0.3], [14, 5, 0.3], [0, -4, 0]]
    : [[-20, 6, -0.4], [20, 6, 0.4], [-14, -8, -0.2], [14, -8, 0.2], [0, 10, 0]];
  for (const [lx, ly, rot] of leafSpots) {
    ctx.save();
    ctx.translate(cx + lx + sway * 0.5, cy + ly);
    ctx.rotate(rot);
    ctx.fillStyle = '#2d8255';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#59b583';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Curling tendril
  ctx.strokeStyle = '#6ad49a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx + 10, cy - 6);
  ctx.bezierCurveTo(cx + 22, cy - 16, cx + 26, cy - 4, cx + 19, cy - 10);
  ctx.stroke();

  if (stage === 2) {
    // Pale star blossom
    ctx.fillStyle = '#fff5b8';
    ctx.beginPath();
    ctx.arc(cx + 2, cy - 3, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const r = stage === 3 ? 10 : 16.5;
    const my = stage === 3 ? cy + 1 : cy - 1;
    // Soft shadow under melon
    ctx.fillStyle = 'rgba(15, 38, 28, 0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, my + r * 0.72, r * 0.95, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Luminous jade Moon Melon globe
    const grad = ctx.createRadialGradient(cx - r * 0.3, my - r * 0.3, 2, cx, my, r + 2);
    if (stage === 4) {
      grad.addColorStop(0, '#e3fff7');
      grad.addColorStop(0.35, '#7de3cb');
      grad.addColorStop(0.75, '#33a38d');
      grad.addColorStop(1, '#1b6359');
    } else {
      grad.addColorStop(0, '#a8e6cf');
      grad.addColorStop(0.7, '#4c9e7e');
      grad.addColorStop(1, '#29634e');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, my, r, 0, Math.PI * 2);
    ctx.fill();

    // Moon Melon stripes
    ctx.strokeStyle = stage === 4 ? 'rgba(218, 255, 245, 0.65)' : 'rgba(30, 82, 62, 0.45)';
    ctx.lineWidth = stage === 4 ? 2.1 : 1.5;
    for (const curve of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(cx, my - r + 1.5);
      ctx.quadraticCurveTo(cx + curve * r * 1.4, my, cx, my + r - 1.5);
      ctx.stroke();
    }

    // Top stem nub + crescent glint when ripe
    ctx.strokeStyle = '#3a7a4f';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, my - r + 1);
    ctx.quadraticCurveTo(cx + 3, my - r - 6, cx + 8, my - r - 5);
    ctx.stroke();

    if (stage === 4) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.38, my - r * 0.32, 4.2, 2.4, -0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCropInPlot(ctx, cropId, stage, cx, cy, tick, growthPop = 0, frostHit = false) {
  if (stage < 0) return;
  const sway = Math.sin(tick * 2.2 + cx * 0.05 + cy * 0.03);
  // Springy scale pop when freshly planted or grown overnight
  const popScale = growthPop > 0
    ? 1 + Math.sin(growthPop * Math.PI) * 0.28
    : 1;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(popScale, popScale);
  ctx.translate(-cx, -cy);

  if (cropId === 'radish') drawRadish(ctx, cx, cy, stage, sway);
  else if (cropId === 'carrot') drawCarrot(ctx, cx, cy, stage, sway);
  else if (cropId === 'wheat') drawWheat(ctx, cx, cy, stage, sway);
  else if (cropId === 'berry') drawBerry(ctx, cx, cy, stage, sway);
  else if (cropId === 'melon') drawMelon(ctx, cx, cy, stage, sway);

  // Subtle ripe golden shimmer dot so ready-to-harvest plots catch the eye immediately
  if (stage === 4) {
    const pulse = 0.55 + 0.45 * Math.sin(tick * 4.2 + cx);
    ctx.fillStyle = `rgba(255, 244, 150, ${0.45 + pulse * 0.45})`;
    ctx.beginPath();
    const sx = cx + 18;
    const sy = cy - 18 - pulse * 2;
    ctx.moveTo(sx, sy - 5);
    ctx.lineTo(sx + 1.8, sy - 1.8);
    ctx.lineTo(sx + 5, sy);
    ctx.lineTo(sx + 1.8, sy + 1.8);
    ctx.lineTo(sx, sy + 5);
    ctx.lineTo(sx - 1.8, sy + 1.8);
    ctx.lineTo(sx - 5, sy);
    ctx.lineTo(sx - 1.8, sy - 1.8);
    ctx.closePath();
    ctx.fill();
  }

  // Frost riming overlay if nipped by winter frost
  if (frostHit) {
    ctx.strokeStyle = 'rgba(185, 238, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCropIcon(ctx, cropId, x, y, radius = 10) {
  ctx.save();
  ctx.translate(x, y);
  const s = radius / 10;
  ctx.scale(s, s);
  if (cropId === 'radish') {
    ctx.fillStyle = '#48a842';
    ctx.beginPath();
    ctx.ellipse(-3, -7, 3, 5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(3, -7, 3, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#df375e';
    ctx.beginPath();
    ctx.arc(0, 1, 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0f3';
    ctx.beginPath();
    ctx.arc(0, 5, 3.2, 0, Math.PI);
    ctx.fill();
  } else if (cropId === 'carrot') {
    ctx.fillStyle = '#47a347';
    ctx.beginPath();
    ctx.ellipse(-2.5, -7.5, 2.4, 4.5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(2.5, -7.5, 2.4, 4.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f27424';
    ctx.beginPath();
    ctx.moveTo(-5.8, -4);
    ctx.lineTo(5.8, -4);
    ctx.lineTo(1.2, 9);
    ctx.lineTo(-1.2, 9);
    ctx.closePath();
    ctx.fill();
  } else if (cropId === 'wheat') {
    ctx.strokeStyle = '#c49222';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.lineTo(0, -6);
    ctx.stroke();
    ctx.fillStyle = '#f2c43a';
    for (let k = -5; k <= 3; k += 3.2) {
      ctx.beginPath();
      ctx.ellipse(-2.6, k, 2.2, 3, -0.35, 0, Math.PI * 2);
      ctx.ellipse(2.6, k + 1, 2.2, 3, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'berry') {
    ctx.fillStyle = '#3b944d';
    ctx.beginPath();
    ctx.ellipse(0, -7, 5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    const pts = [[-3.5, -1], [3.5, -1], [0, -3], [-2.5, 4], [2.5, 4], [0, 2]];
    for (const [px, py] of pts) {
      ctx.fillStyle = '#8b2fa8';
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e7a8ff';
      ctx.beginPath();
      ctx.arc(px - 1, py - 1, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'melon') {
    const grad = ctx.createRadialGradient(-3, -3, 1, 0, 0, 9);
    grad.addColorStop(0, '#dffff5');
    grad.addColorStop(0.5, '#58c9b1');
    grad.addColorStop(1, '#216e60');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 1, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,255,245,0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.quadraticCurveTo(-5, 1, 0, 9);
    ctx.moveTo(0, -7);
    ctx.quadraticCurveTo(5, 1, 0, 9);
    ctx.stroke();
  }
  ctx.restore();
}
