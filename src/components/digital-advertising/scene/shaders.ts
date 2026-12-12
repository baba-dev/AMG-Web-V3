/** Digital Advertising hero shaders (GLSL ES 1.0, premultiplied output). Every rate comes from a uniform fed by `digitalAdvertisingRates` in `@/lib/digital-advertising`. */

/** Points morph between five shapes (uMorph 0..5; 5 returns to the audience field). Each point lags by its seed, so the change flows. */
export const fieldVertex = /* glsl */ `
attribute vec3 position;
attribute vec3 aP1;
attribute vec3 aP2;
attribute vec3 aP3;
attribute vec3 aP4;
attribute vec3 aScatter;
attribute float aSeed;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uMorph;
uniform float uAssemble;
uniform float uScale;
uniform float uDriftHz;
uniform float uShimmerHz;
varying float vAlpha;
varying float vHi;
vec3 spinY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
void main() {
  float i = min(floor(uMorph), 4.);
  float f = uMorph - i;
  vec3 a; vec3 b;
  if (i < .5) { a = position; b = aP1; }
  else if (i < 1.5) { a = aP1; b = aP2; }
  else if (i < 2.5) { a = aP2; b = aP3; }
  else if (i < 3.5) { a = aP3; b = aP4; }
  else { a = aP4; b = position; }
  float e = smoothstep(0., 1., clamp(f * 1.6 - aSeed * .6, 0., 1.));
  vec3 p = mix(a, b, e);
  p = spinY(p, sin(e * 3.14159) * (aSeed - .5) * 2.4);
  float ea = smoothstep(0., 1., clamp(uAssemble * 1.3 - aSeed * .3, 0., 1.));
  p = mix(aScatter, p, ea);
  float drift = uTime * uDriftHz;
  p += vec3(sin(6.28318 * (drift + aSeed * 40.)), cos(6.28318 * (drift * .8 + aSeed * 31.)), sin(6.28318 * (drift * .6 + aSeed * 23.))) * (.07 + (1. - ea) * .6);
  // The galaxy of the opening turns slowly; the other shapes face the camera.
  p = spinY(p, (1. - smoothstep(0., .8, uMorph)) * uTime * uDriftHz * .6);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float shimmer = .85 + .15 * sin(6.28318 * (uTime * uShimmerHz + aSeed * 11.));
  gl_PointSize = max(1.6, uScale * (.55 + aSeed * .95) * shimmer / -mv.z);
  vAlpha = (.4 + .6 * aSeed) * (.35 + .65 * ea);
  vHi = step(.84, aSeed);
}`;

export const fieldFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAlpha;
varying float vAlpha;
varying float vHi;
void main() {
  float a = smoothstep(.5, 0., length(gl_PointCoord - .5));
  a *= a * vAlpha * uAlpha;
  gl_FragColor = vec4(mix(uColor, uAccent, vHi) * a, a);
}`;

/**
 * Hairline guides (LINES with an `aT` 0..1 attribute; vertex shader is the shared `lineVertex`): the target rings and the beam.
 * They draw on with `uAssemble` and fade with `uFade`; with `uFlow` above zero a soft band of light travels along `aT` at `uFlowHz`.
 */
export const guideFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAlpha;
uniform float uAssemble;
uniform float uFade;
uniform float uTime;
uniform float uFlow;
uniform float uFlowHz;
varying float vT;
void main() {
  float reveal = smoothstep(vT - .06, vT, uAssemble * 1.15) * smoothstep(0., .02, uAssemble);
  float band = fract(vT - uTime * uFlowHz);
  float pulse = uFlow * smoothstep(.0, .12, band) * smoothstep(.32, .12, band);
  float a = (.5 + .5 * pulse) * reveal * uFade * uAlpha;
  gl_FragColor = vec4(mix(uColor, uAccent, .55 + .45 * pulse) * a, a);
}`;
