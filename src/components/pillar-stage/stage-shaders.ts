/** GLSL ES 1.0 shared by the pillar-stage pages (works in WebGL1 and WebGL2). Output is premultiplied alpha. */

/** Soft round point, fading with the per-point `vAlpha` a page's vertex shader provides. */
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

/** A hairline ribbon (LINE_STRIP with an `aT` 0..1 attribute) that reveals along its length and carries slow pulses. */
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
