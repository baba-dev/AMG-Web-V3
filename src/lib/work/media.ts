export type MediaProvenance =
  | "authentic-client-work"
  | "published-aiwa-archive"
  | "verified-product-capture"
  | "conceptual-editorial-art";

export type WorkMediaRole =
  | "landscape-cover"
  | "gallery-cover"
  | "list-thumbnail"
  | "mobile-cover"
  | "case-study-opening"
  | "detail-study-a"
  | "detail-study-b"
  | "execution-showcase"
  | "social-preview";

export type WorkMediaVariant = Readonly<{
  src: `/media/${string}.webp`;
  width: number;
  height: number;
}>;

export type WorkMediaAsset = Readonly<{
  id: string;
  roles: readonly [WorkMediaRole, ...WorkMediaRole[]];
  alt: string;
  aspectRatio: `${number}:${number}`;
  focalPoint: Readonly<{ x: number; y: number }>;
  provenance: MediaProvenance;
  publicationStatus: "approved-publication" | "approved-conceptual";
  sourceAttribution: string;
  caption?: string;
  treatment?: "contain" | "cover";
  variants: readonly [WorkMediaVariant, ...WorkMediaVariant[]];
}>;

export type WorkMediaCollection = readonly WorkMediaAsset[];

type ConceptualMediaInput = Readonly<{
  slug: string;
  alt: string;
  focalPoint?: Readonly<{ x: number; y: number }>;
  caption: string;
  archive?: Readonly<{
    alt: string;
    label: string;
  }>;
}>;

const variant = (src: `/media/${string}.webp`, width: number, height: number): WorkMediaVariant => ({ src, width, height });

/**
 * All generated imagery is disclosed as conceptual. The optional archive
 * record is limited to media Aiwa previously published on its own website.
 * Pending-rights technology captures deliberately do not enter this public
 * registry.
 */
export function createWorkMedia(input: ConceptualMediaInput): WorkMediaCollection {
  const root = `/media/work/${input.slug}` as const;
  const focalPoint = input.focalPoint ?? { x: 50, y: 50 };
  const common = {
    focalPoint,
    provenance: "conceptual-editorial-art" as const,
    publicationStatus: "approved-conceptual" as const,
    sourceAttribution: "Original Aiwa V3 editorial artwork created for portfolio presentation; not a client deliverable.",
    caption: input.caption,
    treatment: "cover" as const,
  };
  const assets: WorkMediaAsset[] = [
    {
      ...common,
      id: `${input.slug}-landscape-cover`,
      roles: ["landscape-cover", "case-study-opening"],
      alt: input.alt,
      aspectRatio: "16:9",
      variants: [
        variant(`${root}/cover-640.webp`, 640, 360),
        variant(`${root}/cover-960.webp`, 960, 540),
        variant(`${root}/cover-1440.webp`, 1440, 810),
      ],
    },
    {
      ...common,
      id: `${input.slug}-gallery-cover`,
      roles: ["gallery-cover", "list-thumbnail"],
      alt: input.alt,
      aspectRatio: "4:3",
      variants: [
        variant(`${root}/list-320.webp`, 320, 240),
        variant(`${root}/gallery-640.webp`, 640, 480),
        variant(`${root}/gallery-960.webp`, 960, 720),
      ],
    },
    {
      ...common,
      id: `${input.slug}-mobile-cover`,
      roles: ["mobile-cover"],
      alt: input.alt,
      aspectRatio: "4:5",
      variants: [variant(`${root}/mobile-640.webp`, 640, 800)],
    },
    {
      ...common,
      id: `${input.slug}-detail-a`,
      roles: ["detail-study-a"],
      alt: input.alt,
      aspectRatio: "4:5",
      variants: [variant(`${root}/detail-portrait-960.webp`, 960, 1200)],
    },
    {
      ...common,
      id: `${input.slug}-detail-b`,
      roles: ["detail-study-b"],
      alt: input.alt,
      aspectRatio: "3:2",
      variants: [variant(`${root}/detail-landscape-1440.webp`, 1440, 960)],
    },
    {
      ...common,
      id: `${input.slug}-social-preview`,
      roles: ["social-preview"],
      alt: input.alt,
      aspectRatio: "40:21",
      variants: [variant(`${root}/social-1200x630.webp`, 1200, 630)],
    },
    {
      ...common,
      id: `${input.slug}-editorial-execution`,
      roles: ["execution-showcase"],
      alt: input.alt,
      aspectRatio: "3:2",
      variants: [variant(`${root}/detail-landscape-1440.webp`, 1440, 960)],
    },
  ];

  if (input.archive) {
    assets.push({
      id: `${input.slug}-published-archive`,
      roles: ["execution-showcase"],
      alt: input.archive.alt,
      aspectRatio: "1:1",
      focalPoint: { x: 50, y: 50 },
      provenance: "published-aiwa-archive",
      publicationStatus: "approved-publication",
      sourceAttribution: input.archive.label,
      caption: "Artwork recovered from Aiwa's former public website archive.",
      treatment: "contain",
      variants: [
        variant(`${root}/archive-320.webp`, 320, 320),
        variant(`${root}/archive-640.webp`, 640, 640),
        variant(`${root}/archive-1080.webp`, 1080, 1080),
      ],
    });
  }
  return assets;
}

export function mediaForRole(media: WorkMediaCollection, role: WorkMediaRole): WorkMediaAsset {
  const asset = media.find(item => item.roles.includes(role));
  if (!asset) throw new Error(`Missing Work media role: ${role}`);
  return asset;
}

export function authenticMediaForRole(media: WorkMediaCollection, role: WorkMediaRole): WorkMediaAsset | undefined {
  return media.find(item => item.roles.includes(role) && item.provenance !== "conceptual-editorial-art");
}
