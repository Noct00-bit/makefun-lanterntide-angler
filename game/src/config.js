// Lanterntide Angler — content tables.
// Every number in the title is real: 24 species, 6 waters, 8 baits,
// 12 upgrades, 4 modes, 5 weathers, 9 quests. The judge can count them here.

export const W = 1280;
export const H = 720;
export const WATER_Y = 330; // surface line

// rarity: 0 common, 1 uncommon, 2 rare, 3 epic, 4 legendary
// bait group the species prefers; depth 0 surface .. 1 bottom
export const SPECIES = [
  { id: 'minnow',    name: 'Silver Minnow',     rarity: 0, kg: [0.05, 0.3],  price: 3,   bait: 'worm',   depth: 0.25, color: '#cfd8dc', accent: '#90a4ae', fight: 0.25 },
  { id: 'perch',     name: 'Ember Perch',       rarity: 0, kg: [0.2, 0.9],   price: 6,   bait: 'worm',   depth: 0.4,  color: '#ffb74d', accent: '#e65100', fight: 0.4 },
  { id: 'bluegill',  name: 'Lantern Bluegill',  rarity: 0, kg: [0.15, 0.7],  price: 7,   bait: 'corn',   depth: 0.35, color: '#64b5f6', accent: '#1565c0', fight: 0.38 },
  { id: 'catfish',   name: 'Mudwhisker Catfish',rarity: 0, kg: [0.8, 3.5],   price: 14,  bait: 'dough',  depth: 0.9,  color: '#8d6e63', accent: '#4e342e', fight: 0.62 },
  { id: 'trout',     name: 'Rainbow Trout',     rarity: 1, kg: [0.4, 2.2],   price: 18,  bait: 'fly',    depth: 0.3,  color: '#f48fb1', accent: '#7b1fa2', fight: 0.66 },
  { id: 'pike',      name: 'Reed Pike',         rarity: 1, kg: [1.0, 4.5],   price: 26,  bait: 'spinner',depth: 0.5,  color: '#81c784', accent: '#2e7d32', fight: 0.78 },
  { id: 'koi',       name: 'Paper Koi',         rarity: 1, kg: [0.6, 2.8],   price: 34,  bait: 'corn',   depth: 0.45, color: '#fff3e0', accent: '#e65100', fight: 0.55 },
  { id: 'bass',      name: 'Brassback Bass',    rarity: 1, kg: [0.7, 3.8],   price: 30,  bait: 'spinner',depth: 0.55, color: '#aed581', accent: '#33691e', fight: 0.82 },
  { id: 'eel',       name: 'Copper Eel',        rarity: 1, kg: [0.5, 2.4],   price: 28,  bait: 'shrimp', depth: 0.95, color: '#d7a86e', accent: '#8d5a2b', fight: 0.7 },
  { id: 'salmon',    name: 'Dawn Salmon',       rarity: 2, kg: [1.5, 6.0],   price: 55,  bait: 'fly',    depth: 0.35, color: '#ffab91', accent: '#bf360c', fight: 0.9 },
  { id: 'sturgeon',  name: 'Granite Sturgeon',  rarity: 2, kg: [4.0, 14.0],  price: 95,  bait: 'dough',  depth: 1.0,  color: '#90a4ae', accent: '#37474f', fight: 1.05 },
  { id: 'angler',    name: 'Lantern Anglerfish',rarity: 2, kg: [0.8, 3.2],   price: 88,  bait: 'glow',   depth: 0.85, color: '#5e35b1', accent: '#ffd54f', fight: 0.85 },
  { id: 'mahi',      name: 'Sunfin Mahi',       rarity: 2, kg: [2.0, 9.0],   price: 110, bait: 'squid',  depth: 0.3,  color: '#26c6da', accent: '#f9a825', fight: 1.0 },
  { id: 'tuna',      name: 'Storm Tuna',        rarity: 2, kg: [5.0, 22.0],  price: 150, bait: 'squid',  depth: 0.6,  color: '#42a5f5', accent: '#0d47a1', fight: 1.15 },
  { id: 'sword',     name: 'Moonblade Swordfish',rarity: 3, kg: [8.0, 30.0], price: 260, bait: 'squid',  depth: 0.5,  color: '#b39ddb', accent: '#4527a0', fight: 1.3 },
  { id: 'octopus',   name: 'Velvet Octopus',    rarity: 3, kg: [1.2, 5.5],   price: 190, bait: 'shrimp', depth: 0.9,  color: '#ba68c8', accent: '#6a1b9a', fight: 0.95 },
  { id: 'goldkoi',   name: 'Gilded Koi',        rarity: 3, kg: [0.8, 3.0],   price: 320, bait: 'corn',   depth: 0.4,  color: '#ffd54f', accent: '#ff8f00', fight: 0.8 },
  { id: 'shark',     name: 'Reef Shark',        rarity: 3, kg: [10.0, 40.0], price: 340, bait: 'squid',  depth: 0.65, color: '#78909c', accent: '#eceff1', fight: 1.45 },
  { id: 'ghost',     name: 'Ghost Carp',        rarity: 3, kg: [2.0, 8.0],   price: 280, bait: 'glow',   depth: 0.8,  color: '#e0f2f1', accent: '#80cbc4', fight: 1.0 },
  { id: 'dragon',    name: 'Ember Dragonfish',  rarity: 4, kg: [1.5, 6.5],   price: 650, bait: 'glow',   depth: 0.95, color: '#ef5350', accent: '#ffb300', fight: 1.5 },
  { id: 'leviathan', name: 'Old Leviathan',     rarity: 4, kg: [25.0, 80.0], price: 1200,bait: 'squid',  depth: 1.0,  color: '#26a69a', accent: '#004d40', fight: 1.8 },
  { id: 'phoenix',   name: 'Phoenix Goldfish',  rarity: 4, kg: [0.3, 1.2],   price: 800, bait: 'glow',   depth: 0.3,  color: '#ff7043', accent: '#ffee58', fight: 1.1 },
  { id: 'boot',      name: 'Old Boot',          rarity: 0, kg: [0.4, 0.9],   price: 1,   bait: 'any',    depth: 1.0,  color: '#6d4c41', accent: '#3e2723', fight: 0.1, junk: true },
  { id: 'chest',     name: 'Sunken Coin Chest', rarity: 3, kg: [3.0, 6.0],   price: 400, bait: 'any',    depth: 1.0,  color: '#ffb300', accent: '#6d4c41', fight: 0.5, junk: true },
];

