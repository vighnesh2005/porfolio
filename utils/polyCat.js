// A chunky low-poly tuxedo cat, drawn as real 3D into a tiny pixel buffer so it can turn and spin.
// Model units: x forward, y up, z to its side. The paws rest on y = 0.

import { clamp, lerp } from "@/utils/canvas";

const TAU = Math.PI * 2;
const W = 96;
const H = 84;
const FOOT = 72;

// Four shades each, dark to light.
const BLACK = [[27, 23, 46], [41, 36, 66], [60, 54, 92], [88, 82, 128]];
const WHITE = [[158, 170, 214], [203, 212, 240], [236, 240, 252], [255, 255, 255]];
const CORAL = [[150, 40, 56], [196, 61, 63], [255, 107, 87], [255, 150, 128]];
const PINK = [[214, 98, 120], [240, 130, 145], [255, 160, 170], [255, 180, 188]];
const EYE = [[255, 201, 51], [255, 201, 51], [255, 216, 90], [255, 226, 122]];
const DARK = [[16, 11, 32], [16, 11, 32], [16, 11, 32], [16, 11, 32]];

// A faceted ball: few sides on purpose, so every face catches the light on its own.
const ball = (around, rings) => {
  const tris = [];
  const at = (i, j) => {
    const a = (i / around) * TAU;
    const s = (j / rings) * Math.PI;
    return [Math.sin(s) * Math.cos(a), Math.cos(s), Math.sin(s) * Math.sin(a)];
  };
  for (let j = 0; j < rings; j++) for (let i = 0; i < around; i++) {
    const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
    if (j) tris.push([a, b, c]);
    if (j < rings - 1) tris.push([a, c, d]);
  }
  return tris;
};
const BIG = ball(8, 5);
const SMALL = ball(6, 4);
const SPIKE = [0, 1, 2, 3].map((i) => {
  const p = (k) => [Math.cos((k / 4) * TAU), 0, Math.sin((k / 4) * TAU)];
  return [p(i), [0, 1, 0], p(i + 1)];
});

