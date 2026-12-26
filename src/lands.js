// The landscapes. They follow each other while riding (course.js); a ride begins in one that was seen already, never twice running in the same. Only the look differs, and which hills there are more of.
// top = what covers the hills; ground = their stripes from the edge down; edge = the lightest colour on the rim; small, tall = what grows there, in the order it is drawn from
// bloom = what grows close together where a patch of flowers is (meadow.js); sky = colours by day; air = what drifts by; likes = the figure of hills there is more of (hills.js); open = known from the start; rare = how likely among the rare ones, which come now and then
const meadow = (edge, ground, small) => ({ edge, ground, small });
export const LANDS = [
  { id: 'wiese', open: true, likes: 'wave', name: 'Wiese', top: 'grass', bloom: ['daisy', 'poppy', 'bell', 'butter', 'clover', 'daisy', 'tulip'], air: 'butterfly', tall: ['apple', 'apple', 'birch'], isles: [
    meadow('#c4ee62', ['#7fd045', '#62bd38', '#4fae35', '#45a033', '#3b9132', '#33832f'], ['daisy', 'daisy', 'butter']),
    meadow('#cdf07a', ['#8ad650', '#6bc441', '#57b43b', '#4aa538', '#3f9635', '#358632'], ['clover', 'daisy', 'clover']),
    meadow('#b7ea5c', ['#73ca47', '#56b83c', '#46a83a', '#3b9a38', '#328b35', '#2a7c32'], ['poppy', 'poppy', 'daisy']),
    meadow('#d2ee6b', ['#93d64a', '#74c33a', '#5fb236', '#50a233', '#439231', '#38832e'], ['butter', 'puff', 'butter']),
    meadow('#b4eca0', ['#6ecb63', '#50b853', '#40a74b', '#369844', '#2e893e', '#277a38'], ['bell', 'daisy', 'bell']),
    meadow('#c9f05e', ['#80d23e', '#60c033', '#4cb033', '#40a132', '#369230', '#2d832e'], ['tulip', 'butter', 'tulip'])],
    sky: {} },
  { id: 'kirschbluete', open: true, likes: 'twins', name: 'Kirschblüte', top: 'grass', bloom: ['tulip', 'clover', 'daisy', 'clover'], air: 'petal', tall: ['cherry', 'cherry', 'cherry', 'birch'], isles: [
    meadow('#d8f29a', ['#a4dd74', '#86cc62', '#70bd59', '#60ae54', '#539f4f', '#479049'], ['clover', 'daisy', 'clover']),
    meadow('#e0f3a2', ['#afe07a', '#90d068', '#7ac15f', '#69b159', '#5ba253', '#4e934d'], ['tulip', 'clover', 'daisy'])],
    sky: { sky: '#b9e3ee', low: '#fdeef0', ring: '#d3edf0', far: '#e9c3cc', near: '#a9d6a4', cloud: '#fffafa', sun: '#fff0a8' } },
  { id: 'strand', open: true, likes: 'bowl', name: 'Strand', top: 'sand', air: 'gull', tall: ['palm', 'palm', 'parasol'], isles: [
    meadow('#fff3c9', ['#fbe3a0', '#f5d588', '#ecc674', '#e0b464', '#d2a157', '#c28e4c'], ['shell', 'starfish', 'reed']),
    meadow('#fff6d8', ['#fdeab2', '#f7dc9a', '#eecc84', '#e3ba72', '#d6a764', '#c69457'], ['reed', 'shell', 'reed'])],
    sky: { sky: '#7fd4ee', low: '#d9f6f0', ring: '#9fe0f1', far: '#8ccfb0', near: '#5fbb98' } },
  { id: 'herbst', open: true, likes: 'kicker', name: 'Herbst', top: 'grass', bloom: ['mushroom', 'butter', 'poppy', 'mushroom', 'butter'], air: 'leaf', tall: ['maple', 'maple', 'maple', 'birch'], isles: [
    meadow('#efe27a', ['#cfcb4e', '#b8b843', '#a2a63d', '#8e953a', '#7c8437', '#6b7433'], ['mushroom', 'pumpkin', 'butter']),
    meadow('#f3d872', ['#ddc04a', '#c8ab40', '#b1983b', '#9b8638', '#867535', '#736531'], ['pumpkin', 'mushroom', 'mushroom'])],
    sky: { sky: '#a9d9e6', low: '#fbeccb', ring: '#c4e3e4', far: '#e2b983', near: '#c99a56', cloud: '#fffaf0', sun: '#ffd966' } },
  { id: 'schnee', open: true, likes: 'peak', name: 'Schnee', top: 'snow', air: 'snow', tall: ['fir', 'fir', 'fir', 'snowman'], isles: [
    meadow('#ffffff', ['#e8f4fb', '#d3e8f5', '#bfdcee', '#abcfe6', '#97c1dd', '#84b2d2'], ['berry', 'crystal', 'berry']),
    meadow('#ffffff', ['#e6f5f6', '#cfe9ed', '#b9dce3', '#a4cfd9', '#90c1ce', '#7db2c1'], ['crystal', 'berry', 'berry'])],
    sky: { sky: '#9fd0ea', low: '#e6f3f8', ring: '#b6dcef', far: '#c3ddeb', near: '#9cc6da', sun: '#fff2b8' } },
  { id: 'zuckerland', open: true, likes: 'hops', name: 'Zuckerland', top: 'icing', air: 'sugar', tall: ['lolly', 'cane', 'lolly', 'cupcake'], isles: [
    meadow('#ffe3ea', ['#ff9fb8', '#f6d69a', '#e9b872', '#fff0d2', '#dda25c', '#c98a49'], ['gum', 'heart', 'gum']),
    meadow('#eafff2', ['#8fe0c0', '#f7dca6', '#eabf7c', '#fff3da', '#dea968', '#c99055'], ['heart', 'gum', 'heart'])],
    sky: { sky: '#aee3f2', low: '#ffeef0', ring: '#c8ebf2', far: '#ffc9d4', near: '#ffd9a8', cloud: '#fff3f6', sun: '#ffe58a' } },
  { id: 'bauernhof', open: true, likes: 'hops', dense: 0.16, name: 'Bauernhof', top: 'grass', bloom: ['daisy', 'poppy', 'bell', 'daisy', 'butter'], air: 'butterfly', tall: ['pig', 'barn', 'pig', 'hay', 'pig', 'apple'], isles: [
    meadow('#cdeb70', ['#93cf4a', '#78ba3f', '#64a63a', '#a8794a', '#94683e', '#7f5834'], ['daisy', 'straw', 'clover'])],
    sky: { sky: '#97d6f0', low: '#f4f6d8', ring: '#b7e2f0', far: '#cddc8e', near: '#a5c878', sun: '#ffe066' } },
  { id: 'sonnenblumen', likes: 'wave', name: 'Sonnenblumen', top: 'grass', bloom: ['sunny', 'poppy', 'sunny', 'bell'], air: 'butterfly', tall: ['sunflower', 'sunflower', 'sunflower', 'birch'], isles: [
    meadow('#e2ec6a', ['#a9cf45', '#8cba3b', '#76a636', '#659533', '#578530', '#4b762c'], ['sunny', 'butter', 'sunny'])],
    sky: { sky: '#9ed9f0', low: '#fdf3c8', ring: '#c4e8ee', far: '#e8d27a', near: '#b9c95a', sun: '#ffd93b' } },
  { id: 'alm', likes: 'peak', name: 'Alm', top: 'grass', bloom: ['edelweiss', 'bell', 'clover', 'butter', 'bell'], air: 'butterfly', tall: ['spruce', 'spruce', 'hut', 'spruce'], isles: [
    meadow('#c6e987', ['#86cc5e', '#6ab552', '#57a34b', '#4a9246', '#7f8f86', '#6c7b76'], ['edelweiss', 'bell', 'daisy'])],
    sky: { sky: '#86c8ec', low: '#dbeef5', ring: '#a5d8f1', far: '#a9bccb', near: '#7fae8f', sun: '#fff0a0' } },
  { id: 'savanne', likes: 'stairs', name: 'Savanne', top: 'grass', bloom: ['poppy', 'straw', 'butter', 'straw'], air: 'bird', tall: ['acacia', 'acacia', 'termite'], isles: [
    meadow('#f7e08a', ['#e3be5c', '#d3a84c', '#c29342', '#b07f3b', '#9d6c35', '#8a5c30'], ['straw', 'straw', 'poppy'])],
    sky: { sky: '#ffd49a', low: '#ffeec4', ring: '#ffe0ae', far: '#e3b06c', near: '#c9a257', cloud: '#fff6e6', sun: '#ffb443' } },
  { id: 'lavendel', likes: 'twins', name: 'Lavendel', top: 'grass', bloom: ['lavender', 'poppy', 'lavender', 'daisy'], air: 'butterfly', tall: ['cypress', 'cypress', 'olive'], isles: [
    meadow('#cfd98a', ['#a3ba6a', '#8f7fc0', '#7d6cb1', '#8fa45c', '#6d5da0', '#5c4f8c'], ['lavender', 'lavender', 'lavender'])],
    sky: { sky: '#b5dcf0', low: '#f6e9f2', ring: '#cde6f1', far: '#b8a6d9', near: '#a5b98a', cloud: '#fffafd', sun: '#fff0a8' } },
  { id: 'bambus', likes: 'hops', name: 'Bambuswald', top: 'grass', bloom: ['clover', 'fern', 'puff', 'clover'], air: 'bambooleaf', tall: ['bamboo', 'bamboo', 'bamboo', 'lantern'], isles: [
    meadow('#c8e6a0', ['#7fb56a', '#659f5c', '#528b52', '#44794a', '#386943', '#2e5a3b'], ['fern', 'clover', 'fern'])],
    sky: { sky: '#c3e4d8', low: '#ecf6e6', ring: '#d4ecdf', far: '#9fc7ae', near: '#7fb08d', cloud: '#fbfffa', sun: '#fff3b0' } },
  { id: 'wueste', likes: 'bowl', name: 'Wüste', top: 'sand', air: 'dust', tall: ['cactus', 'cactus', 'mesa'], isles: [
    meadow('#ffdca0', ['#f3b56c', '#e79f57', '#d98a49', '#c97640', '#b76438', '#a35531'], ['cactusball', 'bone', 'cactusball'])],
    sky: { sky: '#a6dfe6', low: '#ffe2b8', ring: '#c6e8e2', far: '#eaa36b', near: '#d98f58', cloud: '#fff8ee', sun: '#fff0a0' } },
  { id: 'pilzwald', likes: 'hops', name: 'Pilzwald', top: 'grass', bloom: ['mushroom', 'bell', 'mushroom', 'fern'], air: 'spore', tall: ['toadstool', 'toadstool', 'brownstool'], isles: [
    meadow('#a9d98a', ['#5fa56a', '#4b8f5f', '#3f7b56', '#356a4e', '#6a4a3a', '#583c30'], ['mushroom', 'fern', 'mushroom'])],
    sky: { sky: '#b4d9cf', low: '#e4efd8', ring: '#c8e4d6', far: '#8fb59a', near: '#6f9d83', cloud: '#f7fcf5', sun: '#ffefa6' } },
  { id: 'dschungel', likes: 'kicker', name: 'Dschungel', top: 'grass', bloom: ['hibiscus', 'fern', 'hibiscus', 'hibiscus'], air: 'parrot', tall: ['jungle', 'jungle', 'palm'], isles: [
    meadow('#a6e34f', ['#43b34a', '#2f9a44', '#24833f', '#1d6f39', '#7a4a2c', '#653c25'], ['hibiscus', 'fern', 'hibiscus'])],
    sky: { sky: '#a4e0dc', low: '#dff6d8', ring: '#bcebe0', far: '#74c39a', near: '#4aa878', cloud: '#fafff9', sun: '#ffe96a' } },
  { id: 'vulkan', likes: 'kicker', rare: 3, name: 'Vulkan', top: 'rock', air: 'ember', tall: ['lavarock', 'lavarock', 'charred'], isles: [
    meadow('#8d7a78', ['#6b5859', '#5a484b', '#4c3b40', '#403036', '#36272e', '#2c1f27'], ['emberstone', 'emberstone', 'emberstone'])],
    sky: { sky: '#f7b79a', low: '#ffdcb0', ring: '#fbc7a2', far: '#b0716a', near: '#8a5a5c', cloud: '#f3dcd2', sun: '#fff0a6' } },
  { id: 'wolken', likes: 'hops', rare: 3, name: 'Wolkenland', top: 'cloud', air: 'feather', tall: ['cloudtree', 'cloudtree', 'moonswing'], isles: [
    meadow('#ffffff', ['#ffffff', '#eef6fd', '#deedfa', '#cee3f6', '#bed8f1', '#aeccea'], ['starflower', 'cloudpuff', 'cloudpuff'])],
    sky: { sky: '#8fcdf5', low: '#fbe3ee', ring: '#aedbf7', far: '#cfe6f8', near: '#e6eefa', sun: '#ffe98a' } },
  { id: 'sterne', likes: 'bowl', rare: 3, name: 'Sternenland', top: 'grass', bloom: ['starflower', 'glowbell', 'starflower'], air: 'twinkle', tall: ['startree', 'startree', 'planet'], isles: [
    meadow('#a5f0e6', ['#5a58b8', '#4b48a3', '#3f3b8e', '#352f7a', '#2c2668', '#241f57'], ['starflower', 'glowbell', 'starflower'])],
    sky: { sky: '#b0b6f2', low: '#f7cfe6', ring: '#c3c5f5', far: '#8d86d6', near: '#6f69c0', cloud: '#f3ecff', sun: '#fff6cf' } },
  { id: 'regenbogen', likes: 'twins', rare: 2, name: 'Regenbogenland', top: 'cloud', air: 'sugar', tall: ['arch', 'arch', 'heartree'], isles: [
    meadow('#ffffff', ['#ff7a7a', '#ffab5c', '#ffe066', '#7fd98a', '#68bdf0', '#a68be8'], ['tulip', 'heart', 'tulip'])],
    sky: { sky: '#b5e6f7', low: '#fff2d6', ring: '#cceff8', far: '#ffd0dc', near: '#c5ecd0', sun: '#ffe15e' } },
];
export const landOf = id => LANDS.find(q => q.id === id) ?? LANDS[0];
export const palette = (land, i) => land.isles[i % land.isles.length]; // i = the how manieth landscape of the ride
export const begin = (seen, last, u = Math.random()) => { const list = LANDS.filter(l => !l.rare && l.id !== last && (l.open || seen.includes(l.id))); return list[Math.floor(u * list.length)].id; };
