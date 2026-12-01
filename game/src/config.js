// Every tuning number, colour and layout value for Sprout Hollow in one place.
// The garden is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Coins the gardener starts with. */
export const START_COINS = 20;
/** Coins to earn from harvests inside one season to hit the season goal. */
export const SEASON_GOAL = 50;
/** Bonus coins when the season goal is met. */
export const GOAL_BONUS = 15;
/** Days in each season. */
export const DAYS_PER_SEASON = 5;
/** Moisture a watering adds, and what a crop drinks each night. */
export const WATER_FULL = 100;
export const WATER_PER_NIGHT = 55;
/** Chance each dawn that aphids land on one growing plot (0..1). */
export const PEST_CHANCE = 0.4;

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = {
  Spring: '#8fce6e',
  Summer: '#f2c94c',
  Autumn: '#e8862e',
  Winter: '#7fb3d5',
};

/**
 * The four crops. `days` is nights of watering needed to mature; `sell` is the
 * coins a harvest pays. A crop whose season matches the current one is the
 * season favourite: it matures one night sooner and sells for half as much again.
 */
export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', cost: 3, days: 2, sell: 8, season: 'Spring',
    leaf: '#5da85f', fruit: '#e2574c', blurb: 'Quick and cheerful',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', cost: 5, days: 3, sell: 14, season: 'Winter',
    leaf: '#6aa84f', fruit: '#e67e22', blurb: 'Loves the cold',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', cost: 8, days: 4, sell: 22, season: 'Summer',
    leaf: '#4e9b47', fruit: '#d9382b', blurb: 'Sun-hungry',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', cost: 12, days: 5, sell: 35, season: 'Autumn',
    leaf: '#5b8f3e', fruit: '#ef8f2a', blurb: 'Slow but grand',
  },
};
export const CROP_ORDER = ['radish', 'carrot', 'tomato', 'pumpkin'];

/** Tools: four seeds and the watering can. Keys 1-5 select them. */
export const TOOLS = [
  { id: 'radish', kind: 'seed', key: '1' },
  { id: 'carrot', kind: 'seed', key: '2' },
  { id: 'tomato', kind: 'seed', key: '3' },
  { id: 'pumpkin', kind: 'seed', key: '4' },
  { id: 'can', kind: 'can', key: '5' },
];

/** Garden grid: 6 beds across, 4 down. */
export const GRID = { cols: 6, rows: 4, x: 216, y: 112, plotW: 118, plotH: 104, gapX: 12, gapY: 14 };

/** Left-hand seed shelf and right-hand season panel. */
export const SHELF = { x: 8, y: 112, w: 188, cardH: 96, gap: 8 };
export const PANEL = { x: 1000, y: 112, w: 272 };
export const TOPBAR = { h: 76 };
export const HINTBAR = { y: 668, h: 44 };

export const PALETTE = {
  skyTop: '#bfe3f0',
  skyBottom: '#e8f4d8',
  grass: '#7fb069',
  grassDark: '#6a9a58',
  fence: '#a9805a',
  soil: '#7a5230',
  soilWet: '#4e3018',
  soilEdge: '#5d3d22',
  bedWood: '#b08954',
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  ink: '#3a2c1c',
  muted: '#8a7a5f',
  coin: '#f2c94c',
  button: '#5da85f',
  buttonEdge: '#478a4b',
  buttonText: '#ffffff',
  danger: '#d9382b',
  sparkle: '#fff3b0',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'sprout-hollow.best';
