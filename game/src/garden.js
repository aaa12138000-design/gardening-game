// The garden itself: plots, crops, water, pests, coins, days and seasons.
// All rules live here; the renderer only paints this state and the input layer
// only calls these verbs. Nothing here touches the DOM or the canvas, so the
// screenshot scenes can play the same rules forward deterministically.

import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, GOAL_BONUS, GRID, PEST_CHANCE,
  SEASONS, SEASON_GOAL, START_COINS, WATER_FULL, WATER_PER_NIGHT,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PLANTED = 1;
export const EVENT_WATERED = 2;
export const EVENT_HARVESTED = 4;
export const EVENT_PEST = 8;

function emptyPlot() {
  return { crop: null, moisture: 0, pest: false };
}

export function createGarden(random) {
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push(emptyPlot());

  const garden = {
    plots,
    coins: START_COINS,
    earned: 0,
    earnedThisSeason: 0,
    harvested: { radish: 0, carrot: 0, tomato: 0, pumpkin: 0 },
    harvests: 0,
    day: 1,
    seasonIndex: 0,
    tool: 'can',
    planted: 0,
    watered: 0,
    message: '',
    messageUntil: 0,
    time: 0,
    lastSummary: null,
  };

  /** The crop the current season favours. */
  garden.seasonName = () => SEASONS[garden.seasonIndex];
  garden.favourite = () => {
    const season = garden.seasonName();
    return CROP_ORDER.find((id) => CROPS[id].season === season) ?? 'radish';
  };
  /** Nights of watering a crop needs to mature (one fewer for the favourite). */
  garden.needFor = (cropId) => {
    const base = CROPS[cropId].days;
    return cropId === garden.favourite() ? Math.max(1, base - 1) : base;
  };
  /** Coins a harvest pays (half as much again for the favourite). */
  garden.sellFor = (cropId) => {
    const base = CROPS[cropId].sell;
    return cropId === garden.favourite() ? Math.round(base * 1.5) : base;
  };
  /** Growth stage 0..3: seed, sprout, growing, mature. -1 when the plot is empty. */
  garden.stageOf = (plot) => {
    if (!plot.crop) return -1;
    if (plot.crop.progress >= garden.needFor(plot.crop.id)) return 3;
    if (plot.crop.progress <= 0) return 0;
    return Math.min(2, 1 + Math.floor((plot.crop.progress / garden.needFor(plot.crop.id)) * 2));
  };
  garden.isMature = (plot) => !!plot.crop && plot.crop.progress >= garden.needFor(plot.crop.id);

  garden.say = (text, seconds = 2.5) => {
    garden.message = text;
    garden.messageUntil = garden.time + seconds;
  };

  garden.reset = () => {
    for (let i = 0; i < plots.length; i += 1) plots[i] = emptyPlot();
    garden.coins = START_COINS;
    garden.earned = 0;
    garden.earnedThisSeason = 0;
    garden.harvested = { radish: 0, carrot: 0, tomato: 0, pumpkin: 0 };
    garden.harvests = 0;
    garden.day = 1;
    garden.seasonIndex = 0;
    garden.tool = 'can';
    garden.planted = 0;
    garden.watered = 0;
    garden.message = '';
    garden.messageUntil = 0;
    garden.time = 0;
    garden.lastSummary = null;
  };

  garden.plant = (index, cropId) => {
    const plot = plots[index];
    const crop = CROPS[cropId];
    if (!plot || plot.crop) return EVENT_NONE;
    if (garden.coins < crop.cost) {
      garden.say(`Not enough coins for ${crop.name} seeds (${crop.cost} coins).`);
      return EVENT_NONE;
    }
    garden.coins -= crop.cost;
    plot.crop = { id: cropId, progress: 0 };
    plot.moisture = 0;
    plot.pest = false;
    garden.planted += 1;
    garden.say(`${crop.name} planted. Water it so it grows!`);
    return EVENT_PLANTED;
  };

  garden.water = (index) => {
    const plot = plots[index];
    if (!plot) return EVENT_NONE;
    if (plot.moisture >= WATER_FULL) {
      garden.say('That soil is already soaked.');
      return EVENT_NONE;
    }
    plot.moisture = WATER_FULL;
    garden.watered += 1;
    return EVENT_WATERED;
  };

  garden.harvest = (index) => {
    const plot = plots[index];
    if (!plot || !garden.isMature(plot)) return EVENT_NONE;
    const crop = CROPS[plot.crop.id];
    const pay = garden.sellFor(plot.crop.id);
    garden.coins += pay;
    garden.earned += pay;
    garden.earnedThisSeason += pay;
    garden.harvested[plot.crop.id] += 1;
    garden.harvests += 1;
    garden.say(`Harvested a ${crop.name} for ${pay} coins!`);
    plots[index] = emptyPlot();
    return EVENT_HARVESTED;
  };

  garden.shooPest = (index) => {
    const plot = plots[index];
    if (!plot || !plot.pest) return EVENT_NONE;
    plot.pest = false;
    garden.say('Aphids shooed away. The plant can grow again.');
    return EVENT_PEST;
  };

  /**
   * One click on a plot does the sensible thing: shoo a pest, harvest a ripe
   * crop, plant the selected seed in empty soil, or water with the can.
   */
  garden.clickPlot = (index) => {
    const plot = plots[index];
    if (!plot) return EVENT_NONE;
    if (plot.pest) return garden.shooPest(index);
    if (garden.isMature(plot)) return garden.harvest(index);
    if (!plot.crop) {
      if (garden.tool === 'can') return garden.water(index);
      return garden.plant(index, garden.tool);
    }
    if (garden.tool === 'can') return garden.water(index);
    garden.say('That bed is already planted. Water it or wait for it to ripen.');
    return EVENT_NONE;
  };

  /**
   * Night falls: watered crops grow, soil dries, the day turns, and at dawn
   * aphids may land on a growing plant. Returns the day's summary for the
   * end-of-day screen.
   */
  garden.endDay = () => {
    let grew = 0;
    let ripened = 0;
    for (const plot of plots) {
      if (!plot.crop) {
        plot.moisture = Math.max(0, plot.moisture - WATER_PER_NIGHT);
        continue;
      }
      const wasMature = garden.isMature(plot);
      if (plot.moisture > 0 && !plot.pest) {
        plot.crop.progress += 1;
        grew += 1;
      }
      if (!wasMature && garden.isMature(plot)) ripened += 1;
      plot.moisture = Math.max(0, plot.moisture - WATER_PER_NIGHT);
    }

    let pestLanded = false;
    let seasonEnded = false;
    let goalMet = false;
    let bonus = 0;
    garden.day += 1;
    if (garden.day > DAYS_PER_SEASON) {
      seasonEnded = true;
      goalMet = garden.earnedThisSeason >= SEASON_GOAL;
      if (goalMet) {
        bonus = GOAL_BONUS;
        garden.coins += bonus;
        garden.earned += bonus;
      }
      garden.seasonIndex = (garden.seasonIndex + 1) % SEASONS.length;
      garden.day = 1;
      garden.earnedThisSeason = 0;
    } else if (random() < PEST_CHANCE) {
      const growing = plots.filter((p) => p.crop && !garden.isMature(p) && !p.pest);
      if (growing.length > 0) {
        const pick = growing[Math.floor(random() * growing.length)];
        pick.pest = true;
        pestLanded = true;
      }
    }

    const summary = {
      grew, ripened, pestLanded, seasonEnded, goalMet, bonus,
      day: garden.day, season: garden.seasonName(),
    };
    garden.lastSummary = summary;
    return summary;
  };

  return garden;
}
