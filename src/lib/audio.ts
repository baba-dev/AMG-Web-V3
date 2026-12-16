import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, pillarIndexAt, type CameraKeyframe, type SceneBudget, type SceneView, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Audio: only documented material. Scope wording comes from the shop catalogue's "Audio, Animation & Motion" category
 * (`shop/catalogue.generated.ts`: Arabic, English and multilingual voiceover, AI voice generation, podcast production and editing,
 * audio restoration, sound design, radio spots, sonic branding, jingles, original music) and the mega-menu line
 * "Immersive audio, voice and sonic storytelling". There is no published audio case study, so the page shows none: no clients,
 * recordings, studios, equipment, results, awards or figures, and no digits in copy. Copy awaits owner approval.
 */
export const AUDIO_ACCENT = "#f2ad67";

export type PathNodeId = "brief" | "voice" | "sound" | "master";
export type AudioContent = Readonly<{
  rootId: "audio"; headingText: "Audio"; kicker: "AUDIO / MUSCAT";
  heroHeadline: readonly [string, string]; lead: string;
  idea: Readonly<{ kicker: string; title: readonly [string, string]; body: readonly string[]; nodes: readonly Readonly<{ id: PathNodeId; label: string; line: string }>[] }>;
  scope: Readonly<{ kicker: string; title: readonly [string, string]; items: readonly Readonly<{ id: string; name: string; copy: string }>[] }>;
  process: Readonly<{ kicker: string; title: readonly [string, string]; steps: readonly Readonly<{ id: string; kicker: string; name: string; line: string }>[] }>;
  languages: Readonly<{ kicker: string; title: readonly [string, string]; line: string; items: readonly Readonly<{ id: string; label: string; note: string }>[] }>;
  closingLine: string; conceptNote: string;
}>;

export const audioContent: AudioContent = {
  rootId: "audio", headingText: "Audio", kicker: "AUDIO / MUSCAT",
  heroHeadline: ["HEAR IT.", "FEEL IT."],
  lead: "Voice, podcasts, sound design and sonic identity, recorded and finished for the places a brand needs to be heard.",
  idea: {
    kicker: "02 / THE IDEA",
    title: ["SOUND IS HALF", "OF THE STORY."],
    body: [
      "People forgive a plain picture sooner than a poor sound. A clear voice, the right music and a clean mix make a film, a spot or an episode feel finished.",
      "We record, compose, edit and mix, so one team looks after the sound from the first brief to the final master.",
    ],
    nodes: [
      { id: "brief", label: "Brief", line: "Who is listening, and where." },
      { id: "voice", label: "Voice", line: "The words, said well." },
      { id: "sound", label: "Sound", line: "Music and effects that support it." },
      { id: "master", label: "Master", line: "One finished file for every use." },
    ],
  },
  scope: {
    kicker: "03 / WHAT WE DO",
    title: ["VOICE TO MUSIC,", "UNDER ONE ROOF."],
    items: [
      { id: "voiceover", name: "Voiceover", copy: "Recorded Arabic voiceover, recorded English voiceover and recorded localized narration, per finished minute." },
      { id: "ai-voice", name: "AI voice generation", copy: "Synthetic narration, made with a voice you have approved, for work that needs a quick and consistent read." },
      { id: "podcasts", name: "Podcast production and editing", copy: "Podcast episodes recorded and edited, or an existing recording cleaned and edited into a finished episode." },
      { id: "restoration", name: "Audio restoration", copy: "Noise reduction and a repaired audio master for recordings that need rescuing." },
      { id: "sound-design", name: "Sound design", copy: "Custom sound effects and an audio mix to sit under film, motion and presentations." },
      { id: "radio", name: "Radio spots", copy: "A scripted radio advertisement, recorded and mixed to a finished spot." },
      { id: "sonic-identity", name: "Sonic branding", copy: "A sonic identity concept and an audio logo, so a brand has a sound as well as a look." },
      { id: "music", name: "Jingles and original music", copy: "An original corporate jingle, or an original music track, delivered as a recorded master with the agreed stems." },
    ],
  },
  process: {
    kicker: "04 / THE APPROACH",
    title: ["BRIEF. RECORD.", "MASTER."],
    steps: [
      { id: "brief", kicker: "01 / 03", name: "Brief.", line: "Agree who the audio is for, where it will play, the language and the tone, before anything is recorded." },
      { id: "record", kicker: "02 / 03", name: "Record.", line: "Record or compose the voice, music and effects, and edit them into a draft you can react to." },
      { id: "master", kicker: "03 / 03", name: "Master.", line: "Mix, balance and deliver the agreed masters, ready for the places it will play." },
    ],
  },
  languages: {
    kicker: "05 / IN YOUR LANGUAGE",
    title: ["ARABIC, ENGLISH,", "AND BOTH."],
    line: "Work in Oman often needs Arabic, English or both. Voiceover is recorded in Arabic or English, and localized narration carries a script into another language.",
    items: [
      { id: "arabic", label: "Arabic", note: "Recorded Arabic voiceover." },
      { id: "english", label: "English", note: "Recorded English voiceover." },
      { id: "multilingual", label: "Multilingual", note: "Recorded localized narration, and localized audio for supplied video." },
    ],
  },
  closingLine: "Scope agreed for each project.",
  conceptNote: "Conceptual illustration, not client audio or recordings.",
};

