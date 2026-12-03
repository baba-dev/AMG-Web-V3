/** Events shaders (GLSL ES 1.0, premultiplied output). Every rate comes from a uniform fed by the constants in `@/lib/events`. */

/** Crowd points: scatter, assemble onto the run-of-show ribbon, then ripple together at `uBeatHz` (at most 3 Hz). */
export const crowdVertex = /* glsl */ `
attribute vec3 position;
attribute vec3 aScatter;
attribute float aSeed;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uAssemble;
uniform float uScale;
uniform float uBeatHz;
varying float vAlpha;
void main() {
  float e = smoothstep(0., 1., clamp(uAssemble * 1.25 - aSeed * 0.25, 0., 1.));
  vec3 p = mix(aScatter, position, e);
  float beat = pow(.5 + .5 * sin(6.2832 * uBeatHz * uTime - aSeed * 12.5664), 3.);
  p.y += beat * .12 * e;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.5, uScale * (.6 + aSeed) * (1. + .35 * beat) / -mv.z);
  vAlpha = (.35 + .65 * aSeed) * (.45 + .55 * e) * (.75 + .25 * beat);
}`;

/** A spotlight cone on camera-facing quads: narrow at the apex, widening and brightening as the hero assembles. */
export const beamVertex = /* glsl */ `
attribute vec3 position;
attribute vec2 aCorner;
attribute vec2 aSize;
attribute vec4 aMisc;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uAssemble;
varying vec2 vUv;
varying float vI;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  vec2 size = aSize * vec2(.35 + .65 * uAssemble, 1.);
  mv.xy += aCorner * size * .5;
  gl_Position = projectionMatrix * mv;
  vUv = aCorner;
  vI = uAssemble;
}`;
export const beamFragment = /* glsl */ `
precision mediump float;
uniform vec3 uAccent;
uniform float uAlpha;
varying vec2 vUv;
varying float vI;
void main() {
  float t = (1. - vUv.y) * .5;
  float hw = mix(.06, 1., t);
  float cone = smoothstep(hw, hw * .35, abs(vUv.x));
  float fade = smoothstep(0., .15, t) * (1. - .35 * t) * smoothstep(1., .82, t);
  float a = cone * fade * .55 * vI * uAlpha;
  gl_FragColor = vec4(uAccent * a, a);
}`;

/**
 * Zone motifs: batched camera-facing quads. `uMotif` selects the animation (0 planning, 1 corridor, 2 arena, 3 truss, 4 viewfinders).
 * Every rate is a uniform fed by `eventRates`; no shader hard-codes a frequency above 3 Hz.
 */
