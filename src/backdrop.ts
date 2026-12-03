/** One full-screen fragment shader. Each slide has a scene; a change of slide dissolves
 *  from one scene to the next along a grainy, glowing edge that sweeps across the screen. */

const vert = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const frag = /* glsl */ `
precision highp float;
uniform vec2 uRes, uMouse;
uniform float uTime, uFrom, uTo, uMix, uGrain;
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

// 0: contour lines of light rising from a warm source below the frame
vec3 ring(vec2 p, float t) {
  vec2 c = vec2(0.55, -0.95) + uMouse * 0.05;
  vec2 q = p + 0.05 * vec2(fbm(p * 2.0 + t * 0.06), fbm(p * 2.0 - t * 0.05));
  float d = length((q - c) * vec2(0.8, 1.0));
  vec3 col = night();
  col += uRed * exp(-d * 1.6) * 0.75;
  col += uGlow * exp(-d * 3.2) * 0.5;
  float w = sin(d * 34.0 - t * 0.35 + fbm(q * 1.5) * 3.0);
  col += uGlow * smoothstep(0.94, 1.0, w) * exp(-d * 1.1) * 0.6;
  return col;
}

// 1: light raking through blinds
vec3 streaks(vec2 p, float t) {
  vec2 c = vec2(0.38 + 0.03 * sin(t * 0.2), -0.05) + uMouse * 0.04;
  float blob = exp(-pow(length((p - c) * vec2(1.15, 0.62)), 2.0) * 5.0);
  float bars = 0.55 + 0.45 * sin(p.y * 95.0 + fbm(p * vec2(0.8, 14.0) + t * 0.05) * 7.0);
  vec3 col = vec3(0.03, 0.025, 0.03);
  col = mix(col, uRed * 0.9, blob * 0.55 * bars);
  col = mix(col, uGlow, pow(blob, 2.2) * bars);
  col = mix(col, uPaper, pow(blob, 5.0) * 0.6);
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

// 5: halftone: two overlapping discs drawn in dots
vec3 halftone(vec2 p, float t) {
  vec2 a = vec2(0.66, 0.16) + 0.02 * vec2(sin(t * 0.3), cos(t * 0.25)) + uMouse * 0.03;
  vec2 b = vec2(0.58, -0.2) + 0.02 * vec2(cos(t * 0.2), sin(t * 0.33)) + uMouse * 0.05;
  float f = max(smoothstep(0.36, 0.1, length(p - a)), smoothstep(0.38, 0.08, length(p - b)));
  float halo = exp(-max(min(length(p - a), length(p - b)) - 0.3, 0.0) * 9.0);
  float cs = 0.011;
  vec2 g = fract(p / cs) - 0.5;
  float rad = 0.5 * clamp(f * (0.75 + 0.5 * fbm(p * 5.0 + t * 0.1)), 0.0, 1.0);
  float dot = smoothstep(rad, rad - 0.12, length(g));
  vec3 col = mix(uPaper, uRed, halo * 0.22);
  vec3 ink = mix(uInk2, uRed, smoothstep(0.35, 0.75, fbm(p * 3.0 - t * 0.05)));
  return mix(col, ink, dot);
}

// 6: slow pulses spreading from the moment your run finished (the timeline's run line)
vec3 pulses(vec2 p, float t) {
  vec2 c = vec2(0.22 * uRes.x / uRes.y / 1.6, -0.33);
  float r = length((p - c) * vec2(0.9, 1.4));
  float w = sin(r * 14.0 - t * 1.0);
  vec3 col = night();
  col += uRed * smoothstep(0.97, 1.0, w) * exp(-r * 1.6) * 0.35;
  col += uRed * exp(-r * 2.6) * 0.18;
  col += uInk2 * 0.4 * fbm(p * 1.5 + t * 0.03);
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
    float v = fbm(p * 2.6 + 3.0) * 0.45 + (p.x / (uRes.x / uRes.y) + 0.5) * 0.55;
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
