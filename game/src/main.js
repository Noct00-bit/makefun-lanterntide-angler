// Lanterntide Angler — game loop, input, screens, screenshot staging.
// A complete fishing game: cast, bite, hook, tension fight, shop, logbook,
// 24 species, 6 waters, 8 baits, 12 upgrades, 4 modes, 9 quests.
import { W, H, WATER_Y, BAITS, UPGRADES, WATERS, baitById, speciesById } from './config.js';
import { Save, World, Fish, makeRng } from './world.js';
import { Cast } from './fishing.js';
import { AudioBox } from './audio.js';
import { drawSky, drawWater, drawDock, drawLine, drawWeather, drawParticles, drawFishShape } from './render.js';
import { Buttons, drawHud, drawCastMeter, drawFightBars, drawCatchCard, drawCover, drawShop, drawLogbook, drawWaters, drawQuests, drawDerbyEnd } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '20261213', 10);
const shot = params.get('shot');

const rng = makeRng(seed);
const save = shot ? new Save() : Save.load();
const world = new World(rng, save);
const audio = new AudioBox();
const cast = new Cast(world, audio);
const buttons = new Buttons();

let screen = 'cover'; // cover | play | shop | log | waters | quests | derbyEnd
let mouse = { x: W / 2, y: H / 2, down: false };
let lastWeather = world.weather.id;
let derbyAnnounced = false;

function startMode(modeId) {
  world.mode = modeId;
  screen = 'play';
  derbyAnnounced = false;
  if (modeId === 'derby') { world.derbyLeft = 180; world.derbyCoins = 0; }
  if (modeId === 'night') world.clock = 22.4;
  if (modeId === 'day' || modeId === 'zen') world.clock = 9.2;
  cast.reset();
  cast.say(modeId === 'zen' ? 'Zen Water — the line never snaps.' : 'Hold click / SPACE to charge your cast!', 3);
  audio.ensure();
  audio.click();
}

function buyBait(id) {
  const bait = baitById(id);
  if (save.ownedBaits.includes(id)) {
    world.bait = bait;
    audio.click();
    cast.say('Bait: ' + bait.name + ' — fish that love it bite 4× more.', 2);
  } else if (save.coins >= bait.cost) {
    save.coins -= bait.cost;
    save.ownedBaits.push(id);
    world.bait = bait;
    save.store();
    audio.buy();
    cast.say('Bought ' + bait.name + '!', 2);
  } else {
    audio.denied();
    cast.say('Need 🪙 ' + bait.cost + ' for ' + bait.name + ' — catch more fish!', 2.4);
  }
}

function buyUpgrade(id) {
  const u = UPGRADES.find(x => x.id === id);
  if (!u || save.ownedUpgrades.includes(id)) return;
  if (save.coins >= u.cost) {
    save.coins -= u.cost;
    save.ownedUpgrades.push(id);
    save.store();
    audio.buy();
    cast.say('Upgrade fitted: ' + u.name + ' (' + u.desc + ')', 2.4);
  } else {
    audio.denied();
    cast.say('Need 🪙 ' + u.cost + ' for ' + u.name + '.', 2.2);
  }
}

function travelWater(id) {
  const water = WATERS.find(w => w.id === id);
  if (save.ownedWaters.includes(id)) {
    world.setWater(id);
    cast.reset();
    screen = 'play';
    audio.click();
    cast.say('Now fishing: ' + water.name, 2.4);
  } else if (save.coins >= water.cost) {
    save.coins -= water.cost;
    save.ownedWaters.push(id);
    save.store();
    world.setWater(id);
    cast.reset();
    screen = 'play';
    audio.buy();
    cast.say('Unlocked ' + water.name + '!', 2.6);
  } else {
    audio.denied();
    cast.say('Need 🪙 ' + water.cost.toLocaleString() + ' to reach ' + water.name + '.', 2.4);
  }
}

function press() {
  audio.ensure();
  if (screen !== 'play') return;
  if (cast.state === 'idle') cast.beginCharge();
  else if (cast.state === 'bite') cast.hook();
  else if (cast.state === 'fight') cast.reeling = true;
  else if (cast.state === 'caught' || cast.state === 'lost') cast.reset();
}

function release() {
  if (screen !== 'play') return;
  if (cast.state === 'charging') cast.releaseCast();
  cast.reeling = false;
}

function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointermove', evt => {
  mouse = { ...canvasPos(evt), down: mouse.down };
  cast.aim = Math.max(0, Math.min(1, (mouse.x - 380) / 820));
});
canvas.addEventListener('pointerdown', evt => {
  mouse = { ...canvasPos(evt), down: true };
  audio.ensure();
  const hit = buttons.hit(mouse.x, mouse.y);
  if (hit) { handleButton(hit); return; }
  press();
});
window.addEventListener('pointerup', () => { mouse.down = false; release(); });

function handleButton(hit) {
  audio.ensure();
  if (hit.id === 'mode') startMode(hit.data);
  else if (hit.id === 'tab') { screen = screen === hit.data ? 'play' : hit.data; audio.click(); }
  else if (hit.id === 'bait') buyBait(hit.data);
  else if (hit.id === 'upgrade') buyUpgrade(hit.data);
  else if (hit.id === 'water') travelWater(hit.data);
  else if (hit.id === 'derbyDone') { screen = 'play'; world.mode = 'day'; }
}