export const zoneVertex = /* glsl */ `
attribute vec3 position;
attribute vec2 aCorner;
attribute vec2 aSize;
attribute vec4 aMisc; // phase, kind, shape, extra
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uMotif;
uniform float uActive;
uniform float uBeatHz;
uniform float uSweepHz;
uniform float uCueHz;
uniform float uScanHz;
uniform float uBlinkHz;
uniform float uApertureHz;
uniform float uWaveHz;
uniform float uTileHz;
varying vec2 vUv;
varying float vShape;
varying float vHi;
varying float vAlpha;
varying float vAux;
varying float vActive;
const float TAU = 6.2832;
void main() {
  vec3 c = position;
  vec2 size = aSize;
  float phase = aMisc.x;
  float kind = aMisc.y;
  float hi = 0.;
  float alpha = 1.;
  float aux = 0.;
  float t = uTime;
  float reveal = smoothstep(.3, 1., uActive);
  if (uMotif < .5) {
    c.y += (1. - reveal) * 2.5;
    alpha = reveal;
    hi = kind < .5 ? 1. : 0.;
  } else if (uMotif < 1.5) {
    if (kind < .5) { hi = .5 + .5 * sin(TAU * uWaveHz * t - phase * TAU); }
    else if (kind < 1.5) { c.x += sin(TAU * uWaveHz * t + phase * TAU) * .3; hi = .3; }
    else { hi = step(.65, fract(uTileHz * t + phase)); }
  } else if (uMotif < 2.5) {
    float beat = pow(.5 + .5 * sin(TAU * uBeatHz * t - phase * TAU), 3.);
    if (kind < .5) { hi = beat * .5; }
    else if (kind < 1.5) { aux = fract(uScanHz * t + phase); hi = .2; }
    else if (kind < 2.5) { size *= 1. + .35 * beat; hi = beat * .6; }
    else { alpha = .5 + .5 * (.6 + .4 * sin(TAU * uSweepHz * t + phase * TAU)); }
  } else if (uMotif < 3.5) {
    if (kind < .5) { hi = 1.; }
    else if (kind < 1.5) { c.x += sin(TAU * uSweepHz * t + phase * TAU) * 1.8; }
    else { hi = step(fract(uCueHz * t - phase), .1); }
  } else {
    if (kind < .5) { size *= 1. + .03 * sin(TAU * uWaveHz * t + phase * TAU); }
    else if (kind < 1.5) { size *= 1. + .12 * sin(TAU * uApertureHz * t + phase * TAU); hi = .4; }
    else if (kind < 2.5) {
      float u = fract(t * .02 + phase);
      c.x = mix(-7., 7., u);
      alpha = smoothstep(0., .1, u) * smoothstep(1., .9, u);
    } else { hi = step(.5, fract(uBlinkHz * t)); }
  }
  vec4 mv = modelViewMatrix * vec4(c, 1.);
  mv.xy += aCorner * size * .5;
  gl_Position = projectionMatrix * mv;
  vUv = aCorner;
  vShape = aMisc.z;
  vHi = hi;
  vAlpha = alpha;
  vAux = aux;
  vActive = uActive;
}`;
export const zoneFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAlpha;
varying vec2 vUv;
varying float vShape;
varying float vHi;
varying float vAlpha;
varying float vAux;
varying float vActive;
float box(vec2 p, vec2 b, float r) {
  vec2 d = abs(p) - b + r;
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r;
}
void main() {
  vec2 p = vUv;
  float a = 0.;
  if (vShape < .5) {
    float d = box(p, vec2(.96, .9), .25);
    a = max(.16 * step(d, 0.), smoothstep(.07, 0., abs(d)));
  } else if (vShape < 2.5) {
    float d = box(p, vec2(.9), .2);
    a = max(.4 * step(d, 0.), smoothstep(.08, 0., abs(d)));
  } else if (vShape < 3.5) {
    float d = box(p, vec2(.95, .9), .12);
    a = max(smoothstep(.08, 0., abs(d)), .1 * step(d, 0.));
  } else if (vShape < 4.5) {
    a = smoothstep(.05, 0., abs(length(p) - .94));
  } else if (vShape < 5.5) {
    float r = length(p);
    a = smoothstep(1., .2, r);
    a *= a;
  } else if (vShape < 6.5) {
    float d = box(p, vec2(.95, .88), .1);
    float lines = .2 * step(d, 0.) * (.5 + .5 * step(.5, fract(p.y * 6. + vAux)));
    a = max(max(smoothstep(.08, 0., abs(d)), lines), .45 * step(abs(p.y - .2), .06) * step(abs(p.x + .1), .55));
  } else if (vShape < 7.5) {
    float t = (1. - p.y) * .5;
    float hw = mix(.06, 1., t);
    a = smoothstep(hw, hw * .35, abs(p.x)) * smoothstep(0., .15, t) * smoothstep(1., .82, t) * .55;
  } else if (vShape < 8.5) {
    vec2 q = abs(p);
    float armH = step(.88, q.y) * step(q.y, .97) * step(.55, q.x) * step(q.x, .97);
    float armV = step(.88, q.x) * step(q.x, .97) * step(.55, q.y) * step(q.y, .97);
    a = max(armH, armV);
  } else {
    float r = length(p);
    float hex = smoothstep(.06, 0., abs(max(abs(p.x) * .866 + abs(p.y) * .5, abs(p.y)) - .9));
    float blades = smoothstep(.05, 0., abs(sin(atan(p.y, p.x) * 3. + r * 2.))) * step(r, .9) * step(.25, r) * .5;
    a = max(hex, blades);
  }
  vec3 col = mix(uColor, uAccent, vHi);
  a *= vAlpha * (.3 + .7 * vActive) * uAlpha * (.65 + .35 * vHi);
  gl_FragColor = vec4(col * a, a);
}`;

/** Line scaffolds (blueprint sheet, truss rig): LINES with an `aDraw` 0..1 order. Mode 0 draws itself on as the pillar becomes active. */
export const scaffoldVertex = /* glsl */ `
attribute vec3 position;
attribute float aDraw;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying float vDraw;
void main() {
  vDraw = aDraw;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;
export const scaffoldFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uActive;
uniform float uAlpha;
uniform float uMode;
varying float vDraw;
void main() {
  float reveal = smoothstep(.3, 1., uActive) * 1.15;
  float show = uMode < .5 ? smoothstep(vDraw - .04, vDraw, reveal) : 1.;
  vec3 col = uMode < .5 ? uAccent : mix(uColor, uAccent, .25);
  float a = show * .55 * (.3 + .7 * uActive) * uAlpha;
  gl_FragColor = vec4(col * a, a);
}`;
