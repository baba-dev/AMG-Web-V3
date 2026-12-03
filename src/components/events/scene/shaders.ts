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
  float fade = smoothstep(0., .15, t) * (1. - .35 * t);
  float a = cone * fade * .55 * vI * uAlpha;
  gl_FragColor = vec4(uAccent * a, a);
}`;
