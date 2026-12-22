// The original hero of the education scene: an ordinary guy in a blue and coral tracksuit.
// He is drawn as cel-shaded shapes, then snapped to a pixel grid and palette.
// Feet rest on (0, 0), facing right.
// stage: 0 school kid, 1 junior college, 2 college, 3 graduate.

import { lerp, smooth } from "@/utils/canvas";

const TAU = Math.PI * 2;
const INK = "#1c1236";
const SKIN = "#e2a673";
const SKIN_DARK = "#bf7a4d";
const CREAM = "#fff0cf";
const CORAL = "#ff6b57";
const CORAL_DARK = "#c43d3f";
const SUIT = { top: "#2f62e8", topDark: "#1b3da6", leg: "#2f62e8", legDark: "#1b3da6", shin: "#2f62e8", shinDark: "#1b3da6", shoe: "#ffffff" };

const BODY = [
  { head: 50, torso: 48, leg: 50, arm: 44, limb: 15 },
  { head: 48, torso: 64, leg: 82, arm: 60, limb: 16 },
  { head: 47, torso: 74, leg: 100, arm: 70, limb: 17 },
  { head: 47, torso: 76, leg: 104, arm: 72, limb: 17 },
];

const OUTFIT = [SUIT, SUIT, SUIT, { ...SUIT, top: "#5a3fd0", topDark: "#38258f" }];

const swing = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];

// Two-bone joint: where the knee goes so the foot lands on a given point.
const bend = (ax, ay, bx, by, l, dir) => {
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.min(Math.hypot(dx, dy), l * 2 - 0.01);
  const h = Math.sqrt(l * l - (d * d) / 4);
  return [(ax + bx) / 2 + (dy / d) * h * dir, (ay + by) / 2 - (dx / d) * h * dir];
};

