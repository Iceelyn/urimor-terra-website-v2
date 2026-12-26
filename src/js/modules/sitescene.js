import { gsap, reduced } from './motion.js';

/**
 * The site scene: one piece of ground, drawn in particles and wire.
 *
 * Two references meet here. From the earlier Urimor site: a single cloud of
 * particles that IS the illustration, and re-forms from one state of the
 * land into the next. From Orano's innovation slider: white wireframe
 * ground running to a horizon, one thing on it in the brand colour, dust on
 * the wind, and red/cyan fringing that opens up as the camera moves.
 *
 * It plays through once when the page opens, from pit to working site, and
 * then stays there with only the wind and the turbines moving. On the
 * homepage (data-site-scene="running") it is the working site throughout.
 *
 * The pit is not an invented shape. It is the design system's own section
 * (site-life-on-black.svg) turned about its centre: half-widths of 68, 40
 * and 14 units, three steps of 16, at 1 unit = 0.125 here.
 *
 *   0 closed     the stepped pit
 *   1 surveyed   a line of five markers sweeps it, lighting what it measures
 *   2 designed   panel outlines set out on the benches
 *   3 built      the same panels, glazed and on posts
 *   4 running    filled to grade; panels, turbines, growth, power leaving
 *
 * Raw WebGL: two small programs, no library.
 */

const R = [8.5, 5, 1.75];        // rim, second step, floor
const STEP = 2;
const SCAN_TOP = 3.2;
const TAU = Math.PI * 2;

const COMMON = `
precision highp float;
uniform mat4 uView;
uniform mat4 uProj;
uniform float uTime, uStage, uIntro, uScan, uSurvey, uDist, uShift;

float ease(float t) { t = clamp(t, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }

/* Everything thins out toward the horizon. */
float haze(float depth) { return 1.0 - smoothstep(uDist + 4.0, uDist + 46.0, depth); }

/* How strongly the survey line is lighting a place on the ground. */
float scanned(float z) { float d = z - uScan; return uSurvey * exp(-d * d * 1.6); }

const vec3 WHITE = vec3(1.0);
const vec3 BLUE = vec3(0.10, 0.40, 1.0);
`;

const POINT_VERT = COMMON + `
attribute vec4 aS0, aS1, aS2, aS3, aS4;   /* xyz, tone: + white, - blue */
attribute vec4 aRand;                     /* three randoms, beam position */
attribute float aRole;                    /* 0 ground, 1 worker, 2 air */
uniform float uSize;
varying vec4 vCol;

vec3 tint(float t) { return t < 0.0 ? BLUE * -t : WHITE * t; }

float ground(vec2 p) {
  float r = length(p);
  return r < 1.75 ? -6.0 : r < 5.0 ? -4.0 : r < 8.5 ? -2.0 : 0.0;
}

void main() {
  vec3 p; vec3 col; float lift = 0.0;

  if (aRole > 1.5) {
    /* Air: Orano's wind. Each point has its own speed and wraps. */
    p = aS0.xyz;
    p.x = mod(p.x + uTime * (0.35 + 0.5 * aRand.x), 60.0) - 30.0;
    p.y += sin(p.x) * 0.3 + sin(p.x * 0.357) * 0.3;
    col = tint(aS0.w);
  } else {
    vec3 s1 = aS1.xyz;
    if (aRole > 0.5) {
      s1.z += uScan;
      s1.y = mix(${SCAN_TOP.toFixed(1)}, ground(s1.xz), aRand.w);
    }
    /* Each point leaves in its own time, so a change of state passes
       through the cloud rather than switching. */
    float d = aRand.x * 0.45;
    float a = ease((uStage - d) / 0.55);
    float b = ease((uStage - 1.0 - d) / 0.55);
    float c = ease((uStage - 2.0 - d) / 0.55);
    float e = ease((uStage - 3.0 - d) / 0.55);
    p = mix(mix(mix(mix(aS0.xyz, s1, a), aS2.xyz, b), aS3.xyz, c), aS4.xyz, e);
    col = mix(mix(mix(mix(tint(aS0.w), tint(aS1.w), a), tint(aS2.w), b), tint(aS3.w), c), tint(aS4.w), e);

    lift = sin(a * 3.14159) + sin(b * 3.14159) + sin(c * 3.14159) + sin(e * 3.14159);
    float moves = aRole > 0.5 ? 1.0 : 0.12;
    p.y += lift * moves * (0.5 + aRand.y * 1.8);
    p.x += lift * moves * (aRand.z - 0.5) * 2.4;

    p.x += sin(uTime * 0.5 + aRand.x * 22.0) * 0.025;
    p.y += sin(uTime * 0.7 + aRand.z * 26.0) * 0.025;

    if (aRole < 0.5) {
      float s = scanned(p.z);
      col = mix(col, BLUE * 1.5 + 0.25, s * 0.9);
    }
  }

  /* The opening: the cloud gathers out of the air into the pit. */
  float g = ease((uIntro - aRand.y * 0.5) / 0.5);
  p = mix(p + vec3((aRand.z - 0.5) * 26.0, 3.0 + aRand.x * 11.0, (aRand.y - 0.5) * 18.0), p, g);

  vec4 mv = uView * vec4(p, 1.0);
  gl_Position = uProj * mv;
  float depth = -mv.z;
  gl_PointSize = clamp(uSize * (0.6 + aRand.y * 0.9) * uDist / max(depth, 1.0), 1.0, uSize * 2.6);
  vCol = vec4(col, haze(depth) * (0.25 + 0.75 * g));
}`;

