/**
 * The particle field.
 *
 * This is a port of the two point clouds on Orano's innovation experience
 * (www.orano.group/experience/innovation), read out of its app bundle:
 *
 *   - a drifting "air" field of 1000 points spread through a corridor, each
 *     one blown sideways at its own speed and wrapped around a fixed span,
 *     with a standing wave across it;
 *   - a static "core" of 3000 points in a narrow disc running away from the
 *     camera, which the camera travels through.
 *
 * The maths that gives it its character is kept as Orano wrote it: the same
 * hash-based random, the same wind term, the same point size falling off
 * past a distance of 12, the same alpha falling to nothing by 24. Three
 * things are deliberately different:
 *
 *   1. Colour. Orano's points are its yellow (0xFFE800). Urimor's are the
 *      system's blue and white.
 *   2. Orano adds the y term twice (`y + sin(x)*0.3 + y + sin(x*0.357)*0.3`),
 *      which doubles the height of the field. That reads as a slip, so the
 *      term is added once here and the spread set on the CPU side instead.
 *   3. The corridor wraps in z as well as x, so travelling through it never
 *      runs out of field. Orano's is long enough not to need that.
 *
 * It is written against raw WebGL rather than three.js. A point cloud with
 * a custom shader is the one case three.js adds nothing to, and leaving it
 * out keeps the page's JavaScript near 120 kB rather than four times that.
 */

const VERT = `
precision highp float;

attribute vec3 aPos;

uniform mat4  uProj;
uniform float uTime;
uniform float uWind;
uniform float uTravel;
uniform float uDepth;
uniform float uSpan;
uniform float uScale;
uniform float uDrift;
uniform float uWrapX;
uniform float uSize;
uniform float uFar;

varying float vAlpha;

/* Orano's hash, unchanged. */
highp float random(vec2 co) {
  highp float a = 12.9898;
  highp float b = 78.233;
  highp float c = 43758.5453;
  highp float dt = dot(co.xy, vec2(a, b));
  highp float sn = mod(dt, 3.1415926535897932384626433832795);
  return fract(sin(sn) * c);
}

void main() {
  vec3 p = aPos;

  /* The wind. Every point moves at its own speed, set by a hash of where
     it started, and wraps around a span of uSpan.

     Only the air is blown. The core is a narrow disc around the axis, and
     wrapping its x turns the disc inside out and throws it past the edges
     of the frustum, so uWrapX holds it still. */
  if (uWrapX > 0.5) {
    p.x = mod(p.x + uTime * ((uWind * 0.5) + (uWind * 0.5) * random(p.yz)), uSpan) - uSpan * 0.5;
  }

  /* The standing wave across the field. */
  p.y = p.y + (sin(p.x) * 0.3 + sin(p.x * 0.357) * 0.3) * uDrift;

  /* Travel down the corridor, wrapping so it is endless. The camera sits
     at the origin looking down -z, so the field is kept negative. */
  p.z = -mod(-p.z - uTravel, uDepth);

  float dist = length(p);

  /* Orano's falloff, opened up. Its canvas carries wireframe geometry as
     well, so its dust can afford to be fainter than ours, which is the
     only thing in the air here. The shape of the curve is unchanged: full
     size close in, nothing past uFar. */
  gl_PointSize = (uSize - clamp((dist - 12.0) * (uSize / 8.0), 0.0, uSize)) * uScale;
  gl_Position = uProj * vec4(p, 1.0);

  vAlpha = 1.0 - clamp(dist / uFar, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;

uniform vec3  uColor;
uniform float uAlpha;

varying float vAlpha;

void main() {
  gl_FragColor = vec4(uColor, vAlpha * uAlpha);
}
`;

/* A perspective projection. The only matrix this needs, so it is written
   out rather than pulled in. */
function perspective(fovDeg, aspect, near, far) {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error('field: shader failed to compile: ' + log);
  }
  return sh;
}

function program(gl) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error('field: program failed to link: ' + gl.getProgramInfoLog(p));
  }
  return p;
}

function rgb(hex) {
  return new Float32Array([
    ((hex >> 16) & 255) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255,
  ]);
}

/* The two clouds, with Orano's own distributions. */
function airPoints(n, depth) {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a[i * 3] = 20 * (Math.random() - 0.5);
    a[i * 3 + 1] = 10 * Math.random() - 5;
    a[i * 3 + 2] = -depth * Math.random();
  }
  return a;
}

function corePoints(n, depth) {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = Math.random() * Math.PI * 2;
    const r = Math.random();
    a[i * 3] = Math.cos(t) * r * 3;
    a[i * 3 + 1] = Math.sin(t) * r * 3;
    a[i * 3 + 2] = -(depth * Math.random() + 5.3);
  }
  return a;
}

const DEPTH = 300;
const CORE_DEPTH = 90;

/**
 * Mount a field on a host element. Returns a handle with `travel(z)`,
 * `fade(a)` and `destroy()`, or null when it cannot or should not run.
 */
