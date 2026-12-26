// The landscapes to pick from at the start. All of them go on without an end and ride the same, only the look differs.
// top = what covers the hills; ground = their stripes from the edge down; edge = the lightest colour on the rim; small, tall = what grows there, in the order it is drawn from
// sky = colours by day; leaf = colours of the tree tops; air = what drifts by
const meadow = (edge, ground, small) => ({ edge, ground, small });
export const LANDS = [
  { id: 'wiese', name: 'Wiese', top: 'grass', air: 'butterfly', tall: ['apple', 'apple', 'birch'], isles: [
    meadow('#c4ee62', ['#7fd045', '#62bd38', '#4fae35', '#45a033', '#3b9132', '#33832f'], ['daisy', 'daisy', 'butter']),
    meadow('#cdf07a', ['#8ad650', '#6bc441', '#57b43b', '#4aa538', '#3f9635', '#358632'], ['clover', 'daisy', 'clover']),
    meadow('#b7ea5c', ['#73ca47', '#56b83c', '#46a83a', '#3b9a38', '#328b35', '#2a7c32'], ['poppy', 'poppy', 'daisy']),
    meadow('#d2ee6b', ['#93d64a', '#74c33a', '#5fb236', '#50a233', '#439231', '#38832e'], ['butter', 'puff', 'butter']),
    meadow('#b4eca0', ['#6ecb63', '#50b853', '#40a74b', '#369844', '#2e893e', '#277a38'], ['bell', 'daisy', 'bell']),
    meadow('#c9f05e', ['#80d23e', '#60c033', '#4cb033', '#40a132', '#369230', '#2d832e'], ['tulip', 'butter', 'tulip'])],
    sky: {} },
  { id: 'kirschbluete', name: 'Kirschblüte', top: 'grass', air: 'petal', tall: ['cherry', 'cherry', 'cherry', 'birch'], isles: [
    meadow('#d8f29a', ['#a4dd74', '#86cc62', '#70bd59', '#60ae54', '#539f4f', '#479049'], ['clover', 'daisy', 'clover']),
    meadow('#e0f3a2', ['#afe07a', '#90d068', '#7ac15f', '#69b159', '#5ba253', '#4e934d'], ['tulip', 'clover', 'daisy'])],
    sky: { sky: '#b9e3ee', low: '#fdeef0', ring: '#d3edf0', far: '#e9c3cc', near: '#a9d6a4', sea: '#58b5cf', wave: '#d6f1f3', cloud: '#fffafa', sun: '#fff0a8' } },
  { id: 'strand', name: 'Strand', top: 'sand', air: 'gull', tall: ['palm', 'palm', 'parasol'], isles: [
    meadow('#fff3c9', ['#fbe3a0', '#f5d588', '#ecc674', '#e0b464', '#d2a157', '#c28e4c'], ['shell', 'starfish', 'reed']),
    meadow('#fff6d8', ['#fdeab2', '#f7dc9a', '#eecc84', '#e3ba72', '#d6a764', '#c69457'], ['reed', 'shell', 'reed'])],
    sky: { sky: '#7fd4ee', low: '#d9f6f0', ring: '#9fe0f1', far: '#8ccfb0', near: '#5fbb98', sea: '#1fb3c4', wave: '#c9f6ef' } },
  { id: 'herbst', name: 'Herbst', top: 'grass', air: 'leaf', tall: ['maple', 'maple', 'maple', 'birch'], isles: [
    meadow('#efe27a', ['#cfcb4e', '#b8b843', '#a2a63d', '#8e953a', '#7c8437', '#6b7433'], ['mushroom', 'pumpkin', 'butter']),
    meadow('#f3d872', ['#ddc04a', '#c8ab40', '#b1983b', '#9b8638', '#867535', '#736531'], ['pumpkin', 'mushroom', 'mushroom'])],
    sky: { sky: '#a9d9e6', low: '#fbeccb', ring: '#c4e3e4', far: '#e2b983', near: '#c99a56', sea: '#4c9fb8', wave: '#dcf0ea', cloud: '#fffaf0', sun: '#ffd966' } },
  { id: 'schnee', name: 'Schnee', top: 'snow', air: 'snow', tall: ['fir', 'fir', 'fir', 'snowman'], isles: [
    meadow('#ffffff', ['#e8f4fb', '#d3e8f5', '#bfdcee', '#abcfe6', '#97c1dd', '#84b2d2'], ['berry', 'crystal', 'berry']),
    meadow('#ffffff', ['#e6f5f6', '#cfe9ed', '#b9dce3', '#a4cfd9', '#90c1ce', '#7db2c1'], ['crystal', 'berry', 'berry'])],
    sky: { sky: '#9fd0ea', low: '#e6f3f8', ring: '#b6dcef', far: '#c3ddeb', near: '#9cc6da', sea: '#3d87b4', wave: '#e4f5fb', sun: '#fff2b8' } },
  { id: 'zuckerland', name: 'Zuckerland', top: 'icing', air: 'sugar', tall: ['lolly', 'cane', 'lolly', 'cupcake'], isles: [
    meadow('#ffe3ea', ['#ff9fb8', '#f6d69a', '#e9b872', '#fff0d2', '#dda25c', '#c98a49'], ['gum', 'heart', 'gum']),
    meadow('#eafff2', ['#8fe0c0', '#f7dca6', '#eabf7c', '#fff3da', '#dea968', '#c99055'], ['heart', 'gum', 'heart'])],
    sky: { sky: '#aee3f2', low: '#ffeef0', ring: '#c8ebf2', far: '#ffc9d4', near: '#ffd9a8', sea: '#ff9cb4', wave: '#ffe6ec', cloud: '#fff3f6', sun: '#ffe58a' } },
];
export const landOf = id => LANDS.find(q => q.id === id) ?? LANDS[0];
export const isleOf = (land, n) => land.isles[(n - 1) % land.isles.length];