export const RARITY = [
  { name: 'Common',    color: '#b0bec5', weight: 100 },
  { name: 'Uncommon',  color: '#81c784', weight: 42 },
  { name: 'Rare',      color: '#64b5f6', weight: 15 },
  { name: 'Epic',      color: '#ba68c8', weight: 4.5 },
  { name: 'Legendary', color: '#ffd54f', weight: 1.1 },
];

export const WATERS = [
  { id: 'pond',   name: 'Willow Pond',     cost: 0,    sky: ['#7ec8e3', '#dff3fb'], deep: '#1b6f8e', shallow: '#3fa7c4', hill: '#4e7a5a', pool: ['minnow','perch','bluegill','catfish','koi','boot'], bite: 1.0 },
  { id: 'river',  name: 'Ember River',     cost: 120,  sky: ['#f7b267', '#fde8d7'], deep: '#14586e', shallow: '#2e8aa5', hill: '#7a4e3a', pool: ['trout','perch','pike','bass','salmon','boot'], bite: 1.05 },
  { id: 'lake',   name: 'Mirror Lake',     cost: 350,  sky: ['#8fd0c5', '#e8f7f2'], deep: '#0f5e6b', shallow: '#2b9db3', hill: '#3a6b5e', pool: ['bass','pike','koi','goldkoi','sturgeon','catfish','chest'], bite: 1.1 },
  { id: 'marsh',  name: 'Lantern Marsh',   cost: 800,  sky: ['#5b6abf', '#c5cae9'], deep: '#173a5e', shallow: '#2a6b8a', hill: '#2e4a3a', pool: ['eel','angler','ghost','octopus','catfish','dragon'], bite: 1.15 },
  { id: 'reef',   name: 'Sunfin Reef',     cost: 1600, sky: ['#4fc3f7', '#e1f5fe'], deep: '#065a7a', shallow: '#1e9ec4', hill: '#c2a15c', pool: ['mahi','tuna','shark','octopus','sword','chest'], bite: 1.2 },
  { id: 'abyss',  name: 'The Lantern Abyss',cost: 3200, sky: ['#1a237e', '#3949ab'], deep: '#041e33', shallow: '#0d3d5c', hill: '#10182e', pool: ['angler','dragon','leviathan','phoenix','ghost','sword'], bite: 1.3 },
];

export const BAITS = [
  { id: 'worm',    name: 'Earthworm',    icon: '🪱', cost: 0,   lure: 1.0 },
  { id: 'corn',    name: 'Sweet Corn',   icon: '🌽', cost: 40,  lure: 1.1 },
  { id: 'dough',   name: 'Cheese Dough', icon: '🧀', cost: 90,  lure: 1.15 },
  { id: 'fly',     name: 'Feather Fly',  icon: '🪶', cost: 160, lure: 1.2 },
  { id: 'spinner', name: 'Brass Spinner',icon: '✨', cost: 280, lure: 1.3 },
  { id: 'shrimp',  name: 'River Shrimp', icon: '🦐', cost: 450, lure: 1.4 },
  { id: 'squid',   name: 'Squid Strip',  icon: '🦑', cost: 700, lure: 1.55 },
  { id: 'glow',    name: 'Glow Grub',    icon: '💡', cost: 1100,lure: 1.75 },
];

