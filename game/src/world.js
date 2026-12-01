// The game's rules and state, with no drawing and no browser in it: the 24 plots, planting,
// watering, growth across days, wilting, harvest, the shop, the season calendar, weather,
// missions and the score. Pure logic, so Node can import it for headless tests.
import {
  SEASONS, SEASON_DAYS, WEATHERS, YEAR_DAYS, START_COINS, START_SEEDS,
  DRY_DAYS_TO_WILT, FAVOURITE_MULTIPLIER,
} from './config.js';
import { CROPS, stageFor, sellValue } from './crops.js';

export const TOOL_SEED = 'seed';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';

export const PLOT_COUNT = 24;

export const EVENT_NONE = 0;
export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_DAY = 8;
export const EVENT_SEASON = 16;
export const EVENT_MISSION = 32;

export const MISSIONS = [
  { id: 'wortel10', text: 'Panen 10 Wortel', reward: 40, check: (s) => s.harvestedByCrop[0] >= 10 },
  { id: 'panen25', text: 'Panen 25 tanaman', reward: 50, check: (s) => s.totalHarvest >= 25 },
  { id: 'koin200', text: 'Raih 200 koin', reward: 60, check: (s) => s.coinsEarned >= 200 },
  { id: 'stroberi5', text: 'Panen 5 Stroberi', reward: 45, check: (s) => s.harvestedByCrop[4] >= 5 },
];

/** Season (0-3) and day-within-season (1-8) for a 1-based day number. */
export function seasonOf(day) {
  const index = Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length;
  return { index, season: SEASONS[index], dayInSeason: ((day - 1) % SEASON_DAYS) + 1 };
}

/** Roll today's weather from the seeded random source. */
export function rollWeather(random) {
  const roll = random();
  let acc = 0;
  for (const weather of WEATHERS) {
    acc += weather.chance;
    if (roll < acc) return weather;
  }
  return WEATHERS[0];
}