const POINT_FRAG = `
precision mediump float;
varying vec4 vCol;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float m = smoothstep(0.25, 0.04, dot(q, q));
  gl_FragColor = vec4(vCol.rgb, vCol.a * m);
}`;

const WIRE_VERT = COMMON + `
attribute vec3 aPos;
attribute vec4 aLife;   /* first stage, last stage, delay, alpha (- is blue) */
attribute vec4 aMove;   /* rise at the last stage, spin, pivot x, pivot y */
attribute float aFlow;  /* > 0: distance along the line out, for the pulse */
varying vec4 vCol;

void main() {
  vec3 p = aPos;
  float last = ease((uStage - 3.0) / 0.8);
  p.y += aMove.x * last;

  if (aMove.y > 0.5 && aMove.y < 1.5) {            /* turbine blades */
    float t = uTime * 0.9 + aMove.z;
    vec2 q = p.xy - aMove.zw;
    p.xy = aMove.zw + vec2(q.x * cos(t) - q.y * sin(t), q.x * sin(t) + q.y * cos(t));
  } else if (aMove.y > 1.5) {                      /* the survey line */
    p.z += uScan;
  }

  float d = aLife.z * 0.45;
  float on = aLife.x < 0.5 ? ease((uIntro - 0.35 - d) / 0.5) : ease((uStage - aLife.x + 1.0 - d) / 0.55);
  float off = 1.0 - ease((uStage - aLife.y) / 0.6);

  vec4 mv = uView * vec4(p, 1.0);
  gl_Position = uProj * mv;
  /* Orano's fringe: nothing at the subject, widening to the right. */
  float nx = gl_Position.x / gl_Position.w;
  gl_Position.x += uShift * (0.25 + smoothstep(-0.1, 1.0, nx)) * gl_Position.w;

  vec3 col = aLife.w < 0.0 ? BLUE : WHITE;
  float al = abs(aLife.w);
  if (aLife.w > 0.0) {
    float s = scanned(p.z) * step(aMove.y, 0.5);
    col = mix(col, BLUE * 1.4, s);
    al += s * 0.35;
  }
  /* Power leaving the site, once it is running. */
  if (aFlow > 0.0) {
    float w = fract(aFlow * 0.045 - uTime * 0.22);
    float pulse = smoothstep(0.86, 1.0, w) * last;
    col = mix(col, BLUE * 1.5, max(pulse, last * 0.5));
    al += pulse * 0.9;
  }
  vCol = vec4(col, al * on * off * haze(-mv.z));
}`;

