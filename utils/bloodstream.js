// Red and white blood cells modelled and lit in WebGL2, so they stay sharp at any screen size.

import { runScene } from "@/utils/canvas";

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 grid;   // angle around, angle from pole
layout(location=1) in vec4 seat;   // start x, y, depth, size
layout(location=2) in vec4 spin;   // axis, speed
uniform float t, asp, fov, white;
out vec3 vN, vP, vO; out float vDepth;
float hash(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
vec3 surface(float a, float s){
  float r = sin(s);
  if (white > .5) {
    vec3 n = vec3(r * cos(a), r * sin(a), cos(s));
    float folds = pow(1. - abs(noise(n * 7. + 20.) * 2. - 1.), 2.);
    return n * (.9 + folds * .13 + noise(n * 15. + 9.) * .07 + noise(n * 2. + 5.) * .06);
  }
  // Measured profile of a healthy red cell (Evans and Fung).
  float q = r * r;
  float h = cos(s) * (.1036 + 1.0013 * q - .5614 * q * q);
  float bend = sin(a * 2. + seat.x * 40.) * .05 * q + sin(a + seat.y * 30.) * .06 * q;
  return vec3(r * cos(a), r * sin(a), h + bend);
}
mat3 around(vec3 k, float a){
  float c = cos(a), s = sin(a); vec3 m = k * (1. - c);
  return mat3(m.x*k.x+c, m.x*k.y+s*k.z, m.x*k.z-s*k.y, m.y*k.x-s*k.z, m.y*k.y+c, m.y*k.z+s*k.x, m.z*k.x+s*k.y, m.z*k.y-s*k.x, m.z*k.z+c);
}
void main(){
  float a = grid.x, s = clamp(grid.y, .012, 3.1296), e = .012;
  vec3 p = surface(a, s);
  vec3 n = normalize(cross(surface(a, s + e) - surface(a, s - e), surface(a + e, s) - surface(a - e, s)));
  mat3 m = around(normalize(spin.xyz), t * spin.w + seat.x * 60.);
  float d = seat.z;
  // Everything flows left to right; near cells pass faster than far ones.
  float x = fract(seat.x + t * .0042 * (1.6 + spin.w * 2.)) * 2. - 1.;
  float room = d * fov;
  vec3 at = vec3(x * (room * asp + seat.w * 1.6), seat.y * room * 1.12 + sin(t * .35 + seat.x * 50.) * .22, -d);
  vec3 w = m * p * seat.w + at;
  vN = m * n; vP = w; vO = p; vDepth = d;
  gl_Position = vec4(w.x / (fov * asp), w.y / fov, (-w.z * 61. - 120.) / 59., -w.z);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vN, vP, vO; in float vDepth; uniform float white; out vec4 color;
float hash(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
void main(){
  vec3 v = normalize(-vP);
  vec3 n = normalize(vN);
  if (dot(n, v) < 0.) n = -n;
  // Fine membrane grain, fading with distance so it never shimmers.
  float near = 1. - smoothstep(9., 20., vDepth);
  vec3 g = vec3(noise(vO * 34.), noise(vO * 34. + 40.), noise(vO * 34. + 80.)) - .5;
  n = normalize(n + g * .2 * near);
  vec3 key = normalize(vec3(.55, .8, .5));
  float wrap = max(0., (dot(n, key) + .35) / 1.35);
  float rim = pow(1. - max(0., dot(n, v)), 2.6);
  float spec = pow(max(0., dot(reflect(-key, n), v)), 26.);
  vec3 deep = mix(vec3(.085, .0, .018), vec3(.05, .08, .26), white);
  vec3 lit = mix(vec3(.80, .035, .045), vec3(.62, .72, .95), white);
  vec3 c = mix(deep, lit, wrap * wrap * .55 + wrap * .45);
  c += mix(vec3(1., .22, .12), vec3(.55, .7, 1.), white) * rim * (.26 + wrap * .55);
  c += vec3(1., .82, .74) * spec * .3;
  c += vec3(.03, .06, .34) * max(0., -n.y) * .55;
  c = mix(c, vec3(.075, .006, .045), smoothstep(9., 34., vDepth) * .93);
  color = vec4(pow(c, vec3(.4545)), 1.);
}`;

const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function startBloodstream(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl) return () => {};
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, src]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  const u = Object.fromEntries(["t", "asp", "fov", "white"].map((k) => [k, gl.getUniformLocation(program, k)]));

  const mesh = (around, down, seats) => {
    const grid = [];
    const index = [];
    for (let j = 0; j <= down; j++) for (let i = 0; i <= around; i++) grid.push((i / around) * Math.PI * 2, (j / down) * Math.PI);
    for (let j = 0; j < down; j++) for (let i = 0; i < around; i++) {
      const a = j * (around + 1) + i;
      index.push(a, a + 1, a + around + 1, a + 1, a + around + 2, a + around + 1);
    }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const fill = (target, data) => {
      gl.bindBuffer(target, gl.createBuffer());
      gl.bufferData(target, data, gl.STATIC_DRAW);
    };
    fill(gl.ARRAY_BUFFER, new Float32Array(grid));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    fill(gl.ARRAY_BUFFER, new Float32Array(seats));
    [1, 2].forEach((k) => {
      gl.enableVertexAttribArray(k);
      gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, (k - 1) * 16);
      gl.vertexAttribDivisor(k, 1);
    });
    fill(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index));
    gl.bindVertexArray(null);
    return { vao, count: index.length, copies: seats.length / 8 };
  };

  const rnd = random(77);
  const red = [];
  for (let i = 0; i < 64; i++) {
    const depth = i < 9 ? 6.5 + i * 0.42 : 10 + ((i - 9) / 55) * 22;
    red.push((i * 0.618) % 1, rnd() * 2 - 1, depth, 0.95 + rnd() * 0.15, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, 0.07 + rnd() * 0.16);
  }
  const pale = [0.62, 0.34, 8.6, 1.3, 0.3, 1, 0.2, 0.06, 0.2, 0.55, 15, 1.35, 1, 0.3, 0.1, 0.08];
  const reds = mesh(56, 36, red);
  const whites = mesh(150, 100, pale);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.31, 0.1, 0.245, 1);

  const stop = runScene(canvas, {
    maxDpr: 2,
    resize: () => gl.viewport(0, 0, canvas.width, canvas.height),
    frame: (t) => {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform1f(u.t, t + 20);
      gl.uniform1f(u.asp, canvas.width / canvas.height);
      gl.uniform1f(u.fov, 0.42);
      [[reds, 0], [whites, 1]].forEach(([m, white]) => {
        gl.uniform1f(u.white, white);
        gl.bindVertexArray(m.vao);
        gl.drawElementsInstanced(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0, m.copies);
      });
      gl.bindVertexArray(null);
    },
  });
  return () => {
    stop();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
