import type { CSSProperties } from "react";
import type { WorkMediaAsset } from "@/lib/work/media";

type Props = Readonly<{
  asset: WorkMediaAsset;
  className?: string;
  sizes: string;
  priority?: boolean;
  alt?: string;
  active?: boolean;
  ariaHidden?: boolean;
}>;

export function WorkMedia({ asset, className, sizes, priority = false, alt, active, ariaHidden }: Props) {
  const variants = [...asset.variants].sort((a, b) => a.width - b.width);
  const largest = variants.at(-1)!;
  const srcSet = variants.map(item => `${item.src} ${item.width}w`).join(", ");
  const style = {
    objectPosition: `${asset.focalPoint.x}% ${asset.focalPoint.y}%`,
  } as CSSProperties;

  // The explicit local srcSet is the static-export image pipeline; Next's
  // runtime optimizer is intentionally unavailable on Cloudflare Pages.
  // eslint-disable-next-line @next/next/no-img-element
  return <img
    className={className}
    src={largest.src}
    srcSet={srcSet}
    sizes={sizes}
    width={largest.width}
    height={largest.height}
    alt={alt ?? asset.alt}
    loading={priority ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : "auto"}
    decoding="async"
    style={style}
    data-media-id={asset.id}
    data-media-provenance={asset.provenance}
    data-active={active}
    aria-hidden={ariaHidden}
  />;
}
