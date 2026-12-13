// Lanterntide Angler — HUD, cover, shop, logbook, catch card, fight bars.
// Every panel is drawn on the canvas; buttons register click rectangles.
import { W, H, WATER_Y, SPECIES, WATERS, BAITS, UPGRADES, MODES, QUESTS, RARITY } from './config.js';
import { clockLabel } from './world.js';
import { roundRect, drawFishShape } from './render.js';

export class Buttons {
  constructor() { this.list = []; }
  clear() { this.list = []; }
  add(x, y, w, h, id, data) { this.list.push({ x, y, w, h, id, data }); }
  hit(mx, my) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i];
      if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return b;
    }
    return null;
  }
}

export function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = 'rgba(7,26,40,' + alpha + ')';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,213,79,0.55)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
}

export function text(ctx, str, x, y, size = 20, color = '#fff', align = 'left', weight = 700) {
  ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, world, cast, buttons, screen) {
  // top bar
  ctx.fillStyle = 'rgba(6,22,36,0.82)';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = 'rgba(255,213,79,0.7)';
  ctx.fillRect(0, 54, W, 2);
  text(ctx, '🏮 Lanterntide Angler', 18, 36, 23, '#ffd54f');
  text(ctx, '🪙 ' + world.save.coins.toLocaleString(), 330, 36, 23, '#ffe082');
  text(ctx, '🎣 ' + world.save.catches + ' caught', 480, 36, 20, '#e3f2fd');
  text(ctx, '📖 ' + world.save.speciesLogged() + '/24 species', 640, 36, 20, '#e3f2fd');
  text(ctx, world.weather.icon + ' ' + world.weather.name, 830, 36, 20, '#b3e5fc');
  text(ctx, (world.isNight() ? '🌙 ' : '☀ ') + clockLabel(world.clock), 960, 36, 20, '#fff9c4');
  if (world.mode === 'derby') {
    const left = Math.max(0, world.derbyLeft);
    const label = '🏆 ' + Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0') + ' · ' + world.derbyCoins + ' coins';
    text(ctx, label, 1060, 36, 20, left < 20 ? '#ff8a80' : '#ffd54f');
  } else {
    text(ctx, 'Day: ' + world.dayCatches + ' fish · ' + world.dayCoins + ' coins', 1060, 36, 18, '#c8e6c9');
  }
  // right-side tab buttons
  const tabs = [
    ['shop', '🛒 Shop [S]'], ['log', '📖 Logbook [L]'], ['waters', '🗺 Waters [W]'], ['quests', '⭐ Quests [Q]'],
  ];
  tabs.forEach(([id, label], i) => {
    const x = W - 196, y = 68 + i * 46;
    ctx.fillStyle = screen === id ? 'rgba(255,167,38,0.92)' : 'rgba(7,26,40,0.8)';
    roundRect(ctx, x, y, 182, 38, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,213,79,0.5)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, x, y, 182, 38, 10); ctx.stroke();
    text(ctx, label, x + 14, y + 26, 18, screen === id ? '#263238' : '#fff');
    buttons.add(x, y, 182, 38, 'tab', id);
  });
  drawBaitBar(ctx, world, buttons);
  if (cast.messageTimer > 0 && screen === 'play') {
    panel(ctx, W / 2 - 430, 64, 860, 44, 0.78);
    text(ctx, cast.message, W / 2, 93, 21, '#fff8e1', 'center');
  }
}

