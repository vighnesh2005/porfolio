"use client";
import React, { useEffect, useRef, useState } from "react";
import { Github, Linkedin } from "lucide-react";
import { runScene, prefersReducedMotion, smooth } from "@/utils/canvas";
import { links } from "@/utils/skills";
import { markHeroReady } from "@/components/Loader";

// The first entry is the name, so it is what people read before anything moves.
const WORDS = [
  ["VIGHNESH", "PRASAD"],
  ["BUILDS", "THE WEB"],
  ["TRAINS", "MODELS"],
  ["STUDIES", "THE BRAIN"],
];
const HOLD = 3.6;
const MORPH = 1.9;

const SKY_VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// Layered sine warping: silky moving light without costly noise octaves.
const SKY_FRAG = `precision highp float;
uniform vec2 res; uniform float t; uniform vec2 mouse;
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec2 q = (gl_FragCoord.xy * 2. - res) / max(res.x, res.y) * 1.7;
  q += (mouse - .5) * .25;
  for (float i = 1.; i < 5.; i++) {
    q.x += .55 / i * sin(i * 1.7 * q.y + t * .22 + i * 1.3);
    q.y += .45 / i * cos(i * 1.4 * q.x - t * .18 + i * 2.1);
  }
  float a = .5 + .5 * sin(q.x * 1.6 + q.y * 1.1);
  float b = .5 + .5 * sin(q.y * 2.4 - q.x);
  vec3 c = mix(vec3(.02, .09, .52), vec3(.07, .26, .96), a);
  c = mix(c, vec3(.10, .52, 1.), b * b * .55);
  float ridge = pow(1. - abs(sin(q.x * 1.6 + q.y * 1.9)), 9.);
  c += ridge * vec3(.10, .42, .55) * .55;
  // Settle into the colour the next section starts with.
  c = mix(vec3(.082, .275, .910), c, smoothstep(0., .34, uv.y));
  gl_FragColor = vec4(c, 1.);
}`;

const DOT_VERT = `attribute vec2 from; attribute vec2 to; attribute vec3 rnd;
uniform vec2 res; uniform float t, mixv, size, away; uniform vec2 mouse;
varying vec3 col; varying float alpha;
void main(){
  // Each dot leaves at its own moment, so words pour into each other.
  float m = clamp(mixv * 1.6 - rnd.x * .6, 0., 1.);
  m = m * m * m * (m * (m * 6. - 15.) + 10.);
  float fly = sin(m * 3.14159);
  vec2 pos = mix(from, to, m);
  float ang = rnd.y * 6.2831 + t * .4;
  pos += vec2(cos(ang), sin(ang)) * fly * (40. + rnd.z * 190.) * res.x / 1300.;
  pos.y += sin(pos.x * .012 + t * 1.3) * 2.2;
  vec2 d = pos - mouse;
  float push = exp(-dot(d, d) / 9000.);
  pos += normalize(d + .001) * push * (34. + rnd.z * 60.);
  // Scrolling lifts the words apart.
  pos += (vec2(cos(ang), sin(ang) - 1.2)) * away * away * (120. + rnd.x * 560.);
  float hot = clamp(fly * 1.2 + push * 1.3 + away, 0., 1.);
  vec3 spark = rnd.z < .34 ? vec3(1., .82, .22) : rnd.z < .62 ? vec3(1., .47, .38) : vec3(.45, .90, 1.);
  col = mix(vec3(1.), spark, hot);
  alpha = 1. - away;
  gl_Position = vec4(pos.x / res.x * 2. - 1., 1. - pos.y / res.y * 2., 0., 1.);
  gl_PointSize = size * (1. + hot * rnd.y * .9);
}`;

const DOT_FRAG = `precision mediump float; varying vec3 col; varying float alpha;
void main(){
  float d = length(gl_PointCoord - .5);
  gl_FragColor = vec4(col, 1.) * smoothstep(.5, .38, d) * alpha;
}`;

