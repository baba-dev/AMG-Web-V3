/** Branding hero shaders (GLSL ES 1.0, premultiplied output). Every rate comes from a uniform fed by `brandingRates` in `@/lib/branding`. */

/** Points that scatter, pull into the mark (`position`), then spread into the module grid (`aGrid`) as `uMorph` rises. aSeed = (random, accent flag). */
export const identityVertex = /* glsl */ `
attribute vec3 position;
attribute vec3 aScatter;
attribute vec3 aGrid;
attribute vec2 aSeed;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uIntro;
uniform float uMorph;
uniform float uScale;
uniform float uDriftHz;
uniform float uMorphHz;
uniform float uShimmerHz;
varying float vAlpha;
varying float vAccent;
void main() {
  float e = smoothstep(0., 1., clamp(uIntro * 1.3 - aSeed.x * .3, 0., 1.));
  float m = smoothstep(0., 1., clamp(uMorph * 1.2 - aSeed.x * .2, 0., 1.));
  vec3 p = mix(aScatter, mix(position, aGrid, m), e);
  float drift = uTime * uDriftHz;
  p.xy += .07 * vec2(sin(6.28318 * (drift + aSeed.x * 3.)), cos(6.28318 * (drift + aSeed.x * 5.))) * e;
  float breathe = uTime * uMorphHz;
  p.xy *= 1. + .02 * sin(6.28318 * breathe);
  float shimmer = uTime * uShimmerHz;
  float sh = .78 + .22 * sin(6.28318 * (shimmer + aSeed.x * 7.));
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.5, uScale * (.5 + aSeed.x * .9) * (1. + aSeed.y * .7) * sh / -mv.z);
  vAlpha = (.35 + .65 * aSeed.x) * (.25 + .75 * e) * sh;
  vAccent = aSeed.y;
}`;

/** Soft round point tinted between ink and the page accent per point. */
export const identityFragment = /* glsl */ `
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

/** Hairline strokes (LINES with an `aT` 0..1 attribute; vertex shader is the shared `lineVertex`) that draw on with `uAssemble` and fade with `uFade`. */
export const strokeFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAlpha;
uniform float uAssemble;
uniform float uFade;
varying float vT;
void main() {
  float reveal = smoothstep(vT - .06, vT, uAssemble * 1.15) * smoothstep(0., .02, uAssemble);
  float a = .6 * reveal * uFade * uAlpha;
  gl_FragColor = vec4(mix(uColor, uAccent, .6) * a, a);
}`;
