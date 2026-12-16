import { activeIndexAt, clamp01, progressForIndex, type StageWindow } from "@/lib/widget-kit";

/** Page-independent maths shared by the pillar-stage pages (IT Support, Events). */
export type Vec3 = readonly [number, number, number];
export type CameraPose = Readonly<{ position: Vec3; target: Vec3 }>;
export type CameraKeyframe = Readonly<{ at: number } & CameraPose>;
/** Field of view, the rightward shift of the frame (so the active cluster sits right of centre) and clip planes. */
export type SceneView = Readonly<{ fovDeg: number; shiftX: number; near: number; far: number }>;
/** One pillar's copy. */
/** `shopId` optionally ties a stage to a catalogue item, shown as a "from the shop" link under the copy. */
export type PillarCopy = Readonly<{ id: string; label: string; kicker: string; hook: string; line: string; shopId?: string }>;
/** Everything the shared stage page needs to render a pillar page's copy and timing. */
export type StageContent = Readonly<{
  rootId: string; headingText: string; kicker: string; heroHeadline: readonly [string, string];
  closingLine: string; conceptNote?: string; pillars: readonly PillarCopy[]; window: StageWindow; scrollLength: string;
}>;
export type SceneBudget = Readonly<{ instancesPerCluster: number; totalInstances: number; drawCalls: number; maxDpr: number }>;

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Pure camera path: smoothstep between keyframes, so the camera nearly rests at every keyframe. NaN reads as 0; clamps to 0..1. */
export function makeCameraPath(keyframes: readonly CameraKeyframe[]): (p: number) => CameraPose {
  return p => {
    const v = clamp01(p);
    let i = 0;
    while (i < keyframes.length - 2 && v > keyframes[i + 1].at) i++;
    const from = keyframes[i], to = keyframes[i + 1];
    const u = clamp01((v - from.at) / (to.at - from.at));
    const e = u * u * (3 - 2 * u);
    return { position: mix(from.position, to.position, e), target: mix(from.target, to.target, e) };
  };
}

/** Where a world point lands on screen (NDC) for a pose and aspect; z is the depth in front of the camera (<= 0 means behind it). */
export function projectToNdc(point: Vec3, pose: CameraPose, aspect: number, view: SceneView): Vec3 {
  const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v: Vec3): Vec3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const forward = unit(sub(pose.target, pose.position));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const rel = sub(point, pose.position);
  const depth = dot(rel, forward);
  const t = Math.tan((view.fovDeg * Math.PI) / 360);
  return [dot(rel, right) / (depth * t * aspect) - view.shiftX, dot(rel, up) / (depth * t), depth];
}

/** Index of the current pillar (0..count-1), or -1 during the hero and the pull-back. */
export function pillarIndexAt(p: number, count: number, window: StageWindow): number {
  return activeIndexAt(p, count, window.dissectEnd, window.expandEnd);
}

/**
 * Scroll progress -> shape index 0..count+1 for the point-morph stage: 0 is the opening shape, i+1 the shape of stage i, and
 * count+1 returns to the opening shape in the pull-back. Each stage holds its shape for `hold` progress either side of its centre.
 */
export function makeMorphPath(window: StageWindow, count: number, hold = 0.045): (p: number) => number {
  const centre = (i: number) => progressForIndex(i, count, window.dissectEnd, window.expandEnd);
  const stops: [number, number][] = [[0, 0], [window.wholeEnd, 0]];
  for (let i = 0; i < count; i++) stops.push([centre(i) - hold, i + 1], [centre(i) + hold, i + 1]);
  stops.push([1, count + 1]);
  return p => {
    const v = clamp01(p);
    for (let i = 1; i < stops.length; i++) {
      if (v <= stops[i][0]) {
        const [a, am] = stops[i - 1], [b, bm] = stops[i];
        return b > a ? am + ((v - a) / (b - a)) * (bm - am) : bm;
      }
    }
    return count + 1;
  };
}