export function drawHero(ctx, { stage, t, phase, air = 0, cheer = 0, wind = 1, idle = 0, act = 0, power = false, mem = {} }) {
  const b = BODY[stage];
  const o = OUTFIT[stage];
  const w = b.limb;
  const skating = stage === 2 && air < 0.5 && !idle;
  const run = cheer || idle ? 0 : 1;
  const pant = idle && act === 0;
  const HAIR = power ? "#1668e0" : "#5b3a26";
  const HAIR_LIGHT = power ? "#7fe3ff" : "#94623b";
  const half = b.leg / 2;
  const line = 3.4;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const shape = (fill, path, stroke = line) => {
    ctx.beginPath();
    path();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = stroke;
      ctx.stroke();
    }
  };
  const poly = (pts) => pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));

  // A limb is one ink stroke, one colour stroke and one offset shade stroke.
  const tube = (pts, width, color, dark) => {
    const trace = (dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0] + dx, pts[0][1] + dy);
      if (pts.length === 3) {
        const [p, k, q] = pts;
        ctx.lineTo((p[0] + k[0] * 3) / 4 + dx, (p[1] + k[1] * 3) / 4 + dy);
        ctx.quadraticCurveTo(k[0] + dx, k[1] + dy, (q[0] + k[0] * 3) / 4 + dx, (q[1] + k[1] * 3) / 4 + dy);
        ctx.lineTo(q[0] + dx, q[1] + dy);
      } else ctx.lineTo(pts[1][0] + dx, pts[1][1] + dy);
      ctx.stroke();
    };
    ctx.strokeStyle = INK;
    ctx.lineWidth = width + line * 1.9;
    trace(0, 0);
    ctx.strokeStyle = dark;
    ctx.lineWidth = width;
    trace(0, 0);
    ctx.strokeStyle = color;
    ctx.lineWidth = width * 0.68;
    trace(width * 0.13, -width * 0.1);
  };

  // --- Pose -------------------------------------------------------------
  let lean = stage === 1 ? 0.24 : skating ? 0.12 : 0;
  if (air > 0) lean = 0.1;
  if (cheer) lean = 0;
  if (idle) lean = pant ? 0.42 + Math.sin(t * 7) * 0.03 : 0.02;
  const stride = (off) => {
    const s = Math.sin(phase + off);
    const c = Math.cos(phase + off);
    const thigh = s * 1.02 + 0.22;
    return [thigh, thigh - 0.2 - 1.55 * Math.max(0, c)];
  };
  let hip = [0, 0];
  let legs;
  if (idle) {
    // Standing: breathing, with weight settling from one leg to the other.
    const breath = Math.sin(t * (pant ? 7 : 2.4)) * 1.6;
    hip = [Math.sin(t * 0.9) * 2.5, -b.leg * 0.95 - w * 0.5 + breath];
    legs = [-15, 13].map((fx) => {
      const fy = -w * 0.5;
      return { knee: bend(hip[0], hip[1], fx, fy, half, -1), foot: [fx, fy], tilt: 0 };
    });
  } else if (skating) {
    const crouch = 0.8 + Math.sin(t * 2.6) * 0.035;
    hip = [0, -24 - b.leg * crouch];
    const feet = [[-25, -27], [25, -27]];
    legs = feet.map(([fx, fy], i) => ({ knee: bend(hip[0], hip[1], fx, fy, half, -1), foot: [fx, fy], tilt: 0, i }));
  } else if (air > 0) {
    hip = [0, -b.leg * 0.8];
    legs = [[-0.7, -2.1], [1.15, -0.15]].map(([a, c]) => {
      const knee = swing(...hip, a, half);
      return { knee, foot: swing(...knee, c, half), tilt: c };
    });
  } else if (cheer) {
    const hop = Math.abs(Math.sin(t * 4.2)) * 26 * cheer;
    hip = [0, -b.leg * 0.97 - w * 0.5 - hop];
    const up = hop / 26;
    legs = [[-0.12 - up * 0.3, -0.05 - up * 1.3], [0.14 + up * 0.35, 0.06 - up * 0.5]].map(([a, c]) => {
      const knee = swing(...hip, a, half);
      return { knee, foot: swing(...knee, c, half), tilt: c };
    });
  } else {
    const q = [stride(Math.PI), stride(0)];
    const reach = Math.max(...q.map(([a, c]) => (Math.cos(a) + Math.cos(c)) * half));
    hip = [0, -reach - w * 0.55 - Math.abs(Math.cos(phase)) * 9];
    legs = q.map(([a, c]) => {
      const knee = swing(...hip, a, half);
      return { knee, foot: swing(...knee, c, half), tilt: c };
    });
  }

  // Ease from the last drawn pose whenever he starts doing something else.
  const kind = `${stage}${idle ? `idle${act}` : skating ? "skate" : air > 0 ? "air" : cheer ? "cheer" : "run"}`;
  if (mem.kind !== kind) {
    // A new age means new limb lengths, so nothing carries over.
    mem.from = mem.kind?.[0] === String(stage) ? mem.last : null;
    mem.start = t;
    mem.kind = kind;
  }
  const mixed = mem.from ? smooth(0, 0.28, t - mem.start) : 1;
  const last = [];
  const ease = (v) => {
    const out = mixed < 1 ? lerp(mem.from[last.length], v, mixed) : v;
    last.push(out);
    return out;
  };
  lean = ease(lean);
  hip = hip.map(ease);
  legs = legs.map((l) => ({ knee: l.knee.map(ease), foot: l.foot.map(ease), tilt: ease(l.tilt) }));

  const chest = [hip[0] + Math.sin(lean) * b.torso, hip[1] - Math.cos(lean) * b.torso];
  const shoulder = [chest[0] - Math.sin(lean) * 9, chest[1] + Math.cos(lean) * 9];
  const head = [chest[0] + 6 + lean * 16, chest[1] - b.head * 0.82];

  const idleArm = (side) => {
    if (pant) return [0.12 + side * 0.1, 0.3]; // Hands on knees.
    if (side < 0) return [-0.12, 0.18];
    if (act === 1) return [1.45, 2.0 + Math.sin(t * 11) * 0.4]; // Wave.
    if (act === 2) return [0.55, 2.0]; // Check the watch.
    return [-2.1, 3.0 + Math.sin(t * 14) * 0.14]; // Scratch his head.
  };
  const arms = [-1, 1].map((side) => {
    // side -1 is the far arm, 1 the near arm.
    let a;
    let c;
    if (idle) {
      [a, c] = idleArm(side);
    } else if (cheer) {
      a = Math.PI + side * -0.85 + Math.sin(t * 8.4) * 0.12;
      c = Math.PI + side * -0.3;
    } else if (air > 0) {
      a = side > 0 ? -2.3 : 2.35;
      c = side > 0 ? -2.7 : 2.8;
    } else if (skating) {
      a = side > 0 ? -1.15 + Math.sin(t * 2.6) * 0.14 : 1.25 + Math.sin(t * 2.6) * 0.14;
      c = side > 0 ? -1.75 : 1.8;
    } else {
      a = -side * Math.sin(phase) * 1.0;
      c = a + 1.5;
    }
    a = ease(a);
    c = ease(c);
    const elbow = swing(...shoulder, a, b.arm / 2);
    return [shoulder, elbow, swing(...elbow, c, b.arm / 2)];
  });
  mem.last = last;

  const drawArm = (side) => {
    const p = arms[side > 0 ? 1 : 0];
    const near = side > 0;
    tube(p, w * (stage === 3 ? 1.35 : 1.02), near ? o.top : o.topDark, o.topDark);
    if (near && stage < 3) {
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      p.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
    }
    const cuff = [p[2][0] * 0.8 + p[1][0] * 0.2, p[2][1] * 0.8 + p[1][1] * 0.2];
    tube([cuff, p[2]], w * 0.96, near ? CORAL : CORAL_DARK, CORAL_DARK);
    const [hx, hy] = p[2];
    const [dx, dy] = [(p[2][0] - p[1][0]) / (b.arm / 2), (p[2][1] - p[1][1]) / (b.arm / 2)];
    shape(near ? SKIN : SKIN_DARK, () => ctx.arc(hx + dx * 4, hy + dy * 4, w * 0.56, 0, TAU), 3);
    if (idle && near && act === 1) {
      [-0.5, 0, 0.5].forEach((f) => tube([[hx + dx * 5, hy + dy * 5], [hx + dx * 13 - dy * f * 11, hy + dy * 13 + dx * f * 11]], 4, SKIN, SKIN));
    }
    if (near && stage < 3) {
      ctx.fillStyle = "#1c1236";
      ctx.fillRect(cuff[0] - 4, cuff[1] - 4, 8, 8);
      ctx.fillStyle = "#7fe3ff";
      ctx.fillRect(cuff[0] - 2, cuff[1] - 2, 4, 4);
    }
    if (side > 0 && cheer) {
      // Rolled degree.
      ctx.save();
      ctx.translate(hx, hy - 4);
      ctx.rotate(0.5);
      shape("#fff6dc", () => ctx.rect(-7, -30, 14, 52));
      shape("#ff5a45", () => ctx.rect(-8, -8, 16, 8), 2);
      ctx.restore();
    }
  };

  const drawLeg = ({ knee, foot, tilt }, near) => {
    tube([hip, knee, foot], w, near ? o.shin : o.shinDark, o.shinDark);
    if (near && stage < 3) {
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(...hip);
      ctx.quadraticCurveTo(knee[0] + 1, knee[1], foot[0], foot[1] - 5);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(...foot);
    ctx.rotate(-tilt * 0.75);
    shape(near ? o.shoe : o.shoe === "#ffffff" ? "#cfd8f0" : "#c93d2c", () => {
      ctx.moveTo(-w * 0.62, -w * 0.45);
      ctx.quadraticCurveTo(w * 0.5, -w * 0.7, w * 0.95, -w * 0.12);
      ctx.quadraticCurveTo(w * 1.5, 0, w * 1.4, w * 0.52);
      ctx.lineTo(-w * 0.72, w * 0.52);
      ctx.closePath();
    });
    ctx.fillStyle = CORAL;
    ctx.fillRect(-w * 0.62, w * 0.26, w * 1.95, w * 0.2);
    ctx.restore();
  };

  // --- Body -------------------------------------------------------------
  if (skating) {
    shape("#ff5a45", () => {
      ctx.moveTo(-66, -26);
      ctx.quadraticCurveTo(-54, -17, -42, -17);
      ctx.lineTo(42, -17);
      ctx.quadraticCurveTo(54, -17, 66, -27);
      ctx.lineTo(63, -31);
      ctx.quadraticCurveTo(52, -23, 40, -23);
      ctx.lineTo(-40, -23);
      ctx.quadraticCurveTo(-52, -23, -63, -31);
      ctx.closePath();
    });
    [-34, 34].forEach((x) => {
      shape("#fff3c4", () => ctx.arc(x, -8, 8, 0, TAU));
      ctx.save();
      ctx.translate(x, -8);
      ctx.rotate(t * 16);
      ctx.fillStyle = INK;
      ctx.fillRect(-1.5, -6, 3, 12);
      ctx.restore();
    });
  }

  drawScarfTail();
  drawHairBack();
  drawArm(-1);
  drawLeg(legs[0], false);

  if (stage < 3) {
    const bag = ["#ffc933", "#1fb5a0", "#ffc933"][stage];
    const bagDark = ["#e59a12", "#12796f", "#e59a12"][stage];
    ctx.save();
    ctx.translate((hip[0] + chest[0]) / 2, (hip[1] + chest[1]) / 2);
    ctx.rotate(lean + Math.sin(phase * 2) * 0.06 * run);
    const bw = stage === 0 ? 34 : 30;
    const bh = b.torso * (stage === 0 ? 1.08 : 0.86);
    shape(bagDark, () => ctx.roundRect(-bw - w * 0.72, -bh / 2, bw, bh, 9));
    ctx.fillStyle = bag;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.72 - w * 0.72, -bh / 2 + 3, bw * 0.66, bh - 9, 6);
    ctx.fill();
    shape(bag, () => ctx.roundRect(-bw - w * 0.72 - 4, bh * 0.02, bw * 0.62, bh * 0.34, 5), 2.6);
    ctx.restore();
  }

  drawLeg(legs[1], true);

  // Torso, drawn in its own leaning frame.
  ctx.save();
  ctx.translate(...hip);
  ctx.rotate(lean);
  const T = b.torso;
  const flap = Math.sin(t * 11) * 4 * wind;
  if (stage === 3) {
    const robe = () => {
      ctx.moveTo(-w * 0.9, -T);
      ctx.lineTo(w * 0.95, -T);
      ctx.quadraticCurveTo(w * 1.7, -T * 0.2, w * 2.1 + flap, half * 1.05);
      ctx.quadraticCurveTo(w * 0.8, half * 1.35, 0, half * 1.08);
      ctx.quadraticCurveTo(-w * 1.2, half * 1.36, -w * 2.3 + flap, half * 1.02);
      ctx.quadraticCurveTo(-w * 1.7, -T * 0.2, -w * 0.9, -T);
    };
    shape(o.top, robe);
    ctx.save();
    ctx.beginPath();
    robe();
    ctx.clip();
    ctx.fillStyle = o.topDark;
    ctx.beginPath();
    poly([[-w * 3, -T], [-w * 0.35, -T], [-w * 0.75, half * 0.4], [-w * 0.2, half * 1.5], [-w * 3, half * 1.5]]);
    ctx.fill();
    ctx.restore();
    shape("#ffffff", () => poly([[-w * 0.35, -T], [w * 0.4, -T * 0.62], [w * 0.95, -T]]), 2.6);
    shape("#ffc933", () => {
      poly([[-w * 0.78, -T], [w * 0.28, -T * 0.42], [w * 0.36, half * 0.62], [w * 0.98, half * 0.56], [w * 0.92, -T * 0.52], [w * 0.98, -T], [w * 0.72, -T], [w * 0.5, -T * 0.66], [-w * 0.3, -T]]);
      ctx.closePath();
    }, 2.6);
  } else {
    const shirt = () => {
      ctx.moveTo(-w * 0.8, -T);
      ctx.quadraticCurveTo(0, -T - 5, w * 0.85, -T);
      ctx.quadraticCurveTo(w * 1.18, -T * 0.4, w * 0.98, w * 0.34);
      ctx.lineTo(-w * 1.0, w * 0.34);
      ctx.quadraticCurveTo(-w * 1.1, -T * 0.5, -w * 0.8, -T);
    };
    shape(o.top, shirt);
    ctx.save();
    ctx.beginPath();
    shirt();
    ctx.clip();
    ctx.fillStyle = o.topDark;
    ctx.beginPath();
    poly([[-w * 2, -T * 1.2], [-w * 0.3, -T * 1.2], [-w * 0.1, -T * 0.5], [-w * 0.45, w], [-w * 2, w]]);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.fillRect(-w * 2, -T * 0.6, w * 4, 5);
    ctx.fillStyle = CORAL;
    ctx.fillRect(-w * 2, 0, w * 4, 9);
    ctx.restore();
    // Zip, pocket and a small chest badge.
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, -T + 4);
    ctx.quadraticCurveTo(w * 0.74, -T * 0.4, w * 0.6, 0);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-w * 0.2, -T * 0.3);
    ctx.lineTo(w * 0.2, -T * 0.14);
    ctx.stroke();
    ctx.fillStyle = "#ffc933";
    ctx.fillRect(0, -T * 0.82, 6, 6);
    if (stage < 3) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-w * 0.35, -T + 2);
      ctx.quadraticCurveTo(w * 0.12, -T * 0.6, -w * 0.6, -T * 0.22);
      ctx.stroke();
    }
  }
  ctx.restore();

  drawHead();
  drawScarfWrap();
  drawArm(1);
  if (pant) drawSweat();
  ctx.restore();

  // --- Scarf, sweat and head ----------------------------------------------
  function drawScarfTail() {
    [[CORAL_DARK, 0.72, 5, 1.2], [CORAL, 1, -3, 0]].forEach(([color, k, drop, off]) => {
      const len = (64 + stage * 26) * k * (idle ? 0.62 : 0.8 + wind * 0.4);
      const point = (u, side) => {
        const wave = Math.sin(u * 6 - t * (idle ? 3 : 11) + off) * (4 + u * 13) * (idle ? 0.4 : 1);
        const hang = idle ? u * len * 0.95 : u * u * 10;
        return [chest[0] - 8 - u * len * (idle ? 0.42 : 1), chest[1] + drop + wave + hang + side * (8 + u * 3)];
      };
      shape(color, () => {
        for (let i = 0; i <= 10; i++) ctx.lineTo(...point(i / 10, -1));
        for (let i = 10; i >= 0; i--) ctx.lineTo(...point(i / 10, 1));
        ctx.closePath();
      });
      ctx.strokeStyle = power ? "#7fe3ff" : "#ffc933";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(...point(0.84, -0.7));
      ctx.lineTo(...point(0.84, 0.7));
      ctx.stroke();
    });
  }

  function drawScarfWrap() {
    ctx.save();
    ctx.translate(chest[0] + 2, chest[1] - 1);
    ctx.rotate(lean * 0.6);
    shape(CORAL, () => ctx.ellipse(0, 0, w * 1.28, 10, 0.08, 0, TAU));
    ctx.fillStyle = CORAL_DARK;
    ctx.fillRect(-w * 0.95, 3, w * 1.8, 4);
    ctx.restore();
  }

  function drawSweat() {
    [0, 0.5].forEach((o, i) => {
      const k = (t * 1.1 + o) % 1;
      shape("#bff1ff", () => ctx.ellipse(head[0] + (i ? 1 : -1) * (b.head * 0.9 + k * 16), head[1] - 14 + k * k * 46, 3.6, 5.6, 0, 0, TAU), 2);
    });
  }

  function inHead(fn) {
    ctx.save();
    ctx.translate(...head);
    ctx.rotate(Math.sin(phase * 2) * 0.025 * run + (cheer ? Math.sin(t * 4.2) * 0.05 : 0) + (idle ? (pant ? 0.2 : act === 2 ? 0.2 : Math.sin(t * 1.1) * 0.07) : 0));
    ctx.scale(b.head, b.head);
    fn();
    ctx.restore();
  }

  // Spiky tufts: straight-ish edges with a slight curve, tips pushed by the wind.
  function tufts(list, blow) {
    list.forEach(([x, y, tip], i) => {
      const k = tip ? 1 : 0;
      const sx = k * blow * (Math.sin(t * 9 + i * 1.3) * 0.035 - 0.05);
      const sy = k * blow * Math.cos(t * 8 + i) * 0.025;
      if (!i) ctx.moveTo(x + sx, y + sy);
      else {
        const [px, py] = list[i - 1];
        ctx.quadraticCurveTo((px + x) / 2 + (y - py) * 0.12, (py + y) / 2 - (x - px) * 0.12, x + sx, y + sy);
      }
    });
    ctx.closePath();
  }

  function drawHairBack() {
    inHead(() => {
      shape(HAIR, () => tufts([[0.2, -1.05], [-0.7, -0.94], [-1.1, -0.66, 1], [-0.98, -0.34], [-1.2, -0.08, 1], [-0.96, 0.1], [-1.08, 0.36, 1], [-0.76, 0.44], [-0.4, 0.5], [0.4, 0.2]], wind), 0.075);
    });
  }

  function eye(x, y, ew, eh, far) {
    const blink = t % 3.4 < 0.11;
    const happy = cheer && Math.sin(t * 1.3) > 0.2;
    ctx.strokeStyle = INK;
    if (blink || happy) {
      ctx.lineWidth = 0.085;
      ctx.beginPath();
      ctx.moveTo(x - ew, y + 0.1);
      ctx.quadraticCurveTo(x, y + (happy ? -0.3 : 0.24), x + ew, y + 0.1);
      ctx.stroke();
      return;
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - ew, y - eh * 0.35);
    ctx.quadraticCurveTo(x - ew * 0.4, y - eh * 1.15, x + ew * 0.3, y - eh);
    ctx.quadraticCurveTo(x + ew * 1.1, y - eh * 0.7, x + ew, y + eh * 0.1);
    ctx.quadraticCurveTo(x + ew * 0.8, y + eh, x, y + eh);
    ctx.quadraticCurveTo(x - ew * 0.95, y + eh * 0.95, x - ew, y - eh * 0.35);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.clip();
    const ix = x + ew * 0.16;
    const g = ctx.createLinearGradient(0, y - eh, 0, y + eh);
    g.addColorStop(0, "#2a120f");
    g.addColorStop(0.5, "#7a3417");
    g.addColorStop(1, "#f0a03c");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(ix, y + eh * 0.06, ew * 0.8, eh * 0.96, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#1a0b12";
    ctx.beginPath();
    ctx.ellipse(ix, y - eh * 0.02, ew * 0.38, eh * 0.48, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(28,18,54,.35)";
    ctx.fillRect(x - ew * 1.2, y - eh * 1.2, ew * 2.4, eh * 0.55);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(ix - ew * 0.28, y - eh * 0.38, ew * 0.32, eh * 0.27, -0.3, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ix + ew * 0.32, y + eh * 0.46, ew * 0.17, 0, TAU);
    ctx.fill();
    ctx.restore();
    // Heavy upper lash with a flick, light lower lid.
    ctx.lineWidth = 0.1;
    ctx.beginPath();
    ctx.moveTo(x - ew * (far ? 0.95 : 1.28), y - eh * (far ? 0.4 : 0.12));
    ctx.quadraticCurveTo(x - ew * 0.5, y - eh * 1.22, x + ew * 0.35, y - eh * 1.04);
    ctx.quadraticCurveTo(x + ew * 1.0, y - eh * 0.82, x + ew * (far ? 1.2 : 1.02), y - eh * 0.2);
    ctx.stroke();
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.moveTo(x - ew * 0.6, y + eh * 0.98);
    ctx.quadraticCurveTo(x, y + eh * 1.12, x + ew * 0.62, y + eh * 0.9);
    ctx.stroke();
  }

  function drawHead() {
    inHead(() => {
      const face = () => {
        ctx.moveTo(-0.84, -0.3);
        ctx.bezierCurveTo(-0.86, 0.36, -0.56, 0.74, 0.18, 0.96);
        ctx.bezierCurveTo(0.52, 0.86, 0.9, 0.5, 0.89, 0.04);
        ctx.bezierCurveTo(0.94, -0.6, 0.5, -0.98, 0, -0.98);
        ctx.bezierCurveTo(-0.5, -0.98, -0.84, -0.7, -0.84, -0.3);
      };
      shape(SKIN, face, 0.075);
      ctx.save();
      ctx.beginPath();
      face();
      ctx.clip();
      ctx.fillStyle = SKIN_DARK;
      // Shade under the fringe and along the jaw.
      ctx.beginPath();
      poly([[-1, -1], [1, -1], [0.95, -0.02], [0.7, -0.2], [0.5, 0.02], [0.2, -0.22], [-0.1, 0.06], [-0.36, -0.12], [-0.5, 0.36], [-0.34, 0.72], [0.2, 1.1], [-1, 1.1]]);
      ctx.fill();
      ctx.fillStyle = "rgba(255,92,80,.42)";
      [[-0.2, 0.52, 0.17], [0.74, 0.48, 0.12]].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.ellipse(x, y, r, 0.08, 0, 0, TAU);
        ctx.fill();
      });
      ctx.restore();

      shape(SKIN, () => ctx.ellipse(-0.68, 0.16, 0.17, 0.23, -0.15, 0, TAU), 0.065);
      ctx.strokeStyle = SKIN_DARK;
      ctx.lineWidth = 0.05;
      ctx.beginPath();
      ctx.arc(-0.68, 0.16, 0.09, -1.4, 1.5);
      ctx.stroke();

      eye(0.02, 0.14, 0.235, 0.3, false);
      eye(0.62, 0.13, 0.175, 0.285, true);
      ctx.strokeStyle = SKIN_DARK;
      ctx.lineWidth = 0.05;
      ctx.beginPath();
      ctx.moveTo(0.43, 0.4);
      ctx.lineTo(0.48, 0.45);
      ctx.stroke();

      if (stage === 1 && !air && !cheer && !idle) {
        // Late for class, toast in mouth.
        ctx.save();
        ctx.translate(0.62, 0.68);
        ctx.rotate(0.2 + Math.sin(phase * 2) * 0.06);
        shape("#c97b2e", () => ctx.roundRect(-0.26, -0.24, 0.62, 0.48, 0.13), 0.06);
        ctx.fillStyle = "#ffdf97";
        ctx.beginPath();
        ctx.roundRect(-0.19, -0.17, 0.48, 0.34, 0.09);
        ctx.fill();
        ctx.fillStyle = "#ffc22e";
        ctx.fillRect(-0.02, -0.09, 0.17, 0.15);
        ctx.restore();
      } else {
        const open = air > 0 || cheer ? 1 : 0.6;
        shape("#8c1f35", () => {
          ctx.moveTo(0.16, 0.58);
          ctx.quadraticCurveTo(0.4, 0.62, 0.62, 0.55);
          ctx.quadraticCurveTo(0.58, 0.58 + 0.3 * open, 0.38, 0.6 + 0.24 * open);
          ctx.quadraticCurveTo(0.18, 0.6 + 0.2 * open, 0.16, 0.58);
        }, 0.055);
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        poly([[0.22, 0.6], [0.58, 0.58], [0.55, 0.66], [0.25, 0.67]]);
        ctx.fill();
      }

      // Fringe and crown as one spiky mass.
      const crown = [
        [-0.8, 0.26, 1], [-0.93, -0.2], [-1.12, -0.5, 1], [-0.92, -0.7], [-0.84, -1.04, 1], [-0.5, -1.06], [-0.3, -1.3, 1], [0, -1.16],
        [0.26, -1.3, 1], [0.46, -1.08], [0.8, -1.0, 1], [0.84, -0.72], [1.02, -0.46, 1], [0.94, -0.28], [0.9, -0.02, 1],
        [0.74, -0.4], [0.5, -0.16, 1], [0.36, -0.46], [0.06, -0.12, 1], [-0.06, -0.46], [-0.4, -0.02, 1], [-0.52, -0.36], [-0.62, 0.02, 1], [-0.66, -0.16],
      ];
      shape(HAIR, () => tufts(crown, wind), 0.075);
      ctx.save();
      ctx.beginPath();
      tufts(crown, wind);
      ctx.clip();
      ctx.fillStyle = HAIR_LIGHT;
      ctx.beginPath();
      poly([[-0.76, -0.62], [-0.6, -0.86], [-0.44, -0.7], [-0.3, -0.96], [-0.1, -0.76], [0.08, -0.98], [0.26, -0.76], [0.44, -0.9], [0.62, -0.62], [0.42, -0.68], [0.24, -0.6], [0.06, -0.72], [-0.12, -0.6], [-0.3, -0.74], [-0.46, -0.54], [-0.62, -0.62]]);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.075;
      const brow = cheer || air ? -0.06 : 0;
      ctx.beginPath();
      ctx.moveTo(-0.2, -0.26 + brow);
      ctx.quadraticCurveTo(0.02, -0.36 + brow, 0.2, -0.24 + brow);
      ctx.moveTo(0.52, -0.24 + brow);
      ctx.quadraticCurveTo(0.66, -0.34 + brow, 0.8, -0.24 + brow);
      ctx.stroke();

      if (stage === 3) {
        const bob = cheer ? Math.abs(Math.sin(t * 4.2 - 0.5)) * 0.22 : 0;
        ctx.translate(-0.04, -1.04 - bob);
        ctx.rotate(-0.08);
        shape("#132a8a", () => {
          ctx.moveTo(-0.72, -0.1);
          ctx.lineTo(-0.72, 0.26);
          ctx.quadraticCurveTo(0, 0.5, 0.74, 0.22);
          ctx.lineTo(0.74, -0.1);
          ctx.closePath();
        }, 0.07);
        shape("#1f3fbf", () => poly([[-1.36, -0.16], [0.02, -0.56], [1.36, -0.2], [0.02, 0.2]]) || ctx.closePath(), 0.075);
        ctx.strokeStyle = "#ffc933";
        ctx.lineWidth = 0.09;
        ctx.beginPath();
        ctx.moveTo(0, -0.18);
        ctx.lineTo(-1.0, 0.0);
        ctx.quadraticCurveTo(-1.12, 0.2, -1.08 + Math.sin(t * 7) * 0.1, 0.54);
        ctx.stroke();
        shape("#ffc933", () => ctx.arc(-1.08 + Math.sin(t * 7) * 0.1, 0.6, 0.1, 0, TAU), 0.04);
      }
    });
  }
}