export function drawBaitBar(ctx, world, buttons) {
  const bw = 118, gap = 8, total = BAITS.length * bw + (BAITS.length - 1) * gap;
  const x0 = (W - total) / 2 + 60, y = H - 62;
  BAITS.forEach((bait, i) => {
    const x = x0 + i * (bw + gap);
    const owned = world.save.ownedBaits.includes(bait.id);
    const active = world.bait.id === bait.id;
    ctx.fillStyle = active ? 'rgba(255,167,38,0.95)' : 'rgba(7,26,40,0.82)';
    roundRect(ctx, x, y, bw, 50, 10); ctx.fill();
    ctx.strokeStyle = active ? '#fff3e0' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = active ? 2.6 : 1.4;
    roundRect(ctx, x, y, bw, 50, 10); ctx.stroke();
    ctx.globalAlpha = owned ? 1 : 0.55;
    text(ctx, bait.icon + ' ' + (i + 1), x + 10, y + 22, 17, active ? '#263238' : '#fff');
    text(ctx, owned ? bait.name : '🪙 ' + bait.cost, x + 10, y + 42, 14.5, active ? '#4e342e' : '#cfd8dc');
    ctx.globalAlpha = 1;
    buttons.add(x, y, bw, 50, 'bait', bait.id);
  });
  text(ctx, 'Bait (keys 1–8):', x0 - 12, y + 32, 16, '#e3f2fd', 'right');
}

export function drawCastMeter(ctx, cast) {
  if (cast.state === 'charging') {
    const x = 380, y = 120, w = 520, h = 30;
    panel(ctx, x - 16, y - 44, w + 32, 92, 0.8);
    text(ctx, 'CAST POWER — release to throw!', W / 2, y - 14, 22, '#ffd54f', 'center', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, x, y, w, h, 9); ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#66bb6a'); grad.addColorStop(0.65, '#ffee58'); grad.addColorStop(1, '#ef5350');
    ctx.fillStyle = grad;
    roundRect(ctx, x, y, w * cast.power, h, 9); ctx.fill();
  }
  if (cast.state === 'idle') {
    text(ctx, 'Move mouse to aim · HOLD click / SPACE to charge · release to cast', W / 2 + 60, 92, 21, '#ffffff', 'center', 800);
  }
  if (cast.state === 'waiting' || cast.state === 'approach') {
    text(ctx, 'Wait for the bobber to dive…', W / 2 + 60, 92, 21, '#e3f2fd', 'center', 700);
  }
}

export function drawFightBars(ctx, cast) {
  if (cast.state !== 'fight') return;
  const x = 400, w = 560;
  panel(ctx, x - 20, 108, w + 40, 128, 0.85);
  text(ctx, '⚔ ' + cast.fish.species.name + ' · ' + cast.kg.toFixed(2) + ' kg', W / 2 + 40, 140, 24, RARITY[cast.fish.species.rarity].color, 'center', 800);
  // tension
  text(ctx, 'LINE TENSION', x, 168, 15, '#ffcdd2');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x + 130, 152, w - 130, 20, 7); ctx.fill();
  const tg = ctx.createLinearGradient(x + 130, 0, x + w, 0);
  tg.addColorStop(0, '#66bb6a'); tg.addColorStop(0.6, '#ffee58'); tg.addColorStop(0.85, '#ff7043'); tg.addColorStop(1, '#d32f2f');
  ctx.fillStyle = tg;
  roundRect(ctx, x + 130, 152, (w - 130) * Math.min(1, cast.tension), 20, 7); ctx.fill();
  if (cast.tension > 0.78) text(ctx, 'LET GO!', x + w - 6, 168, 17, '#ff5252', 'right', 900);
  // distance + stamina
  text(ctx, 'DISTANCE', x, 198, 15, '#bbdefb');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x + 130, 182, w - 130, 16, 6); ctx.fill();
  ctx.fillStyle = '#42a5f5';
  const frac = Math.max(0, 1 - cast.distance / (cast.startDistance + 4));
  roundRect(ctx, x + 130, 182, (w - 130) * frac, 16, 6); ctx.fill();
  text(ctx, cast.distance.toFixed(1) + ' m out', x + w - 6, 196, 15, '#e3f2fd', 'right');
  text(ctx, 'FISH STAMINA', x, 224, 15, '#c8e6c9');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x + 130, 208, w - 130, 14, 6); ctx.fill();
  ctx.fillStyle = '#66bb6a';
  roundRect(ctx, x + 130, 208, (w - 130) * cast.stamina, 14, 6); ctx.fill();
  if (cast.surge > 0) text(ctx, '💨 IT SURGES — ease off!', W / 2 + 40, 262, 22, '#ffab91', 'center', 900);
  else text(ctx, 'HOLD click / SPACE to reel', W / 2 + 40, 262, 20, '#fff8e1', 'center', 800);
}

