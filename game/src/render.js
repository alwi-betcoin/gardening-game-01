// Every pixel of Kebun Empat Musim, drawn on one canvas: the sky and beds, the six crops
// at five growth stages each, the watering can in hand, the HUD, the 32-day season
// calendar, the seed shop, the harvest basket, the missions and the title card. No image
// files anywhere: all art is canvas shapes, so the game loads nothing over the network.
import {
  FIELD, GARDEN, PANEL, CALENDAR, TOOLBAR, SEASONS, SEASON_DAYS, YEAR_DAYS,
  PALETTE, FONT, FONT_TITLE,
} from './config.js';
import { CROPS, STAGE_NAMES } from './crops.js';
import { TOOL_SEED, TOOL_WATER, TOOL_HARVEST, MISSIONS } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';

// Panel layout, shared by drawPanel and hitTest so clicks always land where drawn.
const PANEL_TOOL_Y = PANEL.y + 26;
const PANEL_SEED_ROW_Y = PANEL.y + 80;
const PANEL_SEED_ROW_H = 25;
const PANEL_SELL_Y = PANEL.y + 306;
const PANEL_BUY_X = PANEL.x + 312;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function plotRect(index) {
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

export function plotIndexAtPoint(x, y) {
  for (let i = 0; i < 24; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function seasonIndexOfDay(day) {
  return Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length;
}

/** Draw one crop at one growth stage, rooted at (x, baseY) on the soil. */
function drawCrop(ctx, crop, stage, wilted, x, baseY) {
  const leaf = wilted ? '#8a7a5a' : crop.leaf;
  const fruit = wilted ? '#9a8a6a' : crop.fruit;
  ctx.save();
  ctx.translate(x, baseY);
  if (wilted) ctx.globalAlpha = 0.75;
  if (stage === 0) {
    // Seeds: three dots pressed into the soil.
    ctx.fillStyle = '#e8dcc0';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.ellipse(dx, -3, 5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves.
    for (const [dx, tilt] of [[-7, -0.5], [7, 0.5]]) {
      ctx.save();
      ctx.translate(dx, -6);
      ctx.rotate(tilt);
      ctx.fillStyle = leaf;
      ctx.beginPath();
      ctx.ellipse(0, -4, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -10);
    ctx.stroke();
  } else if (stage === 2) {
    // Young plant: stem with four leaves.
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -22);
    ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, tilt] of [[-10, -14, -0.7], [10, -14, 0.7], [-7, -24, -0.4], [7, -24, 0.4]]) {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    const tall = crop.id === 'matahari';
    const low = crop.id === 'stroberi' || crop.id === 'labu';
    const height = stage === 3 ? (tall ? 52 : low ? 26 : 36) : (tall ? 66 : low ? 32 : 46);
    // Stem.
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -height);
    ctx.stroke();
    // Leaves along the stem.
    ctx.fillStyle = leaf;
    for (const [dx, dy, tilt, size] of [[-13, -height * 0.4, -0.7, 12], [13, -height * 0.55, 0.7, 12], [-10, -height * 0.8, -0.5, 10], [10, -height * 0.75, 0.5, 10]]) {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.45, size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (crop.id === 'matahari') {
      // Sunflower head: golden petals around a brown centre.
      const cy = -height - 8;
      ctx.fillStyle = fruit;
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        ctx.save();
        ctx.translate(Math.cos(a) * 13, cy + Math.sin(a) * 13);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(6, 0, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#6d4c1f';
      ctx.beginPath();
      ctx.arc(0, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a6a35';
      for (const [dx, dy] of [[-4, -3], [4, -3], [0, 4]]) {
        ctx.beginPath();
        ctx.arc(dx, cy + dy, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.id === 'labu') {
      // Pumpkin: one big ribbed fruit resting on the soil.
      const size = stage === 4 ? 20 : 13;
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.arc(0, -size * 0.55, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c85a10';
      ctx.lineWidth = 2;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.arc(dx * 0.6, -size * 0.55, size * 0.75, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
      }
      ctx.strokeStyle = leaf;
      ctx.beginPath();
      ctx.moveTo(0, -size * 1.1);
      ctx.lineTo(4, -size * 1.1 - 6);
      ctx.stroke();
    } else if (crop.id === 'wortel') {
      // Carrot: feathery tops and an orange shoulder poking out of the soil.
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.moveTo(-7, -2);
      ctx.lineTo(7, -2);
      ctx.lineTo(0, stage === 4 ? 14 : 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3f9e4d';
      ctx.lineWidth = 2;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(dx, -height);
        ctx.lineTo(dx - 3, -height - 8);
        ctx.moveTo(dx, -height);
        ctx.lineTo(dx + 3, -height - 8);
        ctx.stroke();
      }
    } else {
      // Tomat, Cabai, Stroberi: round or long fruits hanging from the plant.
      const fruits = stage === 4 ? 4 : 2;
      const spots = [[-12, -height * 0.45], [12, -height * 0.6], [-6, -height * 0.85], [8, -height * 0.3]];
      for (let i = 0; i < fruits; i += 1) {
        const [fx, fy] = spots[i];
        ctx.fillStyle = fruit;
        if (crop.id === 'cabai') {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(fx < 0 ? 0.5 : -0.5);
          ctx.beginPath();
          ctx.ellipse(0, 0, 4, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(fx, fy, stage === 4 ? 8 : 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath();
          ctx.arc(fx - 2.5, fy - 2.5, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = fruit;
        }
      }
    }
    if (stage === 4 && !wilted) {
      // Ready sparkle.
      ctx.fillStyle = '#fff6b0';
      for (const [sx, sy] of [[-20, -height - 6], [20, -height * 0.5], [0, -height - 16]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

/** The watering can the player holds: a blue can with a rose spout, plus falling drops. */
function drawWateringCan(ctx, x, y, dropping) {
  ctx.save();
  ctx.translate(x, y);
  // Body.
  ctx.fillStyle = '#3f8fd2';
  rr(ctx, -26, -14, 44, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#2f6da8';
  rr(ctx, -26, -14, 44, 8, 8);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2f6da8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(24, 2, 12, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  // Spout with rose head, pointing down-left.
  ctx.strokeStyle = '#2f6da8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-26, 2);
  ctx.lineTo(-44, 16);
  ctx.stroke();
  ctx.fillStyle = '#7fb8e8';
  ctx.beginPath();
  ctx.arc(-46, 18, 7, 0, Math.PI * 2);
  ctx.fill();
  // Drops.
  if (dropping) {
    ctx.fillStyle = '#6fc3ff';
    for (const [dx, dy, r] of [[-48, 32, 3], [-40, 44, 2.5], [-52, 52, 2], [-36, 58, 2.5]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(111,195,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-46, 26);
    ctx.lineTo(-46, 30);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSeedPouch(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c9a86a';
  rr(ctx, -18, -16, 36, 32, 6);
  ctx.fill();
  ctx.fillStyle = '#a87f3f';
  ctx.fillRect(-18, -16, 36, 6);
  ctx.fillStyle = '#7a5a2a';
  ctx.font = 'bold 13px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('🌱', 0, 10);
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let mouse = null;

  function setMouse(point) {
    mouse = point;
  }

  function drawTopBar(state) {
    const { season } = state.seasonInfo;
    ctx.fillStyle = PALETTE.topbar;
    ctx.fillRect(0, 0, FIELD.width, 56);
    ctx.fillStyle = PALETTE.topbarText;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 24px ' + FONT_TITLE;
    ctx.fillText('🌱 KEBUN EMPAT MUSIM', 16, 34);
    // Coins and score.
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px ' + FONT;
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(`🪙 ${state.coins} koin`, 640, 34);
    ctx.fillStyle = PALETTE.topbarText;
    ctx.font = '15px ' + FONT;
    ctx.fillText(`Skor ${state.coins + state.totalHarvest}  ·  Panen ${state.totalHarvest}`, 640, 52);
    // Day, season, weather.
    ctx.textAlign = 'right';
    ctx.font = 'bold 17px ' + FONT;
    ctx.fillStyle = PALETTE.topbarText;
    const dayInYear = ((state.day - 1) % YEAR_DAYS) + 1;
    ctx.fillText(`Hari ${state.day} (ke-${dayInYear} thn)`, 1264, 26);
    ctx.font = '15px ' + FONT;
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(`${season.icon} ${season.name} · ${state.weather ? state.weather.icon + ' ' + state.weather.name : ''}`, 1264, 48);
    ctx.textAlign = 'left';
  }

  function drawCalendar(state) {
    const current = ((state.day - 1) % YEAR_DAYS) + 1;
    const boxW = 38;
    const gap = 1;
    // Season segment labels above the day boxes.
    ctx.textAlign = 'center';
    ctx.font = 'bold 11px ' + FONT;
    for (let s = 0; s < 4; s += 1) {
      const x0 = CALENDAR.x + s * 8 * (boxW + gap);
      ctx.fillStyle = SEASONS[s].accent;
      ctx.fillText(`${SEASONS[s].icon} ${SEASONS[s].name.toUpperCase()}`, x0 + 4 * (boxW + gap) - gap / 2, CALENDAR.y + 11);
    }
    for (let d = 1; d <= 32; d += 1) {
      const x = CALENDAR.x + (d - 1) * (boxW + gap);
      const y = CALENDAR.y + 14;
      const season = SEASONS[seasonIndexOfDay(d)];
      const past = d < current;
      ctx.fillStyle = past ? '#d8d2bd' : season.sky;
      rr(ctx, x, y, boxW, 26, 4);
      ctx.fill();
      if (d === current) {
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 3;
        rr(ctx, x, y, boxW, 26, 4);
        ctx.stroke();
      }
      ctx.fillStyle = '#3a2f1d';
      ctx.font = '11px ' + FONT;
      ctx.fillText(String(d), x + boxW / 2, y + 18);
    }
    ctx.textAlign = 'left';
  }

  function drawGarden(state, screen) {
    const { season } = state.seasonInfo;
    // Grass backdrop.
    ctx.fillStyle = season.ground;
    ctx.fillRect(GARDEN.x - 8, GARDEN.y - 8, 844, 474);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 40; i += 1) {
      const gx = GARDEN.x + ((i * 137) % 820);
      const gy = GARDEN.y + ((i * 89) % 450);
      ctx.beginPath();
      ctx.arc(gx, gy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let row = 0; row < GARDEN.rows; row += 1) {
      const y = GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY);
      ctx.fillStyle = PALETTE.bedEdge;
      rr(ctx, GARDEN.x - 4, y - 6, 836, GARDEN.plotH + 12, 10);
      ctx.fill();
    }
    for (let i = 0; i < 24; i += 1) {
      const plot = state.plots[i];
      const r = plotRect(i);
      const ready = plot.crop !== -1 && state.stageOfPlot(plot) >= 4;
      // Soil.
      ctx.fillStyle = plot.watered ? PALETTE.soilWet : PALETTE.soil;
      rr(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      if (ready) {
        ctx.strokeStyle = '#ffd94d';
        ctx.lineWidth = 3;
        rr(ctx, r.x, r.y, r.w, r.h, 8);
        ctx.stroke();
      }
      // Soil texture dots.
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      for (const [dx, dy] of [[18, 18], [60, 88], [104, 24], [88, 80], [36, 60]]) {
        ctx.beginPath();
        ctx.arc(r.x + dx, r.y + dy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (plot.crop !== -1) {
        const crop = CROPS[plot.crop];
        drawCrop(ctx, crop, state.stageOfPlot(plot), plot.wilted, r.x + r.w / 2, r.y + r.h - 16);
        // Stage label + crop name (short stage word so the tag never overflows).
        const stageLabel = state.stageOfPlot(plot) === 4 ? 'Siap' : STAGE_NAMES[state.stageOfPlot(plot)];
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        rr(ctx, r.x + 6, r.y + 6, 62, 18, 5);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px ' + FONT;
        ctx.textAlign = 'left';
        ctx.fillText(crop.short + ' · ' + stageLabel, r.x + 10, r.y + 19);
        if (plot.wilted) {
          ctx.fillStyle = '#c0392b';
          ctx.font = 'bold 12px ' + FONT;
          ctx.fillText('💧 LAYU!', r.x + 72, r.y + 19);
        } else if (ready) {
          ctx.fillStyle = '#ffd94d';
          ctx.font = 'bold 12px ' + FONT;
          ctx.fillText('✦ PANEN', r.x + 70, r.y + 19);
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.font = '11px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('petak kosong', r.x + r.w / 2, r.y + r.h / 2 + 4);
        ctx.textAlign = 'left';
      }
      if (plot.watered && plot.crop !== -1) {
        ctx.fillStyle = '#6fc3ff';
        ctx.font = '14px ' + FONT;
        ctx.textAlign = 'right';
        ctx.fillText('💧', r.x + r.w - 8, r.y + r.h - 8);
        ctx.textAlign = 'left';
      }
    }
    // Season banner.
    if (state.seasonBanner) {
      const b = state.seasonBanner;
      ctx.fillStyle = 'rgba(44,36,22,0.88)';
      rr(ctx, 180, 130, 500, 64, 12);
      ctx.fill();
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 2;
      rr(ctx, 180, 130, 500, 64, 12);
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 24px ' + FONT_TITLE;
      ctx.textAlign = 'center';
      ctx.fillText(`${b.season.icon} MUSIM ${b.season.name.toUpperCase()} TIBA!`, 430, 158);
      ctx.font = '13px ' + FONT;
      ctx.fillStyle = '#fff';
      ctx.fillText('Tanaman favorit musim ini bernilai 1,5× saat dijual.', 430, 180);
      ctx.textAlign = 'left';
    }
    // Day summary strip.
    if (state.daySummary && screen === SCREEN_PLAY) {
      const s = state.daySummary;
      ctx.fillStyle = 'rgba(44,36,22,0.85)';
      rr(ctx, GARDEN.x, GARDEN.y + 460, 828, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '13px ' + FONT;
      ctx.textAlign = 'left';
      ctx.fillText(`Hari ${s.day} selesai (${s.weather}): ${s.grew} tanaman tumbuh · ${s.ready} siap panen${s.wilted ? ` · ${s.wilted} layu` : ''}`, GARDEN.x + 10, GARDEN.y + 475);
    }
  }

  function drawPanel(state) {
    const { season } = state.seasonInfo;
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12);
    ctx.stroke();
    // Tool row.
    ctx.fillStyle = PALETTE.panelText;
    ctx.font = 'bold 14px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText('ALAT  (klik / tombol)', PANEL.x + 12, PANEL.y + 22);
    const tools = [
      { id: TOOL_SEED, label: '🌱 Benih [B]' },
      { id: TOOL_WATER, label: '💧 Siram [W]' },
      { id: TOOL_HARVEST, label: '🧺 Panen [H]' },
    ];
    tools.forEach((tool, i) => {
      const bx = PANEL.x + 12 + i * 130;
      const active = state.tool === tool.id;
      ctx.fillStyle = active ? '#4e7a3a' : '#e8e0c8';
      rr(ctx, bx, PANEL_TOOL_Y, 122, 30, 8);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = '#ffd94d';
        ctx.lineWidth = 2;
        rr(ctx, bx, PANEL_TOOL_Y, 122, 30, 8);
        ctx.stroke();
      }
      ctx.fillStyle = active ? '#fff' : PALETTE.panelText;
      ctx.font = 'bold 13px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(tool.label, bx + 61, PANEL_TOOL_Y + 20);
    });
    ctx.textAlign = 'left';
    // Seed shop.
    ctx.fillStyle = PALETTE.panelText;
    ctx.font = 'bold 14px ' + FONT;
    ctx.fillText('BENIH & TOKO  — klik baris untuk memilih', PANEL.x + 12, PANEL.y + 74);
    CROPS.forEach((crop, i) => {
      const y = PANEL_SEED_ROW_Y + i * PANEL_SEED_ROW_H;
      const selected = state.selectedSeed === i && state.tool === TOOL_SEED;
      ctx.fillStyle = selected ? '#fff3c4' : (i % 2 === 0 ? '#f2ecd4' : '#efe8cf');
      rr(ctx, PANEL.x + 10, y, PANEL.w - 20, 23, 6);
      ctx.fill();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.arc(PANEL.x + 24, y + 12, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(PANEL.x + 24, y + 12, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.panelText;
      ctx.font = 'bold 13px ' + FONT;
      ctx.textAlign = 'left';
      ctx.fillText(`${i + 1}. ${crop.name}`, PANEL.x + 38, y + 16);
      ctx.font = '12px ' + FONT;
      ctx.fillStyle = PALETTE.muted;
      const favName = SEASONS.find((s) => s.id === crop.favourite).name;
      ctx.fillText(`${crop.growDays} hari · ${crop.favourite === season.id ? '★ ' : ''}${favName}`, PANEL.x + 168, y + 16);
      ctx.fillStyle = PALETTE.panelText;
      ctx.font = 'bold 13px ' + FONT;
      ctx.textAlign = 'right';
      ctx.fillText(`x${state.seeds[i]}`, PANEL.x + 300, y + 16);
      // Buy button.
      ctx.fillStyle = '#4e7a3a';
      rr(ctx, PANEL_BUY_X, y + 2, 76, 19, 5);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(`Beli ${crop.seedPrice}🪙`, PANEL.x + 350, y + 16);
      ctx.textAlign = 'left';
    });
    // Harvest basket, two columns x three rows.
    ctx.fillStyle = PALETTE.panelText;
    ctx.font = 'bold 14px ' + FONT;
    ctx.fillText('KERANJANG PANEN', PANEL.x + 12, PANEL.y + 250);
    let totalValue = 0;
    CROPS.forEach((crop, i) => {
      const value = state.harvest[i] * (season.id === crop.favourite ? Math.round(crop.sellPrice * 1.5) : crop.sellPrice);
      totalValue += value;
      const col = i % 2;
      const row = Math.floor(i / 2);
      const hx = PANEL.x + 16 + col * 200;
      const hy = PANEL.y + 258 + row * 16;
      ctx.fillStyle = state.harvest[i] > 0 ? PALETTE.panelText : PALETTE.muted;
      ctx.font = '13px ' + FONT;
      ctx.textAlign = 'left';
      ctx.fillText(`${crop.name}  x${state.harvest[i]}  =  ${value}🪙`, hx, hy + 12);
    });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4e7a3a';
    rr(ctx, PANEL.x + 12, PANEL_SELL_Y, PANEL.w - 24, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(`💰 Jual Semua Panen  [S]  —  ${totalValue}🪙`, PANEL.x + PANEL.w / 2, PANEL_SELL_Y + 19);
    ctx.textAlign = 'left';
    // Missions, two columns x two rows.
    ctx.fillStyle = PALETTE.panelText;
    ctx.font = 'bold 14px ' + FONT;
    ctx.fillText('MISI', PANEL.x + 12, PANEL.y + 356);
    MISSIONS.forEach((mission, i) => {
      const done = state.missionsDone[i];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const mx = PANEL.x + 16 + col * 200;
      const my = PANEL.y + 364 + row * 18;
      ctx.fillStyle = done ? '#3f7a2e' : PALETTE.muted;
      ctx.font = '12px ' + FONT;
      ctx.textAlign = 'left';
      ctx.fillText(`${done ? '✅' : '○'} ${mission.text} +${mission.reward}🪙`, mx, my + 12);
    });
    // Footnote.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = 'italic 12px ' + FONT;
    ctx.fillText('★ = favorit musim ini, nilai jual 1,5×. Hujan menyiram gratis.', PANEL.x + 12, PANEL.y + 424);
    ctx.fillText('Musim Dingin: semua tanaman tumbuh setengah, kecuali', PANEL.x + 12, PANEL.y + 442);
    ctx.fillText('Wortel & Labu yang tahan dingin.', PANEL.x + 12, PANEL.y + 460);
  }

  function drawToolbar(state, screen) {
    ctx.fillStyle = '#efe8cf';
    rr(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    rr(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 12);
    ctx.stroke();
    // Quick seed slots.
    ctx.fillStyle = PALETTE.panelText;
    ctx.font = 'bold 12px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText('BENIH CEPAT [1–6]', TOOLBAR.x + 12, TOOLBAR.y + 18);
    CROPS.forEach((crop, i) => {
      const bx = TOOLBAR.x + 12 + i * 62;
      const by = TOOLBAR.y + 26;
      const selected = state.selectedSeed === i && state.tool === TOOL_SEED;
      ctx.fillStyle = selected ? '#fff3c4' : '#fff';
      rr(ctx, bx, by, 54, 54, 8);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#4e7a3a';
        ctx.lineWidth = 3;
        rr(ctx, bx, by, 54, 54, 8);
        ctx.stroke();
      }
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.arc(bx + 27, by + 22, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(bx + 27, by + 22, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.panelText;
      ctx.font = 'bold 11px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(`${i + 1} · x${state.seeds[i]}`, bx + 27, by + 46);
    });
    ctx.textAlign = 'left';
    // Big action buttons.
    const buttons = [
      { label: '🌙 Akhiri Hari  [Spasi]', w: 210, id: 'endDay', main: true },
      { label: '💰 Jual  [S]', w: 120, id: 'sell' },
      { label: state.muted ? '🔇 Suara [M]' : '🔊 Suara [M]', w: 130, id: 'mute' },
      { label: '⏸ Jeda [P]', w: 110, id: 'pause' },
      { label: '↺ Ulang [R]', w: 110, id: 'restart' },
    ];
    let bx = TOOLBAR.x + 400;
    for (const button of buttons) {
      ctx.fillStyle = button.main ? '#b8860b' : '#4e7a3a';
      rr(ctx, bx, TOOLBAR.y + 26, button.w, 54, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(button.label, bx + button.w / 2, TOOLBAR.y + 59);
      bx += button.w + 10;
    }
    ctx.textAlign = 'left';
    // Latest log line and hint.
    if (state.log[0]) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '12px ' + FONT;
      ctx.fillText(state.log[0], TOOLBAR.x + 12, TOOLBAR.y + 98);
    }
    ctx.fillStyle = PALETTE.panelText;
    ctx.font = '12px ' + FONT;
    ctx.fillText('Klik petak: tanam / siram / panen sesuai alat yang aktif.', TOOLBAR.x + 400, TOOLBAR.y + 98);
    void screen;
  }

  function drawTitleCard(state, best) {
    ctx.fillStyle = 'rgba(20,32,18,0.55)';
    ctx.fillRect(0, 56, FIELD.width, 664);
    const cx = 170;
    const cy = 140;
    const cw = 520;
    const ch = 320;
    ctx.fillStyle = '#fdf8e7';
    rr(ctx, cx, cy, cw, ch, 16);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 3;
    rr(ctx, cx, cy, cw, ch, 16);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2e4a2f';
    ctx.font = 'bold 36px ' + FONT_TITLE;
    ctx.fillText('🌱 Kebun Empat Musim', 430, cy + 56);
    ctx.font = 'italic 15px ' + FONT;
    ctx.fillStyle = '#7a6a4d';
    ctx.fillText('Sebuah kebun kecil yang hidup sepanjang tahun', 430, cy + 84);
    ctx.font = '14px ' + FONT;
    ctx.fillStyle = '#3a2f1d';
    const lines = [
      'Tanam 6 tanaman di 24 petak, siram setiap hari, dan panen saat matang.',
      'Tiap musim memberi bonus 1,5× pada tanaman favoritnya — dan Musim',
      'Dingin memperlambat semua tanaman kecuali Wortel dan Labu.',
      '',
      'Klik petak untuk menanam / menyiram / memanen · 1–6 pilih benih',
      'W siram · H panen · Spasi akhiri hari · S jual panen · B toko',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 430, cy + 118 + i * 21));
    ctx.fillStyle = '#4e7a3a';
    rr(ctx, 280, cy + 244, 300, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 17px ' + FONT;
    ctx.fillText('▶  Mulai Berkebun  (Spasi / klik)', 430, cy + 272);
    if (best > 0) {
      ctx.fillStyle = '#7a6a4d';
      ctx.font = '13px ' + FONT;
      ctx.fillText(`Skor terbaik: ${best}`, 430, cy + 300);
    }
    ctx.textAlign = 'left';
    void state;
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20,32,18,0.6)';
    ctx.fillRect(0, 56, FIELD.width, 664);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px ' + FONT_TITLE;
    ctx.fillText('⏸  Jeda', 640, 340);
    ctx.font = '16px ' + FONT;
    ctx.fillText('Tekan P atau klik untuk lanjut berkebun.', 640, 376);
    ctx.textAlign = 'left';
  }

  function drawCursor(state) {
    const point = state.cursor.visible ? state.cursor : mouse;
    if (!point) return;
    const overPlot = plotIndexAtPoint(point.x, point.y) >= 0;
    if (state.tool === TOOL_WATER) {
      drawWateringCan(ctx, point.x, point.y - 6, overPlot);
    } else if (state.tool === TOOL_SEED) {
      drawSeedPouch(ctx, point.x, point.y);
    } else {
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.fillStyle = '#8a6a42';
      rr(ctx, -20, -12, 40, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('🧺', 0, 4);
      ctx.restore();
      ctx.textAlign = 'left';
    }
  }

  function draw(state, screen, best) {
    const season = SEASONS[seasonIndexOfDay(state.day)];
    const enriched = { ...state, seasonInfo: { season } };
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, season.sky);
    sky.addColorStop(1, '#f7f3e3');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawTopBar(enriched);
    drawCalendar(enriched);
    drawGarden(enriched, screen);
    drawPanel(enriched);
    drawToolbar(enriched, screen);
    if (screen === SCREEN_TITLE) drawTitleCard(enriched, best);
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_PLAY || screen === SCREEN_TITLE) drawCursor(enriched);
    // Hide the OS cursor over the canvas; the watering can is the cursor.
    canvas.style.cursor = 'none';
  }

  return { draw, setMouse, plotIndexAtPoint };
}

/** Resolve a click (logical coords) to a game action. Returns null when nothing was hit. */
export function hitTest(x, y, state) {
  const plot = plotIndexAtPoint(x, y);
  if (plot >= 0) return { type: 'plot', index: plot };
  // Tool buttons in the panel.
  if (y >= PANEL_TOOL_Y && y <= PANEL_TOOL_Y + 30) {
    for (let i = 0; i < 3; i += 1) {
      const bx = PANEL.x + 12 + i * 130;
      if (x >= bx && x <= bx + 122) return { type: 'tool', index: i };
    }
  }
  // Seed rows: click selects the seed; the buy button buys one.
  for (let i = 0; i < CROPS.length; i += 1) {
    const rowY = PANEL_SEED_ROW_Y + i * PANEL_SEED_ROW_H;
    if (y >= rowY && y <= rowY + 23) {
      if (x >= PANEL_BUY_X && x <= PANEL_BUY_X + 76) return { type: 'buy', index: i };
      if (x >= PANEL.x + 10 && x <= PANEL.x + PANEL.w - 10) return { type: 'seed', index: i };
    }
  }
  // Sell button.
  if (y >= PANEL_SELL_Y && y <= PANEL_SELL_Y + 28 && x >= PANEL.x + 12 && x <= PANEL.x + PANEL.w - 12) {
    return { type: 'sell' };
  }
  // Toolbar quick seed slots and action buttons.
  if (y >= TOOLBAR.y + 26 && y <= TOOLBAR.y + 80) {
    for (let i = 0; i < CROPS.length; i += 1) {
      const bx = TOOLBAR.x + 12 + i * 62;
      if (x >= bx && x <= bx + 54) return { type: 'seed', index: i };
    }
    const buttons = [
      { id: 'endDay', w: 210 }, { id: 'sell', w: 120 }, { id: 'mute', w: 130 },
      { id: 'pause', w: 110 }, { id: 'restart', w: 110 },
    ];
    let bx = TOOLBAR.x + 400;
    for (const button of buttons) {
      if (x >= bx && x <= bx + button.w) return { type: button.id };
      bx += button.w + 10;
    }
  }
  return null;
}