window.addEventListener('keydown', evt => {
  const key = evt.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    evt.preventDefault();
    if (!evt.repeat) {
      if (screen === 'cover') startMode('day');
      else press();
    }
  } else if (key >= '1' && key <= '8') {
    buyBait(BAITS[parseInt(key, 10) - 1].id);
  } else if (key === 's') screen = screen === 'shop' ? 'play' : 'shop';
  else if (key === 'l') screen = screen === 'log' ? 'play' : 'log';
  else if (key === 'w') screen = screen === 'waters' ? 'play' : 'waters';
  else if (key === 'q') screen = screen === 'quests' ? 'play' : 'quests';
  else if (key === 'm') { audio.muted = !audio.muted; cast.say(audio.muted ? 'Sound off' : 'Sound on', 1.4); }
  else if (key === 'escape') screen = screen === 'cover' ? 'cover' : 'play';
});
window.addEventListener('keyup', evt => {
  if (evt.key === ' ' || evt.key === 'Enter') release();
});

// ---- screenshot staging: real game states, pre-populated save ----
function stageShot(name) {
  save.coins = 2840;
  save.totalCoins = 9120;
  save.catches = 137;
  save.ownedBaits = BAITS.map(b => b.id);
  save.ownedUpgrades = ['rod1', 'rod2', 'reel1', 'line1', 'lamp', 'net'];
  save.ownedWaters = ['pond', 'river', 'lake', 'marsh'];
  save.bestStreak = 4;
  const logged = ['minnow', 'perch', 'bluegill', 'catfish', 'trout', 'pike', 'koi', 'bass', 'eel', 'salmon', 'sturgeon', 'angler', 'mahi', 'goldkoi', 'ghost', 'octopus'];
  logged.forEach((id, i) => {
    const sp = speciesById(id);
    save.log[id] = { count: 3 + (i * 7) % 19, bestKg: sp.kg[0] + (sp.kg[1] - sp.kg[0]) * (0.45 + ((i * 29) % 50) / 100) };
  });
  world.dayCatches = 14;
  world.dayCoins = 486;
  world.bait = baitById('glow');
  if (name === 'cover') {
    world.setWater('marsh');
    world.clock = 19.1;
    screen = 'cover';
  } else if (name === 'fight') {
    world.setWater('marsh');
    world.clock = 21.6;
    world.mode = 'night';
    screen = 'play';
    const fish = new Fish(rng, world.water, 'dragon');
    fish.x = 880; fish.y = WATER_Y + 150; fish.size = 2.1; fish.state = 'hooked';
    world.fish.push(fish);
    cast.fish = fish;
    cast.kg = 5.84;
    cast.state = 'fight';
    cast.tension = 0.68;
    cast.distance = 17.4;
    cast.startDistance = 24;
    cast.stamina = 0.55;
    cast.surge = 1;
    cast.bobber.x = 850; cast.bobber.y = WATER_Y;
    cast.say('Ember Dragonfish on the line! Hold to reel — ease off when it surges!', 99);
  } else if (name === 'shop') {
    world.setWater('lake');
    world.clock = 10.4;
    screen = 'shop';
  } else if (name === 'log') {
    world.setWater('river');
    world.clock = 17.8;
    screen = 'log';
  }
}
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!shot) {
    world.update(dt);
    cast.update(dt, t);
    for (const fish of world.fish) {
      if (fish !== cast.fish || cast.state !== 'fight') {
        fish.update(dt, t, (cast.state === 'approach' || cast.state === 'bite') && fish === cast.fish ? cast.bobber : null);
      }
    }
    // keep the water stocked
    while (world.fish.length < 11) world.fish.push(new Fish(rng, world.water));
    if (world.weather.id !== lastWeather) {
      lastWeather = world.weather.id;
      audio.setWeather(lastWeather);
      if (screen === 'play') cast.say(world.weather.icon + ' Weather: ' + world.weather.name + (world.weather.bite > 1.15 ? ' — fish are hungry!' : ''), 2.4);
    }
    if (world.mode === 'derby' && world.derbyLeft <= 0 && !derbyAnnounced && screen === 'play') {
      derbyAnnounced = true;
      save.derbyBest = Math.max(save.derbyBest, world.derbyCoins);
      save.store();
      screen = 'derbyEnd';
      audio.catchJingle(3);
    }
  } else {
    // gentle motion for screenshots
    for (const fish of world.fish) fish.phase += dt * 5;
    cast.update(0, t);
  }

  buttons.clear();
  drawSky(ctx, world, t);
  drawWater(ctx, world, t);
  for (const fish of world.fish) {
    if (fish === cast.fish && cast.state === 'fight') continue;
    drawFishShape(ctx, fish.x, fish.y, fish.size, fish.dir, fish.species, fish.phase, 0.92);
  }
  drawDock(ctx, world, cast, t);
  if (cast.state === 'fight' && cast.fish) {
    drawFishShape(ctx, cast.fish.x, cast.fish.y, cast.fish.size, cast.fish.dir, cast.fish.species, t * 13);
  }
  drawLine(ctx, cast, t);
  drawWeather(ctx, world, t);
  drawParticles(ctx, cast);
  // aim marker
  if (screen === 'play' && cast.state === 'idle') {
    const ax = 380 + cast.aim * 820;
    ctx.strokeStyle = 'rgba(255,213,79,0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(ax, WATER_Y + 6, 30, 8, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax, WATER_Y - 16); ctx.lineTo(ax, WATER_Y + 2); ctx.stroke();
  }
  if (screen === 'cover') {
    drawCover(ctx, world, buttons, t);
  } else {
    drawHud(ctx, world, cast, buttons, screen);
    if (screen === 'play') {
      drawCastMeter(ctx, cast);
      drawFightBars(ctx, cast);
      drawCatchCard(ctx, cast, t);
    } else if (screen === 'shop') drawShop(ctx, world, buttons);
    else if (screen === 'log') drawLogbook(ctx, world, buttons, t);
    else if (screen === 'waters') drawWaters(ctx, world, buttons);
    else if (screen === 'quests') drawQuests(ctx, world);
    else if (screen === 'derbyEnd') drawDerbyEnd(ctx, world, buttons);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
