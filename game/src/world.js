// Lanterntide Angler — world state, economy, fish population, day cycle.
import { SPECIES, WATERS, BAITS, UPGRADES, WEATHERS, QUESTS, RARITY, WATER_Y, W, H, speciesById, waterById } from './config.js';

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Save {
  constructor() {
    this.coins = 25;
    this.totalCoins = 0;
    this.catches = 0;
    this.log = {};          // speciesId -> {count, bestKg}
    this.ownedBaits = ['worm'];
    this.ownedUpgrades = [];
    this.ownedWaters = ['pond'];
    this.questsDone = [];
    this.bestStreak = 0;
    this.derbyBest = 0;
  }
  static load() {
    try {
      const raw = localStorage.getItem('lanterntide-save');
      if (raw) return Object.assign(new Save(), JSON.parse(raw));
    } catch (e) { /* fresh save */ }
    return new Save();
  }
  store() {
    try { localStorage.setItem('lanterntide-save', JSON.stringify(this)); } catch (e) { /* private mode */ }
  }
  speciesLogged() { return Object.keys(this.log).length; }
  maxKg() {
    let m = 0;
    for (const k in this.log) m = Math.max(m, this.log[k].bestKg);
    return m;
  }
  stat(name) {
    let v = 1;
    for (const id of this.ownedUpgrades) {
      const u = UPGRADES.find(x => x.id === id);
      if (u && u.stat === name) v += u.amt;
    }
    return v;
  }
  recordCatch(species, kg, value) {
    this.catches += 1;
    this.coins += value;
    this.totalCoins += value;
    const e = this.log[species.id] || { count: 0, bestKg: 0 };
    e.count += 1;
    e.bestKg = Math.max(e.bestKg, kg);
    this.log[species.id] = e;
  }
}

export class Fish {
  constructor(rng, water, forcedId) {
    this.species = forcedId ? speciesById(forcedId) : pickSpecies(rng, water, null, 1);
    this.x = 380 + rng() * (W - 460);
    this.depth = this.species.depth;
    this.y = WATER_Y + 46 + this.depth * (H - WATER_Y - 120) + (rng() - 0.5) * 40;
    this.dir = rng() < 0.5 ? -1 : 1;
    this.speed = 14 + rng() * 30;
    this.phase = rng() * Math.PI * 2;
    this.size = 0.7 + rng() * 0.7 + this.species.rarity * 0.12;
    this.state = 'cruise'; // cruise | approach | nibble | hooked | flee
    this.target = null;
    this.timer = 0;
  }
  update(dt, t, bobber) {
    this.phase += dt * (this.state === 'hooked' ? 14 : 5);
    if (this.state === 'cruise') {
      this.x += this.dir * this.speed * dt;
      this.y += Math.sin(t * 1.4 + this.phase) * 6 * dt;
      if (this.x < 340) this.dir = 1;
      if (this.x > W - 60) this.dir = -1;
    } else if (this.state === 'approach' && bobber) {
      const dx = bobber.x - this.x, dy = (bobber.y + 26) - this.y;
      const d = Math.hypot(dx, dy) || 1;
      const sp = 90;
      this.x += (dx / d) * sp * dt;
      this.y += (dy / d) * sp * dt;
      this.dir = dx >= 0 ? 1 : -1;
      if (d < 26) { this.state = 'nibble'; this.timer = 0; }
    } else if (this.state === 'nibble' && bobber) {
      this.x += (bobber.x - this.x) * dt * 3;
      this.y += ((bobber.y + 20) - this.y) * dt * 3;
    } else if (this.state === 'flee') {
      this.x += this.dir * 260 * dt;
      this.timer -= dt;
      if (this.timer <= 0) this.state = 'cruise';
    }
  }
}

export function pickSpecies(rng, water, baitId, charmMul) {
  const pool = water.pool.map(speciesById);
  let total = 0;
  const weights = pool.map(s => {
    let w = RARITY[s.rarity].weight;
    if (baitId && s.bait === baitId) w *= 4.2;
    if (baitId && s.bait !== baitId && s.bait !== 'any') w *= 0.45;
    if (s.rarity >= 2) w *= charmMul;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[0];
}

export function rollWeight(rng, species) {
  const [lo, hi] = species.kg;
  const skew = Math.pow(rng(), 1.6); // big ones are rare
  return lo + (hi - lo) * skew;
}

export function catchValue(species, kg, perfect) {
  const sizeFrac = (kg - species.kg[0]) / Math.max(0.01, species.kg[1] - species.kg[0]);
  let v = species.price * (0.55 + sizeFrac * 1.15);
  if (perfect) v *= 1.5;
  return Math.max(1, Math.round(v));
}

export class World {
  constructor(rng, save) {
    this.rng = rng;
    this.save = save;
    this.water = WATERS[0];
    this.bait = BAITS[0];
    this.mode = 'day';
    this.clock = 8.5; // hour of day, 24h cycle over ~6 real minutes
    this.weather = WEATHERS[0];
    this.weatherTimer = 45;
    this.fish = [];
    this.dayCoins = 0;
    this.dayCatches = 0;
    this.streak = 0;
    this.derbyLeft = 0;
    this.derbyCoins = 0;
    this.restock();
  }
  restock() {
    this.fish = [];
    for (let i = 0; i < 11; i++) this.fish.push(new Fish(this.rng, this.water));
  }
  setWater(id) {
    this.water = waterById(id);
    this.restock();
  }
  isNight() {
    if (this.mode === 'night') return true;
    return this.clock < 5.5 || this.clock > 19.5;
  }
  biteRate() {
    let r = this.water.bite * this.weather.bite * this.bait.lure;
    if (this.isNight()) r *= 1.25 + (this.save.stat('lamp') - 1);
    return r;
  }
  update(dt) {
    if (this.mode !== 'night') {
      this.clock += dt * (24 / 360);
      if (this.clock >= 24) { this.clock -= 24; this.dayCoins = 0; this.dayCatches = 0; }
    } else {
      this.clock = 22.4;
    }
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.weatherTimer = 40 + this.rng() * 50;
      this.weather = WEATHERS[Math.floor(this.rng() * WEATHERS.length)];
    }
    if (this.mode === 'derby' && this.derbyLeft > 0) this.derbyLeft -= dt;
  }
  questProgress(q) {
    switch (q.kind) {
      case 'catches': return this.save.catches;
      case 'species': return this.save.speciesLogged();
      case 'maxkg': return this.save.maxKg();
      case 'streak': return this.save.bestStreak;
      case 'daycoins': return this.dayCoins;
      case 'legend': return Object.keys(this.save.log).some(id => speciesById(id).rarity === 4) ? 1 : 0;
      default: return 0;
    }
  }
  checkQuests() {
    const done = [];
    for (const q of QUESTS) {
      if (this.save.questsDone.includes(q.id)) continue;
      if (this.questProgress(q) >= q.goal) {
        this.save.questsDone.push(q.id);
        this.save.coins += q.reward;
        done.push(q);
      }
    }
    return done;
  }
}

export function clockLabel(clock) {
  const h = Math.floor(clock), m = Math.floor((clock - h) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
