// Core configuration, crop catalogue, seasonal palettes, weather rules, and layout geometry.

export const WIDTH = 1280;
export const HEIGHT = 720;

export const DAYS_PER_SEASON = 28;
export const DAY_START_MIN = 6 * 60;   // 06:00
export const DAY_END_MIN = 22 * 60;    // 22:00
export const START_COINS = 60;

export const GARDEN_W = 940;
export const TOP_BAR_H = 64;
export const BOTTOM_BAR_H = 72;
export const SIDEBAR_X = GARDEN_W;
export const SIDEBAR_W = WIDTH - GARDEN_W;

// 4 raised beds, each a 4x2 grid of plots (32 plots total).
export const BED_COLS = 4;
export const BED_ROWS = 2;
export const PLOT_W = 78;
export const PLOT_H = 74;
export const PLOT_GAP_X = 6;
export const PLOT_GAP_Y = 6;
export const BED_PAD = 12;

export const BED_W = BED_COLS * PLOT_W + (BED_COLS - 1) * PLOT_GAP_X + BED_PAD * 2; // 354
export const BED_H = BED_ROWS * PLOT_H + (BED_ROWS - 1) * PLOT_GAP_Y + BED_PAD * 2; // 178

export const BEDS = [
  { id: 0, label: 'North-West Bed', x: 74,  y: 192 },
  { id: 1, label: 'North-East Bed', x: 512, y: 192 },
  { id: 2, label: 'South-West Bed', x: 74,  y: 428 },
  { id: 3, label: 'South-East Bed', x: 512, y: 428 },
];

export const PATH_CENTER_X = 470;
export const PATH_CENTER_Y = 399;

export const TOOLS = [
  { id: 'plant',   key: '1', label: 'Plant',   timeCost: 25, desc: 'Sow 1 selected seed' },
  { id: 'water',   key: '2', label: 'Water',   timeCost: 20, desc: '+45 moisture' },
  { id: 'harvest', key: '3', label: 'Harvest', timeCost: 25, desc: 'Pick ripe (-12 fert)' },
  { id: 'compost', key: '4', label: 'Clear / Compost', timeCost: 25, desc: 'Clear crop or +30 fert' },
];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

export const SEASON_PALETTES = {
  Spring: {
    name: 'Spring',
    grassBase: '#6ba955',
    grassLight: '#82be66',
    grassDark: '#558f43',
    pathStone: '#d9ccb4',
    pathGrout: '#9a8c74',
    fenceWood: '#b38052',
    fenceDark: '#7a5230',
    treeLeaf1: '#6cb968',
    treeLeaf2: '#9bd887',
    treeAccent: '#f8b9cb',
    flowerColors: ['#f8a5c2', '#fff1a8', '#c7a4ff', '#ffffff'],
    bedTimber: '#a97142',
    bedTimberDark: '#754926',
    headerBg: '#2e4c34',
    headerAccent: '#f4b5c8',
    ambientKind: 'petals',
    ambientColor: '#ffd1df',
    butterflies: true,
    skyTint: 'rgba(255, 245, 228, 0.06)',
    weatherWeights: { Sunny: 42, Cloudy: 26, Rain: 30, Heatwave: 2, Frost: 0 },
  },
  Summer: {
    name: 'Summer',
    grassBase: '#4f9442',
    grassLight: '#64ab52',
    grassDark: '#3d7a33',
    pathStone: '#dfd0b2',
    pathGrout: '#948367',
    fenceWood: '#9e6b3d',
    fenceDark: '#6b4524',
    treeLeaf1: '#357b39',
    treeLeaf2: '#55a04b',
    treeAccent: '#86c96a',
    flowerColors: ['#ffd447', '#ff8552', '#70c1ff', '#ff6b9d'],
    bedTimber: '#9b6438',
    bedTimberDark: '#693f1f',
    headerBg: '#24452b',
    headerAccent: '#f6c84c',
    ambientKind: 'pollen',
    ambientColor: '#fff5b8',
    butterflies: true,
    skyTint: 'rgba(255, 232, 165, 0.08)',
    weatherWeights: { Sunny: 48, Cloudy: 18, Rain: 18, Heatwave: 16, Frost: 0 },
  },
  Autumn: {
    name: 'Autumn',
    grassBase: '#8e8c45',
    grassLight: '#a6a151',
    grassDark: '#747236',
    pathStone: '#d1be9f',
    pathGrout: '#877259',
    fenceWood: '#8c5a35',
    fenceDark: '#5b371e',
    treeLeaf1: '#c85a28',
    treeLeaf2: '#e88b2d',
    treeAccent: '#f4c043',
    flowerColors: ['#e87a2e', '#d9483b', '#f2bd41', '#c6684f'],
    bedTimber: '#8d5630',
    bedTimberDark: '#5c341a',
    headerBg: '#4c3222',
    headerAccent: '#f09441',
    ambientKind: 'leaves',
    ambientColor: '#e47a32',
    butterflies: false,
    skyTint: 'rgba(245, 174, 92, 0.11)',
    weatherWeights: { Sunny: 32, Cloudy: 34, Rain: 30, Heatwave: 4, Frost: 0 },
  },
  Winter: {
    name: 'Winter',
    grassBase: '#8ca5a2',
    grassLight: '#abc2bf',
    grassDark: '#708a88',
    pathStone: '#c8d2d6',
    pathGrout: '#819096',
    fenceWood: '#7a685b',
    fenceDark: '#4f4239',
    treeLeaf1: '#5c7c7d',
    treeLeaf2: '#9ab9bd',
    treeAccent: '#e6f3f7',
    flowerColors: ['#d8eef7', '#b4d8e8', '#ffffff', '#9dc2d6'],
    bedTimber: '#7d5a42',
    bedTimberDark: '#523828',
    headerBg: '#273c4a',
    headerAccent: '#a5daf0',
    ambientKind: 'snow',
    ambientColor: '#ffffff',
    butterflies: false,
    skyTint: 'rgba(185, 224, 248, 0.12)',
    weatherWeights: { Sunny: 22, Cloudy: 34, Rain: 10, Heatwave: 0, Frost: 34 },
  },
};

