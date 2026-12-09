"use client";
import { useEffect, useRef, type RefObject } from "react";
import { campaignsPortfolio } from "@/lib/campaigns-portfolio";
import { createCampaignStage, readCampaignColors, type CampaignProgress } from "./scene/create-campaign-stage";

const LANES = campaignsPortfolio.programs.map(p => p.lane);

/** Mounts the ogl field into the stage host, follows the theme, and tears everything down on unmount or failure. */
export default function CampaignsHeroScene({ host, progress, motion, onFail }: { host: HTMLElement; progress: RefObject<CampaignProgress>; motion: boolean; onFail: () => void }) {
  const failRef = useRef(onFail);
  useEffect(() => { failRef.current = onFail; }, [onFail]);
  useEffect(() => {
    const stage = createCampaignStage(host, readCampaignColors(host, LANES), progress.current, { motion });
    if (!stage) { failRef.current(); return; }
    // A lost context cannot be restored in-session: hand over to the poster.
    const canvas = host.querySelector("canvas");
    const lost = (event: Event) => { event.preventDefault(); failRef.current(); };
    canvas?.addEventListener("webglcontextlost", lost);
    const theme = new MutationObserver(() => stage.setColors(readCampaignColors(host, LANES)));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { canvas?.removeEventListener("webglcontextlost", lost); theme.disconnect(); stage.dispose(); };
  }, [host, progress, motion]);
  return null;
}
