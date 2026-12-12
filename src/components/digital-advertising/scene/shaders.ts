/** Digital Advertising hero shaders (GLSL ES 1.0, premultiplied output). Every rate comes from a uniform fed by `digitalAdvertisingRates` in `@/lib/digital-advertising`. */

/**
 * Audience points that scatter, gather into the aim (`position`: reticle ring, beam and a loose halo), then flow into the
 * advertising frames (`aFrame`) as `uMorph` rises. aSeed = (random, accent flag). `uPointer` (scene units) gently draws nearby points toward it.
 */
export const audienceVertex = /* glsl */ `
attribute vec3 position;
attribute vec3 aScatter;
attribute vec3 aFrame;
attribute vec2 aSeed;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uIntro;
uniform float uMorph;
uniform float uScale;
uniform vec3 uPointer;
uniform float uDriftHz;
uniform float uShimmerHz;
varying float vAlpha;
varying float vAccent;
void main() {
  float e = smoothstep(0., 1., clamp(uIntro * 1.3 - aSeed.x * .3, 0., 1.));
  float m = smoothstep(0., 1., clamp(uMorph * 1.25 - aSeed.x * .25, 0., 1.));
  vec3 p = mix(aScatter, mix(position, aFrame, m), e);
  float drift = uTime * uDriftHz;
  p.xy += .07 * vec2(sin(6.28318 * (drift + aSeed.x * 3.)), cos(6.28318 * (drift + aSeed.x * 5.))) * e;
  vec2 toPointer = uPointer.xy - p.xy;
  float pull = uPointer.z * smoothstep(2.4, 0., length(toPointer)) * e;
  p.xy += toPointer * .28 * pull;
  float shimmer = uTime * uShimmerHz;
  float sh = .78 + .22 * sin(6.28318 * (shimmer + aSeed.x * 7.));
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.5, uScale * (.5 + aSeed.x * .9) * (1. + aSeed.y * .7 + pull * .6) * sh / -mv.z);
  vAlpha = (.35 + .65 * aSeed.x) * (.25 + .75 * e) * sh;
  vAccent = clamp(aSeed.y + pull * .5, 0., 1.);
}`;

/** Soft round point tinted between ink and the page accent per point. */
export const audienceFragment = /* glsl */ `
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

/**
 * Hairline strokes (LINES with an `aT` 0..1 attribute; vertex shader is the shared `lineVertex`) that draw on with `uAssemble`.
 * With `uFlow` above zero a soft band of light travels along `aT` at `uFlowHz` (the beam).
 */
export const aimFragment = /* glsl */ `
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
  float a = (.62 + .38 * pulse) * reveal * uFade * uAlpha;
  gl_FragColor = vec4(mix(uColor, uAccent, .55 + .45 * pulse) * a, a);
}`;
