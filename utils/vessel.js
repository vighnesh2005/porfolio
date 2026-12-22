// The blood–brain barrier as a flat, inked cutaway: blood above, the vessel wall, neurons below.

import { runScene, clamp, lerp, smooth } from "@/utils/canvas";

const TAU = Math.PI * 2;
const INK = "#1b1433";
const COLORS = { pass: "#ffd23f", b1: "#5ed3f5", g2: "#a5e878" };
const noise = (i) => {
  const v = Math.sin(i * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

export function startVessel(canvas, getRoute) {
  const ctx = canvas.getContext("2d");
  let W = 1;
  let H = 1;
  let dpr = 1;
  let line = 3;
  let still = null;
  let spawn = 0;
  const drugs = [];
  const heat = { b1: 0, g2: 0 };

  const top = () => H * 0.46;
  const thick = () => clamp(H * 0.17, 54, 84);
  const pumpX = (id) => W * (id === "b1" ? 0.33 : 0.7);

  const shape = (c, fill, path, width = line) => {
    c.beginPath();
    path(c);
    c.fillStyle = fill;
    c.fill();
    if (!width) return;
    c.strokeStyle = INK;
    c.lineWidth = width;
    c.stroke();
  };

  // Everything that never moves is painted once.
  const paint = () => {
    still = document.createElement("canvas");
    still.width = canvas.width;
    still.height = canvas.height;
    const c = still.getContext("2d");
    c.scale(dpr, dpr);
    c.lineJoin = c.lineCap = "round";
    const y0 = top();
    const T = thick();

    c.fillStyle = "#1b3fb4";
    c.fillRect(0, y0 + T / 2, W, H);
    c.fillStyle = "#16339a";
    for (let i = 0; i < W / 90 + 1; i++) {
      c.beginPath();
      c.ellipse(i * 90 + noise(i) * 50, H, 70, H * (0.1 + noise(i + 3) * 0.14), 0, 0, TAU);
      c.fill();
    }

    // Neurons: one ink pass, then one colour pass, so the branches join cleanly.
    [[0.19, 0.84, 1], [0.5, 0.9, 1.1], [0.88, 0.83, 1]].forEach(([nx, ny, s], n) => {
      const x = nx * W;
      const y = ny * H;
      const r = clamp(H * 0.05, 14, 24) * s;
      const arms = Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * TAU + noise(n * 9 + i) * 0.5;
        const len = r * (2.6 + noise(n + i * 3) * 1.6);
        const [mx, my] = [x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.6];
        return [mx, my, ...[-0.5, 0.45].flatMap((d) => [mx + Math.cos(a + d) * len * 0.55, my + Math.sin(a + d) * len * 0.55])];
      });
      [[INK, line * 2], ["#8cc4ff", 0]].forEach(([color, extra]) => {
        c.strokeStyle = color;
        arms.forEach(([mx, my, ax, ay, bx, by]) => {
          c.lineWidth = r * 0.36 + extra;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(mx, my);
          c.stroke();
          c.lineWidth = r * 0.2 + extra;
          c.beginPath();
          c.moveTo(ax, ay);
          c.lineTo(mx, my);
          c.lineTo(bx, by);
          c.stroke();
        });
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(x, y, r * 1.2 + extra / 2, r + extra / 2, 0, 0, TAU);
        c.fill();
      });
      c.fillStyle = "#d6ebff";
      c.beginPath();
      c.arc(x - r * 0.15, y - r * 0.1, r * 0.45, 0, TAU);
      c.fill();
    });

    // The wall: a row of plump cells pressed tightly together.
    const n = Math.max(3, Math.round(W / 170));
    const wide = W / n;
    for (let i = 0; i < n; i++) {
      const x = i * wide;
      const cell = () => c.roundRect(x + 1, y0, wide - 2, T, T * 0.36);
      shape(c, "#ff8d7a", cell, 0);
      c.save();
      c.beginPath();
      cell();
      c.clip();
      c.fillStyle = "#e5625c";
      c.fillRect(x, y0 + T * 0.68, wide, T);
      c.fillStyle = "#ffb8a8";
      c.fillRect(x, y0, wide, T * 0.16);
      c.restore();
      c.beginPath();
      cell();
      c.strokeStyle = INK;
      c.lineWidth = line;
      c.stroke();
      const nx = x + wide * (0.42 + noise(i + 3) * 0.16);
      shape(c, "#8a4fd0", () => c.ellipse(nx, y0 + T * 0.5, wide * 0.16, T * 0.2, 0, 0, TAU));
      c.fillStyle = "#b98cf0";
      c.beginPath();
      c.ellipse(nx - wide * 0.05, y0 + T * 0.44, wide * 0.05, T * 0.06, 0, 0, TAU);
      c.fill();
    }
  };

  const bloodCell = (i, t) => {
    const near = i % 3;
    const s = H * [0.065, 0.09, 0.115][near];
    const span = W + s * 4;
    const x = ((noise(i + 40) * span + t * [20, 34, 50][near]) % span) - s * 2;
    const y = lerp(s * 0.6, top() - s * 1.15, noise(i + 70)) + Math.sin(t + i) * 5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.4 + i * 2) * 0.5);
    ctx.scale(1, 0.72 + Math.sin(t * 0.6 + i) * 0.14);
    shape(ctx, "#e23b46", () => ctx.arc(0, 0, s, 0, TAU));
    shape(ctx, "#b8233a", () => ctx.arc(0, s * 0.04, s * 0.48, 0, TAU), 0);
    ctx.strokeStyle = "#ff8f8a";
    ctx.lineWidth = s * 0.13;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.74, Math.PI * 1.1, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  };

  // The pumps are the bouncers: they watch the blood and throw out whatever they catch.
  const pump = (id, t, on) => {
    const T = thick();
    const w = T * 0.34;
    const hit = heat[id];
    ctx.save();
    ctx.translate(pumpX(id), top() + T * 0.5);
    ctx.scale(1 + hit * 0.16, 1 - hit * 0.12);
    [-1, 1].forEach((s) => {
      ctx.save();
      ctx.scale(s, 1);
      ctx.rotate((on ? Math.sin(t * 2.4) * 0.03 : 0) + hit * 0.14);
      shape(ctx, COLORS[id], () => {
        ctx.moveTo(3, -T * 0.72);
        ctx.bezierCurveTo(w * 1.2, -T * 0.86, w * 1.5, -T * 0.2, w * 0.95, T * 0.1);
        ctx.bezierCurveTo(w * 0.8, T * 0.3, w * 1.6, T * 0.44, w * 1.2, T * 0.74);
        ctx.bezierCurveTo(w * 0.8, T * 0.88, 5, T * 0.82, 3, T * 0.5);
        ctx.closePath();
      });
      const blink = (t + (id === "b1" ? 0 : 1.3)) % 3.6 < 0.13;
      shape(ctx, "#ffffff", () => ctx.ellipse(w * 0.58, -T * 0.4, w * 0.3, blink ? 1 : w * 0.36, 0, 0, TAU), line * 0.8);
      if (!blink) shape(ctx, INK, () => ctx.arc(w * 0.58 + Math.sin(t * 0.8) * 2 * s, -T * 0.4 - w * 0.1, w * 0.15, 0, TAU), 0);
      ctx.restore();
    });
    ctx.restore();
  };

  const molecule = (x, y, a, color) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    const r = clamp(H * 0.021, 7, 10);
    const ring = Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * TAU) * r * 1.7, Math.sin((i / 6) * TAU) * r * 1.7]);
    const tails = [[ring[0], [r * 3.3, 0]], [ring[3], [-r * 2.7, -r * 1.3]]];
    [[INK, r * 0.5 + line * 1.5], [color, r * 0.5]].forEach(([c, w]) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ring.forEach(([i, j], n) => ctx[n ? "lineTo" : "moveTo"](i, j));
      ctx.closePath();
      tails.forEach(([p, q]) => {
        ctx.moveTo(...p);
        ctx.lineTo(...q);
      });
      ctx.stroke();
    });
    ring.forEach(([i, j]) => shape(ctx, color, () => ctx.arc(i, j, r * 0.58, 0, TAU), line * 0.7));
    tails.forEach(([, [i, j]]) => shape(ctx, "#ffffff", () => ctx.arc(i, j, r * 0.6, 0, TAU), line * 0.7));
    ctx.restore();
  };

  const place = (d) => {
    const y0 = top();
    const T = thick();
    const k = d.k;
    if (d.type === "pass") return [d.x + k * W * 0.08 + Math.sin(k * 9 + d.a) * 8, lerp(-24, H * 0.92, k * 0.72 + smooth(0.55, 1, k) * 0.28)];
    const px = pumpX(d.type);
    if (k < 0.5) return [lerp(d.x, px, smooth(0, 0.5, k)), lerp(-24, y0 + T * 0.2, smooth(0, 0.5, k))];
    const e = 1 - (1 - (k - 0.5) / 0.5) ** 2.4;
    return [px + d.side * W * 0.17 * e, lerp(y0 + T * 0.2, -44, e)];
  };

  const frame = (t, dt) => {
    if (!still) return;
    const route = getRoute();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = "#ffc4b8";
    ctx.fillRect(0, 0, W, H);
    // Streaks show which way the blood flows.
    ctx.strokeStyle = "#ffaa9c";
    ctx.lineWidth = 6;
    for (let i = 0; i < 9; i++) {
      const x = ((noise(i) * (W + 240) + t * 70) % (W + 240)) - 120;
      const y = lerp(12, top() - 16, noise(i + 20));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 40 + noise(i + 8) * 60, y);
      ctx.stroke();
    }
    for (let i = 0; i < clamp(Math.round(W / 85), 6, 15); i++) bloodCell(i, t);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(still, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Signals hop between neurons.
    for (let i = 0; i < 12; i++) {
      const k = (t * 0.45 + noise(i)) % 1;
      ctx.globalAlpha = Math.sin(k * Math.PI);
      ctx.fillStyle = i % 2 ? "#ffd23f" : "#ffffff";
      ctx.fillRect(noise(i + 20) * W, lerp(H * 0.72, H * 0.97, noise(i + 60)) - k * 16, 5, 5);
    }
    ctx.globalAlpha = 1;

    heat.b1 *= Math.exp(-dt * 4);
    heat.g2 *= Math.exp(-dt * 4);
    spawn -= dt;
    if (dt && spawn <= 0) {
      drugs.push({ type: route, k: 0, a: Math.random() * TAU, side: Math.random() < 0.5 ? -1 : 1, x: route === "pass" ? W * (0.42 + Math.random() * 0.16) : pumpX(route) + (Math.random() - 0.5) * W * 0.26 });
      spawn = 0.95;
    }
    pump("b1", t, route === "b1");
    pump("g2", t, route === "g2");
    for (let i = drugs.length - 1; i >= 0; i--) {
      const d = drugs[i];
      const before = d.k;
      d.k += dt / 4.6;
      if (d.type !== "pass" && before < 0.5 && d.k >= 0.5) heat[d.type] = 1;
      if (d.k >= 1) drugs.splice(i, 1);
      else molecule(...place(d), d.a + t * 0.9, COLORS[d.type]);
    }

    ctx.textAlign = "center";
    ctx.font = `800 ${clamp(W * 0.024, 19, 26)}px ${getComputedStyle(canvas).fontFamily}`;
    ["b1", "g2"].forEach((id) => {
      const label = [id === "b1" ? "ABCB1" : "ABCG2", pumpX(id), top() + thick() * 1.78];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.strokeText(...label);
      ctx.fillStyle = COLORS[id];
      ctx.fillText(...label);
    });
  };

  return runScene(canvas, {
    maxDpr: 2,
    resize: (w, h, d) => {
      W = w;
      H = h;
      dpr = d;
      line = w < 600 ? 2.5 : 3.5;
      drugs.length = 0;
      paint();
    },
    frame,
  });
}
