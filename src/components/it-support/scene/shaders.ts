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

/** Clusters: batched camera-facing quads. `uMotif` selects the animation (0 cloud, 1 email, 2 apps, 3 review, 4 monitor). */
export const clusterVertex = /* glsl */ `
attribute vec3 position;
attribute vec2 aCorner;
attribute vec2 aSize;
attribute vec4 aMisc; // phase, kind, shape, extra
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uMotif;
varying vec2 vUv;
varying float vShape;
varying float vHi;
varying float vAlpha;
void main() {
  vec3 c = position;
  vec2 size = aSize;
  float phase = aMisc.x;
  float kind = aMisc.y;
  float hi = 0.;
  float alpha = 1.;
  float t = uTime;
  if (uMotif < .5) {
    if (kind < .5) { size.y *= 1. + .1 * sin(t * .9 + phase * 6.2832); c.y += sin(t * .7 + phase * 6.2832) * .05; }
    else if (kind < 1.5) { hi = step(.55, fract(t * .5 + phase)); }
    else { float u = fract(t * .16 + phase); c.y += u * 5.2; alpha = sin(u * 3.14159); size *= .55; hi = 1.; }
  } else if (uMotif < 1.5) {
    if (kind < .5) {
      float u = fract(t * .09 + phase);
      float e = u * u * (3. - 2. * u);
      c = mix(c, vec3(0.), e);
      c.y += sin(u * 3.14159) * 1.4 * aMisc.w;
      size *= 1. - .55 * u;
      alpha = smoothstep(0., .12, u) * smoothstep(1., .82, u);
      hi = step(.8, u);
    }
  } else if (uMotif < 2.5) {
    float wx = mix(-5.5, 5.5, fract(t * .14));
    hi = 1. - smoothstep(0., 1.5, abs(c.x - wx));
    c.z += hi * .7;
    size *= 1. + hi * .18;
  } else if (uMotif < 3.5) {
    float r = fract(t * .11) * 7.5;
    if (kind < .5) { hi = 1. - smoothstep(r - .1, r + .1, length(c.xy)); }
    else { size = vec2(r * 2. + .01); alpha = smoothstep(7.5, 5., r) * smoothstep(0., .8, r); }
  } else {
    if (kind > .5 && kind < 1.5) hi = step(.6, fract(t * .45 + phase));
  }
  vec4 mv = modelViewMatrix * vec4(c, 1.);
  mv.xy += aCorner * size * .5;
  gl_Position = projectionMatrix * mv;
  vUv = aCorner;
  vShape = aMisc.z;
  vHi = hi;
  vAlpha = alpha;
}`;
export const clusterFragment = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uActive;
uniform float uAlpha;
varying vec2 vUv;
varying float vShape;
varying float vHi;
varying float vAlpha;
float box(vec2 p, vec2 b, float r) {
  vec2 d = abs(p) - b + r;
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r;
}
void main() {
  vec2 p = vUv;
  float a = 0.;
  if (vShape < .5) {
    float d = box(p, vec2(.96, .9), .25);
    a = max(.14 * step(d, 0.), smoothstep(.07, 0., abs(d)));
  } else if (vShape < 1.5) {
    float d = box(p, vec2(.96, .8), .12);
    float flapY = .75 - 1.2 * (1. - abs(p.x));
    float flap = smoothstep(.08, 0., abs(p.y - flapY)) * (1. - step(.96, abs(p.x)));
    a = max(max(smoothstep(.09, 0., abs(d)), flap * .8), .08 * step(d, 0.));
  } else if (vShape < 2.5) {
    float d = box(p, vec2(.9), .2);
    a = max(.38 * step(d, 0.), smoothstep(.08, 0., abs(d)));
  } else if (vShape < 3.5) {
    float d = box(p, vec2(.95, .9), .12);
    a = max(smoothstep(.08, 0., abs(d)), .1 * step(d, 0.));
    a = max(a, .5 * step(abs(p.y + .35), .07) * step(abs(p.x), .6));
  } else if (vShape < 4.5) {
    a = smoothstep(.05, 0., abs(length(p) - .94));
  } else {
    float r = length(p);
    a = smoothstep(1., .2, r);
    a *= a;
  }
  vec3 col = mix(uColor, uAccent, vHi);
  a *= vAlpha * (.3 + .7 * uActive) * uAlpha * (.65 + .35 * vHi);
  gl_FragColor = vec4(col * a, a);
}`;
export const edgeVertex = /* glsl */ `
attribute vec3 position;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
varying float vPass;
void main() {
  float r = fract(uTime * .11) * 7.5;
  vPass = 1. - smoothstep(r - .1, r + .1, length(position.xy));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;
export const edgeFragment = /* glsl */ `
precision mediump float;
uniform vec3 uAccent;
uniform float uActive;
uniform float uAlpha;
varying float vPass;
void main() {
  float a = .6 * smoothstep(.4, 1., vPass) * (.3 + .7 * uActive) * uAlpha;
  gl_FragColor = vec4(uAccent * a, a);
}`;
