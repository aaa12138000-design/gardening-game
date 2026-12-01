// The screenshot scenes behind ?shot=title|planting|growing|harvest. Each one
// plays the real rules forward from a fresh garden for a fixed script of moves
// — planting, watering, ending days, harvesting — so the frame is what real
// play looks like and the same seed always gives the same frame.

import { GRID } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, plotRect } from './render.js';

// Plot index from column and row.
function at(col, row) {
  return row * GRID.cols + col;
}

function waterAll(garden) {
  for (let i = 0; i < garden.plots.length; i += 1) {
    if (garden.plots[i].crop) garden.water(i);
  }
}

function mouseOverPlot(col, row) {
  const r = plotRect(at(col, row));
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** Stage the named scene on `garden` and return what to draw over it. */
export function stageShot(name, garden) {
  garden.reset();
  // The staged scenes start from a stocked purse, as a later-day save would:
  // the planting, watering and growth rules still run for real.
  garden.coins = 200;
  garden.time = 1.2;
  if (name === 'planting') {
    // Day one: a row of radishes and a row of carrots, freshly watered.
    for (let col = 0; col < GRID.cols; col += 1) garden.plant(at(col, 0), 'radish');
    for (let col = 0; col < GRID.cols; col += 1) garden.plant(at(col, 1), 'carrot');
    waterAll(garden);
    garden.tool = 'can';
    garden.say('Radishes and carrots in — keep the soil damp!');
    return { screen: SCREEN_PLAY, best: 0, mouse: mouseOverPlot(2, 2) };
  }
  if (name === 'growing') {
    // Two watered nights in: sprouts, growing plants and a ripe radish or two.
    for (let col = 0; col < 4; col += 1) garden.plant(at(col, 0), 'carrot');
    for (let col = 0; col < 4; col += 1) garden.plant(at(col, 1), 'tomato');
    for (let col = 0; col < 3; col += 1) garden.plant(at(col, 2), 'pumpkin');
    for (let col = 4; col < 6; col += 1) garden.plant(at(col, 0), 'radish');
    waterAll(garden);
    garden.endDay();
    waterAll(garden);
    garden.endDay();
    garden.tool = 'can';
    garden.say('Look at them grow!');
    return { screen: SCREEN_PLAY, best: 0, mouse: mouseOverPlot(1, 1) };
  }
  if (name === 'harvest') {
    // Day three: radishes ripe, the basket already filling, more on the way.
    for (let col = 0; col < 6; col += 1) garden.plant(at(col, 0), 'radish');
    for (let col = 0; col < 4; col += 1) garden.plant(at(col, 1), 'carrot');
    for (let col = 0; col < 4; col += 1) garden.plant(at(col, 2), 'tomato');
    for (let col = 4; col < 6; col += 1) garden.plant(at(col, 2), 'pumpkin');
    waterAll(garden);
    garden.endDay();
    waterAll(garden);
    garden.endDay();
    garden.harvest(at(0, 0));
    garden.harvest(at(2, 0));
    garden.harvest(at(4, 0));
    garden.tool = 'can';
    garden.say('Three radishes in the basket!');
    return { screen: SCREEN_PLAY, best: 24, mouse: mouseOverPlot(3, 0) };
  }
  // Title: a fresh spring morning, a few seeds just tucked into the soil.
  garden.plant(at(1, 1), 'radish');
  garden.plant(at(2, 1), 'carrot');
  garden.plant(at(3, 1), 'radish');
  garden.plant(at(2, 2), 'tomato');
  garden.water(at(1, 1));
  garden.water(at(2, 1));
  garden.tool = 'can';
  return { screen: SCREEN_TITLE, best: 0, mouse: null };
}
