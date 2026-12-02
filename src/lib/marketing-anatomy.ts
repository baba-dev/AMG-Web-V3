import { getShowcaseChapter, legacyCaseSource } from "@/lib/work/case-study-showcase";
import type { StageWindow } from "@/lib/widget-kit";

export type AnatomyLayer = Readonly<{ id: string; label: string; kicker: string; copy: string }>;
export type AnatomyFigure = Readonly<{ display: string; label: string; period: string; provenance: string }>;

/** Service-capability wording only: no results, no claims about what a layer did for this campaign. */
const layerCopy: Readonly<Record<string, string>> = {
  "digital-marketing": "Planning and publishing content across digital channels to reach the right audience.",
  "advertising-campaigns": "Campaign ideas and creative built to carry one clear message across paid and organic channels.",
  "client-servicing": "A single point of contact that keeps briefs, timelines and approvals moving.",
  "brand-identity": "Logo, theme and visual language that keep a brand consistent wherever it appears.",
  "print-design": "Printed materials designed to sit alongside the brand's digital presence.",
};

const slugify = (value: string) => value.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const chapter = getShowcaseChapter("casabella-oman");
if (!chapter?.archive) throw new Error("Campaign Anatomy needs the Casabella showcase chapter and archive artwork");

const layers: readonly AnatomyLayer[] = chapter.disciplines.map((discipline, index, all) => {
  const id = slugify(discipline);
  const copy = layerCopy[id];
  if (!copy) throw new Error("Campaign Anatomy layer has no copy: " + id);
  return { id, label: discipline.toUpperCase(), kicker: String(index + 1).padStart(2, "0") + " / " + String(all.length).padStart(2, "0"), copy };
});

export const campaignAnatomy = {
  slug: "casabella-oman",
  name: chapter.name,
  headline: ["ONE CAMPAIGN.", "FIVE LAYERS."] as const,
  art: chapter.archive,
  layers,
  figures: chapter.metrics.map(metric => ({
    display: metric.display,
    label: metric.label,
    period: metric.period,
    provenance: "Historical figure reported in Aiwa's published case study.",
  })) as readonly AnatomyFigure[],
  sourceHref: legacyCaseSource,
  caseHref: "/work/" + chapter.slug,
  window: { wholeEnd: 0.04, dissectEnd: 0.3, expandEnd: 0.9 } as StageWindow,
} as const;
