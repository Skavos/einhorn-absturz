// The unicorns to pick from, and what sets each one free. Tasks are done in a single ride, once done they stay done.
// coat, shade = body and its shadow side; mane = stripes of mane and tail, from the neck outwards; hoof, horn; stars = little stars on the coat
// trail = the colours it pulls behind it at full speed, from top to bottom, every unicorn has its own
export const UNICORNS = [
  { id: 'wolke', name: 'Wolke', coat: '#fffdf6', shade: '#e3e6ee', mane: ['#ff8fab', '#ffb869', '#ffe06e', '#8fd6a0'], trail: ['#ff8fa3', '#ffb673', '#ffe27a', '#93d99b', '#7cc6f0', '#a9a4ea'], hoof: '#f2b84b', horn: '#ffcf4d', twist: '#e89a2c' },
  { id: 'klee', name: 'Klee', coat: '#fffdf6', shade: '#dfeadd', mane: ['#4fb35c', '#8fd46a', '#2f8f57', '#b9e36b'], trail: ['#e9f7a0', '#c3e85c', '#8fd44f', '#4fb35c', '#2f8f57', '#1d6b4a'], hoof: '#3d7a4a', horn: '#ffcf4d', twist: '#e89a2c' },
  { id: 'butterblume', name: 'Butterblume', coat: '#fff4cf', shade: '#efd99b', mane: ['#ffc928', '#ff9f1f', '#ffe06a'], trail: ['#fff3b0', '#ffe06a', '#ffc928', '#ffa51f', '#ff7f2e', '#e85a35'], hoof: '#b8681f', horn: '#ff8f5a', twist: '#d95f34', task: { key: 'slides', need: 5, text: '5 gute Rutscher in einer Runde' } },
  { id: 'erdbeere', name: 'Erdbeere', coat: '#ffdfe2', shade: '#f2b9c2', mane: ['#e8364f', '#ff7f8d', '#c81f3f'], trail: ['#fff0ee', '#ffc4cc', '#ff93a3', '#f55a70', '#d92a48', '#4a9a4f'], hoof: '#4a9a4f', horn: '#fff3c4', twist: '#e9c86a', task: { key: 'isle', need: 3, text: 'Die 3. Insel erreichen' } },
  { id: 'himmel', name: 'Himmel', coat: '#e6f5ff', shade: '#b9dcf0', mane: ['#3d9be0', '#8fd0f5', '#ffffff', '#2b77c4'], trail: ['#ffffff', '#cdeefc', '#8fd0f5', '#4fb0ea', '#2b84d0', '#1f5aa8'], hoof: '#2b6aa8', horn: '#ffcf4d', twist: '#e89a2c', task: { key: 'clouds', need: 4, text: '4 Wolken in einer Runde berühren' } },
  { id: 'nougat', name: 'Nougat', coat: '#b97a4c', shade: '#95592f', mane: ['#fff0d6', '#f0c98f', '#fff9ec'], trail: ['#fff6e2', '#f7dcae', '#eab676', '#cf8a4d', '#9c5a2e', '#6b381a'], hoof: '#5a3118', horn: '#ffe9a8', twist: '#d9a648', task: { key: 'row', need: 3, text: '3 gute Rutscher hintereinander' } },
  { id: 'mitternacht', name: 'Mitternacht', coat: '#34467e', shade: '#243260', mane: ['#ffe27a', '#fff6cf', '#9fc3f5'], trail: ['#fff1b3', '#ffd95e', '#7fa6ea', '#4a68b8', '#34467e', '#1d2856'], hoof: '#ffe27a', horn: '#fff3c4', twist: '#e9c86a', eye: '#fff6cf', cheek: '#b77bb0', stars: '#ffe9a0', task: { key: 'isle', need: 7, text: 'Die 7. Insel erreichen' } },
  { id: 'regenbogen', name: 'Regenbogen', coat: '#fffdf6', shade: '#e3e6ee', mane: ['#f0524f', '#f9943b', '#fbd34a', '#6cc24a', '#3fb0e0'], trail: ['#ee3f46', '#ff8a2a', '#ffd52e', '#4fbf45', '#2aa5e6', '#5b5fd6'], hoof: '#f0524f', horn: '#ffffff', twist: '#f9943b', stars: '#ffd84a', task: { key: 'longest', need: 10, text: 'Den Schweif 10 Sekunden halten' } },
];
export const open = (u, done) => !u.task || done.includes(u.id);
// Which ones a ride has just set free. sums = { slides, isle, clouds, row, longest }
export const freed = (sums, done) => UNICORNS.filter(u => u.task && !done.includes(u.id) && sums[u.task.key] >= u.task.need).map(u => u.id);
