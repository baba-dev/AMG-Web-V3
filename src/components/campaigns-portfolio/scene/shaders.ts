/** Audience points: drift, gather into a beam (uGather), then fan into four lanes (uFan). All motion is computed here from uniforms. */
export const vertex = /* glsl */ `
attribute vec3 position; // x, y scatter in clip space; z = lane 0..3
attribute float aRand;
uniform float uTime, uGather, uFan, uActive, uAspect, uDpr, uSize, uMotion, uInkMix;
uniform vec2 uPointer;
uniform vec3 uInk;
uniform vec3 uLane0, uLane1, uLane2, uLane3;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float lane = position.z;
  vec2 p = position.xy;
  p += vec2(sin(uTime * 0.31 + aRand * 40.0), cos(uTime * 0.23 + aRand * 31.0)) * 0.035 * uMotion;
  float u = clamp(p.x * 0.5 + 0.5, 0.0, 1.0);
  p.y = mix(p.y, (aRand - 0.5) * 0.03, uGather);
  float branch = smoothstep(0.1, 0.7, u) * uFan;
  float laneY = (lane - 1.5) * 0.42;
  p.y = mix(p.y, laneY + (aRand - 0.5) * 0.03, branch);
  vec2 d = (p - uPointer) * vec2(uAspect, 1.0);
  p += normalize(d + 0.0001) * exp(-dot(d, d) * 18.0) * 0.08 * uMotion;
  vec3 laneColor = lane < 0.5 ? uLane0 : lane < 1.5 ? uLane1 : lane < 2.5 ? uLane2 : uLane3;
  laneColor = mix(laneColor, uInk, uInkMix);
  float act = 1.0 - clamp(abs(uActive - lane), 0.0, 1.0);
  vColor = mix(uInk, laneColor, branch);
  vAlpha = mix(0.55, mix(0.25, 1.0, act), uFan);
  gl_Position = vec4(p, 0.0, 1.0);
  gl_PointSize = uSize * uDpr * (0.6 + aRand * 0.9) * (1.0 + 0.4 * act * uFan);
}`;

export const fragment = /* glsl */ `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.1, d) * vAlpha;
  gl_FragColor = vec4(vColor * a, a);
}`;
