/** Constellation hero shaders (GLSL ES 1.0, premultiplied output). Every rate comes from a uniform fed by `testimonialsRates` in `@/lib/testimonials`. */

/** Points that scatter, then settle into the constellation (`position`) as `uIntro` rises. aSeed = (random, node flag): node points glow larger and take the accent. */
export const constellationVertex = /* glsl */ `
attribute vec3 position;
attribute vec3 aScatter;
attribute vec2 aSeed;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uIntro;
uniform float uScale;
uniform float uDriftHz;
uniform float uShimmerHz;
varying float vAlpha;
varying float vAccent;
void main() {
  float e = smoothstep(0., 1., clamp(uIntro * 1.3 - aSeed.x * .3, 0., 1.));
  vec3 p = mix(aScatter, position, e);
  float drift = uTime * uDriftHz;
  p.xy += .07 * vec2(sin(6.28318 * (drift + aSeed.x * 3.)), cos(6.28318 * (drift + aSeed.x * 5.))) * e;
  float shimmer = uTime * uShimmerHz;
  float sh = .78 + .22 * sin(6.28318 * (shimmer + aSeed.x * 7.));
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.5, uScale * (.45 + aSeed.x * .8) * (1. + aSeed.y * 1.4) * sh / -mv.z);
  vAlpha = (.3 + .7 * aSeed.x) * (.25 + .75 * e) * sh * (1. + aSeed.y * .5);
  vAccent = aSeed.y;
}`;

/** Soft round point tinted between ink and the page accent per point. */
export const constellationFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAlpha;
varying float vAlpha;
varying float vAccent;
void main() {
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, 0., d);
  a *= a * vAlpha * uAlpha;
  gl_FragColor = vec4(mix(uColor, uAccent, vAccent) * a, a);
}`;

/** Hairline links (LINES with an `aT` 0..1 attribute; vertex shader is the shared `lineVertex`) that draw on with `uAssemble`; `uPulse` is a slow brightness swell from JS. */
export const linkFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAlpha;
uniform float uAssemble;
uniform float uPulse;
varying float vT;
void main() {
  float reveal = smoothstep(vT - .06, vT, uAssemble * 1.15) * smoothstep(0., .02, uAssemble);
  float a = .55 * reveal * uPulse * uAlpha;
  gl_FragColor = vec4(mix(uColor, uAccent, .6) * a, a);
}`;