const WIRE_FRAG = `
precision mediump float;
varying vec4 vCol;
void main() { gl_FragColor = vCol; }`;

/* ——— Geometry ———————————————————————————————————————— */

const rnd = Math.random;

/* The steppe around the pit: level near the rim, low hills behind. */
function steppe(x, z) {
  const r = Math.hypot(x, z);
  const k = Math.min(1, Math.max(0, (r - 11) / 20));
  const back = Math.min(1, Math.max(0.12, (6 - z) / 26));
  const n = Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17) + 0.55 * Math.sin(x * 0.47 - z * 0.31)
    + 0.25 * Math.sin(x * 0.93 + z * 0.71);
  return k * k * back * (n * 1.5 + 1.5);
}

function pit(x, z) {
  const r = Math.hypot(x, z);
  return r < R[2] ? -3 * STEP : r < R[1] ? -2 * STEP : r < R[0] ? -STEP : steppe(x, z);
}

/* Panel tables on a plain grid, all facing one way. A cell belongs to a
   bench only if the whole table stands on it; every cell is used once the
   pit has been filled. */
const PW = 1.5, PD = 1.0, TILT = 0.55;
function panelGrid() {
  const out = [];
  const dy = (PD / 2) * Math.sin(TILT), dz = (PD / 2) * Math.cos(TILT);
  for (let zi = -5; zi <= 5; zi++) {
    for (let xi = -5; xi <= 5; xi++) {
      const x = xi * 1.68, z = zi * 1.5;
      const rs = [];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) rs.push(Math.hypot(x + (sx * PW) / 2, z + sz * dz));
      const lo = Math.min(...rs), hi = Math.max(...rs);
      if (hi > R[0] - 0.1) continue;
      let base = 0, bench = false;
      if (lo > R[1] + 0.05) { base = -STEP; bench = true; }
      else if (hi < R[1] - 0.05 && lo > R[2] + 0.05) { base = -2 * STEP; bench = true; }
      out.push({ x, z, base, bench, dy, dz, d: Math.min(1, (z + 8) / 16) });
    }
  }
  return out;
}

/* A point on a table: u across, v up the slope, both -1..1. */
const onPanel = (p, u, v, base) => [p.x + (u * PW) / 2, base + 0.72 + v * p.dy, p.z - v * p.dz];

const TURBINES = [[14, -25, 9.5], [1.5, -11, 9.5], [9, -15, 10.5]];

