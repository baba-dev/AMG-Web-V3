"use client";

import { useEffect } from "react";
import { gsap } from "gsap";

export function TeamMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".crew main");
    const host = root?.querySelector<HTMLElement>(".crew-gl");
    if (!root || !host) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      let active = true;
      let dispose: (() => void) | undefined;
      const observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          gsap.from(target, {opacity: 0.25, y: 26, duration: .68, ease: "power3.out", clearProps: "opacity,transform"});
          const lines = target.querySelector("g");
          if (lines) gsap.from(lines, {rotation: -36, transformOrigin: "center", duration: 1.4, ease: "power3.out"});
        }
      });
      root.querySelectorAll("[data-enter]").forEach(el => observer.observe(el));
      gsap.from(root.querySelectorAll(".crew-hero p, .crew-hero h1, .crew-art"), {
        y: 18, opacity: .4, duration: .85, stagger: .07, ease: "power3.out", clearProps: "opacity,transform",
      });
      import("./sculpture").then(({mount}) => {
        if (active) dispose = mount(host);
      }).catch(() => { /* The server-rendered foil print remains in place. */ });
      return () => {
        active = false;
        observer.disconnect();
        root.querySelectorAll("[data-enter], .crew-print g").forEach(el => {
          gsap.killTweensOf(el);
          el.removeAttribute("style");
        });
        dispose?.();
      };
    });
    return () => media.revert();
  }, []);
  return null;
}
