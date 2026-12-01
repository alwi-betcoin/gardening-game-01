// Every tuning number, colour and layout constant for Kebun Empat Musim, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

// The garden: 4 bed strips (rows) x 6 plots (columns) = 24 plots.
export const GARDEN = { x: 16, y: 116, plotW: 128, plotH: 104, gapX: 12, gapY: 14, cols: 6, rows: 4 };
// Right-hand panel: seed shop, harvest store and missions.
export const PANEL = { x: 856, y: 116, w: 408, h: 468 };
// Calendar strip under the top bar.
export const CALENDAR = { x: 16, y: 62, w: 1248, h: 44, days: 32 };
// Bottom toolbar.
export const TOOLBAR = { x: 16, y: 600, w: 1248, h: 108 };

export const SEASONS = [
  { id: 'semi', name: 'Semi', icon: '🌸', sky: '#bfe3c0', ground: '#7fae62', accent: '#e58fb1' },
  { id: 'panas', name: 'Panas', icon: '☀️', sky: '#ffe9a8', ground: '#8fae4e', accent: '#f2a93b' },
  { id: 'gugur', name: 'Gugur', icon: '🍂', sky: '#f2c48d', ground: '#a8763e', accent: '#d97b2f' },
  { id: 'dingin', name: 'Dingin', icon: '❄️', sky: '#cfe4f2', ground: '#8fa8b8', accent: '#6fa8c9' },
];
export const SEASON_DAYS = 8;
export const YEAR_DAYS = SEASONS.length * SEASON_DAYS;

export const WEATHERS = [
  { id: 'cerah', name: 'Cerah', icon: '☀️', chance: 0.5 },
  { id: 'berawan', name: 'Berawan', icon: '☁️', chance: 0.3 },
  { id: 'hujan', name: 'Hujan', icon: '🌧️', chance: 0.2 },
];

export const START_COINS = 30;
export const START_SEEDS = [4, 3, 2, 1, 2, 1];
export const DRY_DAYS_TO_WILT = 2;
export const FAVOURITE_MULTIPLIER = 1.5;

export const PALETTE = {
  topbar: '#2e4a2f',
  topbarText: '#f4f1de',
  panel: '#f7f3e3',
  panelEdge: '#c9b98a',
  panelText: '#3a2f1d',
  muted: '#7a6a4d',
  soil: '#6b4a2f',
  soilWet: '#4e3320',
  bedEdge: '#8a6a42',
  grass: '#7fae62',
  gold: '#f2c94c',
  button: '#4e7a3a',
  buttonText: '#ffffff',
  danger: '#c0392b',
  text: '#2c2416',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_TITLE = 'Georgia, "Times New Roman", serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'kebun-empat-musim.best';