export const WEATHER_INFO = {
  Sunny:    { label: 'Sunny',    moistureDecay: 24, rainBonus: 0,  color: '#f7c544' },
  Cloudy:   { label: 'Cloudy',   moistureDecay: 14, rainBonus: 0,  color: '#b6c4cf' },
  Rain:     { label: 'Rain',     moistureDecay: 6,  rainBonus: 35, color: '#5fb4f2' },
  Heatwave: { label: 'Heatwave', moistureDecay: 48, rainBonus: 0,  color: '#f26a3d' },
  Frost:    { label: 'Frost',    moistureDecay: 16, rainBonus: 0,  color: '#9ce2ff' },
};

// 5 original crops with distinct schedules, regrowth, seasons, and prices.
export const CROPS = [
  {
    id: 'radish',
    name: 'Dawn Radish',
    short: 'Radish',
    seedPrice: 8,
    baseSell: 18,
    days: 2,
    season: 'Spring',
    regrows: false,
    startSeeds: 6,
    color: '#e54d6d',
    accent: '#fff0f3',
    leaf: '#4ca64c',
  },
  {
    id: 'carrot',
    name: 'Ember Carrot',
    short: 'Carrot',
    seedPrice: 14,
    baseSell: 34,
    days: 3,
    season: 'Autumn',
    regrows: false,
    startSeeds: 4,
    color: '#f27829',
    accent: '#ffc46b',
    leaf: '#469e49',
  },
  {
    id: 'wheat',
    name: 'Sun Wheat',
    short: 'Wheat',
    seedPrice: 16,
    baseSell: 40,
    days: 3,
    season: 'Summer',
    regrows: false,
    startSeeds: 4,
    color: '#e6b835',
    accent: '#fff099',
    leaf: '#7ca83c',
  },
  {
    id: 'berry',
    name: 'Berry Vine',
    short: 'Berry',
    seedPrice: 28,
    baseSell: 32,
    days: 4,
    season: 'Summer',
    regrows: true,
    regrowStage: 2,
    startSeeds: 2,
    color: '#8f39a6',
    accent: '#e08ef5',
    leaf: '#368a4b',
  },
  {
    id: 'melon',
    name: 'Moon Melon',
    short: 'Melon',
    seedPrice: 48,
    baseSell: 145,
    days: 7,
    season: 'Summer',
    regrows: false,
    startSeeds: 1,
    color: '#5ec9b0',
    accent: '#d9f9ef',
    leaf: '#2f825b',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const STAGE_NAMES = ['Seeds', 'Sprout', 'Young', 'Mature', 'Ripe'];

export function getPlotRect(plot) {
  const bed = BEDS[plot.bed];
  const x = bed.x + BED_PAD + plot.col * (PLOT_W + PLOT_GAP_X);
  const y = bed.y + BED_PAD + plot.row * (PLOT_H + PLOT_GAP_Y);
  return { x, y, w: PLOT_W, h: PLOT_H, cx: x + PLOT_W * 0.5, cy: y + PLOT_H * 0.5 };
}

export function formatClock(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
