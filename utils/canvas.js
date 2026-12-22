// Shared helpers for the canvas scenes.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Reads "#rrggbb" or the "rgb(r,g,b)" that mixColor returns, so mixes can be chained.
const rgb = (c) => (c[0] === "#" ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number));
export const mixColor = (a, b, t) => {
  const x = rgb(a);
  const y = rgb(b);
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(",")})`;
};

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Sizes a canvas to its box and calls frame(time, dt) only while it is on
 * screen. With reduced motion it draws a single frame per resize instead.
 * Returns a cleanup function.
 */
export function runScene(canvas, { resize, frame, maxDpr = 2 }) {
  const still = prefersReducedMotion();
  let raf = 0;
  let last = 0;
  let time = 0;
  let visible = false;

  const tick = (now) => {
    // A frame's timestamp can predate the performance.now() that started the loop.
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    time += dt;
    frame(time, dt);
    raf = requestAnimationFrame(tick);
  };
  const start = () => {
    cancelAnimationFrame(raf);
    if (still || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const fit = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    resize(w, h, dpr);
    frame(time, 0);
  };

  const sizeObserver = new ResizeObserver(fit);
  sizeObserver.observe(canvas);
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  });
  viewObserver.observe(canvas);

  return () => {
    cancelAnimationFrame(raf);
    sizeObserver.disconnect();
    viewObserver.disconnect();
  };
}
