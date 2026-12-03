/** One full-screen fragment shader. Each slide has a scene; a change of slide dissolves
 *  from one scene to the next along a grainy, glowing edge that sweeps across the screen. */

const vert = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const frag = /* glsl */ `
precision highp float;
uniform vec2 uRes, uMouse;
uniform float uTime, uFrom, uTo, uMix, uGrain, uWipe;
uniform vec3 uInk, uInk2, uRed, uPaper, uGlow;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

vec3 night() { return mix(uInk, vec3(0.0), 0.55); }

// 0: a ribbon of light rising across the frame, red light pooled under it
vec3 ring(vec2 p, float t) {
  float cv = 0.52 * p.x + 0.1 * sin(p.x * 2.4 + t * 0.12) - 0.12 + uMouse.y * 0.03;
  float a = p.y - cv;
  vec3 col = night();
  if (a < 0.0) col = mix(col, mix(uRed, uGlow, smoothstep(0.15, 0.9, -a)), smoothstep(0.0, 0.5, -a));
  col += uGlow * exp(-abs(a) * 48.0) * 0.95 + uRed * exp(-abs(a) * 10.0) * 0.45;
  float b = p.y - (cv + 0.34 + 0.04 * sin(p.x * 3.1 - t * 0.1));
  col += uGlow * exp(-abs(b) * 80.0) * 0.45 + uRed * exp(-abs(b) * 16.0) * 0.12;
  col += uRed * 0.18 * exp(-length(p - vec2(0.9, 0.55)) * 3.0);
  return col;
}

// 1: two thin flares sweeping in from the right edge, the left kept dark for copy
vec3 streaks(vec2 p, float t) {
  float r = uRes.x / uRes.y * 0.5;
  float x = p.x / r;
  vec3 col = night();
  float c1 = p.y - (0.30 + 0.28 * (x - 1.0) * (x - 1.0) * -0.6 + 0.04 * sin(t * 0.15 + x * 2.0));
  float c2 = p.y - (-0.34 - 0.3 * (x - 1.0) * (x - 1.0) * -0.5 + 0.04 * cos(t * 0.12 + x * 2.0));
  float side = smoothstep(-0.2, 1.0, x);
  if (c1 > 0.0) col = mix(col, mix(uRed, uGlow, smoothstep(0.1, 0.5, c1)), smoothstep(0.0, 0.3, c1) * side);
  if (c2 < 0.0) col = mix(col, mix(uRed, uGlow, smoothstep(0.1, 0.5, -c2)), smoothstep(0.0, 0.3, -c2) * side);
  col += (uGlow * exp(-abs(c1) * 55.0) + uGlow * exp(-abs(c2) * 55.0)) * side;
  col += (uRed * exp(-abs(c1) * 12.0) + uRed * exp(-abs(c2) * 12.0)) * 0.35 * side;
  return col;
}

// 2: paper
vec3 paper(vec2 p, float t) {
  float f = fbm(p * 6.0) * 0.5 + fbm(p * 40.0) * 0.5;
  vec3 col = uPaper * (0.955 + f * 0.05);
  col = mix(col, uRed, 0.05 * exp(-length(p - vec2(0.8, -0.5)) * 2.0));
  return col;
}

// 3: red fog behind the fan of arcs
vec3 fog(vec2 p, float t) {
  float m = fbm(p * 1.8 + vec2(t * 0.04, -t * 0.03));
  float fall = exp(-length((p - vec2(0.75, 0.0)) * vec2(0.7, 1.0)) * 1.1);
  vec3 col = night() * 0.8;
  col = mix(col, uRed * 0.75, smoothstep(0.3, 0.85, m) * fall);
  col += uGlow * 0.25 * smoothstep(0.55, 0.95, m) * fall;
  return col;
}

// 4: concentric rings, pink above the line, ink below
vec3 split(vec2 p, float t) {
  vec2 c = vec2(0.0, 0.0) + uMouse * 0.02;
  float r = length(p - c);
  float s = 0.5 + 0.5 * sin(r * 26.0 - t * 0.5);
  float k = smoothstep(0.85, 0.15, r);
  vec3 pink = mix(uRed, uPaper, 0.78);
  vec3 dark = mix(uInk, vec3(0.0), 0.25);
  vec3 col = p.y > 0.0 ? mix(pink, dark * 0.9, (1.0 - pow(s, 0.5)) * k * 0.9)
                       : mix(dark, pink * 0.85, pow(s, 3.0) * k * 0.8);
  return col;
}

// 5: a floor of light the verdict chart stands on
vec3 halftone(vec2 p, float t) {
  float cv = -0.33 + 0.06 * sin(p.x * 1.7 + t * 0.1) + 0.03 * sin(p.x * 4.3 - t * 0.07);
  float a = p.y - cv;
  vec3 col = night();
  if (a < 0.0) col = mix(col, mix(uRed, uGlow, smoothstep(0.05, 0.35, -a)), smoothstep(0.0, 0.25, -a));
  col += uGlow * exp(-abs(a) * 60.0) * 0.9 + uRed * exp(-abs(a) * 9.0) * 0.4;
  col += uRed * 0.12 * exp(-length(p - vec2(0.7, 0.45)) * 2.5);
  return col;
}

// 6: dark fog with a low warm light under the timeline
vec3 pulses(vec2 p, float t) {
  vec3 col = night();
  float m = fbm(p * 1.6 + vec2(t * 0.03, 0.0));
  col += uInk2 * 0.5 * m;
  col += uRed * 0.22 * exp(-pow(p.y + 0.55, 2.0) * 9.0) * (0.6 + 0.4 * m);
  return col;
}

// 7: two S curves of light, fog between
vec3 curves(vec2 p, float t) {
  float cv = 0.3 * sin(p.x * 2.1 + 0.6 + t * 0.06) + uMouse.y * 0.04;
  float a = p.y - (cv + 0.26), b = (cv - 0.26) - p.y;
  vec3 col;
  if (a > 0.0) col = mix(vec3(0.0), mix(uRed, uGlow, smoothstep(0.15, 0.7, a)), smoothstep(0.0, 0.32, a));
  else if (b > 0.0) col = mix(vec3(0.0), mix(uRed, uGlow, smoothstep(0.15, 0.7, b)), smoothstep(0.0, 0.32, b));
  else col = mix(uInk2 * 0.9, vec3(0.02), 0.35 + 0.4 * fbm(p * 2.0 + t * 0.04));
  col += uGlow * (exp(-abs(a) * 45.0) + exp(-abs(b) * 45.0)) * 0.9;
  col += uRed * (exp(-abs(a) * 10.0) + exp(-abs(b) * 10.0)) * 0.35;
  return col;
}

vec3 scene(float k, vec2 p, float t) {
  if (k < 0.5) return ring(p, t);
  if (k < 1.5) return streaks(p, t);
  if (k < 2.5) return paper(p, t);
  if (k < 3.5) return fog(p, t);
  if (k < 4.5) return split(p, t);
  if (k < 5.5) return halftone(p, t);
  if (k < 6.5) return pulses(p, t);
  return curves(p, t);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime;
  vec3 col;
  if (uMix <= 0.0) col = scene(uFrom, p, t);
  else if (uMix >= 1.0) col = scene(uTo, p, t);
  else {
    float ax = p.x / (uRes.x / uRes.y) + 0.5;  // 0 at the left edge, 1 at the right
    float n = fbm(p * 2.6 + 3.0);
    float v;  // when each pixel changes: a different shape for every hand-over
    if (uWipe < 0.5) v = n * 0.45 + ax * 0.55;                          // sweep from the left
    else if (uWipe < 1.5) v = n * 0.3 + length(p) * 0.85;               // iris from the centre
    else if (uWipe < 2.5) v = n * 0.35 + (0.5 - p.y) * 0.65;            // curtain from the top
    else if (uWipe < 3.5) v = n * 0.3 + (ax * 0.5 + (0.5 + p.y) * 0.5) * 0.7;  // diagonal from the bottom left
    else if (uWipe < 4.5) v = abs(p.y) * 1.1 + n * 0.25;                // split from the middle line
    else if (uWipe < 5.5) v = fbm(p * 9.0) * 1.1 - 0.05;                // grain dissolve
    else v = n * 0.45 + (1.0 - ax) * 0.55;                              // sweep from the right
    float front = uMix * 1.25 - 0.12;
    float k = smoothstep(v - 0.035, v + 0.035, front);
    col = mix(scene(uFrom, p, t), scene(uTo, p, t), k);
    col += uGlow * exp(-abs(front - v) * 55.0) * 0.8 + uRed * exp(-abs(front - v) * 14.0) * 0.35;
  }
  float vig = smoothstep(1.4, 0.4, length(p * vec2(0.8, 1.0)));
  col *= mix(0.82, 1.0, vig);
  col += (hash(gl_FragCoord.xy + fract(t * 7.0) * 91.0) - 0.5) * uGrain;
  gl_FragColor = vec4(col, 1.0);
}`;