export function createWorld(random) {
  const state = {
    day: 1,
    coins: START_COINS,
    coinsEarned: 0,
    seeds: [...START_SEEDS],
    harvest: [0, 0, 0, 0, 0, 0],
    harvestedByCrop: [0, 0, 0, 0, 0, 0],
    totalHarvest: 0,
    totalPlanted: 0,
    plots: [],
    weather: null,
    selectedSeed: 0,
    tool: TOOL_WATER,
    missionsDone: [false, false, false, false],
    log: [],
    seasonBanner: null,
    daySummary: null,
    cursor: { x: 0, y: 0, visible: false },
  };
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    state.plots.push({ crop: -1, progress: 0, watered: false, dryDays: 0, wilted: false });
  }

  function log(message) {
    state.log.unshift(message);
    if (state.log.length > 4) state.log.length = 4;
  }

  function reset() {
    state.day = 1;
    state.coins = START_COINS;
    state.coinsEarned = 0;
    state.seeds = [...START_SEEDS];
    state.harvest = [0, 0, 0, 0, 0, 0];
    state.harvestedByCrop = [0, 0, 0, 0, 0, 0];
    state.totalHarvest = 0;
    state.totalPlanted = 0;
    for (const plot of state.plots) {
      plot.crop = -1;
      plot.progress = 0;
      plot.watered = false;
      plot.dryDays = 0;
      plot.wilted = false;
    }
    state.selectedSeed = 0;
    state.tool = TOOL_WATER;
    state.missionsDone = [false, false, false, false];
    state.log = [];
    state.seasonBanner = null;
    state.daySummary = null;
    state.weather = rollWeather(random);
  }

  function plotAt(index) {
    if (index < 0 || index >= PLOT_COUNT) return null;
    return state.plots[index];
  }

  /** Plant the selected seed on an empty plot. Returns false when it cannot. */
  function plant(index) {
    const plot = plotAt(index);
    if (!plot || plot.crop !== -1) return false;
    const cropIndex = state.selectedSeed;
    if (state.seeds[cropIndex] <= 0) {
      log(`Benih ${CROPS[cropIndex].name} habis — beli di toko.`);
      return false;
    }
    state.seeds[cropIndex] -= 1;
    plot.crop = cropIndex;
    plot.progress = 0;
    plot.watered = false;
    plot.dryDays = 0;
    plot.wilted = false;
    state.totalPlanted += 1;
    log(`Menanam ${CROPS[cropIndex].name} di petak ${index + 1}.`);
    return true;
  }

  /** Water a planted plot: its soil stays moist into the next day. */
  function water(index) {
    const plot = plotAt(index);
    if (!plot || plot.crop === -1) return false;
    if (plot.watered && !plot.wilted) return false;
    plot.watered = true;
    if (plot.wilted) {
      plot.wilted = false;
      plot.dryDays = 0;
      log(`Tanaman di petak ${index + 1} segar kembali!`);
    }
    return true;
  }

  /** Harvest a ready plot into the harvest inventory. */
  function harvestPlot(index) {
    const plot = plotAt(index);
    if (!plot || plot.crop === -1) return false;
    const crop = CROPS[plot.crop];
    if (stageFor(crop, plot.progress) < 4) return false;
    state.harvest[plot.crop] += 1;
    state.harvestedByCrop[plot.crop] += 1;
    state.totalHarvest += 1;
    log(`Panen ${crop.name}! (+1 di keranjang)`);
    plot.crop = -1;
    plot.progress = 0;
    plot.watered = false;
    plot.dryDays = 0;
    plot.wilted = false;
    checkMissions();
    return true;
  }

  /** Sell the whole harvest; favourite-season crops pay 1.5x. */
  function sellAll() {
    const { season } = seasonOf(state.day);
    let earned = 0;
    let count = 0;
    for (let i = 0; i < CROPS.length; i += 1) {
      if (state.harvest[i] > 0) {
        earned += state.harvest[i] * sellValue(CROPS[i], season.id);
        count += state.harvest[i];
        state.harvest[i] = 0;
      }
    }
    if (count === 0) {
      log('Keranjang panen masih kosong.');
      return 0;
    }
    state.coins += earned;
    state.coinsEarned += earned;
    log(`Menjual ${count} panen: +${earned} koin.`);
    checkMissions();
    return earned;
  }

  /** Buy one seed of a crop when the coins cover it. */
  function buySeed(cropIndex) {
    const crop = CROPS[cropIndex];
    if (!crop) return false;
    if (state.coins < crop.seedPrice) {
      log(`Koin kurang untuk benih ${crop.name} (${crop.seedPrice}).`);
      return false;
    }
    state.coins -= crop.seedPrice;
    state.seeds[cropIndex] += 1;
    log(`Membeli benih ${crop.name} (${crop.seedPrice} koin).`);
    return true;
  }

  function checkMissions() {
    for (let i = 0; i < MISSIONS.length; i += 1) {
      if (!state.missionsDone[i] && MISSIONS[i].check(state)) {
        state.missionsDone[i] = true;
        state.coins += MISSIONS[i].reward;
        state.coinsEarned += MISSIONS[i].reward;
        log(`Misi selesai: ${MISSIONS[i].text} (+${MISSIONS[i].reward} koin!)`);
      }
    }
  }

  /**
   * End the day: rain waters every plot for free, watered crops grow (half speed in
   * Musim Dingin unless cold-hardy), dry crops count toward wilting, then the calendar
   * advances and tomorrow's weather is rolled. Returns event flags.
   */
  function endDay() {
    let events = EVENT_DAY;
    const { season, index } = seasonOf(state.day);
    const isRain = state.weather && state.weather.id === 'hujan';
    let grew = 0;
    let wilted = 0;
    let ready = 0;
    for (const plot of state.plots) {
      if (plot.crop === -1) continue;
      const crop = CROPS[plot.crop];
      if (isRain) plot.watered = true;
      if (plot.watered) {
        const slow = season.id === 'dingin' && !crop.coldHardy;
        plot.progress += slow ? 0.5 : 1;
        plot.dryDays = 0;
        grew += 1;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= DRY_DAYS_TO_WILT && !plot.wilted) {
          plot.wilted = true;
          wilted += 1;
        }
      }
      plot.watered = false;
      if (stageFor(crop, plot.progress) >= 4) ready += 1;
    }
    state.daySummary = {
      day: state.day, grew, wilted, ready,
      weather: state.weather ? state.weather.name : 'Cerah',
    };
    state.day += 1;
    const next = seasonOf(state.day);
    if (next.index !== index) {
      state.seasonBanner = { season: next.season, day: state.day };
      events |= EVENT_SEASON;
      log(`Musim baru: ${next.season.name} ${next.season.icon} — hari ${state.day}.`);
    } else {
      state.seasonBanner = null;
    }
    state.weather = rollWeather(random);
    const yearDay = ((state.day - 1) % YEAR_DAYS) + 1;
    log(`Hari ${state.day} (${next.season.name}, hari ke-${yearDay} tahun ini). Cuaca: ${state.weather.name}.`);
    checkMissions();
    return events;
  }

  /** Score: coins on hand plus every harvest ever gathered. */
  function score() {
    return state.coins + state.totalHarvest;
  }

  function stageOfPlot(plot) {
    if (plot.crop === -1) return -1;
    return stageFor(CROPS[plot.crop], plot.progress);
  }

  // The renderer receives the state alone, so it carries the stage lookup with it.
  state.stageOfPlot = stageOfPlot;

  reset();
  return { state, reset, plant, water, harvestPlot, sellAll, buySeed, endDay, score, stageOfPlot, seasonOf: () => seasonOf(state.day) };
}
