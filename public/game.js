import { drawCharacter } from './sprite.js';

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class RunnerGame {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cb = callbacks;
    this.running = false;
    this.over = false;
    this.keys = new Set();
    this.pointer = null;
    this.raf = 0;
    this.look = null;
    this.name = '';
    this.W = 0;
    this.H = 0;
    this.lastTime = 0;

    this.boundLoop = (ts) => this.loop(ts);
    this.onResize = () => this.resize();
    this.onKeyDown = (e) => this.handleKey(e, true);
    this.onKeyUp = (e) => this.handleKey(e, false);
    this.onPointerDown = (e) => this.handlePointer(e);
    this.onPointerMove = (e) => this.handlePointer(e);
    this.onPointerUp = () => { this.pointer = null; };

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerUp);
    canvas.addEventListener('pointerleave', this.onPointerUp);
  }

  handleKey(e, down) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const tracked = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'w', 'a', 's', 'd'];
    if (!tracked.includes(k)) return;
    if (this.running) e.preventDefault();
    if (down) this.keys.add(k);
    else this.keys.delete(k);
    if (down) this.pointer = null;
  }

  handlePointer(e) {
    if (!this.running || e.pointerType === 'mouse' && e.type === 'pointermove' && e.buttons === 0 && this.pointer === null) return;
    if (e.type === 'pointerdown') this.canvas.setPointerCapture?.(e.pointerId);
    const rect = this.canvas.getBoundingClientRect();
    this.pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    this.keys.clear();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, this.canvas.clientWidth);
    const h = Math.max(1, this.canvas.clientHeight);
    if (w === this.W && h === this.H && this.canvas.width === Math.round(w * dpr)) return;
    this.W = w;
    this.H = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.player) {
      this.player.x = clamp(this.player.x, 40, w - 40);
      this.player.y = clamp(this.player.y, 40, h - 40);
    }
    if (this.monster) {
      this.monster.x = clamp(this.monster.x, 40, w - 40);
      this.monster.y = clamp(this.monster.y, 40, h - 40);
    }
  }

  start(look, name) {
    this.look = look;
    this.name = name || '';
    this.resize();
    const m = Math.min(this.W, this.H);
    const pr = clamp(m * 0.032, 11, 17);
    const mr = clamp(m * 0.105, 30, 56);

    this.time = 0;
    this.dimension = 1;
    this.dimTimer = 0;
    this.coins = 0;
    this.over = false;
    this.running = true;
    this.keys.clear();
    this.pointer = null;

    this.player = {
      x: this.W * 0.5,
      y: this.H * 0.68,
      vx: 0,
      vy: 0,
      r: pr,
      facing: 1
    };
    this.monster = {
      x: rand(this.W * 0.25, this.W * 0.75),
      y: this.H * 0.12,
      vx: 0,
      vy: 0,
      vx0: 0,
      r: mr
    };
    this.coinList = [];
    this.particles = [];
    this.spawnTimer = 0.3;
    this.shake = 0;

    this.cb.onCoins?.(0);
    this.cb.onDimension?.(1);
    this.cb.onStart?.();

    cancelAnimationFrame(this.raf);
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.boundLoop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.keys.clear();
    this.pointer = null;
  }

  loop(ts) {
    if (!this.running) return;
    const dt = Math.min(0.034, Math.max(0, (ts - this.lastTime) / 1000));
    this.lastTime = ts;
    if (!this.over) this.update(dt);
    this.draw(ts / 1000);
    this.raf = requestAnimationFrame(this.boundLoop);
  }

  update(dt) {
    const p = this.player;
    const m = this.monster;
    const monster = this.monster;
    this.time += dt;

    // --- player input ---
    let ix = 0;
    let iy = 0;
    const k = this.keys;
    if (k.has('ArrowLeft') || k.has('a')) ix -= 1;
    if (k.has('ArrowRight') || k.has('d')) ix += 1;
    if (k.has('ArrowUp') || k.has('w')) iy -= 1;
    if (k.has('ArrowDown') || k.has('s')) iy += 1;
    if (ix === 0 && iy === 0 && this.pointer) {
      const dx = this.pointer.x - p.x;
      const dy = this.pointer.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 6) { ix = dx / d; iy = dy / d; }
    }
    const len = Math.hypot(ix, iy);
    if (len > 1) { ix /= len; iy /= len; }

    const speed = Math.min(270 + (this.dimension - 1) * 12, 340);
    const easeP = 1 - Math.exp(-dt * 13);
    p.vx += (ix * speed - p.vx) * easeP;
    p.vy += (iy * speed - p.vy) * easeP;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const pad = p.r + 10;
    if (p.x < pad) { p.x = pad; p.vx = Math.max(0, p.vx); }
    if (p.x > this.W - pad) { p.x = this.W - pad; p.vx = Math.min(0, p.vx); }
    if (p.y < pad) { p.y = pad; p.vy = Math.max(0, p.vy); }
    if (p.y > this.H - pad) { p.y = this.H - pad; p.vy = Math.min(0, p.vy); }
    if (p.vx > 14) p.facing = 1;
    else if (p.vx < -14) p.facing = -1;

    // --- monster chases ---
    const mx = p.x - m.x;
    const my = p.y - m.y;
    const md = Math.hypot(mx, my) || 1;
    const mSpeed = Math.min(82 + (this.dimension - 1) * 19 + Math.min(this.time * 1.7, 55), 268);
    const easeM = 1 - Math.exp(-dt * 2.6);
    m.vx += ((mx / md) * mSpeed - m.vx) * easeM;
    m.vy += ((my / md) * mSpeed - m.vy) * easeM;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    const mPad = m.r * 0.7;
    m.x = clamp(m.x, mPad, this.W - mPad);
    m.y = clamp(m.y, mPad, this.H - mPad);

    // --- caught? ---
    if (md < m.r * 0.72 + p.r * 0.7) {
      this.shake = 0.35;
      this.gameOver();
      return;
    }

    // --- coins ---
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.coinList.length < 5) {
      this.spawnCoin();
      this.spawnTimer = rand(0.7, 1.15) - Math.min(0.3, (this.dimension - 1) * 0.03);
    }
    for (let i = this.coinList.length - 1; i >= 0; i--) {
      const c = this.coinList[i];
      c.life -= dt;
      if (c.life <= 0) { this.coinList.splice(i, 1); continue; }
      if (Math.hypot(c.x - p.x, c.y - p.y) < p.r + c.r + 4) {
        this.coinList.splice(i, 1);
        this.coins += 1;
        this.burst(c.x, c.y, '#f5b63d', '+1');
        this.cb.onCoins?.(this.coins);
      }
    }

    // --- dimension shifts (the 4D part) ---
    this.dimTimer += dt;
    if (this.dimTimer >= 12) {
      this.dimTimer = 0;
      this.dimension += 1;
      this.coins += 3;
      this.cb.onCoins?.(this.coins);
      this.cb.onDimension?.(this.dimension);
      this.cb.onFlash?.();
      this.burst(p.x, p.y - 10, '#9bd65c', `4D shift! +3`);
    }

    // --- particles ---
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const q = this.particles[i];
      q.life -= dt;
      if (q.life <= 0) { this.particles.splice(i, 1); continue; }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vy += 60 * dt;
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
  }

  spawnCoin() {
    const p = this.player;
    const m = this.monster;
    for (let tries = 0; tries < 24; tries++) {
      const x = rand(24, this.W - 24);
      const y = rand(24, this.H - 24);
      if (Math.hypot(x - m.x, y - m.y) < 150) continue;
      if (Math.hypot(x - p.x, y - p.y) < 70) continue;
      if (this.coinList.some((c) => Math.hypot(c.x - x, c.y - y) < 54)) continue;
      this.coinList.push({ x, y, r: 11, life: rand(12, 17), phase: rand(0, TAU) });
      return;
    }
    this.coinList.push({ x: rand(24, this.W - 24), y: rand(24, this.H - 24), r: 11, life: 10, phase: 0 });
  }

  burst(x, y, color, text) {
    this.particles.push({
      x, y, vx: rand(-25, 25), vy: rand(-70, -30), life: 0.9, max: 0.9, color, text
    });
    for (let i = 0; i < 6; i++) {
      const a = rand(0, TAU);
      this.particles.push({
        x, y, vx: Math.cos(a) * rand(40, 130), vy: Math.sin(a) * rand(40, 130),
        life: rand(0.3, 0.6), max: 0.6, color
      });
    }
  }

  gameOver() {
    this.over = true;
    this.cb.onGameOver?.({
      coins: this.coins,
      dimension: this.dimension,
      time: this.time
    });
  }

  // ---------------- drawing ----------------

  draw(t) {
    const ctx = this.ctx;
    const W = this.W;
    const H = this.H;
    if (!W || !H) return;

    const hue = (222 + (this.dimension - 1) * 47) % 360;

    ctx.save();
    if (this.shake > 0) {
      const s = this.shake * 14;
      ctx.translate(rand(-s, s), rand(-s, s));
    }

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, `hsl(${hue}, 58%, 9%)`);
    bg.addColorStop(0.55, `hsl(${(hue + 28) % 360}, 55%, 13%)`);
    bg.addColorStop(1, `hsl(${(hue + 60) % 360}, 52%, 8%)`);
    ctx.fillStyle = bg;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    // Dimension rings
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = `hsl(${(hue + 70) % 360}, 90%, 70%)`;
    for (let i = 0; i < 4; i++) {
      const r = ((t * 26 + i * 130) % 520);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.55, r, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();

    // Grid
    const spacing = 64;
    const off = (t * 18 + this.dimension * 11) % spacing;
    ctx.strokeStyle = `hsla(${(hue + 40) % 360}, 80%, 72%, 0.10)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -off; x < W + spacing; x += spacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = -off; y < H + spacing; y += spacing) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    // Coins
    for (const c of this.coinList) {
      const blink = c.life < 2.5 && Math.sin(c.life * 18) < 0 ? 0.35 : 1;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.globalAlpha = blink;
      const spin = Math.abs(Math.cos(t * 4 + c.phase));
      ctx.scale(0.35 + spin * 0.65, 1);
      const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, c.r);
      g.addColorStop(0, '#fff4b8');
      g.addColorStop(0.6, '#f5b63d');
      g.addColorStop(1, '#b3730f');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(120, 70, 0, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, c.r * 0.45, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Monster
    this.drawMonster(t, hue);

    // Player
    if (this.look) {
      const p = this.player;
      const moving = Math.hypot(p.vx, p.vy) > 30;
      const s = clamp(Math.min(W, H) / 430, 0.9, 1.35);
      drawCharacter(ctx, p.x, p.y, s, this.look, { time: t, moving, facing: p.facing });
    }

    // Particles
    for (const q of this.particles) {
      const a = Math.max(0, q.life / q.max);
      ctx.globalAlpha = a;
      if (q.text) {
        ctx.fillStyle = q.color;
        ctx.font = 'bold 18px ui-rounded, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(q.text, q.x, q.y);
      } else {
        ctx.fillStyle = q.color;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 2.8, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Danger vignette
    if (this.player && this.monster) {
      const d = Math.hypot(this.player.x - this.monster.x, this.player.y - this.monster.y);
      const danger = clamp(1 - d / 220, 0, 1);
      if (danger > 0.02) {
        const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.72);
        v.addColorStop(0, 'rgba(255, 0, 40, 0)');
        v.addColorStop(1, `rgba(255, 20, 60, ${0.5 * danger + 0.08 * Math.abs(Math.sin(t * 6)) * danger})`);
        ctx.fillStyle = v;
        ctx.fillRect(0, 0, W, H);
      }
    }
    ctx.restore();

    if (this.over) {
      ctx.fillStyle = 'rgba(8, 4, 16, 0.35)';
      ctx.fillRect(0, 0, W, H);
    }
  }

  drawMonster(t, hue) {
    const ctx = this.ctx;
    const m = this.monster;
    const p = this.player;
    const pulse = 1 + Math.sin(t * 4) * 0.05;
    const r = m.r * pulse;

    ctx.save();
    ctx.translate(m.x, m.y);

    // Aura
    const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.9);
    aura.addColorStop(0, 'rgba(255, 40, 90, 0.30)');
    aura.addColorStop(1, 'rgba(255, 40, 90, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, TAU);
    ctx.fill();

    // Wobbly body
    const spikes = 11;
    ctx.beginPath();
    for (let i = 0; i <= spikes * 2; i++) {
      const a = (i / (spikes * 2)) * TAU + t * 0.35;
      const wob = 1 + Math.sin(t * 3 + i * 1.7) * 0.09;
      const rad = (i % 2 === 0 ? r * 1.14 : r * 0.9) * wob;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const body = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r * 1.25);
    body.addColorStop(0, '#5b2354');
    body.addColorStop(0.55, '#3a1440');
    body.addColorStop(1, '#1d0a26');
    ctx.fillStyle = body;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = `hsla(${(hue + 320) % 360}, 85%, 60%, 0.55)`;
    ctx.stroke();

    // Eyes look at player
    let lx = 0;
    let ly = 0;
    if (p) {
      const dx = p.x - m.x;
      const dy = p.y - m.y;
      const d = Math.hypot(dx, dy) || 1;
      lx = (dx / d) * r * 0.14;
      ly = (dy / d) * r * 0.14;
    }
    const eyeX = r * 0.34;
    const eyeY = -r * 0.13;
    ctx.fillStyle = '#ffe45c';
    ctx.beginPath();
    ctx.arc(-eyeX + lx, eyeY + ly, r * 0.19, 0, TAU);
    ctx.arc(eyeX + lx, eyeY + ly, r * 0.19, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#14060f';
    ctx.beginPath();
    ctx.arc(-eyeX + lx * 1.7, eyeY + ly * 1.7, r * 0.09, 0, TAU);
    ctx.arc(eyeX + lx * 1.7, eyeY + ly * 1.7, r * 0.09, 0, TAU);
    ctx.fill();

    // Mouth + teeth
    const mouthY = r * 0.3;
    ctx.fillStyle = '#120617';
    ctx.beginPath();
    ctx.ellipse(0, mouthY, r * 0.42, r * 0.2 * (1 + Math.sin(t * 5) * 0.18), 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff5e6';
    const teeth = 5;
    for (let i = 0; i < teeth; i++) {
      const tx = -r * 0.34 + (i / (teeth - 1)) * r * 0.68;
      ctx.beginPath();
      ctx.moveTo(tx - r * 0.055, mouthY - r * 0.17);
      ctx.lineTo(tx + r * 0.055, mouthY - r * 0.17);
      ctx.lineTo(tx, mouthY - r * 0.02);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}
