"use client";
import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { journey } from "@/utils/skills";
import { runScene, clamp, lerp, smooth, mixColor } from "@/utils/canvas";
import { createCat } from "@/utils/polyCat";
import { createStamp, drawHero, drawPoof } from "@/utils/pixelHero";

const LAST = journey.length - 1;
const TAU = Math.PI * 2;

// The sky brightens as he grows: starry night, sunrise, morning, then full daylight for graduation.
const SKIES = [
  ["#050d45", "#08145a", "#0b1c70", "#0f2687", "#14319d", "#1b3fb4", "#2450c8", "#3365da"],
  ["#2a2f9e", "#4a3bb0", "#7447b4", "#a5529f", "#d86388", "#f77f6c", "#ffa35c", "#ffc866"],
  ["#2f6bea", "#4b86f2", "#6fa3f7", "#93bdf8", "#b8d2f3", "#dbdfe6", "#f8dcc6", "#ffd0a6"],
  ["#1546e8", "#1c56ee", "#2668f4", "#347df9", "#4894fd", "#62abff", "#80c2ff", "#a3d8ff"],
];

const cloud = (ctx, x, y, s, tones) => {
  tones.forEach((color, n) => {
    ctx.fillStyle = color;
    [[0, 0, 62, 7], [6, -7, 48, 8], [12, -14, 32, 8], [18, -20, 18, 7], [38, -11, 14, 6]].forEach(([cx, cy, cw, ch]) => {
      ctx.fillRect(Math.round(x + (cx + n) * s), Math.round(y + (cy - n * 2) * s), Math.round((cw - n * 2) * s), Math.round(ch * s));
    });
  });
};