export function createCat() {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  const image = c.createImageData(W, H);
  const depth = new Float32Array(W * H);
  const TILT = 0.24;
  const [ct, st] = [Math.cos(TILT), Math.sin(TILT)];
  let yaw = -0.5;
  let sit = 0;
  let step = 0;

  /** Draws the cat with its paws on (x, y). dt advances its turn, gait and sit. */
  return (ctx, x, y, size, time, dt, { moving, face, party }) => {
    sit = lerp(sit, moving ? 0 : 1, 1 - Math.exp(-dt * 9));
    step += dt * 15;
    if (moving) {
      // Turn the short way round to face the direction of travel, always showing its face.
      const goal = face < 0 ? 0.5 - Math.PI : -0.5;
      const gap = goal - yaw;
      yaw += (gap - Math.round(gap / TAU) * TAU) * (1 - Math.exp(-dt * 9));
    } else yaw -= dt * (party ? 7 : 3.6);
    const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];

    image.data.fill(0);
    depth.fill(-1e9);

    const project = ([px, py, pz]) => {
      const sx = px * cy + pz * sy;
      const sz = -px * sy + pz * cy;
      return [W / 2 + sx * size, FOOT - (py * ct - sz * st) * size, (sz * ct + py * st) * size];
    };
    const part = (mesh, tones, [ox, oy, oz], [rx, ry, rz], roll = 0) => {
      const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
      mesh.forEach((tri) => {
        const [a, b, d] = tri.map(([i, j, k]) => project([ox + i * rx * cr - j * ry * sr, oy + i * rx * sr + j * ry * cr, oz + k * rz]));
        const area = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
        if (Math.abs(area) < 0.01) return;
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(...n) * (n[2] < 0 ? -1 : 1);
        n = n.map((q) => q / l);
        const light = n[0] * -0.35 - n[1] * 0.75 + n[2] * 0.55;
        const color = tones[clamp(Math.floor(light * 3.4 + 0.9), 0, 3)];
        const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], d[0])));
        const x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], d[0])));
        const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], d[1])));
        const y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], d[1])));
        for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
          const e = ((b[0] - i) * (d[1] - j) - (b[1] - j) * (d[0] - i)) / area;
          const f = ((d[0] - i) * (a[1] - j) - (d[1] - j) * (a[0] - i)) / area;
          const g = 1 - e - f;
          if (e < 0 || f < 0 || g < 0) continue;
          const z = e * a[2] + f * b[2] + g * d[2];
          const at = j * W + i;
          if (z <= depth[at]) continue;
          depth[at] = z;
          image.data.set(color, at * 4);
          image.data[at * 4 + 3] = 255;
        }
      });
    };

    const run = 1 - sit;
    const gait = Math.sin(step);
    const bob = run * Math.abs(gait) * 2.4 + sit * Math.abs(Math.sin(time * 5)) * 0.9 - sit * 3;
    const rock = run * Math.cos(step) * 0.1;
    part(BIG, BLACK, [-1, 11 + bob, 0], [12 + run, 8, 8], rock);
    part(BIG, WHITE, [7.6, 9.4 + bob, 0], [5, 6, 5.6]);
    part(BIG, CORAL, [8.2, 14.6 + bob, 0], [6.6, 2.3, 6.9], -0.25);
    part(SMALL, CORAL, [2.4 - run * 4, 14 + bob - sit * 2, 5.5], [run * 3 + 2.6, 1.6 + sit * 1.6, 1.2], -run * 0.3 * gait);
    const hy = 21.5 + bob * 1.1;
    part(BIG, BLACK, [10.5, hy, 0], [8, 7.4, 8.8]);
    part(SMALL, WHITE, [16.4, hy - 3, 0], [3.4, 3, 4.6]);
    part(SMALL, WHITE, [16.2, hy + 1, 0], [2.2, 4.4, 1.3], 0.2);
    part(SMALL, PINK, [19.4, hy - 1.6, 0], [1, 0.9, 1.3]);
    const lid = time % 3.7 < 0.14 ? 0.35 : 2.3;
    [-1, 1].forEach((s) => {
      part(SMALL, EYE, [16.7, hy + 1, s * 4], [1.6, lid, 2]);
      part(SMALL, DARK, [17.8, hy + 1, s * 3.8], [0.9, lid * 0.8, 1]);
      part(SPIKE, BLACK, [9.4, hy + 4.4, s * 5.3], [3.4, 7.6, 3.4], 0.08);
      part(SPIKE, PINK, [10.8, hy + 4.6, s * 5.3], [2.4, 5, 2], 0.08);
      // Diagonal pairs move together, as in a real trot.
      [[7, 1], [-8, -1]].forEach(([lx, pair]) => {
        const swing = run * Math.sin(step + (pair * s > 0 ? 0 : Math.PI));
        const lift = run * Math.max(0, Math.cos(step + (pair * s > 0 ? 0 : Math.PI))) * 2.6;
        part(SMALL, BLACK, [lx + swing * 2.6, 5.4 + lift, s * 4.6], [2.7, 5, 2.7], swing * 0.4);
        part(SMALL, WHITE, [lx + 0.8 + swing * 5, 1.5 + lift, s * 4.6], [3.1, 1.8, 2.8]);
      });
    });
    for (let i = 0; i < 6; i++) {
      const wag = Math.sin(time * 4 - i * 0.6) * i * 0.7;
      part(SMALL, i > 4 ? WHITE : BLACK, [-12 - i * 1.7, 13 + bob + i * 2.7, wag], [2.3, 2.5, 2.3]);
    }

    // Ink outline around whatever was filled.
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const at = j * W + i;
      if (depth[at] > -1e9) continue;
      if (depth[at - 1] > -1e9 || depth[at + 1] > -1e9 || depth[at - W] > -1e9 || depth[at + W] > -1e9) image.data.set([16, 11, 32, 255], at * 4);
    }
    c.putImageData(image, 0, 0);
    ctx.drawImage(canvas, Math.round(x - W / 2), Math.round(y - FOOT));
  };
}
