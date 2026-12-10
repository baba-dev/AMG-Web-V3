import Image from "next/image";
import { hasProductMedia, productMediaPath } from "@/lib/shop/product-media";

/** Bespoke launch artwork when available; canonical category art is the safe fallback. */
export function ShopThumb({ slug, fallbackSrc }: { slug: string; fallbackSrc: string }) {
  const bespoke = hasProductMedia(slug);
  return (
    <div className="shop-thumb" aria-hidden="true" data-media={bespoke ? "product" : "category"}>
      <Image
        src={bespoke ? productMediaPath(slug) : fallbackSrc}
        alt=""
        width={bespoke ? 1600 : 1200}
        height={bespoke ? 700 : 1200}
        unoptimized
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