const Education = () => {
  const sectionRef = useRef(null);
  const skyRef = useRef(null);
  const streetRef = useRef(null);
  const actorRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Three layers: only the street slides by fractions of a pixel, so it stays locked to the photos.
    const [sky, street, actors] = [skyRef, streetRef, actorRef].map((r) => r.current.getContext("2d"));
    let ctx = sky;
    const pixel = window.innerWidth < 700 ? 2 : 3;
    const stamp = createStamp();
    const poof = createStamp();
    let W = 1;
    let H = 1;
    let view = 1;
    let p = 0;
    let first = true;
    let phase = 0;
    let speed = 0;
    let still = 0;
    let flip = false;
    let face = 1;
    const mem = {};
    const cat = createCat();
    let boards = [];
    const bits = [];
    const wrap = (x, span) => ((x % span) + span) % span;
    const rect = (c, x, y, w, h) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
    };

    const world = (time, travel, day) => {
      let cam = travel;
      const road = Math.round(H * 0.83);
      ctx = sky;
      const a = clamp(Math.floor(day), 0, 2);
      const blend = smooth(0.55, 1, day - a);
      const night = 1 - smooth(0.5, 1, day);
      const lamps = 1 - smooth(1.25, 1.85, day);
      const tone = (light, dark) => mixColor(light, dark, night * 0.75);

      SKIES[a].forEach((c, i) => {
        const y = Math.floor((road * i) / 8);
        ctx.fillStyle = mixColor(c, SKIES[a + 1][i], blend);
        ctx.fillRect(0, y, W, H - y);
        for (let x = i % 2; i && x < W; x += 2) ctx.fillRect(x, y - 1, 1, 1);
      });

      // The moon sets and the sun climbs.
      const sun = H * (1.08 - smooth(0.4, 1, day) * 0.44 - smooth(1, 2.7, day) * 0.34);
      const sx = Math.round(W * 0.56);
      [["#ffe9a0", 19], ["#fff8dc", 15]].forEach(([c, r]) => {
        ctx.fillStyle = c;
        for (let j = -r; j <= r; j++) {
          const w = Math.round(Math.sqrt(r * r - j * j));
          ctx.fillRect(sx - w, Math.round(sun + j), w * 2, 1);
        }
      });
      if (night > 0) {
        const mx = Math.round(W * 0.72);
        const my = H * (0.2 + (1 - night) * 0.65);
        for (let j = -13; j <= 13; j++) {
          const w = Math.sqrt(169 - j * j);
          const bite = Math.sqrt(Math.max(0, 121 - (j + 3) ** 2));
          const from = bite ? Math.max(-w, bite - 6) : -w;
          if (from < w) rect(j < -6 ? "#ffffff" : "#e3ebff", mx + from, my + j, w - from, 1);
        }
        for (let i = 0; i < 90; i++) {
          if (Math.sin(time * 2 + i * 2.7) < -0.55) continue;
          ctx.globalAlpha = night * (i % 3 ? 0.55 : 1);
          rect("#ffffff", wrap(i * 137.5, W), wrap(i * 61.8, road * 0.72), 1, i % 11 ? 1 : 2);
        }
        ctx.globalAlpha = 1;
        const shoot = (time % 5) / 0.7;
        if (shoot < 1) for (let i = 0; i < 16; i++) rect(i < 3 ? "#ffffff" : "#7fa8ff", W * (0.3 + shoot * 0.4) - i * 2, H * (0.12 + shoot * 0.14) - i, 2, 1);
      }

      const tones = [tone("#8cc4ff", "#1b3a9a"), tone("#d6ebff", "#2c50b8"), mixColor(tone("#ffffff", "#4a70d4"), "#ffd9c2", lamps * (1 - night) * 0.8)];
      [[0.05, 0.4, 1.6, 0.05], [0.5, 0.56, 1.2, 0.09], [0.82, 0.32, 1.35, 0.07], [0.3, 0.7, 0.9, 0.13]].forEach(([at, y, s, rate], i) => {
        const span = W + 150;
        cloud(ctx, wrap(at * span - cam * rate - time * (1.6 + i * 0.6), span) - 115, road * y, s, tones);
      });

      // Birds, two frames each.
      if (night < 0.6) for (let i = 0; i < 5; i++) {
        const x = wrap(i * 13 + time * 16 - cam * 0.12, W + 90) - 40;
        const y = H * 0.24 + Math.abs(i - 2) * 6 + Math.sin(time + i) * 3;
        const up = Math.floor(time * 6 + i) % 2;
        rect("#1c2a66", x - 3, y - up, 3, 1);
        rect("#1c2a66", x + 1, y - up, 3, 1);
        rect("#1c2a66", x, y, 1, 1);
      }

      [["#5aa4ee", "#16307f", 0.22, 21, 32], ["#3b82dc", "#0f2468", 0.38, 27, 19]].forEach(([c, d, rate, size, tall], layer) => {
        const shift = Math.round(cam * rate);
        for (let n = Math.floor(shift / size); n <= (shift + W) / size + 1; n++) {
          const h = Math.round(9 + Math.abs(Math.sin(n * 91.7 + layer * 13)) * tall);
          const x = Math.round(n * size - shift);
          rect(mixColor(tone(c, d), "#a9507e", lamps * (1 - night) * 0.35), x, road - h, size - 2, h);
          if (n % 4 === 0) rect(tone(c, d), x + 5, road - h - 6, 1, 6);
          for (let j = 4; j < h - 3; j += 5) for (let i = 3; i < size - 5; i += 5) if ((n * 7 + i + j) % 3) {
            rect(lamps > 0.4 && (n + i * j) % 5 ? "#ffd86a" : tone("#cfe9ff", "#1d3a92"), x + i, road - h + j, 2, 2);
          }
        }
      });

      // Trees that lean with the breeze.
      const near = Math.round(cam * 0.7);
      for (let n = Math.floor(near / 82) - 1; n <= (near + W) / 82 + 1; n++) {
        const x = n * 82 - near + Math.round(Math.sin(n * 7) * 16);
        const sway = Math.round(Math.sin(time * 1.6 + n) * 1.4);
        rect(tone("#5a3a2a", "#1c1236"), x + 9, road - 20, 4, 20);
        [["#12706a", 0, -36, 23, 18], ["#1c9a7c", 2, -39, 18, 15], ["#48c98f", 4, -40, 9, 5]].forEach(([c, i, j, w, h]) => {
          const col = tone(c, "#0a2a5a");
          rect(col, x + i + sway, road + j, w, h);
          rect(col, x + i + 2 + sway, road + j - 2, w - 4, h + 4);
        });
      }

      // From here on, draw at the whole pixel and let CSS move the layer by the remainder.
      ctx = street;
      ctx.clearRect(0, 0, W + 1, H);
      const whole = Math.floor(cam);
      streetRef.current.style.transform = `translate3d(${(whole - cam) * pixel}px,0,0)`;
      cam = whole;

      // Billboards stand on concrete feet in the verge.
      boards.forEach((b) => {
        [b.left + b.width * 0.16, b.left + b.width * 0.84].forEach((wx) => {
          const x = Math.round(wx - cam);
          if (x < -20 || x > W + 20) return;
          const top = b.bottom - 3;
          rect("#1c1236", x - 4, top, 8, road - top + 1);
          rect("#7b5138", x - 3, top, 6, road - top + 1);
          rect("#a8765a", x - 2, top, 1, road - top + 1);
          for (let y = top + 9; y < road - 8; y += 13) rect("#5a3826", x - 3, y, 6, 1);
          rect("#1c1236", x - 9, road - 6, 18, 9);
          rect(tone("#c3cbe0", "#5a6aa0"), x - 8, road - 5, 16, 7);
          rect(tone("#e6ebf7", "#7f90c4"), x - 8, road - 5, 16, 2);
        });
        const mid = b.left + b.width / 2 - cam;
        const y = b.bottom + (road - b.bottom) * 0.42;
        const half = b.width * 0.34;
        if (mid + half > 0 && mid - half < W) {
          rect("#1c1236", mid - half, y - 2, half * 2, 5);
          rect("#7b5138", mid - half, y - 1, half * 2, 3);
        }
      });

      // Street lamps burn until sunrise is over.
      for (let n = Math.floor(cam / 260); n <= (cam + W) / 260 + 1; n++) {
        const x = Math.round(n * 260 + 200 - cam);
        rect("#1c1236", x, road - 74, 3, 76);
        rect("#1c1236", x, road - 74, 14, 3);
        rect(lamps > 0.3 ? "#ffe58a" : "#d6e2ff", x + 9, road - 71, 6, 3);
        if (lamps > 0.3) {
          ctx.globalAlpha = 0.16 * lamps;
          ctx.fillStyle = "#ffe58a";
          for (let j = 0; j < 76; j += 1) ctx.fillRect(x + 12 - Math.round(j * 0.36), road - 68 + j, Math.round(j * 0.72), 1);
          ctx.globalAlpha = 1;
        }
      }

      rect(tone("#23a56f", "#0d4a5e"), 0, road - 2, W + 1, 4);
      for (let n = Math.floor(cam / 8); n <= (cam + W) / 8 + 1; n++) {
        const x = n * 8 - cam;
        rect(tone("#5fdd96", "#1c7a74"), x, road - 4 - (n % 3 === 0 ? 1 : 0), 2, 4);
        if (n % 9 === 0) {
          rect(["#ff6b57", "#ffd23f", "#ffffff"][Math.abs(n) % 3], x + 4, road - 6, 2, 2);
          rect("#1c7a5c", x + 4, road - 4, 1, 2);
        }
      }
      rect(tone("#3c50a6", "#16225e"), 0, road + 2, W + 1, H);
      rect("#ffffff", 0, road + 4, W + 1, 1);
      for (let x = wrap(-cam, 31) - 31; x <= W; x += 31) rect(tone("#2d3f8d", "#0f1948"), x, road + 11 + (Math.round(x + cam) % 3) * 6, 5, 1);
      for (let x = wrap(-cam, 60) - 60; x <= W; x += 60) rect("#ffd23f", x, H - 9, 30, 3);
      return { road };
    };

    const puff = (x, y, color, n, power) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU;
        bits.push({ x, y, vx: Math.cos(a) * power * Math.random(), vy: Math.sin(a) * power * Math.random() - power * 0.4, k: 0, life: 0.5 + Math.random() * 0.6, color: Array.isArray(color) ? color[i % color.length] : color, s: 1 + Math.floor(Math.random() * 3), g: 90 });
      }
    };

    let flying = false;
    let burst = 1;
    let catX = -52;
    const frame = (time, dt) => {
      const r = sectionRef.current.getBoundingClientRect();
      const target = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      const before = p;
      p = first ? target : lerp(p, target, 1 - Math.exp(-dt * 8));
      first = false;
      const v = dt ? (p - before) / dt : 0;
      speed = lerp(speed, clamp(Math.abs(v) * 9), 1 - Math.exp(-dt * 6));
      if (Math.abs(v) > 0.004) flip = v < 0;
      still = Math.abs(v) < 0.006 ? still + dt : 0;
      trackRef.current.style.transform = `translate3d(${-p * LAST * view}px,0,0)`;

      const cam = (p * LAST * view) / pixel;
      const place = view < 900 ? 0.42 : 0.23;
      const at = p * LAST + place;
      const { road } = world(time, cam, p * LAST);
      face = lerp(face, flip ? -1 : 1, 1 - Math.exp(-dt * 14));
      ctx = actors;
      ctx.clearRect(0, 0, W, H);
      const x = Math.round(W * place);
      const ground = road + Math.round((H - road) * 0.48);
      const cheer = smooth(0.965, 1, p);
      // He leaps at each panel edge and lands a few years older.
      const edge = Math.round(at);
      const near = edge >= 1 && edge <= LAST ? (at - edge) / 0.17 : 9;
      const air = Math.abs(near) < 1 ? 1 - near * near : 0;
      const stage = clamp(Math.floor(at), 0, LAST);
      const lift = Math.round(air * H * 0.13);
      // When the visitor stops, so does he: catches his breath, waves, checks the time, scratches his head.
      const idle = still > 0.35 && !air && !cheer ? 1 : 0;
      const act = Math.floor((still - 0.35) / 2.6) % 4;
      const scale = clamp(H / 285, 0.72, 1.1) * (view < 700 ? 0.34 : 0.36);
      phase += dt * (stage ? 9 : 12) * (0.85 + speed);

      if (air && !flying) puff(x, ground, "#dfe9ff", 10, 50);
      if (!air && flying) {
        puff(x, ground, "#dfe9ff", 16, 80);
        burst = 0;
      }
      flying = air > 0;
      if (dt && !idle && !air && !cheer && Math.random() < dt * (7 + speed * 26)) bits.push({ x: x - (flip ? -8 : 8), y: ground, vx: (flip ? 1 : -1) * (24 + speed * 90), vy: -14, k: 0, life: 0.5, color: "#dfe9ff", s: 2 + Math.floor(Math.random() * 2), g: 0 });
      // Leaves blow past; now and then a page escapes his bag.
      if (dt && Math.random() < dt * 1.6) bits.push({ x: W + 5, y: road * (0.35 + Math.random() * 0.6), vx: -34 - Math.random() * 40, vy: 5, k: 0, life: 7, color: ["#48c98f", "#ffd23f", "#ff9d3c"][Math.floor(Math.random() * 3)], s: 2, g: 0, leaf: true });
      if (dt && speed > 0.4 && stage < 3 && Math.random() < dt * 1.4) bits.push({ x: x - 12, y: ground - 34, vx: flip ? 60 : -60, vy: -30, k: 0, life: 2, color: "#ffffff", s: 4, g: 18, leaf: true });

      rect("#141f55", x - 15 + air * 7, ground, 30 - air * 14, 2);
      rect("#141f55", x - 11 + air * 5, ground + 2, 22 - air * 10, 1);

      if (cheer) {
        ctx = street; // Behind the cards, so they stay readable.
        // Sunbeams that fade out before they end.
        const beam = (rgb) => {
          const g = ctx.createRadialGradient(x, ground - 44, 10, x, ground - 44, 150);
          g.addColorStop(0, `rgba(${rgb},.75)`);
          g.addColorStop(1, `rgba(${rgb},0)`);
          return g;
        };
        const beams = [beam("255,255,255"), beam("255,216,74")];
        ctx.globalAlpha = cheer;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU + time * 0.25;
          ctx.fillStyle = beams[i % 2];
          ctx.beginPath();
          ctx.moveTo(x, ground - 44);
          ctx.lineTo(x + Math.cos(a - 0.12) * 150, ground - 44 + Math.sin(a - 0.12) * 150);
          ctx.lineTo(x + Math.cos(a + 0.12) * 150, ground - 44 + Math.sin(a + 0.12) * 150);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx = actors;
      }

      const side = flip ? 1 : -1;
      if (speed > 0.15) for (let i = 0; i < 9; i++) {
        const len = Math.round((16 + ((i * 17) % 34)) * speed);
        rect(i % 3 ? "#ffffff" : "#7fe3ff", x + side * (38 + ((i * 13 + time * 260) % 54)) - (side < 0 ? len : 0), ground - lift - 8 - i * 10, len, 1);
      }

      // The cat trails a little behind and spins on the spot whenever he stops.
      const catSize = [0.9, 1.05, 1.2, 1.25][stage];
      const hop = cheer ? Math.abs(Math.sin(time * 5)) * 8 : 0;
      catX = lerp(catX, side * (idle || cheer ? 40 : 52), 1 - Math.exp(-dt * 7));
      cat(ctx, x + catX, ground - Math.round(lift * 0.7 + hop), catSize, time, dt, { moving: !idle && !cheer, face: flip ? -1 : 1, party: cheer > 0 });

      const pose = { stage, t: time, phase, air, cheer, idle, act, wind: 0.4 + speed * 0.6, power: stage === 3 && cheer > 0.4, mem };
      stamp(ctx, x, ground - lift, scale, face, (c) => {
        if (air) c.rotate(clamp(near, -1, 1) * 0.16);
        drawHero(c, pose);
      });
      const smoke = clamp((near + 0.55) / 1.1);
      if (smoke > 0 && smoke < 1) poof(ctx, x, ground - lift, scale, 1, (c) => {
        c.translate(0, -120);
        drawPoof(c, smoke, 150);
      });

      // Level-up ring and stars on landing.
      burst = Math.min(1, burst + dt * 1.5);
      if (burst < 1) for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        const d = 16 + (1 - (1 - burst) ** 3) * 78;
        const s = Math.ceil((1 - burst) * (i % 5 ? 3 : 7));
        rect(["#ffd23f", "#ffffff", "#7fe3ff"][i % 3], x + Math.cos(a) * d, ground - 42 + Math.sin(a) * d * 0.7, s, s);
      }

      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.k += dt / b.life;
        b.vy += b.g * dt;
        b.x += b.vx * dt - (b.leaf ? ((p - before) * LAST * view) / pixel * 0.8 : 0);
        b.y += (b.vy + (b.leaf ? Math.sin(time * 5 + i) * 16 : 0)) * dt;
        if (b.k >= 1 || bits.length > 160) bits.splice(i, 1);
        else {
          ctx = b.leaf ? street : actors;
          const s = b.leaf ? b.s : Math.ceil(b.s * (1 - b.k));
          rect(b.color, b.x, b.y, s, b.leaf && Math.floor(time * 7 + i) % 2 ? Math.ceil(s / 2) : s);
        }
      }

      ctx = street;
      if (cheer) for (let f = 0; f < 4; f++) {
        const local = (time * 0.55 + f * 0.25) % 1;
        const seed = Math.floor(time * 0.55 + f * 0.25) + f * 7;
        const fx = W * (0.08 + Math.abs(Math.sin(seed * 12.9)) * 0.84);
        const fy = H * (0.1 + Math.abs(Math.sin(seed * 4.1)) * 0.24);
        if (local < 0.25) rect("#fff2b8", fx, lerp(road, fy, local * 4), 1, 5);
        else for (let i = 0; i < 34; i++) {
          const k = (local - 0.25) / 0.75;
          const a = (i / 34) * TAU;
          const d = (1 - (1 - k) ** 3) * (i % 2 ? 40 : 27);
          ctx.globalAlpha = (1 - k) * cheer;
          rect(["#ff4f5e", "#ffd23f", "#ffffff", "#ff7ac0"][(seed + (i % 2)) % 4], fx + Math.cos(a) * d, fy + Math.sin(a) * d + k * k * 14, 2, 2);
        }
        ctx.globalAlpha = 1;
      }

      if (cheer) for (let i = 0; i < 60; i++) {
        const life = (time * 0.3 + i / 60) % 1;
        rect(["#ffd23f", "#ff6b57", "#ffffff", "#7fe3ff"][i % 4], x + Math.sin(i * 12.9) * W * 0.24 + Math.sin(time * 3 + i) * 4, life * ground * cheer, 3, 1 + (Math.floor(time * 8 + i) % 3));
      }
    };

    return runScene(skyRef.current, {
      maxDpr: 1 / pixel,
      resize: (w, h, d) => {
        view = w;
        W = Math.round(w * d);
        H = Math.round(h * d);
        actorRef.current.width = W;
        streetRef.current.width = W + 1;
        actorRef.current.height = streetRef.current.height = H;
        const base = trackRef.current.getBoundingClientRect();
        boards = [...trackRef.current.querySelectorAll(".print")].map((el) => {
          const b = el.getBoundingClientRect();
          return { left: (b.left - base.left) * d, width: b.width * d, bottom: (b.bottom - base.top) * d };
        });
      },
      frame,
    });
  }, []);

  return (
    <section ref={sectionRef} id="education" className="journey">
      <div className="journey-view">
        <canvas ref={skyRef} className="fill pixels" aria-hidden="true" />
        <canvas ref={streetRef} className="fill pixels street" aria-hidden="true" />
        <h2 className="sr-only">Education</h2>
        <div ref={trackRef} className="track-row">
          {journey.map((s) => (
            <article key={s.title} className="scene">
              <div className="caption">
                <h3>{s.title}</h3>
                <p className="when">{s.when}</p>
                <p>{s.text}</p>
              </div>
              <div className={s.photo ? "print" : "print print-empty"}>
                {s.photo ? <Image {...s.photo} alt={s.photo.alt} loading="eager" sizes="(max-width: 900px) 92vw, 760px" /> : <span>Your team photo goes here</span>}
              </div>
            </article>
          ))}
        </div>
        <canvas ref={actorRef} className="fill pixels actors" aria-hidden="true" />
      </div>
    </section>
  );
};

export default Education;