export function createField(host, opts = {}) {
  if (!host) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'field';
  canvas.setAttribute('aria-hidden', 'true');

  let gl;
  try {
    gl = canvas.getContext('webgl', {
      alpha: true, antialias: false, depth: false,
      premultipliedAlpha: false, powerPreference: 'low-power',
    });
  } catch (e) { gl = null; }
  if (!gl) return null;

  let prog;
  try { prog = program(gl); } catch (e) {
    if (window.console && console.warn) console.warn(e.message);
    return null;
  }

  /* Fewer points on a small screen: the field should never be the reason a
     phone drops frames. */
  const small = window.matchMedia('(max-width: 900px)').matches;
  const counts = small ? { air: 600, core: 1400 } : { air: 1600, core: 3600 };

  const clouds = [
    /* The air: sparse flecks blown across a long corridor. */
    { data: airPoints(counts.air, DEPTH), color: rgb(opts.airColor ?? 0xffffff),
      alpha: opts.airAlpha ?? 1, wind: opts.wind ?? -0.0008,
      drift: 1, wrapX: 1, depth: DEPTH, size: 3.0, far: 34 },
    /* The core: a dense, still column the camera travels down. It wraps
       over its own, much shorter length, so it stays a column however far
       the travel has gone rather than thinning out across the corridor. */
    { data: corePoints(counts.core, CORE_DEPTH), color: rgb(opts.coreColor ?? 0x0057ff),
      alpha: opts.coreAlpha ?? 0.9, wind: 0,
      drift: 0, wrapX: 0, depth: CORE_DEPTH, size: 2.6, far: 30 },
  ];

  clouds.forEach((c) => {
    c.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, c.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, c.data, gl.STATIC_DRAW);
    c.count = c.data.length / 3;
    c.data = null;
  });

  const loc = {
    aPos: gl.getAttribLocation(prog, 'aPos'),
    uWrapX: gl.getUniformLocation(prog, 'uWrapX'),
    uSize: gl.getUniformLocation(prog, 'uSize'),
    uFar: gl.getUniformLocation(prog, 'uFar'),
    uProj: gl.getUniformLocation(prog, 'uProj'),
    uTime: gl.getUniformLocation(prog, 'uTime'),
    uWind: gl.getUniformLocation(prog, 'uWind'),
    uTravel: gl.getUniformLocation(prog, 'uTravel'),
    uDepth: gl.getUniformLocation(prog, 'uDepth'),
    uSpan: gl.getUniformLocation(prog, 'uSpan'),
    uScale: gl.getUniformLocation(prog, 'uScale'),
    uDrift: gl.getUniformLocation(prog, 'uDrift'),
    uColor: gl.getUniformLocation(prog, 'uColor'),
    uAlpha: gl.getUniformLocation(prog, 'uAlpha'),
  };

  gl.useProgram(prog);
  gl.enableVertexAttribArray(loc.aPos);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  /* Additive: the points are light on a dark ground, so they add up where
     they crowd rather than cutting each other out, and nothing has to be
     depth-sorted. */
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  let dpr = 1, proj = perspective(55, 1, 0.1, DEPTH * 1.2);
  const resize = () => {
    const r = host.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);
    proj = perspective(55, w / h, 0.1, DEPTH * 1.2);
  };

  host.appendChild(canvas);
  resize();

  let travel = 0, wanted = 0, alpha = 0, wantedAlpha = 0;
  let running = false, frame = 0, visible = false;
  const started = performance.now();

  const draw = () => {
    frame = 0;
    if (!running) return;

    /* Ease toward the wanted travel and fade so a scroll jump does not
       snap the field. */
    travel += (wanted - travel) * 0.08;
    alpha += (wantedAlpha - alpha) * 0.05;

    const t = performance.now() - started;
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (alpha > 0.002) {
      gl.useProgram(prog);
      gl.uniformMatrix4fv(loc.uProj, false, proj);
      gl.uniform1f(loc.uTime, t);
      gl.uniform1f(loc.uTravel, travel);
      gl.uniform1f(loc.uSpan, 20);
      gl.uniform1f(loc.uScale, dpr);

      clouds.forEach((c) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, c.buffer);
        gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.uniform1f(loc.uDepth, c.depth);
        gl.uniform1f(loc.uWrapX, c.wrapX);
        gl.uniform1f(loc.uSize, c.size);
        gl.uniform1f(loc.uFar, c.far);
        gl.uniform1f(loc.uWind, c.wind);
        gl.uniform1f(loc.uDrift, c.drift);
        gl.uniform3fv(loc.uColor, c.color);
        gl.uniform1f(loc.uAlpha, alpha * c.alpha);
        gl.drawArrays(gl.POINTS, 0, c.count);
      });
    }

    frame = requestAnimationFrame(draw);
  };

  const start = () => { if (!running) { running = true; draw(); } };
  const stop = () => { running = false; if (frame) cancelAnimationFrame(frame); frame = 0; };

  /* Only run while the host is on screen. A field nobody can see should
     not be costing anyone a frame. */
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((es) => {
      es.forEach((e) => { visible = e.isIntersecting; visible ? start() : stop(); });
    }, { rootMargin: '120px' });
    io.observe(host);
  } else { visible = true; start(); }

  const onResize = () => resize();
  window.addEventListener('resize', onResize, { passive: true });

  return {
    canvas,
    travel(z) { wanted = z; },
    fade(a) { wantedAlpha = a; },
    get visible() { return visible; },
    destroy() {
      stop();
      if (io) io.disconnect();
      window.removeEventListener('resize', onResize);
      clouds.forEach((c) => gl.deleteBuffer(c.buffer));
      gl.deleteProgram(prog);
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
  };
}