function buildPoints(n, air) {
  const total = n + air;
  const s = [0, 1, 2, 3, 4].map(() => new Float32Array(total * 4));
  const rand = new Float32Array(total * 4);
  const role = new Float32Array(total);
  const put = (k, i, x, y, z, t) => { const a = s[k], j = i * 4; a[j] = x; a[j + 1] = y; a[j + 2] = z; a[j + 3] = t; };
  const cells = panelGrid();
  const bench = cells.filter((c) => c.bench);

  for (let i = 0; i < total; i++) {
    rand.set([rnd(), rnd(), rnd(), 0], i * 4);

    if (i >= n) {
      role[i] = 2;
      put(0, i, rnd() * 60, rnd() * 15 - 1, rnd() * 44 - 30, 0.55);
      continue;
    }

    const f = i / n;
    if (f < 0.62) {
      /* Ground. Extra weight goes on the step edges and walls, because
         those are the lines that make it read as a mine. */
      const a = rnd() * TAU;
      let x, y, z, tone, inside = true;
      const kind = rnd();
      if (kind < 0.24) {
        const k = Math.floor(rnd() * 3), top = rnd() < 0.6;
        const r = R[k] + (rnd() - 0.5) * 0.07;
        x = Math.cos(a) * r; z = Math.sin(a) * r; y = -STEP * (top ? k : k + 1); tone = 0.95;
      } else if (kind < 0.46) {
        const k = rnd() < 0.5 ? 0 : rnd() < 0.75 ? 1 : 2;
        x = Math.cos(a) * R[k]; z = Math.sin(a) * R[k]; y = -STEP * (k + rnd()); tone = 0.5;
      } else if (kind < 0.72) {
        const r = R[0] * Math.sqrt(rnd());
        x = Math.cos(a) * r; z = Math.sin(a) * r; y = pit(x, z); tone = 0.42;
      } else {
        const r = R[0] + Math.pow(rnd(), 1.7) * 26;
        x = Math.cos(a) * r; z = Math.sin(a) * r; y = steppe(x, z); tone = 0.4; inside = false;
      }
      for (let k = 0; k < 4; k++) put(k, i, x, y, z, tone);
      /* Filled to grade: the pit's points become the new surface. */
      if (inside) {
        const r = R[0] * Math.sqrt(rnd());
        put(4, i, Math.cos(a) * r, 0.03 + rnd() * 0.05, Math.sin(a) * r, 0.34);
      } else put(4, i, x, y, z, tone);
      continue;
    }

    /* Workers: the points that become whatever is being put on the land. */
    role[i] = 1;
    const a = rnd() * TAU, r0 = R[0] * 1.25 * Math.sqrt(rnd());
    const gx = Math.cos(a) * r0, gz = Math.sin(a) * r0;
    put(0, i, gx, pit(gx, gz) + Math.pow(rnd(), 5) * 1.4, gz, 0.4);

    /* 1: five dashed beams dropped from the survey line */
    const col = Math.floor(rnd() * 5) - 2;
    put(1, i, col * 3.3 + (rnd() - 0.5) * 0.16, 0, (rnd() - 0.5) * 0.16, -0.4);
    rand[i * 4 + 3] = (Math.floor(rnd() * 11) + rnd() * 0.5) / 11;

    /* 2: panel outlines */
    const p = bench[Math.floor(rnd() * bench.length)];
    const e = rnd() * 2 - 1, side = rnd() < 0.5 ? -1 : 1;
    const o = rnd() < 0.6 ? onPanel(p, e, side, p.base) : onPanel(p, side, e, p.base);
    put(2, i, o[0], o[1], o[2], -0.8);

    /* 3: panel faces, on a cell grid */
    const u = (Math.floor(rnd() * 12) + 0.5) / 6 - 1, v = (Math.floor(rnd() * 8) + 0.5) / 4 - 1;
    const q = onPanel(p, u, v, p.base);
    put(3, i, q[0], q[1], q[2], -0.85);

    /* 4: more panels, three towers, and growth */
    const w = rnd();
    if (w < 0.62) {
      const c = cells[Math.floor(rnd() * cells.length)];
      const t = onPanel(c, u, v, 0);
      put(4, i, t[0], t[1], t[2], -0.5);
    } else if (w < 0.7) {
      const t = TURBINES[Math.floor(rnd() * 3)];
      const h = rnd(), g = (1 - h * 0.6) * 0.16;
      put(4, i, t[0] + (rnd() - 0.5) * g, h * t[2], t[1], 0.85);
    } else {
      /* Tufts between the rows and out past the rim. */
      const seed = Math.floor(rnd() * 420) + 1;
      const h1 = Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
      const h2 = Math.abs(Math.sin(seed * 78.233) * 12543.123) % 1;
      const tr = 2 + 13 * Math.sqrt(h1), ta = h2 * TAU;
      const tx = Math.cos(ta) * tr, tz = Math.sin(ta) * tr;
      const h = rnd(), lean = (Math.floor(rnd() * 3) - 1) * 0.16;
      put(4, i, tx + lean * h, (tr > R[0] ? steppe(tx, tz) : 0) + h * (0.4 + h1 * 0.35), tz, 0.7);
    }
  }
  return { s, rand, role, total };
}

