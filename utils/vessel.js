// The blood–brain barrier as a cutaway: real red cells above, the vessel wall, neurons below.

import { runScene, clamp, lerp, smooth } from "@/utils/canvas";

const TAU = Math.PI * 2;
const CELL = 300;
const noise = (i) => {
  const v = Math.sin(i * 127.1) * 43758.5453;
  return v - Math.floor(v);
};
const COLORS = { pass: "#ffd23f", b1: "#5ed3f5", g2: "#a5e878" };

export function startVessel(canvas, getRoute) {
  const ctx = canvas.getContext("2d");
  const cells = new Image();
  cells.src = "/cells.webp";
  let W = 1;
  let H = 1;
  let dpr = 1;
  let still = null;
  const drugs = [];
  const heat = { b1: 0, g2: 0 };
  let spawn = 0;

  const top = () => H * 0.47;
  const thick = () => clamp(H * 0.15, 62, 104);
  const pumpX = (id) => W * (id === "b1" ? 0.32 : 0.72);
  const bow = (x) => Math.sin((x / W) * 5.2 + 0.6) * H * 0.022;

  // Everything that never moves is painted once.
  const paint = () => {
    still = document.createElement("canvas");
    still.width = canvas.width;
    still.height = canvas.height;
    const c = still.getContext("2d");
    c.scale(dpr, dpr);
    const y0 = top();
    const T = thick();

    const brain = c.createLinearGradient(0, y0, 0, H);
    brain.addColorStop(0, "#122a94");
    brain.addColorStop(1, "#050c3e");
    c.fillStyle = brain;
    c.fillRect(0, y0 + T * 0.55, W, H);

    // Neurons: tapering branches with a soft glow, the far ones dimmer.
    const branch = (x, y, a, len, w, depth, seed, color) => {
      let px = x;
      let py = y;
      for (let i = 0; i < 7; i++) {
        a += (noise(seed + i) - 0.5) * 0.5;
        const nx = px + (Math.cos(a) * len) / 7;
        const ny = py + (Math.sin(a) * len) / 7;
        c.strokeStyle = color;
        c.lineWidth = lerp(w, w * 0.45, i / 6);
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(nx, ny);
        c.stroke();
        [px, py] = [nx, ny];
      }
      if (depth) [-0.5, 0.45].forEach((d, i) => branch(px, py, a + d, len * 0.66, w * 0.45, depth - 1, seed * 1.7 + i + 3, color));
    };
    c.lineCap = "round";
    [[0.1, 0.9, 0.7, 0], [0.5, 0.95, 0.8, 0], [0.88, 0.88, 0.7, 0], [0.24, 0.84, 1, 1], [0.57, 0.86, 1.15, 1], [0.86, 0.95, 1, 1]].forEach(([nx, ny, s, near], n) => {
      const color = near ? "#7fb6ff" : "#2c4fc0";
      const x = nx * W;
      const y = ny * H;
      const r = clamp(H * 0.034, 12, 24) * s;
      c.save();
      c.shadowColor = near ? "#4f8dff" : "#1d3fb8";
      c.shadowBlur = 26 * dpr;
      for (let i = 0; i < 6; i++) branch(x, y, (i / 6) * TAU + noise(n * 9 + i), H * 0.13 * s, r * 0.42, 2, n * 31 + i * 7 + 1, color);
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r * 1.3);
      g.addColorStop(0, near ? "#f2f8ff" : "#6d93f0");
      g.addColorStop(1, color);
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, y, r * 1.3, r, 0.3, 0, TAU);
      c.fill();
      c.restore();
    });

    // Astrocyte feet pressed against the underside of the vessel.
    for (let i = 0; i < W / 120 + 1; i++) {
      const x = i * 120 + noise(i) * 40;
      const y = y0 + bow(x) + T;
      const g = c.createLinearGradient(0, y, 0, y + 54);
      g.addColorStop(0, "#8f7ae8");
      g.addColorStop(1, "rgba(80,70,190,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - 58, y - 4);
      c.quadraticCurveTo(x - 10, y + 12, x - 5, y + 62);
      c.lineTo(x + 5, y + 62);
      c.quadraticCurveTo(x + 12, y + 12, x + 58, y - 4);
      c.fill();
    }

    // Endothelial cells: plump, lit from the blood side, sealed by dark tight junctions.
    const wide = clamp(W / 7, 120, 210);
    for (let i = -1; i < W / wide + 1; i++) {
      const x = i * wide;
      const mid = x + wide / 2;
      const y = y0 + bow(mid);
      const lump = T * (0.1 + noise(i + 7) * 0.12);
      const shape = () => {
        c.beginPath();
        c.moveTo(x + 1, y0 + bow(x) + 9);
        c.bezierCurveTo(x + wide * 0.12, y - lump, x + wide * 0.88, y - lump, x + wide - 1, y0 + bow(x + wide) + 9);
        c.lineTo(x + wide - 1, y0 + bow(x + wide) + T - 7);
        c.bezierCurveTo(x + wide * 0.85, y + T + 5, x + wide * 0.15, y + T + 5, x + 1, y0 + bow(x) + T - 7);
        c.closePath();
      };
      const g = c.createLinearGradient(0, y - lump, 0, y + T);
      [[0, "#ffd0bd"], [0.16, "#f58d7c"], [0.55, "#cf4557"], [0.86, "#8c2350"], [1, "#b04a86"]].forEach(([k, v]) => g.addColorStop(k, v));
      shape();
      c.fillStyle = g;
      c.fill();
      c.save();
      shape();
      c.clip();
      // Grain and small vesicles give the cytoplasm some texture.
      for (let n = 0; n < 150; n++) {
        const s = n + i * 211;
        c.fillStyle = n % 3 ? "rgba(255,205,190,.13)" : "rgba(90,10,45,.16)";
        c.beginPath();
        c.arc(x + noise(s) * wide, y - lump + noise(s + 0.5) * (T + lump), 0.8 + noise(s + 0.2) * 3.2, 0, TAU);
        c.fill();
      }
      const nx = mid + (noise(i + 3) - 0.5) * wide * 0.24;
      const ng = c.createRadialGradient(nx - 10, y + T * 0.36, 2, nx, y + T * 0.48, wide * 0.21);
      ng.addColorStop(0, "#b678c9");
      ng.addColorStop(1, "#571b5e");
      c.fillStyle = ng;
      c.beginPath();
      c.ellipse(nx, y + T * 0.48, wide * 0.19, T * 0.21, 0.04, 0, TAU);
      c.fill();
      c.restore();
    }

    // Blood is drawn above the wall each frame, so leave it clear.
  };

  const pump = (id, t, on) => {
    const x = pumpX(id);
    const y = top() + bow(x);
    const T = thick();
    const squeeze = heat[id];
    const w = clamp(T * 0.3, 20, 30);
    ctx.save();
    ctx.translate(x, y + T * 0.5);
    ctx.shadowColor = COLORS[id];
    ctx.shadowBlur = (on ? 26 + squeeze * 30 : 6) * dpr;
    [-1, 1].forEach((s) => {
      ctx.save();
      ctx.scale(s, 1);
      ctx.rotate((on ? Math.sin(t * 2) * 0.03 : 0) + squeeze * 0.16);
      const g = ctx.createLinearGradient(2, 0, w * 1.15, 0);
      g.addColorStop(0, "#0b2350");
      g.addColorStop(0.3, COLORS[id]);
      g.addColorStop(0.55, "#ffffff");
      g.addColorStop(1, id === "b1" ? "#1a78b8" : "#3d8f45");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(4, -T * 0.68);
      ctx.bezierCurveTo(w * 1.1, -T * 0.74, w * 1.25, -T * 0.2, w * 0.8, T * 0.1);
      ctx.bezierCurveTo(w * 0.7, T * 0.3, w * 1.5, T * 0.42, w * 1.2, T * 0.72);
      ctx.bezierCurveTo(w * 0.8, T * 0.86, 5, T * 0.8, 4, T * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  };

  const molecule = (x, y, a, color, glow) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.shadowColor = color;
    ctx.shadowBlur = glow * dpr;
    const r = clamp(H * 0.012, 6, 8.5);
    const atoms = [[-1.4, -0.7], [0, -1.4], [1.4, -0.7], [1.4, 0.8], [0, 1.5], [-1.4, 0.8], [2.8, -1.5], [-2.7, 1.6]];
    ctx.strokeStyle = color;
    ctx.lineWidth = r * 0.5;
    ctx.beginPath();
    atoms.slice(0, 6).forEach(([i, j], n) => ctx[n ? "lineTo" : "moveTo"](i * r, j * r));
    ctx.closePath();
    ctx.moveTo(1.4 * r, -0.7 * r);
    ctx.lineTo(2.8 * r, -1.5 * r);
    ctx.moveTo(-1.4 * r, 0.8 * r);
    ctx.lineTo(-2.7 * r, 1.6 * r);
    ctx.stroke();
    ctx.shadowBlur = 0;
    atoms.forEach(([i, j], n) => {
      const g = ctx.createRadialGradient(i * r - r * 0.3, j * r - r * 0.35, 0.5, i * r, j * r, r * 0.85);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.35, n > 5 ? "#ff6b57" : color);
      g.addColorStop(1, n > 5 ? "#a32131" : "#7a5a10");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(i * r, j * r, r * 0.78, 0, TAU);
      ctx.fill();
    });
    ctx.restore();
  };

  const place = (d) => {
    const y0 = top();
    const T = thick();
    const k = d.k;
    if (d.type === "pass") return [d.x + k * W * 0.1 + Math.sin(k * 9 + d.a) * 9, lerp(-20, H * 0.93, k * 0.72 + smooth(0.55, 1, k) * 0.28)];
    const px = pumpX(d.type);
    if (k < 0.5) return [lerp(d.x, px, smooth(0, 0.5, k)), lerp(-20, y0 + T * 0.45, smooth(0, 0.5, k))];
    const q = (k - 0.5) / 0.5;
    const e = 1 - (1 - q) ** 2.4;
    return [px + d.side * W * 0.17 * e, lerp(y0 + T * 0.45, -40, e)];
  };

  const frame = (t, dt) => {
    if (!still) return;
    const route = getRoute();
    const y0 = top();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const blood = ctx.createLinearGradient(0, 0, 0, y0 + 30);
    blood.addColorStop(0, "#26020f");
    blood.addColorStop(0.6, "#6d0a1c");
    blood.addColorStop(1, "#b32030");
    ctx.fillStyle = blood;
    ctx.fillRect(0, 0, W, H);

    // Three depths of real cells: far ones small and dark, near ones large.
    if (cells.complete && cells.naturalWidth) for (let i = 0; i < 26; i++) {
      const depth = i < 11 ? 0 : i < 21 ? 1 : 2;
      const s = H * [0.13, 0.23, 0.36][depth] * (0.85 + noise(i) * 0.3);
      const span = W + s * 2;
      const x = ((noise(i + 40) * span + t * [16, 34, 62][depth] * (0.8 + noise(i + 9) * 0.5)) % span) - s;
      const y = lerp(-s * 0.1, y0 - s * 0.42, noise(i + 70)) + Math.sin(t * 0.7 + i) * 7;
      ctx.save();
      ctx.globalAlpha = [0.5, 1, 0.95][depth];
      ctx.translate(x, y);
      ctx.rotate(t * (noise(i + 5) - 0.5) * 0.35 + i);
      ctx.scale(1, 0.82 + Math.sin(t * 0.5 + i * 2) * 0.18);
      ctx.drawImage(cells, (i === 15 ? 2 : i % 2) * CELL, 0, CELL, CELL, -s / 2, -s / 2, s, s);
      ctx.restore();
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(still, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Signals flicker between neurons.
    for (let i = 0; i < 26; i++) {
      const k = (t * 0.35 + noise(i)) % 1;
      ctx.fillStyle = `rgba(150,215,255,${Math.sin(k * Math.PI) * 0.9})`;
      ctx.beginPath();
      ctx.arc(noise(i + 20) * W, lerp(H * 0.72, H, noise(i + 60)) - k * 14, 1.8, 0, TAU);
      ctx.fill();
    }

    heat.b1 *= Math.exp(-dt * 3.5);
    heat.g2 *= Math.exp(-dt * 3.5);
    spawn -= dt;
    if (dt && spawn <= 0) {
      drugs.push({ type: route, k: 0, a: Math.random() * TAU, side: Math.random() < 0.5 ? -1 : 1, x: route === "pass" ? W * (0.4 + Math.random() * 0.2) : pumpX(route) + (Math.random() - 0.5) * W * 0.26 });
      spawn = 0.85;
    }
    pump("b1", t, route === "b1");
    pump("g2", t, route === "g2");
    for (let i = drugs.length - 1; i >= 0; i--) {
      const d = drugs[i];
      const before = d.k;
      d.k += dt / 4.6;
      if (d.type !== "pass" && before < 0.5 && d.k >= 0.5) heat[d.type] = 1;
      if (d.k >= 1) drugs.splice(i, 1);
      else molecule(...place(d), d.a + t * 0.9, COLORS[d.type], 20);
    }

    ctx.textAlign = "center";
    ctx.font = `800 ${clamp(W * 0.02, 19, 26)}px ${getComputedStyle(canvas).fontFamily}`;
    ["b1", "g2"].forEach((id) => {
      ctx.fillStyle = COLORS[id];
      ctx.fillText(id === "b1" ? "ABCB1" : "ABCG2", pumpX(id), y0 + bow(pumpX(id)) + thick() * 1.72);
    });
  };

  const stop = runScene(canvas, {
    maxDpr: 1.75,
    resize: (w, h, d) => {
      W = w;
      H = h;
      dpr = d;
      drugs.length = 0;
      paint();
    },
    frame,
  });
  cells.onload = () => frame(1, 0);
  return stop;
}
