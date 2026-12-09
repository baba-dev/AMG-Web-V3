"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { HeroFieldVariant } from "./hero-field";

const HeroField = dynamic(() => import("./hero-field"), { ssr: false });
const BurstLayer = dynamic(() => import("./burst-layer"), { ssr: false });

/** Mounts the single add-to-basket OGL burst layer (idle until used). */
export function ShopBurstLayer() { return <BurstLayer />; }

/** Decorative OGL hero artwork behind the hero copy. The page is complete without it (no WebGL, no JS, print). */
export function ShopHeroField({ variant, celebrate }: { variant: HeroFieldVariant; celebrate?: boolean }) {
  return <div className="shop-hero__field" aria-hidden="true"><HeroField variant={variant} celebrate={celebrate} /></div>;
}

/** Thanks-page hero: pulses once when the order status reports a paid order. */
export function ThanksHeroField() {
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    const on = () => setPaid(true);
    window.addEventListener("aiwa-shop-paid", on);
    return () => window.removeEventListener("aiwa-shop-paid", on);
  }, []);
  return <ShopHeroField variant="thanks" celebrate={paid} />;
}