function buildWire() {
  const lines = [], faces = [];
  /* x y z | first last delay alpha | rise spin px py | flow */
  const V = (arr, p, life, move = [0, 0, 0, 0], flow = 0) => arr.push(...p, ...life, ...move, flow);
  const seg = (a, b, life, move, fa, fb) => { V(lines, a, life, move, fa); V(lines, b, life, move, fb); };

  /* The pit: both edges of every step, and the walls between. */
  for (let k = 0; k < 3; k++) {
    const N = 96, hi = -STEP * k, lo = hi - STEP;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU, b = ((i + 1) / N) * TAU, r = R[k];
      const A = [Math.cos(a) * r, Math.sin(a) * r], B = [Math.cos(b) * r, Math.sin(b) * r];
      seg([A[0], hi, A[1]], [B[0], hi, B[1]], [0, k ? 3 : 9, i / N, k ? 0.6 : 0.75]);
      seg([A[0], lo, A[1]], [B[0], lo, B[1]], [0, 3, i / N, 0.36]);
      if (i % (k === 2 ? 6 : 2) === 0) seg([A[0], hi, A[1]], [A[0], lo, A[1]], [0, 3, i / N, 0.2]);
      /* faint contour half way along each bench */
      if (k < 2) {
        const m = (R[k] + R[k + 1]) / 2 / r;
        seg([A[0] * m, lo, A[1] * m], [B[0] * m, lo, B[1] * m], [0, 3, i / N, 0.12]);
      }
    }
  }

  /* The steppe, ruled across like Orano's ground. Runs that cross the pit
     are held back until it has been filled. */
  const ground = (x0, z0, x1, z1, al) => {
    const inside = Math.hypot((x0 + x1) / 2, (z0 + z1) / 2) < R[0];
    const y = (x, z) => (inside ? 0 : steppe(x, z));
    seg([x0, y(x0, z0), z0], [x1, y(x1, z1), z1],
      inside ? [4, 9, 0.6, al] : [0, 9, Math.min(1, Math.abs(x0) / 34), al]);
  };
  for (let z = -40; z <= 13; z += z < -12 ? 1 : 1.5) for (let x = -44; x < 44; x += 1) ground(x, z, x + 1, z, z < -12 ? 0.2 : 0.12);
  for (let x = -44; x <= 44; x += 4) for (let z = -40; z < 13; z += 1) ground(x, z, x, z + 1, 0.09);

  /* The grid connection the mine left behind: it is there from the start,
     and it is what carries the power out at the end. */
  const py = [[13, 2], [15.5, -6], [18, -14], [20.5, -22], [23, -30]];
  py.forEach(([x, z], i) => {
    const b = steppe(x, z), h = 5.2, w = 0.5, life = [0, 9, 0.3 + i * 0.1, 0.5];
    for (const s of [-1, 1]) {
      seg([x + s * w, b, z], [x + s * 0.12, b + h, z], life);
      seg([x + s * w, b, z], [x - s * w * 0.6, b + h * 0.35, z], life);
      seg([x - s * w * 0.6, b + h * 0.35, z], [x + s * w * 0.3, b + h * 0.7, z], life);
    }
    for (const [yy, ww] of [[h * 0.72, 1.3], [h * 0.92, 0.95]]) seg([x - ww, b + yy, z], [x + ww, b + yy, z], life);
    const nx = py[i + 1];
    if (!nx) return;
    const b2 = steppe(nx[0], nx[1]);
    for (const [yy, ww] of [[h * 0.72, 1.3], [h * 0.92, 0.95]]) for (const s of [-1, 1]) {
      for (let k = 0; k < 10; k++) {
        const P = (t) => [x + (nx[0] - x) * t + s * ww, b + (b2 - b) * t + yy - 0.7 * 4 * t * (1 - t) * 0.7, z + (nx[1] - z) * t];
        seg(P(k / 10), P((k + 1) / 10), [0, 9, 0.4 + i * 0.1, 0.3], undefined, 0.1 + i * 10 + k, 0.1 + i * 10 + k + 1);
      }
    }
  });
  /* and the run from the array to the first of them */
  for (let k = 0; k < 8; k++) seg([8 + k * 0.625, 0.05 + (k / 8) * 3.6, 2], [8 + (k + 1) * 0.625, 0.05 + ((k + 1) / 8) * 3.6, 2], [4, 9, 0.7, 0.3], undefined, -8 + k + 8.1, -8 + k + 9.1);

  /* The survey line: five square markers on a bar, as the system draws it. */
  const sv = [1, 1, 0.1, -0.95], mv = [0, 2, 0, 0];
  seg([-8, SCAN_TOP, 0], [8, SCAN_TOP, 0], sv, mv);
  for (let c = -2; c <= 2; c++) {
    const x = c * 3.3, q = 0.26;
    const cs = [[-q, -q], [q, -q], [q, q], [-q, q]];
    cs.forEach((a, i) => { const b = cs[(i + 1) % 4]; seg([x + a[0], SCAN_TOP + a[1], 0], [x + b[0], SCAN_TOP + b[1], 0], sv, mv); });
    for (const t of [[0, 1, 2], [0, 2, 3]]) t.forEach((i) => V(faces, [x + cs[i][0], SCAN_TOP + cs[i][1], 0], [1, 1, 0.1, -0.8], mv));
  }

  /* Panels. Bench tables are outlined at 2, glazed and posted at 3, and
     rise with the fill at 4, when the rest of the field joins them. */
  panelGrid().forEach((p) => {
    const first = p.bench ? 2 : 4, solid = p.bench ? 3 : 4, rise = [-p.base, 0, 0, 0];
    const P = (u, v) => onPanel(p, u, v, p.base);
    const c = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
    for (let i = 0; i < 4; i++) seg(c[i], c[(i + 1) % 4], [first, 9, p.d, -1], rise);
    for (const u of [-0.33, 0.33]) seg(P(u, -1), P(u, 1), [solid, 9, p.d, -0.6], rise);
    seg(P(-1, 0), P(1, 0), [solid, 9, p.d, -0.6], rise);
    for (const u of [-0.7, 0.7]) { const t = P(u, 0); seg(t, [t[0], p.base, t[2]], [solid, 9, p.d, 0.6], rise); }
    for (const t of [[0, 1, 2], [0, 2, 3]]) t.forEach((i) => V(faces, c[i], [solid, 9, p.d, i < 2 ? -0.28 : -0.62], rise));
  });

  /* Turbines. */
  TURBINES.forEach(([x, z, h], n) => {
    const life = [4, 9, 0.25 + n * 0.25, 0.85];
    for (const s of [-1, 1]) seg([x + s * 0.13, 0, z], [x + s * 0.05, h, z], life);
    for (let b = 0; b < 3; b++) {
      const a = (b / 3) * TAU, L = h * 0.42, spin = [0, 1, x, h];
      const at = (l, w) => [x + Math.cos(a) * l - Math.sin(a) * w, h + Math.sin(a) * l + Math.cos(a) * w, z];
      const pts = [at(0, 0), at(L * 0.2, 0.24), at(L, 0.02), at(L * 0.2, -0.06)];
      for (let i = 0; i < 4; i++) seg(pts[i], pts[(i + 1) % 4], [4, 9, 0.6 + n * 0.12, 0.9], spin);
      for (const i of [0, 1, 2, 0, 2, 3]) V(faces, pts[i], [4, 9, 0.6 + n * 0.12, 0.4], spin);
    }
  });

  return { lines: new Float32Array(lines), faces: new Float32Array(faces) };
}

