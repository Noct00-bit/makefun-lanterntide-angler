// Lanterntide Angler — cast, bite, hook and the tension fight.
// States: idle -> charging -> flying -> waiting -> bite -> fight -> caught/lost
import { W, H, WATER_Y } from './config.js';
import { pickSpecies, rollWeight, catchValue } from './world.js';

export const ROD_TIP = { x: 362, y: 164 };

export class Cast {
  constructor(world, audio) {
    this.world = world;
    this.audio = audio;
    this.state = 'idle';
    this.power = 0;
    this.powerDir = 1;
    this.aim = 0.55; // 0..1 across the water
    this.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, vx: 0, vy: 0 };
    this.fish = null;      // the one that bit
    this.kg = 0;
    this.waitTimer = 0;
    this.biteTimer = 0;
    this.biteWindow = 0.85;
    this.tension = 0;      // 0..1, snap at 1
    this.distance = 0;     // metres of line out during fight
    this.startDistance = 0;
    this.stamina = 1;      // fish stamina 0..1
    this.surge = 0;        // fish surge timer/strength
    this.surgeTimer = 0;
    this.reeling = false;
    this.perfect = false;
    this.hookAt = 0;
    this.message = '';
    this.messageTimer = 0;
    this.lastCatch = null;
    this.splashes = [];
    this.popups = [];
  }
  say(text, secs = 2.2) { this.message = text; this.messageTimer = secs; }
  popup(x, y, text, color = '#fff') { this.popups.push({ x, y, text, color, life: 1.6 }); }
  splash(x, y, n = 14, big = false) {
    for (let i = 0; i < n; i++) {
      this.splashes.push({
        x, y, vx: (Math.random() - 0.5) * (big ? 260 : 130),
        vy: -60 - Math.random() * (big ? 240 : 130),
        life: 0.7 + Math.random() * 0.4, r: 1.5 + Math.random() * 2.5,
      });
    }
  }
  beginCharge() {
    if (this.state !== 'idle') return;
    this.state = 'charging';
    this.power = 0;
    this.powerDir = 1;
  }
  releaseCast() {
    if (this.state !== 'charging') return;
    const save = this.world.save;
    const reach = (430 + this.power * 640) * Math.min(1.25, save.stat('cast'));
    const targetX = Math.min(W - 70, 360 + this.aim * reach * 0.72 + this.power * 180);
    const flight = 0.85;
    this.bobber.x = ROD_TIP.x;
    this.bobber.y = ROD_TIP.y;
    this.bobber.vx = (targetX - ROD_TIP.x) / flight;
    this.bobber.vy = (WATER_Y - ROD_TIP.y) / flight - 0.5 * 900 * flight;
    this.state = 'flying';
    this.audio.whoosh();
  }
  scheduleBite() {
    const rate = this.world.biteRate();
    this.waitTimer = (2.2 + this.world.rng() * 4.5) / rate;
  }
  startBite() {
    const world = this.world;
    const species = pickSpecies(world.rng, world.water, world.bait.id, world.save.stat('charm'));
    let fish = world.fish.find(f => f.species.id === species.id && f.state === 'cruise');
    if (!fish) {
      fish = world.fish.find(f => f.state === 'cruise') || world.fish[0];
      fish.species = species;
    }
    this.fish = fish;
    fish.state = 'approach';
    this.state = 'approach';
    this.audio.plip();
  }
  hook() {
    if (this.state !== 'bite') return false;
    const world = this.world;
    const frac = this.biteTimer / this.biteWindow; // 1 = instant
    const netBonus = world.save.stat('net') - 1;
    this.perfect = frac > 0.72 - netBonus * 0.2;
    this.kg = rollWeight(world.rng, this.fish.species);
    const sizeFrac = (this.kg - this.fish.species.kg[0]) / Math.max(0.01, this.fish.species.kg[1] - this.fish.species.kg[0]);
    this.fish.size = 0.75 + sizeFrac * 1.15 + this.fish.species.rarity * 0.14;
    this.fish.state = 'hooked';
    this.distance = Math.max(6, (this.bobber.x - ROD_TIP.x) / 26);
    this.startDistance = this.distance;
    this.stamina = 1;
    this.tension = 0.32;
    this.surge = 0;
    this.surgeTimer = 1.2;
    this.state = 'fight';
    this.splash(this.bobber.x, WATER_Y, 26, true);
    this.audio.hook(this.perfect);
    if (this.perfect) {
      world.streak += 1;
      world.save.bestStreak = Math.max(world.save.bestStreak, world.streak);
      this.popup(this.bobber.x, WATER_Y - 70, 'PERFECT HOOK! +50% value', '#ffd54f');
    } else {
      world.streak = 0;
    }
    this.say(this.fish.species.name + ' on the line! Hold to reel — ease off when it surges!', 3);
    return true;
  }
  land() {
    const world = this.world;
    const species = this.fish.species;
    const value = catchValue(species, this.kg, this.perfect);
    const isNew = !world.save.log[species.id];
    world.save.recordCatch(species, this.kg, value);
    world.dayCoins += value;
    world.dayCatches += 1;
    if (world.mode === 'derby') world.derbyCoins += value;
    this.lastCatch = { species, kg: this.kg, value, perfect: this.perfect, isNew };
    this.state = 'caught';
    this.splash(340, WATER_Y, 30, true);
    this.audio.catchJingle(species.rarity);
    const quests = world.checkQuests();
    for (const q of quests) this.popup(W / 2, 150, 'Quest done: ' + q.name + '  +' + q.reward + ' coins', '#a5d6a7');
    world.save.store();
    // restock the water so it never empties
    const idx = world.fish.indexOf(this.fish);
    if (idx >= 0) world.fish.splice(idx, 1);
    return this.lastCatch;
  }
  lose(reason) {
    const world = this.world;
    if (this.fish) { this.fish.state = 'flee'; this.fish.timer = 1.4; this.fish.dir = 1; }
    this.state = 'lost';
    this.say(reason, 2.6);
    this.audio.snap();
    world.streak = 0;
  }
  reset() {
    this.state = 'idle';
    this.fish = null;
    this.tension = 0;
    this.bobber.x = ROD_TIP.x;
    this.bobber.y = ROD_TIP.y;
  }
  update(dt, t) {
    const world = this.world;
    if (this.messageTimer > 0) this.messageTimer -= dt;
    for (const p of this.splashes) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 700 * dt; p.life -= dt;
    }
    this.splashes = this.splashes.filter(p => p.life > 0);
    for (const p of this.popups) { p.y -= 34 * dt; p.life -= dt; }
    this.popups = this.popups.filter(p => p.life > 0);

    if (this.state === 'charging') {
      this.power += this.powerDir * dt * 1.15;
      if (this.power >= 1) { this.power = 1; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    } else if (this.state === 'flying') {
      const b = this.bobber;
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt;
      if (b.y >= WATER_Y && b.vy > 0) {
        b.y = WATER_Y;
        this.state = 'waiting';
        this.splash(b.x, WATER_Y, 16);
        this.audio.splash();
        this.scheduleBite();
      }
    } else if (this.state === 'waiting') {
      this.bobber.y = WATER_Y + Math.sin(t * 2.4) * 3;
      this.waitTimer -= dt;
      if (this.waitTimer <= 0) this.startBite();
    } else if (this.state === 'approach') {
      this.bobber.y = WATER_Y + Math.sin(t * 2.4) * 3;
      if (this.fish && this.fish.state === 'nibble') {
        this.state = 'bite';
        this.biteWindow = 0.85;
        this.biteTimer = this.biteWindow;
        this.audio.bite();
        this.splash(this.bobber.x, WATER_Y, 10);
      }
    } else if (this.state === 'bite') {
      this.bobber.y = WATER_Y + 7 + Math.sin(t * 26) * 3;
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) this.lose('It spat the hook! Click the instant the bobber dives.');
    } else if (this.state === 'fight') {
      this.updateFight(dt, t);
    }
  }
  updateFight(dt, t) {
    const world = this.world;
    const sp = this.fish.species;
    const strength = sp.fight * (0.55 + this.kg / Math.max(1, sp.kg[1]) * 0.75);
    // surge cycle: calm -> telegraph -> surge
    this.surgeTimer -= dt;
    if (this.surgeTimer <= 0) {
      this.surge = this.surge > 0 ? 0 : 0.6 + world.rng() * 0.7;
      this.surgeTimer = this.surge > 0 ? 0.8 + world.rng() * 0.9 : 1.1 + world.rng() * 1.4;
      if (this.surge > 0) { this.audio.surge(); this.splash(this.fish.x, WATER_Y, 12); }
    }
    const pull = strength * (0.34 + this.surge * 0.85) * (0.35 + this.stamina * 0.65);
    if (this.reeling) {
      this.tension += (pull * 1.55 - 0.34) * dt / world.save.stat('line');
      const gain = (2.6 * world.save.stat('reel')) / (1 + strength * (this.surge > 0 ? 2.2 : 0.7));
      this.distance -= gain * dt;
      this.stamina -= dt * 0.055 * (1 + strength * 0.4);
      if (Math.random() < dt * 6) this.audio.reelTick();
    } else {
      this.tension -= 0.85 * dt;
      this.distance += pull * 1.5 * dt;
      this.stamina += dt * 0.02;
    }
    this.tension = Math.max(0, Math.min(1.05, this.tension));
    this.stamina = Math.max(0.12, Math.min(1, this.stamina));
    this.distance = Math.min(this.startDistance + 14, this.distance);
    // fish position follows line length
    const fx = ROD_TIP.x + this.distance * 26;
    this.fish.x += (fx - this.fish.x) * Math.min(1, dt * 5);
    const targetY = WATER_Y + 30 + sp.depth * 150 + Math.sin(t * 7) * 14 * (this.surge > 0 ? 1.6 : 0.7);
    this.fish.y += (targetY - this.fish.y) * Math.min(1, dt * 4);
    this.fish.dir = this.surge > 0 ? 1 : -1;
    this.bobber.x = this.fish.x - 30;
    this.bobber.y = WATER_Y + Math.sin(t * 9) * 4;
    if (Math.random() < dt * (this.surge > 0 ? 14 : 4)) this.splash(this.fish.x, WATER_Y, 3);
    if (this.tension >= 1 && world.mode !== 'zen') {
      this.lose('SNAP! The line gave way. Let go during a surge to bleed tension.');
    } else if (this.distance <= 1.6) {
      this.land();
    }
  }
}