export function drawCatchCard(ctx, cast, t) {
  if (cast.state !== 'caught' || !cast.lastCatch) return;
  const c = cast.lastCatch;
  const w = 560, h = 300, x = W / 2 - w / 2 + 60, y = 150;
  panel(ctx, x, y, w, h, 0.94);
  text(ctx, c.perfect ? '★ PERFECT CATCH! ★' : '🎣 CAUGHT!', x + w / 2, y + 46, 34, '#ffd54f', 'center', 900);
  drawFishShape(ctx, x + w / 2, y + 128, 2.5, 1, c.species, t * 6);
  text(ctx, c.species.name, x + w / 2, y + 196, 32, RARITY[c.species.rarity].color, 'center', 900);
  text(ctx, RARITY[c.species.rarity].name + (c.isNew ? ' · NEW SPECIES!' : ''), x + w / 2, y + 226, 19, '#e3f2fd', 'center');
  text(ctx, c.kg.toFixed(2) + ' kg    →    🪙 +' + c.value + ' coins', x + w / 2, y + 262, 26, '#ffe082', 'center', 800);
  text(ctx, 'Click / SPACE to cast again', x + w / 2, y + 290, 17, '#b0bec5', 'center');
}

export function drawCover(ctx, world, buttons, t) {
  ctx.fillStyle = 'rgba(4,16,28,0.45)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 300, 66, 780, 560, 0.9);
  text(ctx, '🏮 LANTERNTIDE ANGLER', W / 2 + 40, 138, 52, '#ffd54f', 'center', 900);
  text(ctx, '24 species · 6 waters · 8 baits · 12 upgrades · 4 modes', W / 2 + 40, 178, 25, '#e3f2fd', 'center', 800);
  text(ctx, 'Cast by mouse, hook on the dive, fight the surge, fill the logbook,', W / 2 + 40, 214, 20, '#cfd8dc', 'center');
  text(ctx, 'sell the day at the shop and chase the Old Leviathan by lantern light.', W / 2 + 40, 242, 20, '#cfd8dc', 'center');
  const lines = [
    '🎯 Hold to charge the cast — aim anywhere on the water',
    '❗ Click the instant the bobber dives for a PERFECT hook (+50%)',
    '⚔ Hold to reel, let go when it surges or the line SNAPS',
    '🌦 Day & night, 5 weathers — rain and storms make fish hungry',
    '⭐ 9 quests, a shop, a logbook and a 3-minute Derby trophy',
  ];
  lines.forEach((line, i) => text(ctx, line, 420, 292 + i * 34, 20, '#fff8e1'));
  text(ctx, 'CHOOSE YOUR MODE', W / 2 + 40, 486, 19, '#90caf9', 'center', 800);
  MODES.forEach((mode, i) => {
    const x = 336 + i * 186, y = 500;
    ctx.fillStyle = i === 0 ? 'rgba(255,167,38,0.95)' : 'rgba(255,255,255,0.12)';
    roundRect(ctx, x, y, 176, 96, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255,213,79,0.65)';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, 176, 96, 13); ctx.stroke();
    text(ctx, mode.name, x + 88, y + 34, 20, i === 0 ? '#263238' : '#ffd54f', 'center', 900);
    wrapText(ctx, mode.desc, x + 88, y + 58, 158, 15, i === 0 ? '#4e342e' : '#cfd8dc');
    buttons.add(x, y, 176, 96, 'mode', mode.id);
  });
}

function wrapText(ctx, str, cx, y, maxW, size, color) {
  ctx.font = '600 ' + size + 'px system-ui, sans-serif';
  const words = str.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) {
      text(ctx, line.trim(), cx, yy, size, color, 'center', 600);
      line = ''; yy += size + 4;
    }
    line += word + ' ';
  }
  if (line.trim()) text(ctx, line.trim(), cx, yy, size, color, 'center', 600);
}

