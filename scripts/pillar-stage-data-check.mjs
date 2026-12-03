import assert from "node:assert/strict";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const { makeCameraPath, projectToNdc, pillarIndexAt } = await import("../src/lib/pillar-stage.ts");

const keyframes = [
  { at: 0, position: [0, 5, 20], target: [0, 0, 0] },
  { at: 0.5, position: [3, 2, 10], target: [3, 0, -10] },
  { at: 1, position: [0, 10, 30], target: [0, 0, -5] },
];
const path = makeCameraPath(keyframes);
const same = (a, b, label) => { for (let k = 0; k < 3; k++) { assert.ok(Math.abs(a.position[k] - b.position[k]) < 1e-9, label + " position"); assert.ok(Math.abs(a.target[k] - b.target[k]) < 1e-9, label + " target"); } };
same(path(0), keyframes[0], "p=0");
same(path(NaN), keyframes[0], "NaN");
same(path(-3), keyframes[0], "negative clamps");
same(path(0.5), keyframes[1], "middle keyframe");
same(path(1), keyframes[2], "p=1");
same(path(5), keyframes[2], "above 1 clamps");
let prev = path(0).position;
for (let p = 0.001; p <= 1.00001; p += 0.001) {
  const now = path(p).position;
  assert.ok(Math.hypot(now[0] - prev[0], now[1] - prev[1], now[2] - prev[2]) < 0.5, "camera jump at " + p.toFixed(3));
  prev = now;
}

const view = { fovDeg: 42, shiftX: -0.3, near: 0.1, far: 220 };
const pose = { position: [0, 0, 10], target: [0, 0, 0] };
const atTarget = projectToNdc([0, 0, 0], pose, 16 / 9, view);
assert.ok(Math.abs(atTarget[0] - 0.3) < 1e-9 && Math.abs(atTarget[1]) < 1e-9 && atTarget[2] > 0, "target lands at [-shiftX, 0]");
assert.ok(projectToNdc([0, 0, 20], pose, 16 / 9, view)[2] <= 0, "a point behind the camera has depth <= 0");
const flat = { ...view, shiftX: 0 };
const left = projectToNdc([-2, 0, 0], pose, 4 / 3, flat), right = projectToNdc([2, 0, 0], pose, 4 / 3, flat);
assert.ok(Math.abs(left[0] + right[0]) < 1e-9 && Math.abs(left[1] - right[1]) < 1e-9, "mirrored points are symmetric with no shift");

const w = { wholeEnd: 0.08, dissectEnd: 0.10, expandEnd: 0.90 };
assert.equal(pillarIndexAt(0, 5, w), -1);
assert.equal(pillarIndexAt(0.10, 5, w), 0);
assert.equal(pillarIndexAt(0.89, 5, w), 4);
assert.equal(pillarIndexAt(0.90, 5, w), -1);
assert.equal(pillarIndexAt(NaN, 5, w), -1);
console.log("PILLAR_STAGE_DATA_PASS");