/** Cartoon smoke that hides the moment he grows up. k runs from 0 to 1. */
export function drawPoof(ctx, k, size) {
  if (k <= 0 || k >= 1) return;
  const grow = 1 - (1 - k) ** 3;
  const puffs = [[0, 0, size * 0.62 * (1 - k ** 3)]];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.3;
    const d = size * (0.22 + grow * 0.55) * (i % 2 ? 1 : 0.72);
    puffs.push([Math.cos(a) * d, Math.sin(a) * d * 0.9, size * (i % 3 ? 0.34 : 0.42) * (1 - k ** 3)]);
  }
  const all = (r, color) => {
    ctx.fillStyle = color;
    puffs.forEach(([x, y, s]) => {
      if (s + r <= 0 || s < size * 0.1) return;
      ctx.beginPath();
      ctx.arc(x, y, s + r, 0, TAU);
      ctx.fill();
    });
  };
  all(4, INK);
  all(0, "#cfe3ff");
  ctx.save();
  ctx.translate(size * 0.035, -size * 0.05);
  all(-size * 0.05, "#ffffff");
  ctx.restore();
}

// Every colour he can use; anti-aliased edges snap to the nearest one.
const PALETTE = [
  INK, SKIN, SKIN_DARK, "#eebd8e", CREAM, CORAL, CORAL_DARK, "#2f62e8", "#1b3da6", "#5a3fd0", "#38258f", "#132a8a", "#1f3fbf",
  "#ffffff", "#cfd8f0", "#ffc933", "#e59a12", "#1fb5a0", "#12796f", "#5b3a26", "#94623b", "#1668e0", "#7fe3ff", "#bff1ff",
  "#2a120f", "#7a3417", "#f0a03c", "#8c1f35", "#fff6dc", "#c97b2e", "#ffdf97", "#cfe3ff",
].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
const snapped = new Map();
const snap = (r, g, b) => {
  const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
  let hit = snapped.get(key);
  if (!hit) {
    let best = Infinity;
    PALETTE.forEach((c) => {
      const d = (c[0] - r) ** 2 * 0.3 + (c[1] - g) ** 2 * 0.59 + (c[2] - b) ** 2 * 0.2;
      if (d < best) [best, hit] = [d, c];
    });
    snapped.set(key, hit);
  }
  return hit;
};

/** Returns paint(ctx, x, y, scale, face, draw): runs draw on a hidden canvas, then stamps it as clean pixels. face runs from 1 (right) to -1 (left). */
export function createStamp(w = 200, h = 190, footY = 160) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  return (ctx, x, y, scale, face, draw) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    c.setTransform(face * scale, 0, 0, scale, w / 2, footY);
    draw(c);
    const image = c.getImageData(0, 0, w, h);
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 130) {
        d[i + 3] = 0;
        continue;
      }
      [d[i], d[i + 1], d[i + 2]] = snap(d[i], d[i + 1], d[i + 2]);
      d[i + 3] = 255;
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.putImageData(image, 0, 0);
    ctx.drawImage(canvas, Math.round(x - w / 2), Math.round(y - footY));
  };
}
