"use client";

import { useEffect, useRef } from "react";

const BARS = 96;

/** Deterministic resting waveform: also the server render, the no-JS state
 * and the reduced-motion state, so the hero is complete without animation. */
function resting(i: number) {
  const x = i / (BARS - 1);
  const envelope = .35 + .65 * Math.sin(Math.PI * x) ** 1.4;
  const wave = .5 + .5 * Math.sin(i * .52) * Math.cos(i * .17 + 1);
  return Math.max(.06, Math.min(1, .08 + .62 * envelope * wave));
}

/**
 * "The noise", made visible: a waveform that rises on load, idles as a slow
 * swell and spikes under the pointer or with scroll velocity. It also writes
 * --noise / --hx to the hero so the headline letters can answer it.
 * Paused offscreen, while hidden and under reduced motion.
 */
export function WorkHeroSignal() {
  const strip = useRef<HTMLDivElement>(null);
  const bars = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const node = strip.current;
    const hero = node?.closest<HTMLElement>(".work-hero");
    if (!node || !hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const level = new Float32Array(BARS);          // current heights
    let px = -1, py = 0, energy = 0, noise = 0;    // pointer x (0..1), y, pointer energy, headline noise
    let lastY = window.scrollY, kick = 0, last = performance.now();
    const start = last;
    let raf = 0, visible = true;

    const move = (e: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const heroRect = hero.getBoundingClientRect();
      px = (e.clientX - rect.left) / rect.width;
      const dy = Math.abs(e.clientY - (rect.top + rect.height / 2));
      py = Math.max(0, 1 - dy / Math.max(heroRect.height * .8, 1));
      energy = Math.min(1, energy + .35);
    };
    const leave = () => { px = -1; };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const t = (now - start) / 1000;
      const y = window.scrollY; kick = Math.min(1, kick * .9 + Math.abs(y - lastY) / 90); lastY = y;
      energy *= .94;
      noise += ((px >= 0 ? Math.max(energy, py * .6) : kick * .5) - noise) * .08;
      hero.style.setProperty("--noise", noise.toFixed(3));
      hero.style.setProperty("--hx", (px >= 0 ? px : .5).toFixed(3));
      for (let i = 0; i < BARS; i++) {
        const x = i / (BARS - 1);
        const intro = Math.min(1, Math.max(0, (t - .15 - x * .9) / .7));      // left-to-right rise
        const eased = 1 - (1 - intro) ** 3;
        const idle = resting(i) * (.82 + .18 * Math.sin(t * 1.3 + i * .4));
        const near = px >= 0 ? Math.exp(-(((x - px) / .07) ** 2)) : 0;
        const spike = near * (.55 + .45 * Math.abs(Math.sin(t * 9 + i * 1.7))) * (.35 + .65 * Math.max(py, .25));
        const target = Math.min(1, (idle + spike + kick * .25 * Math.abs(Math.sin(t * 6 + i))) * eased);
        level[i] += (target - level[i]) * Math.min(1, dt * 14);
        const el = bars.current[i];
        if (el) {
          el.style.transform = "scaleY(" + Math.max(.03, level[i]).toFixed(3) + ")";
          el.dataset.hot = near > .35 ? "true" : "false";
        }
      }
      raf = requestAnimationFrame(frame);
    };
    const run = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    // Hold at zero until the first frame so the intro rise is visible.
    bars.current.forEach(el => { if (el) el.style.transform = "scaleY(.03)"; });
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) run(); }, { threshold: 0 });
    io.observe(node);
    document.addEventListener("visibilitychange", run);
    run();
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      document.removeEventListener("visibilitychange", run);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="work-hero__signal" aria-hidden="true">
      <div className="work-hero__bars" ref={strip}>
        {Array.from({ length: BARS }, (_, i) => (
          <span key={i} ref={el => { bars.current[i] = el; }} style={{ transform: "scaleY(" + resting(i).toFixed(3) + ")" }} />
        ))}
      </div>
    </div>
  );
}