const program = (gl, vert, frag) => {
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]].forEach(([type, src]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(prog, shader);
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  return prog;
};

// Picks evenly shuffled points inside the lettering of a two-line phrase.
const samplePhrase = (lines, w, h, count, font) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  const box = { w: Math.min(w * 0.9, 1240), h: h * 0.5, y: h * (w < 700 ? 0.41 : 0.45) };
  ctx.font = `800 100px ${font}`;
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const px = Math.min((box.w / widest) * 100, box.h / 1.9);
  ctx.font = `800 ${px}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((l, i) => ctx.fillText(l, w / 2, box.y + (i - 0.5) * px * 0.98));
  const data = ctx.getImageData(0, 0, w, h).data;
  const hits = [];
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) hits.push((i - 3) / 4);
  const out = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const k = hits[Math.floor(((i + Math.random()) / count) * hits.length)] ?? 0;
    out[i * 2] = (k % w) + Math.random();
    out[i * 2 + 1] = Math.floor(k / w) + Math.random();
  }
  // Shuffle so dots do not travel in scanline order.
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    for (let a = 0; a < 2; a++) {
      const v = out[i * 2 + a];
      out[i * 2 + a] = out[j * 2 + a];
      out[j * 2 + a] = v;
    }
  }
  return { points: out, area: hits.length };
};

const Hero = () => {
  const canvasRef = useRef(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) {
      markHeroReady();
      return;
    }

    let stop = () => {};
    let cancelled = false;
    const mouse = { x: -9999, y: -9999, u: 0.5, v: 0.5 };
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.u += (mouse.x / r.width - mouse.u) * 0.08;
      mouse.v += (1 - mouse.y / r.height - mouse.v) * 0.08;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };

    const init = async () => {
      const font = getComputedStyle(document.documentElement).getPropertyValue("--font-hero").trim() || "sans-serif";
      await document.fonts.load(`800 100px ${font}`, "VIGHNESH").catch(() => {});
      if (cancelled) return;

      const still = prefersReducedMotion();
      const sky = program(gl, SKY_VERT, SKY_FRAG);
      const dots = program(gl, DOT_VERT, DOT_FRAG);
      const u = (p, n) => gl.getUniformLocation(p, n);
      const skyU = { res: u(sky, "res"), t: u(sky, "t"), mouse: u(sky, "mouse") };
      const dotU = Object.fromEntries(
        ["res", "t", "mixv", "size", "away", "mouse"].map((n) => [n, u(dots, n)])
      );
      const quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

      const count = window.innerWidth < 700 ? 14000 : 34000;
      const rnd = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, rnd);
      gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: count * 3 }, Math.random), gl.STATIC_DRAW);

      let W = 1;
      let H = 1;
      let dpr = 1;
      let phrases = [];
      const attr = (prog, name, buffer, n) => {
        const loc = gl.getAttribLocation(prog, name);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0);
      };

      stop = runScene(canvas, {
        maxDpr: 1.5,
        resize: (w, h, d) => {
          W = w;
          H = h;
          dpr = d;
          phrases.forEach((p) => gl.deleteBuffer(p.buffer));
          phrases = WORDS.map((lines) => {
            const { points, area } = samplePhrase(lines, Math.round(w), Math.round(h), count, font);
            const buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
            return { buffer, size: Math.max(1.5, Math.sqrt(area / count) * 2.5) };
          });
        },
        frame: (time) => {
          const cycle = HOLD + MORPH;
          const step = Math.floor(time / cycle);
          const from = phrases[step % phrases.length];
          const to = phrases[(step + 1) % phrases.length];
          const m = still ? 0 : Math.max(0, (time % cycle) - HOLD) / MORPH;
          const away = still ? 0 : smooth(0.12, 0.8, window.scrollY / H);

          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.disable(gl.BLEND);
          gl.useProgram(sky);
          // The dot buffers may have just been replaced by a resize.
          for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i);
          attr(sky, "p", quad, 2);
          gl.uniform2f(skyU.res, canvas.width, canvas.height);
          gl.uniform1f(skyU.t, time);
          gl.uniform2f(skyU.mouse, mouse.u, mouse.v);
          gl.drawArrays(gl.TRIANGLES, 0, 3);

          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.useProgram(dots);
          attr(dots, "from", from.buffer, 2);
          attr(dots, "to", to.buffer, 2);
          attr(dots, "rnd", rnd, 3);
          gl.uniform2f(dotU.res, W, H);
          gl.uniform1f(dotU.t, still ? 0 : time);
          gl.uniform1f(dotU.mixv, m);
          gl.uniform1f(dotU.size, (from.size + (to.size - from.size) * m) * dpr);
          gl.uniform1f(dotU.away, away);
          gl.uniform2f(dotU.mouse, still ? -9999 : mouse.x, still ? -9999 : mouse.y);
          gl.drawArrays(gl.POINTS, 0, count);
        },
      });
      setDrawn(true);
      markHeroReady();
    };

    init().catch((e) => {
      console.error("Hero animation unavailable:", e);
      markHeroReady();
    });
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelled = true;
      stop();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section id="home" className="hero">
      <canvas ref={canvasRef} className="fill" aria-hidden="true" />
      <h1 className={drawn ? "hero-name sr-only" : "hero-name"}>Vighnesh Prasad</h1>
      <div className="hero-foot wrap">
        <p>
          Computer science undergraduate building fast backends, AI that answers from evidence, and models that predict
          which drugs reach the brain.
        </p>
        <div className="row">
          <a href="#projects" className="btn btn-sun">See my work</a>
          <a href="#contact" className="btn btn-line">Get in touch</a>
          <a href={links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="icon-btn">
            <Github size={22} />
          </a>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="icon-btn">
            <Linkedin size={22} />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
