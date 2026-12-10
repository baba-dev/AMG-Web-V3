"use client";

import { useCallback, type Ref } from "react";
import { Menu, X } from "lucide-react";
import { AiwaBrand } from "@/components/aiwa-brand";
import { AiwaShopCta } from "@/components/aiwa-shop-cta";
import { ModeToggle } from "@/components/mode-toggle";
import { AiwaMegaMenu } from "@/components/aiwa-mega-menu";

type Props = {
  variant: "hero" | "inner";
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  headerRef?: Ref<HTMLElement>;
};

/** One accessible navigation shell; route-specific layout/hero motion stays in its owner. */
export function AiwaHeader({ variant, mobileOpen, onMobileOpenChange, headerRef }: Props) {
  const hero = variant === "hero";
  const closeMobile = useCallback(() => onMobileOpenChange(false), [onMobileOpenChange]);
  return (
    <header ref={headerRef} className={hero ? "aiwa-header" : "aiwa-inner-header"} data-inner-header={hero ? undefined : true}>
      <a className="aiwa-inner-header__skip" href="#main-content">SKIP TO CONTENT</a>
      <AiwaBrand />
      <AiwaMegaMenu variant={variant} mobileOpen={mobileOpen} onMobileClose={closeMobile} />
      <div className={hero ? "aiwa-header__utility" : "aiwa-inner-header__tools"}>
        <AiwaShopCta />
        <ModeToggle />
        <button className={hero ? "aiwa-header__menu-toggle" : "aiwa-inner-header__menu"}
          type="button" aria-expanded={mobileOpen} aria-controls={`aiwa-mega-mobile-${variant}`}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          onClick={() => onMobileOpenChange(!mobileOpen)}>
          {mobileOpen ? <X size={25} aria-hidden="true" /> : <Menu size={25} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
