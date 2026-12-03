/** GLSL ES 1.0 (works in WebGL1 and WebGL2 contexts). Output is premultiplied alpha. */
export const pointVertex = /* glsl */ `
attribute vec3 position;
attribute vec3 aScatter;
attribute float aSeed;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uAssemble;
uniform float uScale;
varying float vAlpha;
void main() {
  float e = smoothstep(0., 1., clamp(uAssemble * 1.25 - aSeed * 0.25, 0., 1.));
  vec3 p = mix(aScatter, position, e);
  p += vec3(sin(uTime * .4 + aSeed * 40.), cos(uTime * .35 + aSeed * 30.), sin(uTime * .3 + aSeed * 20.)) * (.12 + (1. - e) * .5);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.5, uScale * (.6 + aSeed) / -mv.z);
  vAlpha = (.35 + .65 * aSeed) * (.45 + .55 * e);
}`;
export const pointFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform float uAlpha;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, 0., d);
  a *= a * vAlpha * uAlpha;
  gl_FragColor = vec4(uColor * a, a);
}`;
export const lineVertex = /* glsl */ `
attribute vec3 position;
attribute float aT;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying float vT;
void main() {
  vT = aT;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;
export const lineFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform float uTime;
uniform float uAlpha;
uniform float uAssemble;
varying float vT;
void main() {
  float reveal = smoothstep(vT - .06, vT, uAssemble * 1.15);
  float x = (fract(vT * 4. - uTime * .09) - .5) * 14.;
  float pulse = exp(-x * x);
  float a = (.28 + .72 * pulse) * reveal * uAlpha;
  gl_FragColor = vec4(uColor * a, a);
}`;
