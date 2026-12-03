export type Rgb = readonly [number, number, number];
export type SceneColors = Readonly<{ bg: Rgb; ink: Rgb; accent: Rgb; additive: boolean }>;

/** Accepts "#rgb", "#rrggbb", "rgb()/rgba()" and "color(srgb r g b)"; returns 0..1 channels. */
export function parseColor(value: string): Rgb {
  const v = value.trim();
  if (v.startsWith("#")) {
    const hex = v.length === 4 ? v.slice(1).split("").map(c => c + c).join("") : v.slice(1, 7);
    return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as unknown as Rgb;
  }
  const nums = (v.match(/-?[\d.]+/g) ?? []).map(Number);
  if (v.startsWith("color(")) return [nums[0] ?? 0, nums[1] ?? 0, nums[2] ?? 0];
  return [(nums[0] ?? 0) / 255, (nums[1] ?? 0) / 255, (nums[2] ?? 0) / 255];
}
const luminance = ([r, g, b]: Rgb) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Reads the shared theme tokens and the page accent. Dark theme (light ink) uses additive glow; light theme uses ink. */
export function readSceneColors(host: HTMLElement): SceneColors {
  const style = getComputedStyle(host);
  const bg = parseColor(style.getPropertyValue("--aiwa-paper"));
  const ink = parseColor(style.getPropertyValue("--aiwa-paper-ink"));
  const accent = parseColor(style.getPropertyValue("--spec-accent") || "#71b9d3");
  return { bg, ink, accent, additive: luminance(ink) > 0.5 };
}
