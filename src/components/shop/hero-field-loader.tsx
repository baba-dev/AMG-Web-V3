"use client";
import dynamic from "next/dynamic";
import type { HeroFieldVariant } from "./hero-field";

const HeroField = dynamic(() => import("./hero-field"), { ssr: false });

/** Decorative OGL hero artwork behind the hero copy. The page is complete without it (no WebGL, no JS, print). */
export function ShopHeroField({ variant, celebrate }: { variant: HeroFieldVariant; celebrate?: boolean }) {
  return <div className="shop-hero__field" aria-hidden="true"><HeroField variant={variant} celebrate={celebrate} /></div>;
}
