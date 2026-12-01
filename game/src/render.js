// Everything the player sees, painted on one canvas from the garden state.
// No game rule lives here: it only reads the garden and draws it, so the same
// state always paints the same frame.

import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, FIELD, GRID, HINTBAR, PALETTE, PANEL,
  SEASONS, SEASON_COLORS, SEASON_GOAL, SHELF, TOOLS, TOPBAR,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_SUMMARY = 'summary';

const TAU = Math.PI * 2;

/** Rounded rectangle path helper (works in every browser). */
function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = '600', align = 'left') {
  ctx.font = `${weight} ${size}px ${'Trebuchet MS, "Segoe UI", system-ui, sans-serif'}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** A crop at its growth stage, rooted at (cx, baseY). Size scales with the stage. */
function drawPlant(ctx, cropId, stage, cx, baseY, time, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -baseY);
  const crop = CROPS[cropId];
  if (stage === 0) {
    ctx.fillStyle = '#5d3d22';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 6, 3.5, 0, TAU);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    leaf(ctx, cx - 4, baseY - 8, 22, -0.7, crop.leaf);
    leaf(ctx, cx + 4, baseY - 8, 22, 0.7, crop.leaf);
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 12);
    ctx.stroke();
    return;
  }
  if (stage === 2) {
    leaf(ctx, cx - 16, baseY - 12, 30, -0.9, crop.leaf);
    leaf(ctx, cx + 16, baseY - 12, 30, 0.9, crop.leaf);
    leaf(ctx, cx, baseY - 18, 34, -Math.PI / 2, crop.leaf);
    leaf(ctx, cx - 8, baseY - 6, 26, -2.4, crop.leaf);
    leaf(ctx, cx + 8, baseY - 6, 26, 2.4, crop.leaf);
    return;
  }
  // Mature: a full plant with its fruit showing, plus a gentle sparkle.
  if (cropId === 'radish') {
    leaf(ctx, cx - 14, baseY - 22, 34, -0.8, crop.leaf);
    leaf(ctx, cx + 14, baseY - 22, 34, 0.8, crop.leaf);
    leaf(ctx, cx, baseY - 30, 38, -Math.PI / 2, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (const dx of [-12, 10]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 4, 11, 0, TAU);
      ctx.fill();
    }
  } else if (cropId === 'carrot') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 8);
      ctx.lineTo(cx + Math.sin(a) * 26, baseY - 34 - Math.cos(a) * 6);
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 2, 13, 8, 0, 0, TAU);
    ctx.fill();
  } else if (cropId === 'tomato') {
    leaf(ctx, cx - 18, baseY - 14, 34, -0.9, crop.leaf);
    leaf(ctx, cx + 18, baseY - 14, 34, 0.9, crop.leaf);
    leaf(ctx, cx, baseY - 26, 40, -Math.PI / 2, crop.leaf);
    leaf(ctx, cx - 10, baseY - 8, 28, -2.4, crop.leaf);
    leaf(ctx, cx + 10, baseY - 8, 28, 2.4, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-16, -12], [12, -18], [2, -6]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 9, 0, TAU);
      ctx.fill();
    }
  } else {
    // Pumpkin: wide leaves and one grand orange fruit.
    leaf(ctx, cx - 26, baseY - 10, 36, -0.7, crop.leaf);
    leaf(ctx, cx + 26, baseY - 10, 36, 0.7, crop.leaf);
    leaf(ctx, cx, baseY - 20, 38, -Math.PI / 2, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 4, 24, 18, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = 2;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, baseY - 20);
      ctx.quadraticCurveTo(cx + dx * 1.4, baseY - 4, cx + dx, baseY + 12);
      ctx.stroke();
    }
  }
  const pulse = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.fillStyle = `rgba(255, 243, 176, ${0.5 + 0.5 * pulse})`;
  const sx = cx + 30;
  const sy = baseY - 40;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 7);
  ctx.quadraticCurveTo(sx, sy, sx + 7, sy);
  ctx.quadraticCurveTo(sx, sy, sx, sy + 7);
  ctx.quadraticCurveTo(sx, sy, sx - 7, sy);
  ctx.quadraticCurveTo(sx, sy, sx, sy - 7);
  ctx.fill();
  ctx.restore();
}

/** Three aphids and a warning bubble over a pestered plant. */
function drawPest(ctx, cx, baseY) {
  ctx.fillStyle = '#2b2b2b';
  for (const [dx, dy] of [[-10, -26], [4, -34], [14, -22]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, baseY + dy, 4, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#fff8e7';
  ctx.strokeStyle = '#d9382b';
  ctx.lineWidth = 2;
  rr(ctx, cx + 16, baseY - 58, 26, 22, 8);
  ctx.fill();
  ctx.stroke();
  text(ctx, '!', cx + 29, baseY - 46, 15, '#d9382b', '800', 'center');
}

/** The watering can the gardener holds, drawn at the pointer. */
function drawCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#5b8fa8';
  rr(ctx, -16, -14, 32, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#4a7a92';
  ctx.beginPath();
  ctx.moveTo(14, -8);
  ctx.lineTo(30, -22);
  ctx.lineTo(34, -18);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.arc(33, -21, 5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#4a7a92';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, -2, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  for (const [dx, dy] of [[34, -10], [40, -4], [30, -2]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** A seed packet for the selected seed, drawn at the pointer. */
function drawSeedPacket(ctx, x, y, cropId) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.08);
  ctx.fillStyle = '#fff8e7';
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 2.5;
  rr(ctx, -13, -17, 26, 34, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(0, -2, 7, 0, TAU);
  ctx.fill();
  leaf(ctx, -2, -8, 12, -0.6, crop.leaf);
  leaf(ctx, 3, -8, 12, 0.6, crop.leaf);
  ctx.restore();
}

export function plotRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.x + col * (GRID.plotW + GRID.gapX),
    y: GRID.y + row * (GRID.plotH + GRID.gapY),
    w: GRID.plotW,
    h: GRID.plotH,
  };
}

export function plotAt(x, y) {
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

function seedCardRect(i) {
  return { x: SHELF.x, y: SHELF.y + i * (SHELF.cardH + SHELF.gap), w: SHELF.w, h: SHELF.cardH };
}

export function toolAt(x, y) {
  for (let i = 0; i < TOOLS.length; i += 1) {
    const r = seedCardRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return TOOLS[i].id;
  }
  return null;
}

export function endDayButtonRect() {
  return { x: PANEL.x, y: 556, w: PANEL.w, h: 56 };
}

function drawSky(ctx, season) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.55, PALETTE.skyBottom);
  grad.addColorStop(0.56, PALETTE.grass);
  grad.addColorStop(1, PALETTE.grassDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Picket fence behind the beds.
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(GRID.x - 20, GRID.y - 34, GRID.cols * (GRID.plotW + GRID.gapX) + 28, 8);
  for (let i = 0; i <= 12; i += 1) {
    const x = GRID.x - 16 + i * 66;
    ctx.beginPath();
    ctx.moveTo(x, GRID.y - 26);
    ctx.lineTo(x + 8, GRID.y - 34);
    ctx.lineTo(x + 16, GRID.y - 26);
    ctx.lineTo(x + 16, GRID.y - 4);
    ctx.lineTo(x, GRID.y - 4);
    ctx.closePath();
    ctx.fill();
  }
  void season;
}

function drawTopBar(ctx, garden) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.95)';
  rr(ctx, 0, 0, FIELD.width, TOPBAR.h, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, TOPBAR.h - 3, FIELD.width, 3);
  text(ctx, 'Sprout Hollow', 20, 30, 30, PALETTE.ink, '800');
  text(ctx, 'a little garden game', 20, 58, 13, PALETTE.muted, '500');

  // Coins.
  ctx.fillStyle = PALETTE.coin;
  ctx.beginPath();
  ctx.arc(330, 38, 15, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'C', 330, 39, 15, '#7a5c00', '800', 'center');
  text(ctx, `${garden.coins} coins`, 352, 38, 22, PALETTE.ink, '700');

  // Season calendar: five day-dots for the season.
  const season = garden.seasonName();
  const calX = 560;
  text(ctx, season, calX, 24, 17, SEASON_COLORS[season], '800');
  text(ctx, `Day ${garden.day} of ${DAYS_PER_SEASON}`, calX, 52, 14, PALETTE.muted, '600');
  for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
    const cx = 800 + d * 34;
    const cy = 38;
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, TAU);
    if (d < garden.day - 1) {
      ctx.fillStyle = SEASON_COLORS[season];
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy);
      ctx.lineTo(cx - 1, cy + 4);
      ctx.lineTo(cx + 6, cy - 4);
      ctx.stroke();
    } else if (d === garden.day - 1) {
      ctx.fillStyle = SEASON_COLORS[season];
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, TAU);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = SEASON_COLORS[season];
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // Season goal progress.
  const gx = 1000;
  text(ctx, `Season goal: ${Math.min(garden.earnedThisSeason, SEASON_GOAL)}/${SEASON_GOAL} coins`, gx, 24, 14, PALETTE.ink, '700');
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, gx, 34, 240, 14, 7);
  ctx.fill();
  ctx.fillStyle = SEASON_COLORS[season];
  const frac = Math.min(1, garden.earnedThisSeason / SEASON_GOAL);
  if (frac > 0) {
    rr(ctx, gx, 34, 240 * frac, 14, 7);
    ctx.fill();
  }
  text(ctx, garden.earnedThisSeason >= SEASON_GOAL ? 'Goal met!' : 'Harvest to reach it', gx, 62, 12, PALETTE.muted, '600');
}

function drawShelf(ctx, garden, mouse) {
  text(ctx, 'Seeds & tools', SHELF.x + 4, SHELF.y - 14, 16, PALETTE.ink, '800');
  for (let i = 0; i < TOOLS.length; i += 1) {
    const tool = TOOLS[i];
    const r = seedCardRect(i);
    const selected = garden.tool === tool.id;
    ctx.fillStyle = selected ? '#fff3c4' : PALETTE.panel;
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeStyle = selected ? '#c9a227' : PALETTE.panelEdge;
    ctx.stroke();
    if (tool.kind === 'can') {
      drawCan(ctx, r.x + 28, r.y + 50, 0.8);
      text(ctx, 'Watering can', r.x + 58, r.y + 28, 15, PALETTE.ink, '700');
      text(ctx, 'Soak the soil', r.x + 58, r.y + 50, 12, PALETTE.muted, '500');
      text(ctx, 'Key 5', r.x + 58, r.y + 74, 12, PALETTE.muted, '600');
    } else {
      const crop = CROPS[tool.id];
      const fav = garden.favourite() === tool.id;
      const nights = garden.needFor(tool.id);
      drawPlant(ctx, tool.id, 3, r.x + 30, r.y + 60, 0, 0.55);
      text(ctx, crop.name, r.x + 56, r.y + 22, 16, PALETTE.ink, '700');
      text(ctx, `${crop.cost} coins · ${nights} night${nights === 1 ? '' : 's'}`, r.x + 56, r.y + 44, 12, PALETTE.muted, '600');
      text(ctx, `sells for ${garden.sellFor(tool.id)} coins`, r.x + 56, r.y + 64, 12, PALETTE.muted, '600');
      text(ctx, `Key ${tool.key}`, r.x + 56, r.y + 84, 12, PALETTE.muted, '600');
      if (fav) {
        ctx.fillStyle = SEASON_COLORS[garden.seasonName()];
        rr(ctx, r.x + 118, r.y + 6, 64, 20, 10);
        ctx.fill();
        text(ctx, 'FAVOURITE', r.x + 150, r.y + 17, 10, '#ffffff', '800', 'center');
      }
    }
  }
}

function drawBeds(ctx, garden, mouse) {
  const hover = mouse ? plotAt(mouse.x, mouse.y) : -1;
  for (let i = 0; i < garden.plots.length; i += 1) {
    const plot = garden.plots[i];
    const r = plotRect(i);
    // Wooden bed frame.
    ctx.fillStyle = PALETTE.bedWood;
    rr(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 10);
    ctx.fill();
    // Soil: darker when wet.
    const wet = plot.moisture / 100;
    ctx.fillStyle = wet > 0.35 ? PALETTE.soilWet : PALETTE.soil;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.soilEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (const fy of [r.y + 30, r.y + 62, r.y + 90]) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, fy);
      ctx.lineTo(r.x + r.w - 10, fy);
      ctx.stroke();
    }
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 12;
    if (plot.crop) {
      drawPlant(ctx, plot.crop.id, garden.stageOf(plot), cx, baseY, garden.time);
      if (plot.pest) drawPest(ctx, cx, baseY);
      if (garden.isMature(plot)) {
        text(ctx, 'READY', cx, r.y + 16, 12, PALETTE.sparkle, '800', 'center');
      }
    }
    if (wet > 0) {
      ctx.fillStyle = 'rgba(127, 179, 213, 0.9)';
      for (const [dx, dy] of [[14, 16], [r.w - 18, 24], [r.w / 2, 12]]) {
        ctx.beginPath();
        ctx.arc(r.x + dx, r.y + dy, 3, 0, TAU);
        ctx.fill();
      }
    }
    if (i === hover) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
      ctx.stroke();
    }
  }
}

function drawPanel(ctx, garden) {
  const x = PANEL.x;
  const w = PANEL.w;
  text(ctx, 'Season', x + 4, PANEL.y - 14, 16, PALETTE.ink, '800');
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, PANEL.y, w, 146, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const season = garden.seasonName();
  text(ctx, season, x + 16, PANEL.y + 26, 22, SEASON_COLORS[season], '800');
  const fav = CROPS[garden.favourite()];
  text(ctx, `Favourite: ${fav.name}`, x + 16, PANEL.y + 54, 14, PALETTE.ink, '700');
  text(ctx, 'grows a night sooner and', x + 16, PANEL.y + 76, 12, PALETTE.muted, '500');
  text(ctx, `sells for ${garden.sellFor(fav.id)} coins.`, x + 16, PANEL.y + 94, 12, PALETTE.muted, '500');
  const next = SEASONS[(garden.seasonIndex + 1) % SEASONS.length];
  text(ctx, `Next: ${next}`, x + 16, PANEL.y + 122, 13, PALETTE.muted, '600');

  const by = PANEL.y + 162;
  text(ctx, 'Harvest basket', x + 4, by - 14, 16, PALETTE.ink, '800');
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, by, w, 168, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  let rowY = by + 26;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    drawPlant(ctx, id, 3, x + 26, rowY + 12, 0, 0.5);
    text(ctx, crop.name, x + 48, rowY, 14, PALETTE.ink, '700');
    text(ctx, `x ${garden.harvested[id]}`, x + 190, rowY, 14, PALETTE.ink, '700');
    rowY += 34;
  }
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(x + 14, rowY - 6, w - 28, 1.5);
  text(ctx, `Harvested: ${garden.harvests}  ·  Earned: ${garden.earned} coins`, x + 16, rowY + 14, 13, PALETTE.ink, '700');

  // Garden notes: what the gardener has done so far.
  const ny = by + 184;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, ny, w, 80, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, 'Garden notes', x + 16, ny + 22, 15, PALETTE.ink, '700');
  text(ctx, `Planted ${garden.planted} seeds · watered ${garden.watered} beds`, x + 16, ny + 46, 13, PALETTE.muted, '600');
  text(ctx, `Season goal: ${Math.min(garden.earnedThisSeason, SEASON_GOAL)} of ${SEASON_GOAL} coins earned`, x + 16, ny + 66, 13, PALETTE.muted, '600');

  const btn = endDayButtonRect();
  ctx.fillStyle = PALETTE.button;
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.buttonEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'End Day  (Space)', btn.x + btn.w / 2, btn.y + btn.h / 2, 20, PALETTE.buttonText, '800', 'center');
}

function drawHints(ctx, garden) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.92)';
  rr(ctx, 8, HINTBAR.y, FIELD.width - 16, HINTBAR.h, 10);
  ctx.fill();
  text(
    ctx,
    'Click a bed to plant, water or harvest  ·  Keys 1-4 pick seeds, 5 the watering can  ·  Space ends the day  ·  P pauses  ·  Click aphids to shoo them',
    24, HINTBAR.y + HINTBAR.h / 2 + 1, 14, PALETTE.muted, '600',
  );
  if (garden.message && garden.time < garden.messageUntil) {
    const msg = garden.message;
    ctx.font = '600 16px Trebuchet MS, "Segoe UI", system-ui, sans-serif';
    const mw = ctx.measureText(msg).width + 32;
    const mx = (FIELD.width - mw) / 2;
    const my = GRID.y + GRID.rows * (GRID.plotH + GRID.gapY) + 8;
    ctx.fillStyle = 'rgba(58, 44, 28, 0.92)';
    rr(ctx, mx, my, mw, 32, 16);
    ctx.fill();
    text(ctx, msg, mx + mw / 2, my + 17, 15, '#fff8e7', '600', 'center');
  }
}

function drawOverlay(ctx, title, lines, foot) {
  ctx.fillStyle = 'rgba(40, 32, 20, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 620;
  const h = 130 + lines.length * 30;
  const x = (FIELD.width - w) / 2;
  const y = (FIELD.height - h) / 2;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, title, x + w / 2, y + 44, 34, PALETTE.ink, '800', 'center');
  let ly = y + 92;
  for (const line of lines) {
    text(ctx, line, x + w / 2, ly, 17, PALETTE.ink, '600', 'center');
    ly += 30;
  }
  text(ctx, foot, x + w / 2, y + h - 26, 14, PALETTE.muted, '600', 'center');
}

function drawTitle(ctx, garden, best) {
  drawOverlay(ctx, 'Sprout Hollow', [
    'Plant seeds, water the soil, and harvest before the season turns.',
    'Each crop keeps its own schedule — the season favourite pays best.',
    'Water carries between days. Aphids slow a plant until you shoo them.',
    `Season goal: earn ${SEASON_GOAL} coins before the season ends.`,
    best > 0 ? `Best harvest so far: ${best} coins earned.` : 'Your first garden awaits.',
  ], 'Click or press Space to start gardening');
  void garden;
}

function drawSummary(ctx, garden) {
  const s = garden.lastSummary;
  if (!s) return;
  const lines = [
    `${s.grew} crop${s.grew === 1 ? '' : 's'} grew overnight, ${s.ripened} ripened.`,
  ];
  if (s.pestLanded) lines.push('Aphids landed on a plant — click them to shoo them away.');
  if (s.seasonEnded) {
    lines.push(`The ${SEASONS[(garden.seasonIndex + SEASONS.length - 1) % SEASONS.length]} season ended.`);
    if (s.goalMet) lines.push(`Season goal met! Bonus +${s.bonus} coins.`);
    else lines.push('Season goal missed — the next season brings a new favourite.');
    lines.push(`Welcome to ${s.season}, Day ${s.day}.`);
  } else {
    lines.push(`${s.season}, Day ${s.day} — the garden waits for you.`);
  }
  drawOverlay(ctx, s.seasonEnded ? 'A New Season' : 'Night Falls', lines, 'Click or press Space to keep gardening');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(garden, screen, best, mouse) {
    const scale = canvas.width / FIELD.width;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawSky(ctx, garden.seasonName());
    drawTopBar(ctx, garden);
    drawShelf(ctx, garden, mouse);
    drawBeds(ctx, garden, mouse);
    drawPanel(ctx, garden);
    drawHints(ctx, garden);
    // The tool in hand follows the pointer.
    if (screen === SCREEN_PLAY && mouse) {
      if (garden.tool === 'can') drawCan(ctx, mouse.x + 16, mouse.y - 6);
      else drawSeedPacket(ctx, mouse.x + 16, mouse.y - 6, garden.tool);
    }
    if (screen === SCREEN_TITLE) drawTitle(ctx, garden, best);
    else if (screen === SCREEN_PAUSED) drawOverlay(ctx, 'Paused', ['The garden waits patiently.'], 'Press P or click to resume');
    else if (screen === SCREEN_SUMMARY) drawSummary(ctx, garden);
  }
  return { draw };
}
