// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps only for the cursor animation, and the renderer paints what is there. The game
// moves between three screens: title, play and paused. A day ends only when the player
// says so (Space or the button), so growth is a decision, not a timer.
//
// ?seed=N fixes the weather pattern. ?shot=start|play|harvest|season (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, FIELD } from './config.js';
import { createRandom } from './random.js';
import { createWorld, TOOL_SEED, TOOL_WATER, TOOL_HARVEST } from './world.js';
import {
  ACTION_END_DAY, ACTION_SELL, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART,
  ACTION_CONFIRM, createInput,
} from './input.js';
import { createRenderer, hitTest, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function toLogical(clientX, clientY, rectW, rectH) {
  return { x: (clientX / rectW) * FIELD.width, y: (clientY / rectH) * FIELD.height };
}

function runShot(name) {
  fitCanvas();
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  const input = createInput(canvas, toLogical);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let muted = false;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    audio.unlock();
    announce('Berkebun! Pilih benih, tanam, siram setiap hari, panen saat matang.');
  }

  function applyClick(hit) {
    if (!hit) return;
    audio.unlock();
    if (hit.type === 'plot') {
      const plot = world.state.plots[hit.index];
      if (world.state.tool === TOOL_SEED) {
        if (world.plant(hit.index)) audio.plant();
      } else if (world.state.tool === TOOL_WATER) {
        if (world.water(hit.index)) audio.water();
      } else if (world.state.tool === TOOL_HARVEST) {
        if (world.harvestPlot(hit.index)) audio.harvest();
      }
      void plot;
    } else if (hit.type === 'tool') {
      world.state.tool = [TOOL_SEED, TOOL_WATER, TOOL_HARVEST][hit.index];
      audio.click();
    } else if (hit.type === 'seed') {
      world.state.selectedSeed = hit.index;
      world.state.tool = TOOL_SEED;
      audio.click();
    } else if (hit.type === 'buy') {
      if (world.buySeed(hit.index)) audio.coin();
    } else if (hit.type === 'sell') {
      if (world.sellAll() > 0) audio.coin();
    } else if (hit.type === 'endDay') {
      endDay();
    } else if (hit.type === 'mute') {
      toggleMute();
    } else if (hit.type === 'pause') {
      screen = screen === SCREEN_PLAY ? SCREEN_PAUSED : SCREEN_PLAY;
    } else if (hit.type === 'restart') {
      startGame();
    }
  }

  function endDay() {
    const events = world.endDay();
    audio.season();
    const score = world.score();
    if (score > best) {
      best = score;
      saveBest(best);
    }
    announce(`Hari ${world.state.day}. ${world.state.daySummary.grew} tanaman tumbuh.`);
    void events;
  }

  function toggleMute() {
    muted = !muted;
    world.state.muted = muted;
    audio.setMuted(muted);
  }

  function handleActions() {
    const actions = input.takeActions();
    const seedKey = input.takeSeedKey();
    const toolKey = input.takeToolKey();
    if (seedKey >= 0) {
      world.state.selectedSeed = seedKey;
      world.state.tool = TOOL_SEED;
    }
    if (toolKey === 'water') world.state.tool = TOOL_WATER;
    else if (toolKey === 'harvest') world.state.tool = TOOL_HARVEST;
    else if (toolKey === 'seed') world.state.tool = TOOL_SEED;

    for (const click of input.takeClicks()) {
      if (screen === SCREEN_TITLE) {
        startGame();
        continue;
      }
      if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        continue;
      }
      applyClick(hitTest(click.x, click.y, world.state));
    }
    if (screen === SCREEN_TITLE && (actions & ACTION_CONFIRM || actions & ACTION_END_DAY)) {
      startGame();
      return;
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Jeda.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Lanjut berkebun.');
      }
    }
    if (screen !== SCREEN_PLAY) return;
    if (actions & ACTION_END_DAY) endDay();
    if (actions & ACTION_SELL && world.sellAll() > 0) audio.coin();
    if (actions & ACTION_MUTE) toggleMute();
    if (actions & ACTION_RESTART) startGame();
    const mouse = input.mouse();
    if (mouse) renderer.setMouse(mouse);
  }

  function frame() {
    requestAnimationFrame(frame);
    handleActions();
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting a day end unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    }
  });

  world.state.muted = false;
  announce('Kebun Empat Musim. Tekan Spasi atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
