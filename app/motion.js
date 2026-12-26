// Native Canvas motion engines inspired by DavidHDev/react-bits:
// 1) ShapeGrid (diagonal drifting architectural square grid with subtle Volt pulse & pointer trail)
// 2) ClickSpark (8-ray geometric Electric Volt click spark burst on primary athletic controls)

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
// 1. Ambient Background Grid (React Bits ShapeGrid inspired)
// ---------------------------------------------------------------------------
export function initAmbientGrid(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const CELL_SIZE = 48;
  const SPEED_PX_PER_SEC = 10; // Calm diagonal architectural drift
  const DIR_X = Math.SQRT1_2;
  const DIR_Y = -Math.SQRT1_2;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let offsetX = 0;
  let offsetY = 0;
  let rafId = 0;
  let lastTime = 0;
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerActive = false;

  const ruleRgb = resolveTokenRgb('--color-rule', [62, 68, 82]);
  const rule2Rgb = resolveTokenRgb('--color-rule-2', [98, 108, 126]);
  const accentRgb = resolveTokenRgb('--color-accent', [206, 240, 65]);
  const paperRgb = resolveTokenRgb('--color-paper', [16, 19, 26]);

  // Subtle ambient Volt micro-pulses so mobile (without hover) still feels quietly alive
  const pulses = [];
  let nextPulseAt = 0;

  // Hover trail map: key -> opacity (0..1)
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
    pulses.push({
      col,
      row,
      start: now,
      duration: 2800 + Math.random() * 1800
    });
    if (pulses.length > 4) pulses.shift();
  }

  function drawFrame(now, dtSec) {
    ctx.clearRect(0, 0, width, height);

    if (dtSec > 0) {
      offsetX = (offsetX + DIR_X * SPEED_PX_PER_SEC * dtSec) % CELL_SIZE;
      offsetY = (offsetY + DIR_Y * SPEED_PX_PER_SEC * dtSec) % CELL_SIZE;
    }

    const startX = ((offsetX % CELL_SIZE) + CELL_SIZE) % CELL_SIZE - CELL_SIZE;
    const startY = ((offsetY % CELL_SIZE) + CELL_SIZE) % CELL_SIZE - CELL_SIZE;

    // Update pointer trail cell
    if (pointerActive && dtSec > 0) {
      const gx = Math.floor((pointerX - startX) / CELL_SIZE);
      const gy = Math.floor((pointerY - startY) / CELL_SIZE);
      const key = `${gx},${gy}`;
      hoverTrail.set(key, 1);
    }

    // Decay hover trail
    if (dtSec > 0 && hoverTrail.size > 0) {
      for (const [k, val] of hoverTrail.entries()) {
        const next = val - dtSec * 1.45;
        if (next <= 0.01) hoverTrail.delete(k);
        else hoverTrail.set(k, next);
      }
    }

    // Ambient pulses (calm architectural heartbeat)
    if (dtSec > 0 && now >= nextPulseAt) {
      spawnAmbientPulse(now);
      nextPulseAt = now + 1700 + Math.random() * 1400;
    }

    // Draw ambient pulsing cells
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
      ctx.fillStyle = rgbaStr(accentRgb, ease * 0.065);
      ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      ctx.strokeStyle = rgbaStr(accentRgb, ease * 0.22);
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
    }

    // Draw hover trail cells
    if (hoverTrail.size > 0) {
      for (const [k, alpha] of hoverTrail.entries()) {
        const [gxStr, gyStr] = k.split(',');
        const px = startX + Number(gxStr) * CELL_SIZE;
        const py = startY + Number(gyStr) * CELL_SIZE;
        ctx.fillStyle = rgbaStr(accentRgb, alpha * 0.09);
        ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        ctx.strokeStyle = rgbaStr(accentRgb, alpha * 0.28);
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
      }
    }

    // Draw crisp architectural grid lines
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
    ctx.strokeStyle = rgbaStr(ruleRgb, 0.26);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw subtle intersection crosshair ticks every 2 cells for precision instrument depth
    ctx.beginPath();
    let ci = 0;
    for (let x = startX; x <= width + CELL_SIZE; x += CELL_SIZE, ci += 1) {
      if (ci % 2 !== 0) continue;
      let ri = 0;
      for (let y = startY; y <= height + CELL_SIZE; y += CELL_SIZE, ri += 1) {
        if (ri % 2 !== 0) continue;
        const rx = Math.round(x) + 0.5;
        const ry = Math.round(y) + 0.5;
        ctx.moveTo(rx - 3, ry);
        ctx.lineTo(rx + 3, ry);
        ctx.moveTo(rx, ry - 3);
        ctx.lineTo(rx, ry + 3);
      }
    }
    ctx.strokeStyle = rgbaStr(rule2Rgb, 0.22);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Soft radial vignette mask so the edges recede into obsidian paper
    const cx = width * 0.5;
    const cy = height * 0.35;
    const maxR = Math.hypot(width, height) * 0.65;
    const grad = ctx.createRadialGradient(cx, cy, maxR * 0.15, cx, cy, maxR);
    grad.addColorStop(0, rgbaStr(paperRgb, 0));
    grad.addColorStop(1, rgbaStr(paperRgb, 0.72));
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
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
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
// 2. ClickSpark Canvas Engine (React Bits ClickSpark inspired)
// ---------------------------------------------------------------------------
export function initClickSpark(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') return { trigger: () => {}, destroy: () => {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { trigger: () => {}, destroy: () => {} };

  const SPARK_COUNT = 8;
  const DURATION_MS = 320;
  const RADIUS = 26;
  const LINE_LEN = 10;
  const LINE_WIDTH = 2;
  const MAX_BURSTS = 16;

  const accentRgb = resolveTokenRgb('--color-accent', [206, 240, 65]);
  const inkRgb = resolveTokenRgb('--color-ink', [236, 240, 246]);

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
      const len = LINE_LEN * (1 - eased * 0.72);
      const alpha = Math.max(0, 1 - t * t);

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

        ctx.strokeStyle = rgbaStr(ray.useInk ? inkRgb : accentRgb, alpha);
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

  function trigger(x, y) {
    if (isReducedMotion() || document.hidden) return;
    if (bursts.length >= MAX_BURSTS) bursts.shift();
    const baseRotation = (Math.random() - 0.5) * 0.35;
    const rays = [];
    for (let i = 0; i < SPARK_COUNT; i += 1) {
      const angle = baseRotation + (i * Math.PI * 2) / SPARK_COUNT;
      rays.push({
        angle,
        scale: 0.9 + Math.random() * 0.22,
        useInk: i % 4 === 1
      });
    }
    bursts.push({ x, y, start: performance.now(), rays });
    if (!rafId) {
      rafId = requestAnimationFrame(renderSparks);
    }
  }

  function onClick(e) {
    if (isReducedMotion()) return;
    const target = e.target && e.target.closest
      ? e.target.closest('.btn--primary, .sync-chip, #btn-timer-toggle, .set-check, .seg-btn, .ankle-btn')
      : null;
    if (!target || target.disabled) return;
    let x = e.clientX;
    let y = e.clientY;
    if ((!x && !y) || (e.detail === 0)) {
      const rect = target.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
    trigger(x, y);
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
