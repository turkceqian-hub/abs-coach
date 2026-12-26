// Lightweight Native Canvas ClickSpark engine inspired by DavidHDev/react-bits:
// - 0% background CPU: NEVER runs requestAnimationFrame while idle
// - Starts rAF strictly on click for 360ms, then stops immediately
// - Caps DPR at 1.5 for silky 60fps performance on both laptops and mobile OLED screens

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

export function initClickSpark(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') return { trigger: () => {}, destroy: () => {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { trigger: () => {}, destroy: () => {} };

  const SPARK_COUNT = 10;
  const DURATION_MS = 360;
  const RADIUS = 42;
  const LINE_LEN = 13;
  const LINE_WIDTH = 2.4;
  const MAX_BURSTS = 12;

  const accentRgb = resolveTokenRgb('--color-accent', [206, 240, 65]);
  const inkRgb = resolveTokenRgb('--color-ink', [236, 240, 246]);
  const cyanRgb = resolveTokenRgb('--color-cyan', [72, 208, 224]);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  const bursts = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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

      if (t < 0.6) {
        const ringT = t / 0.6;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 5 + easeOutCubic(ringT) * 22, 0, Math.PI * 2);
        ctx.strokeStyle = rgbaStr(b.isWater ? cyanRgb : accentRgb, (1 - ringT) * 0.52);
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
