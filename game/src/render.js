// Lanterntide Angler — the painted scene: sky, hills, dock, lantern,
// layered water with god-rays, underwater fish, weather, particles.
import { W, H, WATER_Y, RARITY } from './config.js';
import { ROD_TIP } from './fishing.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',') + ')';
}

export function daylight(clock) {
  // 0 night .. 1 noon
  const s = Math.sin(((clock - 6) / 12) * Math.PI);
  return Math.max(0, Math.min(1, s * 1.25));
}

export function drawSky(ctx, world, t) {
  const day = daylight(world.clock);
  const water = world.water;
  const top = lerpColor('#0b1030', water.sky[0], day);
  const bot = lerpColor('#1d2a52', water.sky[1], day);
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  // stars at night
  if (day < 0.55) {
    ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * (1 - day / 0.55)) + ')';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173.3) % W, y = (i * 97.7) % 240;
      const tw = 0.6 + 0.4 * Math.sin(t * 2 + i);
      ctx.globalAlpha = tw;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    // moon
    ctx.fillStyle = '#f5f0d8';
    ctx.beginPath(); ctx.arc(1120, 74, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.arc(1136, 64, 26, 0, Math.PI * 2); ctx.fill();
  }
  // sun
  if (day > 0.08) {
    const sx = 180 + ((world.clock - 6) / 12) * 920;
    const sy = WATER_Y - 40 - Math.sin(((world.clock - 6) / 12) * Math.PI) * 210;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 110);
    glow.addColorStop(0, 'rgba(255,236,170,0.95)');
    glow.addColorStop(0.25, 'rgba(255,214,110,0.55)');
    glow.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 120, sy - 120, 240, 240);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
  }
  // clouds
  ctx.fillStyle = day > 0.4 ? 'rgba(255,255,255,0.85)' : 'rgba(200,205,230,0.35)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + t * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 46 + (i % 3) * 44;
    cloud(ctx, cx, cy, 0.8 + (i % 3) * 0.3);
  }
  // hills, two layers
  hillLayer(ctx, water.hill, day, 0.45, 196, 46, 0.011, 1.7);
  hillLayer(ctx, water.hill, day, 0.8, 252, 34, 0.017, 4.2);
  // pine silhouettes on the far shore
  ctx.fillStyle = lerpColor('#0a1420', water.hill, day * 0.7);
  for (let i = 0; i < 26; i++) {
    const x = 330 + i * 38 + ((i * 53) % 17);
    const hgt = 26 + ((i * 37) % 30);
    pine(ctx, x, WATER_Y - 6, hgt);
  }
  // distant lighthouse on the right point
  drawLighthouse(ctx, 1216, WATER_Y, day, t);
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 56 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 36 * s, y + 6 * s, 36 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 40 * s, y + 6 * s, 40 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function hillLayer(ctx, color, day, alpha, baseY, amp, freq, phase) {
  ctx.fillStyle = lerpColor('#0d1830', color, 0.25 + day * 0.75);
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 16) {
    ctx.lineTo(x, baseY + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.7 + phase * 2) * amp * 0.35);
  }
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function pine(ctx, x, baseY, hgt) {
  ctx.beginPath();
  ctx.moveTo(x, baseY - hgt);
  ctx.lineTo(x - hgt * 0.32, baseY - hgt * 0.35);
  ctx.lineTo(x - hgt * 0.14, baseY - hgt * 0.35);
  ctx.lineTo(x - hgt * 0.4, baseY);
  ctx.lineTo(x + hgt * 0.4, baseY);
  ctx.lineTo(x + hgt * 0.14, baseY - hgt * 0.35);
  ctx.lineTo(x + hgt * 0.32, baseY - hgt * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawLighthouse(ctx, x, baseY, day, t) {
  ctx.fillStyle = '#eceff1';
  ctx.beginPath();
  ctx.moveTo(x - 13, baseY); ctx.lineTo(x - 9, baseY - 86); ctx.lineTo(x + 9, baseY - 86); ctx.lineTo(x + 13, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c62828';
  ctx.fillRect(x - 11, baseY - 62, 22, 15);
  ctx.fillRect(x - 10, baseY - 32, 20, 15);
  ctx.fillStyle = '#263238';
  ctx.fillRect(x - 10, baseY - 100, 20, 15);
  ctx.beginPath();
  ctx.moveTo(x - 13, baseY - 100); ctx.lineTo(x, baseY - 116); ctx.lineTo(x + 13, baseY - 100);
  ctx.closePath(); ctx.fill();
  if (day < 0.6) {
    const sweep = Math.sin(t * 0.55) * 0.5;
    const grad = ctx.createLinearGradient(x, baseY - 92, x - 340, baseY - 92 + sweep * 160);
    grad.addColorStop(0, 'rgba(255,240,170,0.5)');
    grad.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, baseY - 92);
    ctx.lineTo(x - 350, baseY - 130 + sweep * 170);
    ctx.lineTo(x - 350, baseY - 48 + sweep * 170);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff59d';
    ctx.beginPath(); ctx.arc(x, baseY - 92, 6, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawWater(ctx, world, t) {
  const day = daylight(world.clock);
  const water = world.water;
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, lerpColor('#0a2c44', water.shallow, 0.35 + day * 0.65));
  g.addColorStop(0.35, lerpColor('#072238', water.deep, 0.35 + day * 0.65));
  g.addColorStop(1, lerpColor('#03141f', water.deep, 0.2 + day * 0.45));
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // god rays
  if (day > 0.15) {
    ctx.save();
    ctx.globalAlpha = 0.1 * day;
    ctx.fillStyle = '#fff9c4';
    for (let i = 0; i < 7; i++) {
      const x = 380 + i * 130 + Math.sin(t * 0.4 + i) * 18;
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y);
      ctx.lineTo(x + 34, WATER_Y);
      ctx.lineTo(x + 120, H);
      ctx.lineTo(x + 30, H);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // lake bed: sand, rocks, weed
  ctx.fillStyle = lerpColor('#0b1c26', '#8a7a52', 0.25 + day * 0.55);
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 24) ctx.lineTo(x, H - 26 + Math.sin(x * 0.013) * 12);
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(46,125,90,0.8)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = 350 + ((i * 97) % 900);
    const hgt = 34 + ((i * 41) % 56);
    ctx.beginPath();
    ctx.moveTo(x, H - 18);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.3 + i) * 10, H - 18 - hgt * 0.6, x + Math.sin(t * 1.3 + i * 1.7) * 16, H - 18 - hgt);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(90,100,110,0.85)';
  for (let i = 0; i < 12; i++) {
    const x = 360 + ((i * 149) % 880), y = H - 30 + ((i * 23) % 14);
    ctx.beginPath(); ctx.ellipse(x, y, 20 + (i % 4) * 7, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
  // rising bubbles
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 36; i++) {
    const x = 350 + ((i * 131) % 900);
    const y = H - 30 - ((t * (16 + (i % 5) * 7) + i * 67) % (H - WATER_Y - 60));
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 3 + i) * 4, y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  // surface shimmer
  ctx.strokeStyle = 'rgba(255,255,255,' + (0.25 + day * 0.4) + ')';
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const x = 330 + ((i * 173 + t * 26) % 930);
    const y = WATER_Y + 4 + (i % 4) * 7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 22, y - 3, x + 48, y);
    ctx.stroke();
  }
}

export function drawFishShape(ctx, x, y, size, dir, species, phase, alpha = 1) {
  const L = 54 * size, B = 21 * size;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  const wag = Math.sin(phase) * 0.35;
  // tail
  ctx.fillStyle = species.accent;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.78, -B * 0.95 + wag * B);
  ctx.lineTo(-L * 0.68, 0);
  ctx.lineTo(-L * 0.78, B * 0.95 + wag * B);
  ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -B, 0, B);
  g.addColorStop(0, species.accent);
  g.addColorStop(0.45, species.color);
  g.addColorStop(1, '#ffffff');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(L * 0.55, 0);
  ctx.quadraticCurveTo(L * 0.18, -B * 1.05, -L * 0.3, -B * 0.55);
  ctx.quadraticCurveTo(-L * 0.48, 0, -L * 0.3, B * 0.55);
  ctx.quadraticCurveTo(L * 0.18, B * 1.05, L * 0.55, 0);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = species.accent;
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -B * 0.82);
  ctx.quadraticCurveTo(L * 0.12, -B * 1.45, L * 0.3, -B * 0.72);
  ctx.closePath(); ctx.fill();
  // stripes
  ctx.strokeStyle = species.accent;
  ctx.globalAlpha = alpha * 0.55;
  ctx.lineWidth = 3.4 * size;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(L * (0.22 - i * 0.2), -B * 0.72);
    ctx.quadraticCurveTo(L * (0.3 - i * 0.2), 0, L * (0.22 - i * 0.2), B * 0.72);
    ctx.stroke();
  }
  ctx.globalAlpha = alpha;
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(L * 0.34, -B * 0.6);
  ctx.quadraticCurveTo(L * 0.42, 0, L * 0.34, B * 0.6);
  ctx.stroke();
  ctx.fillStyle = '#10202c';
  ctx.beginPath(); ctx.arc(L * 0.4, -B * 0.22, 3.4 * size, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.41, -B * 0.3, 1.2 * size, 0, Math.PI * 2); ctx.fill();
  // legendary / glow aura
  if (species.rarity >= 3) {
    ctx.globalAlpha = alpha * (0.35 + 0.2 * Math.sin(phase * 0.7));
    ctx.strokeStyle = RARITY[species.rarity].color;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, L * 0.72, B * 1.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = alpha;
  }
  if (species.id === 'angler' || species.id === 'dragon' || species.id === 'phoenix') {
    ctx.strokeStyle = species.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -B * 0.7);
    ctx.quadraticCurveTo(L * 0.62, -B * 1.7, L * 0.78, -B * 1.1);
    ctx.stroke();
    const glow = ctx.createRadialGradient(L * 0.78, -B * 1.1, 1, L * 0.78, -B * 1.1, 26 * size);
    glow.addColorStop(0, 'rgba(255,240,160,0.95)');
    glow.addColorStop(1, 'rgba(255,240,160,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(L * 0.78, -B * 1.1, 26 * size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawDock(ctx, world, cast, t) {
  const day = daylight(world.clock);
  // posts
  ctx.fillStyle = '#4e3626';
  for (const x of [70, 190, 300]) ctx.fillRect(x, WATER_Y - 6, 16, 120);
  // planks
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(0, WATER_Y - 22, 348, 20);
  ctx.fillStyle = '#8d6238';
  for (let x = 4; x < 348; x += 44) ctx.fillRect(x, WATER_Y - 22, 38, 6);
  ctx.strokeStyle = 'rgba(40,24,12,0.6)';
  ctx.lineWidth = 2;
  for (let x = 42; x < 348; x += 44) { ctx.beginPath(); ctx.moveTo(x, WATER_Y - 22); ctx.lineTo(x, WATER_Y - 2); ctx.stroke(); }
  // tackle box + bucket of fish
  ctx.fillStyle = '#b23a2e';
  roundRect(ctx, 38, WATER_Y - 56, 62, 34, 5); ctx.fill();
  ctx.fillStyle = '#8e2a20';
  ctx.fillRect(38, WATER_Y - 56, 62, 9);
  ctx.strokeStyle = '#5d1a12';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(69, WATER_Y - 56, 16, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#546e7a';
  ctx.beginPath();
  ctx.moveTo(122, WATER_Y - 22); ctx.lineTo(130, WATER_Y - 62); ctx.lineTo(168, WATER_Y - 62); ctx.lineTo(176, WATER_Y - 22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#90caf9';
  ctx.beginPath(); ctx.ellipse(149, WATER_Y - 62, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (world.dayCatches > 0) {
    ctx.save();
    ctx.translate(149, WATER_Y - 66);
    ctx.rotate(-0.7);
    ctx.fillStyle = '#ffb74d';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-20, -8); ctx.lineTo(-16, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  drawAngler(ctx, world, cast, t, day);
  // lantern post
  ctx.fillStyle = '#37474f';
  ctx.fillRect(322, WATER_Y - 128, 7, 108);
  const flicker = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 5.3);
  const nightGlow = 1 - day;
  if (nightGlow > 0.1) {
    const glow = ctx.createRadialGradient(326, WATER_Y - 140, 4, 326, WATER_Y - 140, 190);
    glow.addColorStop(0, 'rgba(255,205,90,' + 0.55 * nightGlow * flicker + ')');
    glow.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(120, WATER_Y - 340, 420, 420);
    // light pool on water
    ctx.fillStyle = 'rgba(255,205,90,' + 0.13 * nightGlow + ')';
    ctx.beginPath(); ctx.ellipse(430, WATER_Y + 26, 170, 26, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#263238';
  roundRect(ctx, 311, WATER_Y - 158, 30, 38, 5); ctx.fill();
  ctx.fillStyle = nightGlow > 0.1 ? '#ffd54f' : '#cfd8dc';
  roundRect(ctx, 316, WATER_Y - 152, 20, 26, 4); ctx.fill();
  ctx.fillStyle = '#fff8e1';
  ctx.beginPath(); ctx.ellipse(326, WATER_Y - 139, 5, 9 * flicker, 0, 0, Math.PI * 2); ctx.fill();
}

function drawAngler(ctx, world, cast, t, day) {
  const x = 238, baseY = WATER_Y - 22;
  const charging = cast.state === 'charging';
  const fighting = cast.state === 'fight';
  const lean = charging ? -cast.power * 0.16 : fighting ? 0.1 + cast.tension * 0.14 : Math.sin(t * 1.2) * 0.02;
  ctx.save();
  ctx.translate(x, baseY);
  ctx.rotate(lean);
  // legs + boots
  ctx.strokeStyle = '#37474f';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(-14, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -58); ctx.lineTo(20, -4); ctx.stroke();
  ctx.fillStyle = '#263238';
  ctx.fillRect(-26, -8, 24, 8);
  ctx.fillRect(10, -8, 26, 8);
  // coat
  const coat = ctx.createLinearGradient(0, -140, 0, -50);
  coat.addColorStop(0, '#d84315');
  coat.addColorStop(1, '#bf360c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-21, -52);
  ctx.quadraticCurveTo(-26, -116, -12, -138);
  ctx.lineTo(16, -138);
  ctx.quadraticCurveTo(27, -110, 23, -52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd54f';
  ctx.fillRect(-3, -136, 6, 80);
  // head + hat
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(3, -154, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath(); ctx.ellipse(3, -166, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#795548';
  roundRect(ctx, -14, -188, 34, 24, 7); ctx.fill();
  ctx.fillStyle = '#ffd54f';
  ctx.fillRect(-14, -170, 34, 6);
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(13, -155, 2.6, 0, Math.PI * 2); ctx.fill();
  // arms to rod grip
  const gripX = 44, gripY = -104;
  ctx.strokeStyle = '#c63d12';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(12, -128); ctx.quadraticCurveTo(34, -118, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -122); ctx.quadraticCurveTo(26, -104, gripX - 12, gripY + 8); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(gripX, gripY, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // rod: from grip to tip, bending with tension / charge
  const bend = charging ? cast.power * 46 : fighting ? cast.tension * 64 : 6 + Math.sin(t * 1.6) * 3;
  const grip = { x: x + 44, y: baseY - 104 };
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y - (charging ? cast.power * 26 : 0) };
  ctx.strokeStyle = '#4e342e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 16, grip.y + 10);
  ctx.quadraticCurveTo(grip.x + 52, grip.y - 58 + bend * 0.4, tip.x, tip.y + bend * 0.55);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,213,79,0.9)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    const f = i / 5;
    const px = grip.x + (tip.x - grip.x) * f;
    const py = grip.y + (tip.y - grip.y) * f + bend * 0.4 * Math.sin(f * Math.PI);
    ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2); ctx.stroke();
  }
  // reel
  ctx.fillStyle = '#90a4ae';
  ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 12, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#455a64';
  ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 12, 4.5, 0, Math.PI * 2); ctx.fill();
  return tip;
}

export function drawLine(ctx, cast, t) {
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + (cast.state === 'fight' ? cast.tension * 30 : 0) };
  const b = cast.bobber;
  if (cast.state === 'idle' || cast.state === 'charging') {
    // dangling lure
    const sway = Math.sin(t * 2) * 8;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x + 14 + sway, tip.y + 62); ctx.stroke();
    drawBobber(ctx, tip.x + 14 + sway, tip.y + 66);
    return;
  }
  const sag = cast.state === 'fight' ? 6 : 46;
  ctx.strokeStyle = cast.state === 'fight' && cast.tension > 0.78 ? 'rgba(255,90,80,0.95)' : 'rgba(255,255,255,0.8)';
  ctx.lineWidth = cast.state === 'fight' ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y);
  ctx.stroke();
  if (cast.state !== 'fight') drawBobber(ctx, b.x, b.y);
  // aim marker while idle handled by UI; bite exclamation here
  if (cast.state === 'bite') {
    const bounce = Math.abs(Math.sin(t * 10)) * 12;
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#b71c1c';
    ctx.strokeText('!', b.x, b.y - 34 - bounce);
    ctx.fillStyle = '#ffd54f';
    ctx.fillText('!', b.x, b.y - 34 - bounce);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 4, 34 + Math.sin(t * 14) * 8, 9, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e53935';
  ctx.beginPath(); ctx.arc(x, y, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#37474f';
  ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y - 20); ctx.stroke();
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.arc(x, y - 22, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawWeather(ctx, world, t) {
  const id = world.weather.id;
  if (id === 'rain' || id === 'storm') {
    ctx.strokeStyle = 'rgba(200,225,255,0.55)';
    ctx.lineWidth = 2;
    const n = id === 'storm' ? 150 : 90;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = ((i * 89 + t * 340) % (W + 80)) - 40;
      const y = (i * 61 + t * 760) % H;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 20);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 26; i++) {
      const x = 350 + ((i * 113 + Math.floor(t * 3) * 47) % 900);
      ctx.beginPath(); ctx.ellipse(x, WATER_Y + 8 + (i % 5) * 12, 12, 3.4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (id === 'storm' && Math.sin(t * 0.9) > 0.985) {
      ctx.fillStyle = 'rgba(255,255,240,0.35)';
      ctx.fillRect(0, 0, W, H);
    }
  } else if (id === 'fog') {
    for (let i = 0; i < 5; i++) {
      const y = 120 + i * 62;
      const x = ((t * (12 + i * 5)) % (W + 500)) - 250;
      const g = ctx.createRadialGradient(x, y, 10, x, y, 330);
      g.addColorStop(0, 'rgba(235,242,248,0.34)');
      g.addColorStop(1, 'rgba(235,242,248,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 340, y - 90, 680, 180);
    }
  } else if (id === 'breeze') {
    ctx.fillStyle = 'rgba(165,214,167,0.8)';
    for (let i = 0; i < 18; i++) {
      const x = ((i * 151 + t * 130) % (W + 60)) - 30;
      const y = 90 + ((i * 47) % 220) + Math.sin(t * 3 + i) * 14;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 4 + i);
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

export function drawParticles(ctx, cast) {
  ctx.fillStyle = 'rgba(230,248,255,0.9)';
  for (const p of cast.splashes) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const p of cast.popups) {
    ctx.globalAlpha = Math.min(1, p.life);
    ctx.font = '800 27px system-ui, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(6,24,38,0.85)';
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}
