/** GLSL ES 1.0. Output is premultiplied alpha. */
const rotate = /* glsl */ `
vec3 spinY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }`;

/** Points morph between five shapes (uMorph 0..5; 5 returns to the rings). Each point lags by its seed, so the change flows. */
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
uniform float uRot;
uniform float uScale;
varying float vAlpha;
varying float vHi;
${rotate}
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
  p += vec3(sin(uTime * .5 + aSeed * 40.), cos(uTime * .4 + aSeed * 31.), sin(uTime * .3 + aSeed * 23.)) * (.07 + (1. - ea) * .6);
  p = spinY(p, uRot + sin(uTime * .15) * .1);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.6, uScale * (.55 + aSeed * .95) / -mv.z);
  vAlpha = (.4 + .6 * aSeed) * (.35 + .65 * ea);
  vHi = step(.87, aSeed);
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

/** Concentric hairline rings that drift outward like a broadcast; visible in the opening and the closing pull-back. */
export const ringVertex = /* glsl */ `
attribute vec3 position; // x: angle, y: ring phase 0..1
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uRot;
uniform float uRingVis;
uniform float uAssemble;
varying float vAlpha;
${rotate}
void main() {
  float u = fract(position.y + uTime * .035);
  float r = mix(1.2, 11., u);
  vec3 p = vec3(cos(position.x) * r, sin(position.x) * r, sin(position.x * 3. + position.y * 12.) * .3);
  p = spinY(p, uRot + sin(uTime * .15) * .1);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  vAlpha = sin(u * 3.14159) * .5 * uRingVis * smoothstep(.2, 1., uAssemble);
}`;
export const ringFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform float uAlpha;
varying float vAlpha;
void main() {
  float a = vAlpha * uAlpha;
  gl_FragColor = vec4(uColor * a, a);
}`;