/* ——— Matrices ———————————————————————————————————————— */

function project(out, fov, aspect, ox, oy) {
  const f = 1 / Math.tan((fov * Math.PI) / 360), n = 0.5, r = 200;
  out.fill(0);
  out[0] = f / aspect; out[5] = f;
  /* An off-centre lens: the subject moves aside for the words without the
     perspective changing. */
  out[8] = -ox; out[9] = -oy;
  out[10] = (r + n) / (n - r); out[11] = -1; out[14] = (2 * r * n) / (n - r);
}

function look(out, ex, ey, ez, ty) {
  let zx = ex, zy = ey - ty, zz = ez;
  const l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  const xl = Math.hypot(zz, zx), xx = zz / xl, xz = -zx / xl;
  const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
  out.set([xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0,
    -(xx * ex + xz * ez), -(yx * ex + yy * ey + yz * ez), -(zx * ex + zy * ey + zz * ez), 1]);
}

/* Where the camera stands for each stage: turn, height (degrees), distance,
   and the height it looks at. It comes down as the site is built, from a
   surveyor's view to standing on the ground. */
const VIEWS = [
  [-16, 31, 39, -1.6],
  [-4, 34, 39, -1.0],
  [10, 32, 36, -1.8],
  [24, 27, 35, -1.8],
  [12, 14, 38, 2.6],
];

