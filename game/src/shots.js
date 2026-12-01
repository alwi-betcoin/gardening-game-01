// The screenshot scenes behind ?shot=start|play|harvest|season. Each one plays the real
// rules forward from a fresh world, steered by a small autopilot that tends the garden
// the way a player would — water everything every day, harvest what is ready, sell the
// basket, buy more seed and replant the empty plots — so each frame is what a real game
// looks like at that moment and the same seed always gives the same frame. Every scene
// ends with the watering can in hand over a planted plot, so the can and its drops are
// visible in every screenshot.
import { CROPS } from './crops.js';
import { TOOL_SEED, TOOL_WATER, TOOL_HARVEST } from './world.js';
import { SCREEN_PLAY, SCREEN_TITLE, plotRect } from './render.js';

// The planting rotation the autopilot cycles through when it refills empty plots.
const ROTATION = [0, 1, 2, 4, 3, 5];

function waterAll(world) {
  world.state.tool = TOOL_WATER;
  for (let i = 0; i < 24; i += 1) world.water(i);
}

/** Harvest every ready plot. */
function harvestReady(world) {
  world.state.tool = TOOL_HARVEST;
  for (let i = 0; i < 24; i += 1) world.harvestPlot(i);
  world.state.tool = TOOL_WATER;
}

/** Harvest ready plots on even indexes only, leaving the odd ones ready in their beds. */
function harvestReadyHalf(world) {
  world.state.tool = TOOL_HARVEST;
  for (let i = 0; i < 24; i += 1) {
    if (i % 2 === 0) world.harvestPlot(i);
  }
  world.state.tool = TOOL_WATER;
}

/** Buy one seed of a crop when the coins cover it; silently skip when they do not. */
function stockSeed(world, cropIndex) {
  if (world.state.seeds[cropIndex] === 0) world.buySeed(cropIndex);
}

/** The cheapest crop the coins still cover, or -1 when even Wortel is out of reach. */
function cheapestAffordableSeed(world) {
  let best = -1;
  for (let i = 0; i < CROPS.length; i += 1) {
    if (world.state.coins >= CROPS[i].seedPrice && (best === -1 || CROPS[i].seedPrice < CROPS[best].seedPrice)) best = i;
  }
  return best;
}

/** Fill every empty plot with the next crop in the rotation, buying seed as needed. */
function replantEmpty(world, dayNumber) {
  world.state.tool = TOOL_SEED;
  for (let i = 0; i < 24; i += 1) {
    if (world.state.plots[i].crop !== -1) continue;
    let crop = ROTATION[(i + dayNumber) % ROTATION.length];
    if (world.state.seeds[crop] === 0) {
      if (world.state.coins >= CROPS[crop].seedPrice) {
        world.buySeed(crop);
      } else {
        // Coins are short: fall back to the cheapest seed the coins still cover
        // so the bed stays full instead of sitting empty.
        const cheap = cheapestAffordableSeed(world);
        if (cheap === -1) continue;
        world.buySeed(cheap);
        crop = cheap;
      }
    }
    world.state.selectedSeed = crop;
    world.plant(i);
  }
  waterAll(world);
}

/**
 * One tended day: the day ends, everything is watered, ready crops are harvested and
 * (usually) sold, and the empty plots are replanted. On the last day of a scene the
 * caller skips the harvest/sell so the frame shows full beds and a full basket.
 */
function tendDay(world, options) {
  world.endDay();
  waterAll(world);
  if (options.harvest) harvestReady(world);
  if (options.sell) world.sellAll();
  if (options.replant !== false) replantEmpty(world, world.state.day);
  waterAll(world);
}

/** Day one: stock up on cheap seed, plant the first two beds in a mixed pattern. */
function dayOne(world) {
  world.buySeed(0);
  world.buySeed(0);
  world.buySeed(1);
  world.buySeed(1);
  world.buySeed(2);
  const pattern = { 0: 0, 1: 1, 2: 2, 3: 4, 4: 3, 5: 5, 6: 1, 7: 0, 8: 4, 9: 2, 10: 0, 11: 1 };
  world.state.tool = TOOL_SEED;
  for (const [plot, crop] of Object.entries(pattern)) {
    world.state.selectedSeed = crop;
    world.plant(Number(plot));
  }
  waterAll(world);
}

/** Park the watering can over a planted plot, drops falling. */
function parkCan(world, plotIndex) {
  const r = plotRect(plotIndex);
  world.state.cursor = { x: r.x + r.w / 2 + 30, y: r.y + 20, visible: true };
  world.state.tool = TOOL_WATER;
}

/** One grow-only day: the day ends and everything is watered, nothing harvested. */
function growDay(world) {
  world.endDay();
  waterAll(world);
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: title card over a one-day-old garden. play: six days in, mid growth.
 * harvest: ten days in, beds half-ready and a full basket. season: day nine,
 * the first day of Musim Panas, with the season banner up.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'start') {
    dayOne(world);
    world.endDay();
    waterAll(world);
    replantEmpty(world, world.state.day);
    waterAll(world);
    parkCan(world, 5);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    dayOne(world);
    for (let day = 2; day <= 5; day += 1) {
      tendDay(world, { harvest: true, sell: true, replant: true });
    }
    // Day 6: grow only. Day 7: harvest half the newly ready beds into the basket
    // and refill the harvested plots.
    growDay(world);
    world.endDay();
    waterAll(world);
    harvestReadyHalf(world);
    replantEmpty(world, world.state.day);
    waterAll(world);
    parkCan(world, 4);
    return { screen: SCREEN_PLAY, best: world.score() };
  }
  if (name === 'harvest') {
    dayOne(world);
    for (let day = 2; day <= 7; day += 1) {
      tendDay(world, { harvest: true, sell: true, replant: true });
    }
    // Days 8-9: grow only, so crops mature. Day 10: harvest half the ready beds
    // into the basket and refill the harvested plots.
    growDay(world);
    growDay(world);
    world.endDay();
    waterAll(world);
    harvestReadyHalf(world);
    replantEmpty(world, world.state.day);
    waterAll(world);
    parkCan(world, 14);
    return { screen: SCREEN_PLAY, best: world.score() };
  }
  // season: play through to the first day of Musim Panas (day 9).
  dayOne(world);
  for (let day = 2; day <= 6; day += 1) {
    tendDay(world, { harvest: true, sell: true, replant: true });
  }
  // Days 7-8: grow only. Day 9 begins — Musim Panas, banner up — then harvest half
  // the ready beds into the basket and refill the harvested plots.
  growDay(world);
  growDay(world);
  world.endDay();
  waterAll(world);
  harvestReadyHalf(world);
  replantEmpty(world, world.state.day);
  waterAll(world);
  parkCan(world, 18);
  return { screen: SCREEN_PLAY, best: world.score() };
}
