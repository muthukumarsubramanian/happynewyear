// Fireworks simulation and drawing. No DOM access, so it runs under node --test.
export const GRAVITY = 130; // px per second squared
export const MAX_SPARKS = 1800;
export const COLORS = ['#fbbf24', '#fb7185', '#22d3ee', '#34d399', '#e879f9', '#fff6d6'];
export const SHAPES = ['peony', 'ring', 'willow', 'heart'];

/** Calls show(n) for n = from..1, one second each, then resolves. */
export async function countdown(from, show, wait = (ms) => new Promise((r) => setTimeout(r, ms))) {
  for (let n = from; n > 0; n--) {
    show(n);
    await wait(1000);
  }
}

/** Upward speed needed to rise `height` px before gravity stops the rocket. */
export const launchSpeed = (height) => Math.sqrt(2 * GRAVITY * Math.max(0, height));

export function burst(x, y, { shape = 'peony', color = COLORS[0], size = 1, random = Math.random } = {}) {
  const count = { peony: 110, ring: 64, willow: 90, heart: 80 }[shape];
  const sparks = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    let vx = Math.cos(a), vy = Math.sin(a), speed = 340, life = 1.7, tint = color;
    if (shape === 'peony') {
      speed *= Math.sqrt(random()) * 1.15;
      if (i % 4 === 0) tint = '#fff6d6';
    } else if (shape === 'willow') {
      speed *= 0.35 + random() * 0.6;
      life = 2.8;
      tint = '#f7c95c';
    } else if (shape === 'heart') {
      vx = (16 * Math.sin(a) ** 3) / 16;
      vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16;
      speed = 280;
    }
    sparks.push({ x, y, vx: vx * speed * size, vy: vy * speed * size, age: 0, life: life * (0.8 + random() * 0.4), color: tint });
  }
  return sparks;
}

export class Show {
  constructor({ random = Math.random, onBurst = () => {} } = {}) {
    Object.assign(this, { random, onBurst, width: 0, height: 0, rockets: [], sparks: [], flashes: [] });
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  /** Sends a rocket up to burst at (x, y). Defaults to a random spot in the upper sky. */
  launch(x = this.width * (0.08 + this.random() * 0.84), y = this.height * (0.08 + this.random() * 0.34)) {
    const ground = this.height;
    const target = Math.min(y, ground - 40);
    this.rockets.push({ x, y: ground, vy: -launchSpeed(ground - target), target });
  }

  explode(x, y, shape, color) {
    const pick = (list) => list[Math.floor(this.random() * list.length)];
    const size = Math.min(1.25, Math.max(0.62, Math.min(this.width, this.height) / 720));
    const sparks = burst(x, y, { shape: shape ?? pick(SHAPES), color: color ?? pick(COLORS), size, random: this.random });
    this.sparks.push(...sparks);
    if (this.sparks.length > MAX_SPARKS) this.sparks.splice(0, this.sparks.length - MAX_SPARKS);
    this.flashes.push({ x, y, age: 0, size });
    this.onBurst(x / (this.width || 1));
  }

  step(dt) {
    const flying = [];
    for (const r of this.rockets) {
      r.vy += GRAVITY * dt;
      r.y += r.vy * dt;
      if (r.vy >= -12 || r.y <= r.target) this.explode(r.x, r.y);
      else flying.push(r);
    }
    this.rockets = flying;
    const drag = Math.exp(-1.5 * dt);
    for (const s of this.sparks) {
      s.age += dt;
      s.vx *= drag;
      s.vy = s.vy * drag + GRAVITY * 0.55 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    this.sparks = this.sparks.filter((s) => s.age < s.life);
    for (const f of this.flashes) f.age += dt;
    this.flashes = this.flashes.filter((f) => f.age < 0.35);
  }

  draw(ctx) {
    const { width: w, height: h } = this;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const f of this.flashes) {
      const radius = 190 * f.size;
      const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
      glow.addColorStop(0, '#fff6d6');
      glow.addColorStop(1, '#fff6d600');
      ctx.globalAlpha = 0.3 * (1 - f.age / 0.35);
      ctx.fillStyle = glow;
      ctx.fillRect(f.x - radius, f.y - radius, radius * 2, radius * 2);
    }
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#f7c95c';
    ctx.lineWidth = 2.5;
    for (const r of this.rockets) line(ctx, r.x, r.y, r.x, r.y - r.vy * 0.09);
    for (const s of this.sparks) {
      const left = 1 - s.age / s.life;
      const flicker = left < 0.4 ? 0.55 + 0.45 * this.random() : 1;
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = Math.min(1, left * 1.6) * flicker;
      ctx.lineWidth = 1 + 1.8 * left;
      line(ctx, s.x, s.y, s.x - s.vx * 0.17, s.y - s.vy * 0.17);
    }
    ctx.restore();
  }
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function makeStars(width, height, random = Math.random) {
  return Array.from({ length: Math.min(130, Math.floor((width * height) / 7000)) }, () => ({
    x: random() * width,
    y: random() * height,
    radius: 0.35 + random() * 1.3,
    alpha: 0.25 + random() * 0.6,
    speed: 0.6 + random() * 1.6,
    phase: random() * Math.PI * 2,
  }));
}

export function drawStars(ctx, stars, width, height, seconds) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#fffaeb';
  for (const s of stars) {
    ctx.globalAlpha = s.alpha * (0.6 + 0.4 * Math.sin(seconds * s.speed + s.phase));
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