const rgb = (name: string): [number, number, number] => {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace("#", "");
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
};

export type Backdrop = { to: (scene: number) => void; destroy: () => void };

export function mountBackdrop(canvas: HTMLCanvasElement, first: number): Backdrop | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  for (const [n, c] of [["uInk", "--ink"], ["uInk2", "--ink-2"], ["uRed", "--red"], ["uPaper", "--paper"], ["uGlow", "--glow"]])
    gl.uniform3fv(u(n), rgb(c));

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = { from: first, to: first, mix: 0, start: 0 };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e: PointerEvent) => {
    mouse.x = e.clientX / innerWidth - 0.5;
    mouse.y = 0.5 - e.clientY / innerHeight;
  };
  addEventListener("pointermove", onMove);

  // the grain is part of the look, so render at CSS pixels (capped) rather than full retina
  const resize = () => {
    const s = Math.min(devicePixelRatio, 1.25);
    canvas.width = Math.round(innerWidth * s);
    canvas.height = Math.round(innerHeight * s);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u("uRes"), canvas.width, canvas.height);
    gl.uniform1f(u("uGrain"), 0.1);
  };
  resize();
  addEventListener("resize", resize);

  let raf = 0;
  const DURATION = 1300;
  const frame = (now: number) => {
    if (state.start) {
      const k = Math.min(1, (now - state.start) / DURATION);
      state.mix = reduced ? 1 : k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      if (k >= 1) {
        state.from = state.to;
        state.mix = 0;
        state.start = 0;
      }
    }
    mouse.sx += (mouse.x - mouse.sx) * 0.04;
    mouse.sy += (mouse.y - mouse.sy) * 0.04;
    gl.uniform1f(u("uTime"), reduced ? 0 : now / 1000);
    gl.uniform1f(u("uFrom"), state.from);
    gl.uniform1f(u("uTo"), state.to);
    gl.uniform1f(u("uWipe"), state.to % 7);
    gl.uniform1f(u("uMix"), state.mix);
    gl.uniform2f(u("uMouse"), mouse.sx, mouse.sy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    to(scene) {
      if (scene === state.to) return;
      // a new jump mid-dissolve starts from whichever scene is showing more
      if (state.start && state.mix > 0.5) state.from = state.to;
      state.to = scene;
      state.mix = 0;
      state.start = performance.now();
    },
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", resize);
    },
  };
}