export function drawShop(ctx, world, buttons) {
  panel(ctx, 300, 70, 820, 560, 0.94);
  text(ctx, '🛒 DOCK SHOP', 340, 122, 34, '#ffd54f', 'left', 900);
  text(ctx, '🪙 ' + world.save.coins.toLocaleString() + ' coins · today: ' + world.dayCatches + ' fish = ' + world.dayCoins + ' coins', 340, 156, 20, '#ffe082');
  text(ctx, '12 UPGRADES — click to buy', 340, 192, 18, '#90caf9', 'left', 800);
  UPGRADES.forEach((u, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 336 + col * 262, y = 206 + row * 92;
    const owned = world.save.ownedUpgrades.includes(u.id);
    const afford = world.save.coins >= u.cost;
    ctx.fillStyle = owned ? 'rgba(102,187,106,0.28)' : afford ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, x, y, 250, 82, 11); ctx.fill();
    ctx.strokeStyle = owned ? '#66bb6a' : 'rgba(255,213,79,0.45)';
    ctx.lineWidth = 1.8;
    roundRect(ctx, x, y, 250, 82, 11); ctx.stroke();
    text(ctx, u.name, x + 14, y + 30, 19, '#fff', 'left', 800);
    text(ctx, u.desc, x + 14, y + 54, 15.5, '#b0bec5');
    text(ctx, owned ? '✓ OWNED' : '🪙 ' + u.cost, x + 236, y + 30, 17, owned ? '#a5d6a7' : afford ? '#ffe082' : '#ef9a9a', 'right', 800);
    if (!owned) buttons.add(x, y, 250, 82, 'upgrade', u.id);
  });
  text(ctx, 'Baits & waters: buy them from the bait bar and the Waters tab.  [S] or click Shop again to close.', 340, 602, 17, '#90a4ae');
}

export function drawLogbook(ctx, world, buttons, t) {
  panel(ctx, 270, 66, 880, 568, 0.94);
  text(ctx, '📖 LOGBOOK — ' + world.save.speciesLogged() + '/24 species · ' + world.save.catches + ' caught · best ' + world.save.maxKg().toFixed(1) + ' kg', 306, 116, 27, '#ffd54f', 'left', 900);
  text(ctx, 'What the day was worth: ' + world.dayCatches + ' fish = 🪙 ' + world.dayCoins + '   ·   Lifetime: 🪙 ' + world.save.totalCoins.toLocaleString(), 306, 148, 19, '#ffe082');
  SPECIES.forEach((s, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 300 + col * 142, y = 168 + row * 112;
    const entry = world.save.log[s.id];
    ctx.fillStyle = entry ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, x, y, 132, 102, 10); ctx.fill();
    ctx.strokeStyle = entry ? RARITY[s.rarity].color : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.8;
    roundRect(ctx, x, y, 132, 102, 10); ctx.stroke();
    if (entry) {
      drawFishShape(ctx, x + 66, y + 38, 0.95, 1, s, t * 5 + i);
      text(ctx, s.name, x + 66, y + 74, 13.5, '#fff', 'center', 800);
      text(ctx, '×' + entry.count + ' · best ' + entry.bestKg.toFixed(1) + 'kg', x + 66, y + 93, 13, '#ffe082', 'center');
    } else {
      drawFishShape(ctx, x + 66, y + 38, 0.95, 1, { ...s, color: '#263238', accent: '#16242e' }, t * 5 + i, 0.85);
      text(ctx, '???', x + 66, y + 76, 16, '#78909c', 'center', 800);
      text(ctx, RARITY[s.rarity].name, x + 66, y + 94, 13, RARITY[s.rarity].color, 'center');
    }
  });
  text(ctx, '[L] to close · Legendary fish glow gold. The Old Leviathan waits in the Abyss.', 306, 620, 16.5, '#90a4ae');
}

