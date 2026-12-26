// Native Canvas motion engines inspired by DavidHDev/react-bits + WHOOP/Apple Fitness+ OLED aesthetics:
// 1) Ambient Flowing Obsidian Energy + ShapeGrid (visible through frosted glass panels on 390px OLED)
// 2) High-Impact Mobile ClickSpark (10-ray 44px Electric Volt geometric spark burst)

function isReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

// Resolve any CSS :root token (including OKLCH) into [r, g, b] using a 1x1 2D canvas
function resolveTokenRgb(tokenName, fallbackRgb) {
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
    if (!raw) return fallbackRgb;
    const probe = document.createElement('canvas');
    probe.width = 1;
    probe.height = 1;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    if (!pctx) return fallbackRgb;
    pctx.clearRect(0, 0, 1, 1);
    pctx.fillStyle = raw;
    pctx.fillRect(0, 0, 1, 1);
    const data = pctx.getImageData(0, 0, 1, 1).data;
    return [data[0], data[1], data[2]];
  } catch {
    return fallbackRgb;
  }
}

function rgbaStr(rgb, alpha) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
}

// ---------------------------------------------------------------------------
// 1. Ambient Flowing Energy Ribbons + ShapeGrid (React Bits ShapeGrid + WHOOP OLED)
// ---------------------------------------------------------------------------
export function initAmbientGrid(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const CELL_SIZE = 46;
  const SPEED_PX_PER_SEC = 14; // Clearly perceptible smooth diagonal architectural drift
  const DIR_X = Math.SQRT1_2;
  const DIR_Y = -Math.SQRT1_2;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let offsetX = 0;
  let offsetY = 0;
  let elapsedSec = 0;
  let rafId = 0;
  let lastTime = 0;
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerActive = false;

  const ruleRgb = resolveTokenRgb('--color-rule', [62, 68, 82]);
  const rule2Rgb = resolveTokenRgb('--color-rule-2', [98, 108, 126]);
  const accentRgb = resolveTokenRgb('--color-accent', [206, 240, 65]);
  const cyanRgb = resolveTokenRgb('--color-cyan', [72, 208, 224]);
  const amberRgb = resolveTokenRgb('--color-amber', [244, 162, 58]);
  const paperRgb = resolveTokenRgb('--color-paper', [16, 19, 26]);

  // Ambient Volt & Cyan energy cells so mobile OLED immediately feels alive through frosted glass
  const pulses = [];
  let nextPulseAt = 0;
  const hoverTrail = new Map();

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth || 390;
    height = window.innerHeight || 844;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnAmbientPulse(now) {
    const cols = Math.max(4, Math.ceil(width / CELL_SIZE));
    const rows = Math.max(4, Math.ceil(height / CELL_SIZE));
    const col = Math.floor(Math.random() * cols);
    const row = Math.floor(Math.random() * rows);
    const toneRoll = Math.random();
    const rgb = toneRoll < 0.62 ? accentRgb : toneRoll < 0.88 ? cyanRgb : amberRgb;
    pulses.push({
      col,
      row,
      rgb,
      start: now,
      duration: 2400 + Math.random() * 1400
    });
    if (pulses.length > 7) pulses.shift();
  }

  function drawEnergyAura(cx, cy, radius, rgb, peakAlpha) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    g.addColorStop(0, rgbaStr(rgb, peakAlpha));
    g.addColorStop(0.52, rgbaStr(rgb, peakAlpha * 0.35));
    g.addColorStop(1, rgbaStr(rgb, 0));
    ctx.fillStyle = g;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  function drawFrame(now, dtSec) {
    ctx.clearRect(0, 0, width, height);

    if (dtSec > 0) {
      elapsedSec += dtSec;
      offsetX = (offsetX + DIR_X * SPEED_PX_PER_SEC * dtSec) % CELL_SIZE;
      offsetY = (offsetY + DIR_Y * SPEED_PX_PER_SEC * dtSec) % CELL_SIZE;
    }

    // Layer 1: Two slow-flowing athletic energy bands (Electric Volt + Hydration Cyan + subtle Amber; zero purple/blue!)
    const maxDim = Math.max(width, height);
    const r1 = maxDim * 0.52;
    const x1 = width * (0.24 + 0.22 * Math.sin(elapsedSec * 0.22));
    const y1 = height * (0.22 + 0.16 * Math.cos(elapsedSec * 0.17));
    drawEnergyAura(x1, y1, r1, accentRgb, 0.155);

    const r2 = maxDim * 0.48;
    const x2 = width * (0.78 + 0.18 * Math.cos(elapsedSec * 0.19 + 1.4));
    const y2 = height * (0.64 + 0.18 * Math.sin(elapsedSec * 0.15 + 0.8));
    drawEnergyAura(x2, y2, r2, cyanRgb, 0.135);

    const r3 = maxDim * 0.36;
    const x3 = width * (0.52 + 0.2 * Math.sin(elapsedSec * 0.13 + 3.1));
    const y3 = height * (0.88 + 0.08 * Math.cos(elapsedSec * 0.18));
    drawEnergyAura(x3, y3, r3, amberRgb, 0.085);

    const startX = ((offsetX % CELL_SIZE) + CELL_SIZE) % CELL_SIZE - CELL_SIZE;
    const startY = ((offsetY % CELL_SIZE) + CELL_SIZE) % CELL_SIZE - CELL_SIZE;

    // Update pointer trail cell
    if (pointerActive && dtSec > 0) {
      const gx = Math.floor((pointerX - startX) / CELL_SIZE);
      const gy = Math.floor((pointerY - startY) / CELL_SIZE);
      hoverTrail.set(`${gx},${gy}`, 1);
    }

    // Decay hover trail
    if (dtSec > 0 && hoverTrail.size > 0) {
      for (const [k, val] of hoverTrail.entries()) {
        const next = val - dtSec * 1.4;
        if (next <= 0.01) hoverTrail.delete(k);
        else hoverTrail.set(k, next);
      }
    }

    // Seed initial pulses so first frame already has kinetic architectural glow
    if (pulses.length === 0 && dtSec > 0) {
      spawnAmbientPulse(now - 600);
      spawnAmbientPulse(now - 200);
      spawnAmbientPulse(now);
      nextPulseAt = now + 750;
    } else if (dtSec > 0 && now >= nextPulseAt) {
      spawnAmbientPulse(now);
      nextPulseAt = now + 680 + Math.random() * 520;
    }

    // Layer 2: Ambient Volt / Cyan pulsing cells
    for (let i = pulses.length - 1; i >= 0; i -= 1) {
      const p = pulses[i];
      const t = (now - p.start) / p.duration;
      if (t >= 1) {
        pulses.splice(i, 1);
        continue;
      }
      const ease = Math.sin(t * Math.PI);
      const px = startX + p.col * CELL_SIZE;
      const py = startY + p.row * CELL_SIZE;
      ctx.fillStyle = rgbaStr(p.rgb, ease * 0.145);
      ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      ctx.strokeStyle = rgbaStr(p.rgb, ease * 0.44);
      ctx.lineWidth = 1.25;
      ctx.strokeRect(px + 0.5, py + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
    }

    // Layer 3: Pointer hover trail cells
    if (hoverTrail.size > 0) {
      for (const [k, alpha] of hoverTrail.entries()) {
        const [gxStr, gyStr] = k.split(',');
        const px = startX + Number(gxStr) * CELL_SIZE;
        const py = startY + Number(gyStr) * CELL_SIZE;
        ctx.fillStyle = rgbaStr(accentRgb, alpha * 0.16);
        ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        ctx.strokeStyle = rgbaStr(accentRgb, alpha * 0.48);
        ctx.lineWidth = 1.25;
        ctx.strokeRect(px + 0.5, py + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
      }
    }

    // Layer 4: Crisp architectural grid lines
    ctx.beginPath();
    for (let x = startX; x <= width + CELL_SIZE; x += CELL_SIZE) {
      const rx = Math.round(x) + 0.5;
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx, height);
    }
    for (let y = startY; y <= height + CELL_SIZE; y += CELL_SIZE) {
      const ry = Math.round(y) + 0.5;
      ctx.moveTo(0, ry);
      ctx.lineTo(width, ry);
    }
    ctx.strokeStyle = rgbaStr(ruleRgb, 0.36);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Layer 5: Precision intersection crosshair ticks
    ctx.beginPath();
    let ci = 0;
    for (let x = startX; x <= width + CELL_SIZE; x += CELL_SIZE, ci += 1) {
      if (ci % 2 !== 0) continue;
      let ri = 0;
      for (let y = startY; y <= height + CELL_SIZE; y += CELL_SIZE, ri += 1) {
        if (ri % 2 !== 0) continue;
        const rx = Math.round(x) + 0.5;
        const ry = Math.round(y) + 0.5;
        ctx.moveTo(rx - 3.5, ry);
        ctx.lineTo(rx + 3.5, ry);
        ctx.moveTo(rx, ry - 3.5);
        ctx.lineTo(rx, ry + 3.5);
      }
    }
    ctx.strokeStyle = rgbaStr(rule2Rgb, 0.32);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Soft edge vignette so edges frame the workspace cleanly without muddying mobile contrast
    const cx = width * 0.5;
    const cy = height * 0.4;
    const maxR = Math.hypot(width, height) * 0.72;
    const grad = ctx.createRadialGradient(cx, cy, maxR * 0.28, cx, cy, maxR);
    grad.addColorStop(0, rgbaStr(paperRgb, 0));
    grad.addColorStop(1, rgbaStr(paperRgb, 0.52));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  function tick(now) {
    if (document.hidden || isReducedMotion()) {
      rafId = 0;
      return;
    }
    const dtSec = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    drawFrame(now, dtSec);
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId || document.hidden) return;
    if (isReducedMotion()) {
      drawFrame(performance.now(), 0);
      return;
    }
    lastTime = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function onVisibilityChange() {
    if (document.hidden) stopLoop();
    else startLoop();
  }

  function onPointerMove(e) {
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerActive = true;
  }

  function onPointerLeave() {
    pointerActive = false;
  }

  function onResize() {
    resize();
    if (isReducedMotion()) drawFrame(performance.now(), 0);
  }

  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function onMotionChange() {
    stopLoop();
    resize();
    if (isReducedMotion()) {
      pulses.length = 0;
      hoverTrail.clear();
      drawFrame(performance.now(), 0);
    } else {
      startLoop();
    }
  }

  resize();
  startLoop();

  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  if (mq && mq.addEventListener) mq.addEventListener('change', onMotionChange);

  return () => {
    stopLoop();
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
    if (mq && mq.removeEventListener) mq.removeEventListener('change', onMotionChange);
  };
}

// ---------------------------------------------------------------------------
// 2. High-Impact Mobile ClickSpark (React Bits ClickSpark — 10 rays, 44px, 380ms)
// ---------------------------------------------------------------------------
export function initClickSpark(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') return { trigger: () => {}, destroy: () => {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { trigger: () => {}, destroy: () => {} };

  const SPARK_COUNT = 10;
  const DURATION_MS = 380;
  const RADIUS = 44;
  const LINE_LEN = 14;
  const LINE_WIDTH = 2.5;
  const MAX_BURSTS = 18;

  const accentRgb = resolveTokenRgb('--color-accent', [206, 240, 65]);
  const inkRgb = resolveTokenRgb('--color-ink', [236, 240, 246]);
  const cyanRgb = resolveTokenRgb('--color-cyan', [72, 208, 224]);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  const bursts = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth || 390;
    height = window.innerHeight || 844;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function renderSparks(now) {
    ctx.clearRect(0, 0, width, height);

    for (let i = bursts.length - 1; i >= 0; i -= 1) {
      const b = bursts[i];
      const t = (now - b.start) / DURATION_MS;
      if (t >= 1) {
        bursts.splice(i, 1);
        continue;
      }
      const eased = easeOutCubic(t);
      const dist = eased * RADIUS;
      const len = LINE_LEN * (1 - eased * 0.68);
      const alpha = Math.max(0, 1 - t * t);

      // Subtle expanding geometric impact ring
      if (t < 0.65) {
        const ringT = t / 0.65;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 6 + easeOutCubic(ringT) * 24, 0, Math.PI * 2);
        ctx.strokeStyle = rgbaStr(b.isWater ? cyanRgb : accentRgb, (1 - ringT) * 0.55);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.lineCap = 'square';
      ctx.lineWidth = LINE_WIDTH;

      for (let s = 0; s < b.rays.length; s += 1) {
        const ray = b.rays[s];
        const cos = Math.cos(ray.angle);
        const sin = Math.sin(ray.angle);
        const rDist = dist * ray.scale;
        const x1 = b.x + cos * rDist;
        const y1 = b.y + sin * rDist;
        const x2 = b.x + cos * (rDist + len);
        const y2 = b.y + sin * (rDist + len);

        const rayRgb = b.isWater
          ? (ray.useInk ? inkRgb : cyanRgb)
          : (ray.useInk ? inkRgb : accentRgb);
        ctx.strokeStyle = rgbaStr(rayRgb, alpha);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    if (bursts.length > 0 && !document.hidden) {
      rafId = requestAnimationFrame(renderSparks);
    } else {
      ctx.clearRect(0, 0, width, height);
      rafId = 0;
    }
  }

  function trigger(x, y, { isWater = false } = {}) {
    if (isReducedMotion() || document.hidden) return;
    if (bursts.length >= MAX_BURSTS) bursts.shift();
    const baseRotation = (Math.random() - 0.5) * 0.35;
    const rays = [];
    for (let i = 0; i < SPARK_COUNT; i += 1) {
      const angle = baseRotation + (i * Math.PI * 2) / SPARK_COUNT;
      rays.push({
        angle,
        scale: 0.88 + Math.random() * 0.24,
        useInk: i % 5 === 1
      });
    }
    bursts.push({ x, y, start: performance.now(), rays, isWater });
    if (!rafId) {
      rafId = requestAnimationFrame(renderSparks);
    }
  }

  function onClick(e) {
    if (isReducedMotion()) return;
    const target = e.target && e.target.closest
      ? e.target.closest('.btn--primary, .sync-chip, #btn-timer-toggle, #player-timer-btn, .set-check, .seg-btn, .ankle-btn, .timer-chip, [data-water]')
      : null;
    if (!target || target.disabled) return;
    let x = e.clientX;
    let y = e.clientY;
    if ((!x && !y) || e.detail === 0) {
      const rect = target.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
    const isWater = Boolean(target.hasAttribute('data-water'));
    trigger(x, y, { isWater });
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('click', onClick, { passive: true });

  return {
    trigger,
    destroy: () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      window.removeEventListener('resize', resize);
      document.removeEventListener('click', onClick);
    }
  };
}