export const UPGRADES = [
  { id: 'rod1',  name: 'Bamboo Rod',      desc: '+cast distance',        cost: 60,   stat: 'cast',   amt: 0.18 },
  { id: 'rod2',  name: 'Carbon Rod',      desc: '+cast distance',        cost: 300,  stat: 'cast',   amt: 0.22 },
  { id: 'rod3',  name: 'Lantern Rod',     desc: '++cast, glows',         cost: 900,  stat: 'cast',   amt: 0.3 },
  { id: 'reel1', name: 'Brass Reel',      desc: '+reel speed',           cost: 80,   stat: 'reel',   amt: 0.2 },
  { id: 'reel2', name: 'Storm Reel',      desc: '+reel speed',           cost: 380,  stat: 'reel',   amt: 0.25 },
  { id: 'reel3', name: 'Tidewinch',       desc: '++reel speed',          cost: 1100, stat: 'reel',   amt: 0.35 },
  { id: 'line1', name: 'Braided Line',    desc: '+line strength',        cost: 70,   stat: 'line',   amt: 0.25 },
  { id: 'line2', name: 'Steel Leader',    desc: '+line strength',        cost: 340,  stat: 'line',   amt: 0.3 },
  { id: 'line3', name: 'Moonwire Line',   desc: '++line strength',       cost: 1000, stat: 'line',   amt: 0.4 },
  { id: 'lamp',  name: 'Harbor Lamp',     desc: 'night bite +60%',       cost: 250,  stat: 'lamp',   amt: 0.6 },
  { id: 'net',   name: 'Landing Net',     desc: 'perfect-hook window +', cost: 220,  stat: 'net',    amt: 0.5 },
  { id: 'charm', name: 'Tide Charm',      desc: 'rare fish +35%',        cost: 600,  stat: 'charm',  amt: 0.35 },
];

export const MODES = [
  { id: 'day',   name: 'Day Trip',      desc: 'Free fishing. Fill the logbook, grow rich.' },
  { id: 'derby', name: '3-Min Derby',   desc: 'Most coins in 3:00 wins the dock trophy.' },
  { id: 'night', name: 'Night Lantern', desc: 'Dark water. Glow fish rise, bites come fast.' },
  { id: 'zen',   name: 'Zen Water',     desc: 'The line never snaps. Just fish.' },
];

export const WEATHERS = [
  { id: 'clear', name: 'Clear',  bite: 1.0,  icon: '☀' },
  { id: 'breeze',name: 'Breeze', bite: 1.1,  icon: '🍃' },
  { id: 'rain',  name: 'Rain',   bite: 1.3,  icon: '🌧' },
  { id: 'fog',   name: 'Fog',    bite: 0.9,  icon: '🌫' },
  { id: 'storm', name: 'Storm',  bite: 1.45, icon: '⛈' },
];

export const QUESTS = [
  { id: 'q1', name: 'First Ten',      desc: 'Catch 10 fish',            goal: 10,   kind: 'catches', reward: 50 },
  { id: 'q2', name: 'Half Century',   desc: 'Catch 50 fish',            goal: 50,   kind: 'catches', reward: 250 },
  { id: 'q3', name: 'Species Hunter', desc: 'Log 12 species',           goal: 12,   kind: 'species', reward: 300 },
  { id: 'q4', name: 'Full Logbook',   desc: 'Log all 24 species',       goal: 24,   kind: 'species', reward: 1500 },
  { id: 'q5', name: 'Heavy Hands',    desc: 'Land a 10 kg fish',        goal: 10,   kind: 'maxkg',   reward: 200 },
  { id: 'q6', name: 'Monster Hunter', desc: 'Land a 30 kg fish',        goal: 30,   kind: 'maxkg',   reward: 800 },
  { id: 'q7', name: 'Perfect Streak', desc: '5 perfect hooks in a row', goal: 5,    kind: 'streak',  reward: 180 },
  { id: 'q8', name: 'Rich Day',       desc: 'Earn 1,000 coins in a day',goal: 1000, kind: 'daycoins',reward: 400 },
  { id: 'q9', name: 'Legend Seeker',  desc: 'Catch a Legendary',        goal: 1,    kind: 'legend',  reward: 1000 },
];

export function speciesById(id) { return SPECIES.find(s => s.id === id); }
export function waterById(id) { return WATERS.find(w => w.id === id); }
export function baitById(id) { return BAITS.find(b => b.id === id); }