/* ——— The scene ——————————————————————————————————————— */

function createSiteScene(host, running) {
  const canvas = document.createElement('canvas');
  canvas.className = 'sitescene';
  let gl = null;
  try {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, powerPreference: 'high-performance' });
  } catch (e) { /* handled below */ }
  if (!gl) return null;

  const link = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u, a: (n) => gl.getAttribLocation(p, n) };
  };

  let pts, wire;
  try { pts = link(POINT_VERT, POINT_FRAG); wire = link(WIRE_VERT, WIRE_FRAG); } catch (e) {
    console.warn('Site scene unavailable:', e.message);
    return null;
  }

  const small = window.matchMedia('(max-width: 900px)').matches;
  const P = buildPoints(small ? 13000 : 30000, small ? 260 : 700);
  const W = buildWire();
  const buf = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const pBufs = [...P.s.map((d, i) => ['aS' + i, buf(d), 4]), ['aRand', buf(P.rand), 4], ['aRole', buf(P.role), 1]];
  const lineBuf = buf(W.lines), faceBuf = buf(W.faces);
  const STRIDE = 12;
  const lineCount = W.lines.length / STRIDE, faceCount = W.faces.length / STRIDE;

  let enabled = 0;
  const enable = (locs) => {
    for (let i = 0; i < Math.max(enabled, 16); i++) if (i < 8) gl.disableVertexAttribArray(i);
    locs.forEach((l) => gl.enableVertexAttribArray(l)); enabled = 8;
  };

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.clearColor(10 / 255, 10 / 255, 10 / 255, 1);      // --black

  const proj = new Float32Array(16), view = new Float32Array(16);
  let w = 1, h = 1, dpr = 1, reach = 1, cap = 2, stale = false;
  const resize = () => {
    w = Math.max(1, host.clientWidth); h = Math.max(1, host.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, cap);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const aspect = w / h, wide = w > 900;
    /* Wide: the subject stands to the right of the words. Narrow: it has a
       block of its own beneath them. */
    project(proj, 35, aspect, wide ? 0.45 : 0, wide ? -0.08 : 0);
    /* Stand far enough back for the whole rim to fit its share. */
    reach = wide ? Math.max(0.93, 1.62 / aspect) : Math.max(1, 0.92 / aspect);
  };

  let stage = running ? 4 : 0, wanted = stage, intro = running ? 1 : 0, scanT = 0, speed = 0;
  let pace = 16, held = 0;
  let px = 0, py = 0, tx = 0, ty = 0, time = 0, last = 0, raf = 0, seen = false;

  const coarser = () => {
    if (cap > 0.75) { cap = cap > 1 ? 1 : 0.75; stale = true; }
    held = 0; pace = 16;
  };

  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    const raw = Math.max(0, now - last);   // the first frame can predate the start
    const dt = Math.min(0.05, raw / 1000 || 0); last = now;

    /* A machine that cannot keep up gets a coarser picture, not a slower
       one: first fewer pixels, then no fringe. The change shows, so it is
       only made in the first moments or out of sight. */
    pace += (Math.min(raw, 100) - pace) * 0.05;
    if (++held > 30 && pace > 28 && time < 2.4) coarser();
    /* Resizing empties the canvas, so it is done here, just before drawing. */
    if (stale) { stale = false; resize(); }
    time += dt;
    intro = Math.min(1, intro + dt / 2.4);

    const before = stage;
    stage += (wanted - stage) * (1 - Math.exp(-dt * 5));
    speed += (Math.min(1, Math.abs(stage - before) / Math.max(dt, 0.001)) - speed) * 0.12;
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;

    const survey = Math.max(0, 1 - Math.abs(stage - 1) * 1.6);
    scanT += dt * 0.55;
    const scan = Math.sin(scanT) * 7.4;

    const i = Math.min(3, Math.floor(stage)), f = stage - i, e = f * f * (3 - 2 * f);
    const V = VIEWS[i].map((v, k) => v + (VIEWS[i + 1][k] - v) * e);
    const az = ((V[0] + Math.sin(time * 0.13) * 3 + px * 5) * Math.PI) / 180;
    const el = ((V[1] - py * 2.5) * Math.PI) / 180;
    const dist = V[2] * reach * (1 + (1 - intro) * (1 - intro) * 0.35);
    look(view, Math.sin(az) * Math.cos(el) * dist, V[3] + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist, V[3]);

    gl.clear(gl.COLOR_BUFFER_BIT);
    const common = (g, shift) => {
      gl.useProgram(g.p);
      gl.uniformMatrix4fv(g.u.uView, false, view);
      gl.uniformMatrix4fv(g.u.uProj, false, proj);
      gl.uniform1f(g.u.uTime, time); gl.uniform1f(g.u.uStage, stage); gl.uniform1f(g.u.uIntro, intro);
      gl.uniform1f(g.u.uScan, scan); gl.uniform1f(g.u.uSurvey, survey); gl.uniform1f(g.u.uDist, dist);
      if (g.u.uShift) gl.uniform1f(g.u.uShift, shift);
    };
    const wirePass = (b, mode, count) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      const L = [['aPos', 3, 0], ['aLife', 4, 3], ['aMove', 4, 7], ['aFlow', 1, 11]].map(([n, size, off]) => {
        const l = wire.a(n); gl.vertexAttribPointer(l, size, gl.FLOAT, false, STRIDE * 4, off * 4); return l;
      });
      enable(L);
      gl.drawArrays(mode, 0, count);
    };

    common(wire, 0);
    wirePass(faceBuf, gl.TRIANGLES, faceCount);

    /* The wire is drawn once per colour channel, each a hair apart. */
    const fringe = ((1.2 + speed * 8) * 2) / w;
    (cap < 1 ? [[true, true, true, 0]]
      : [[true, false, false, fringe], [false, true, false, 0], [false, false, true, -fringe]]).forEach(([r, g, b, s]) => {
      gl.colorMask(r, g, b, false);
      gl.uniform1f(wire.u.uShift, s);
      wirePass(lineBuf, gl.LINES, lineCount);
    });
    gl.colorMask(true, true, true, false);

    common(pts, 0);
    gl.uniform1f(pts.u.uSize, (w > 900 ? 2.5 : 1.7) * dpr);
    enable(pBufs.map(([n, b, size]) => {
      const l = pts.a(n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); return l;
    }));
    gl.drawArrays(gl.POINTS, 0, P.total);
    gl.colorMask(true, true, true, true);
  };

  const run = (on) => {
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(draw); }
    if (!on && raf) {
      cancelAnimationFrame(raf); raf = 0;
      if (held > 30 && pace > 28) coarser();
    }
  };

  host.prepend(canvas);
  resize();
  new ResizeObserver(() => { stale = true; }).observe(host);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(seen); }).observe(host);
  if (window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }
  canvas.addEventListener('webglcontextlost', () => run(false));

  return { to(s) { wanted = Math.max(0, Math.min(4, s)); } };
}

export function initSiteScene() {
  const host = document.querySelector('[data-site-scene]');
  if (!host) return;
  /* The fallback graphic is hidden until it is known to be needed. */
  if (reduced) { host.classList.add('is-off'); return; }
  /* The host needs its size before the canvas is made to fit it. */
  const hero = host.closest('.hero');
  hero.classList.add('has-scene');
  const running = host.dataset.siteScene === 'running';
  const scene = createSiteScene(host, running);
  if (!scene) { hero.classList.remove('has-scene'); host.classList.add('is-off'); return; }
  if (running) return;
  const at = { s: 0 };
  /* On a phone the drawing starts below the words, so it waits until enough
     of it is on screen to be watched. */
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    gsap.to(at, { s: 4, duration: 9, delay: 2.4, ease: 'sine.inOut', onUpdate: () => scene.to(at.s) });
  }, { threshold: 0.4 });
  io.observe(host);
}
