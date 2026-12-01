// The six crops of Kebun Empat Musim. Each one is an original garden plant with its own
// schedule, price, favourite season and look: a fast cheap root, a steady fruit, a hot
// pepper, a slow heavy squash, a sweet berry and a tall sun flower. `growDays` is how many
// watered days it takes to reach the ready stage; `coldHardy` crops keep full speed in
// Musim Dingin while the others grow at half speed there.

export const CROPS = [
  {
    id: 'wortel', name: 'Wortel', short: 'Wrt', growDays: 2, seedPrice: 3, sellPrice: 6,
    favourite: 'dingin', coldHardy: true,
    leaf: '#3f9e4d', fruit: '#e8722a', blurb: 'Cepat panen, tahan dingin.',
  },
  {
    id: 'tomat', name: 'Tomat', short: 'Tmt', growDays: 3, seedPrice: 5, sellPrice: 11,
    favourite: 'panas', coldHardy: false,
    leaf: '#2f7d32', fruit: '#d9382b', blurb: 'Buah merah andalan kebun.',
  },
  {
    id: 'cabai', name: 'Cabai', short: 'Cb', growDays: 4, seedPrice: 6, sellPrice: 14,
    favourite: 'panas', coldHardy: false,
    leaf: '#2e7d32', fruit: '#c62828', blurb: 'Pedas, paling laku di musim panas.',
  },
  {
    id: 'labu', name: 'Labu', short: 'Lb', growDays: 5, seedPrice: 8, sellPrice: 18,
    favourite: 'gugur', coldHardy: true,
    leaf: '#558b2f', fruit: '#ef7d1a', blurb: 'Lambat tapi berat dan mahal.',
  },
  {
    id: 'stroberi', name: 'Stroberi', short: 'Str', growDays: 4, seedPrice: 7, sellPrice: 16,
    favourite: 'semi', coldHardy: false,
    leaf: '#388e3c', fruit: '#e91e63', blurb: 'Manis, kesayangan musim semi.',
  },
  {
    id: 'matahari', name: 'Bunga Matahari', short: 'Mth', growDays: 6, seedPrice: 9, sellPrice: 20,
    favourite: 'panas', coldHardy: false,
    leaf: '#33691e', fruit: '#fdd835', blurb: 'Tertinggi, termahal, tersabar.',
  },
];

export const STAGE_NAMES = ['Benih', 'Kecambah', 'Tumbuh', 'Dewasa', 'Siap Panen'];
export const STAGE_COUNT = 5;

/** Growth points a crop needs before it is ready: 4 stage steps, one per watered day-share. */
export function growthNeeded(crop) {
  return crop.growDays;
}

/** Stage (0-4) from watered-day progress, where progress is counted in watered days. */
export function stageFor(crop, progress) {
  if (progress <= 0) return 0;
  const stage = Math.floor((progress / crop.growDays) * 4);
  return Math.min(4, stage);
}

/** Coins one harvested crop sells for, with the favourite-season bonus applied. */
export function sellValue(crop, seasonId) {
  if (seasonId === crop.favourite) return Math.round(crop.sellPrice * 1.5);
  return crop.sellPrice;
}