/**
 * Photosensitivity: every drift, flow and shimmer rate the hero uses is listed here, each at most 3 Hz.
 * The shaders receive these as uniforms, so this list is the source of truth.
 */
export const audioRates = {
  driftHz: 0.1,    // slow wander of the sound points
  flowHz: 0.25,    // light travelling along the wave
  shimmerHz: 0.5,  // soft twinkle of individual points
  loopHz: 0.2,     // the CSS motion-graphic loops (five-second period)
} as const;
export const flashRatesHz: readonly number[] = Object.values(audioRates);

/** The hero's four stages. Copy is service-capability wording from the shop catalogue's audio category: no results, figures, platform names or client media. */
export type AudioStageId = "voice" | "stories" | "sound" | "identity";
export const audioStages = [
  { id: "voice", label: "VOICE", kicker: "01 / 04", hook: "Give the words a voice.", line: "Recorded Arabic and English voiceover, localized narration and synthetic narration with an approved voice." },
  { id: "stories", label: "STORIES", kicker: "02 / 04", hook: "Recorded, edited, clean.", line: "Podcast episodes recorded and edited, existing recordings cleaned up, and damaged audio repaired." },
  { id: "sound", label: "SOUND", kicker: "03 / 04", hook: "Sound that sets the scene.", line: "Custom sound effects and a finished mix, and scripted radio spots recorded and mixed." },
  { id: "identity", label: "IDENTITY", kicker: "04 / 04", hook: "A sound people know.", line: "Sonic identity, audio logos, original jingles and music, handed over with the agreed masters and stems." },
] as const;

/** Hero: four stages (layer index = stage) and the pull-back. Same timing as the other pillar heroes. */
export const audioWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const audioStageContent: StageContent = {
  rootId: "audio", headingText: "Audio", kicker: "AUDIO / MUSCAT",
  heroHeadline: audioContent.heroHeadline, closingLine: audioContent.closingLine, conceptNote: "Conceptual illustration, not client audio or recordings.",
  pillars: audioStages, window: audioWindow, scrollLength: "700%",
};

export function audioStageAt(p: number): number {
  return pillarIndexAt(p, audioStages.length, audioWindow);
}

export const audioView: SceneView = { fovDeg: 40, shiftX: -0.28, near: 0.1, far: 160 };
export const audioBudget: SceneBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 };
/** Largest distance from the origin of any shape the field morphs through; the framing check projects it. */
export const audioReach = 11;

const centre = (i: number) => progressForIndex(i, audioStages.length, audioWindow.dissectEnd, audioWindow.expandEnd);
const HOLD = 0.045; // each stage rests for this much progress either side of its centre

const poses: readonly [Vec3, Vec3][] = [
  [[2, 1.5, 31], [0, 0, 0]],
  [[-3, 2, 30], [0, 0, 0]],
  [[3, -1, 30], [0, 0, 0]],
  [[0, 3, 32], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 8, 54], target: [0, 0, 0] },
];
export const audioCameraAt = makeCameraPath(keyframes);

/**
 * Scroll progress -> shape index, 0..5 (0 room, 1 voice waveform, 2 edit tracks, 3 ripples, 4 equalizer columns, 5 room again).
 * Plateaus on each stage so the shape settles while its copy is read.
 */
export function audioMorphAt(p: number): number {
  const stops: [number, number][] = [[0, 0], [audioWindow.wholeEnd, 0]];
  audioStages.forEach((_, i) => { stops.push([centre(i) - HOLD, i + 1], [centre(i) + HOLD, i + 1]); });
  stops.push([1, 5]);
  const v = Number.isNaN(p) ? 0 : Math.min(1, Math.max(0, p));
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const [a, am] = stops[i - 1], [b, bm] = stops[i];
      return b > a ? am + ((v - a) / (b - a)) * (bm - am) : bm;
    }
  }
  return 5;
}