export function drawWaters(ctx, world, buttons) {
  panel(ctx, 330, 76, 760, 540, 0.94);
  text(ctx, '🗺 SIX WATERS', 370, 128, 34, '#ffd54f', 'left', 900);
  text(ctx, '🪙 ' + world.save.coins.toLocaleString() + ' coins — richer water, richer fish', 370, 162, 19, '#ffe082');
  WATERS.forEach((w, i) => {
    const y = 182 + i * 70;
    const owned = world.save.ownedWaters.includes(w.id);
    const active = world.water.id === w.id;
    ctx.fillStyle = active ? 'rgba(255,167,38,0.9)' : 'rgba(255,255,255,0.1)';
    roundRect(ctx, 366, y, 688, 60, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(255,213,79,0.5)';
    ctx.lineWidth = 1.8;
    roundRect(ctx, 366, y, 688, 60, 11); ctx.stroke();
    // swatch
    const g = ctx.createLinearGradient(382, y + 8, 382, y + 52);
    g.addColorStop(0, w.sky[0]); g.addColorStop(0.55, w.shallow); g.addColorStop(1, w.deep);
    ctx.fillStyle = g;
    roundRect(ctx, 382, y + 8, 64, 44, 8); ctx.fill();
    text(ctx, w.name, 464, y + 28, 22, active ? '#263238' : '#fff', 'left', 900);
    const names = w.pool.map(id => SPECIES.find(s => s.id === id).name).join(' · ');
    text(ctx, names, 464, y + 50, 14.5, active ? '#4e342e' : '#b0bec5');
    text(ctx, active ? '● FISHING HERE' : owned ? 'Travel →' : '🪙 ' + w.cost.toLocaleString(), 1036, y + 38, 18, active ? '#263238' : '#ffe082', 'right', 800);
    buttons.add(366, y, 688, 60, 'water', w.id);
  });
}

export function drawQuests(ctx, world) {
  panel(ctx, 360, 76, 700, 540, 0.94);
  text(ctx, '⭐ NINE QUESTS', 400, 128, 34, '#ffd54f', 'left', 900);
  QUESTS.forEach((q, i) => {
    const y = 152 + i * 50;
    const done = world.save.questsDone.includes(q.id);
    const prog = Math.min(q.goal, world.questProgress(q));
    text(ctx, done ? '✅' : '⬜', 400, y + 24, 20);
    text(ctx, q.name + ' — ' + q.desc, 438, y + 24, 19, done ? '#a5d6a7' : '#fff', 'left', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    roundRect(ctx, 438, y + 32, 380, 10, 5); ctx.fill();
    ctx.fillStyle = done ? '#66bb6a' : '#ffb74d';
    roundRect(ctx, 438, y + 32, 380 * (prog / q.goal), 10, 5); ctx.fill();
    const progLabel = q.kind === 'maxkg' ? prog.toFixed(1) + '/' + q.goal + ' kg' : Math.floor(prog) + '/' + q.goal;
    text(ctx, progLabel, 830, y + 24, 16, '#cfd8dc');
    text(ctx, '🪙 ' + q.reward, 1020, y + 24, 18, '#ffe082', 'right', 800);
  });
  text(ctx, 'Quest coins land the moment you finish. [Q] to close.', 400, 600, 16.5, '#90a4ae');
}

export function drawDerbyEnd(ctx, world, buttons) {
  panel(ctx, 380, 190, 640, 300, 0.95);
  text(ctx, '🏆 DERBY OVER!', W / 2 + 40, 262, 42, '#ffd54f', 'center', 900);
  text(ctx, 'You earned 🪙 ' + world.derbyCoins + ' coins in 3 minutes', W / 2 + 40, 312, 25, '#fff', 'center', 800);
  text(ctx, 'Best derby: 🪙 ' + world.save.derbyBest, W / 2 + 40, 350, 21, '#ffe082', 'center');
  const x = W / 2 - 110, y = 390;
  ctx.fillStyle = 'rgba(255,167,38,0.95)';
  roundRect(ctx, x, y, 300, 56, 12); ctx.fill();
  text(ctx, 'Keep fishing →', x + 150, y + 37, 22, '#263238', 'center', 900);
  buttons.add(x, y, 300, 56, 'derbyDone', null);
}
