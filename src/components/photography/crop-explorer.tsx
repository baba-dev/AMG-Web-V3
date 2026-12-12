"use client";
import { useId, useState } from "react";
import { cropFormats } from "@/lib/photography";

const SCENE = 16 / 9;
const FOCUS = { x: 0.6, y: 0.54 };

/** Frame of a given ratio inside the 16:9 scene, centred on the subject and kept inside the picture. Returned as 0..1 fractions. */
export function cropBox(ratio: number) {
  const w = ratio >= SCENE ? 1 : ratio / SCENE, h = ratio >= SCENE ? SCENE / ratio : 1;
  const left = Math.min(1 - w, Math.max(0, FOCUS.x - w / 2)), top = Math.min(1 - h, Math.max(0, FOCUS.y - h / 2));
  return { left, top, w, h };
}

/** One original studio scene, five deliverable crops. Illustrates why a shoot is framed for every format. */
export function CropExplorer() {
  const [active, setActive] = useState<(typeof cropFormats)[number]["id"]>("wide");
  const uid = useId();
  const current = cropFormats.find(f => f.id === active) ?? cropFormats[4];
  const box = cropBox(current.ratio);
  const onKey = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = cropFormats[(index + step + cropFormats.length) % cropFormats.length];
    setActive(next.id);
    document.getElementById(uid + next.id)?.focus();
  };
  return (
    <div className="ph-crop" data-crop={active}>
      <div className="ph-crop__stage">
        <svg className="ph-crop__scene" viewBox="0 0 1600 900" role="img" aria-label="Original studio illustration: a tall glass bottle on a stepped plinth in front of an arched window, with warm light across the wall" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={uid + "wall"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e9b27a" /><stop offset=".55" stopColor="#c9805a" /><stop offset="1" stopColor="#6e3b3a" /></linearGradient>
            <linearGradient id={uid + "floor"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2430" /><stop offset="1" stopColor="#1d1218" /></linearGradient>
            <radialGradient id={uid + "glow"} cx=".3" cy=".4" r=".7"><stop offset="0" stopColor="#fff3d6" stopOpacity=".95" /><stop offset="1" stopColor="#fff3d6" stopOpacity="0" /></radialGradient>
            <linearGradient id={uid + "glass"} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".1" /><stop offset=".4" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity=".12" /></linearGradient>
          </defs>
          <rect width="1600" height="900" fill={`url(#${uid}wall)`} />
          <path d="M120 760V330a210 210 0 0 1 420 0v430z" fill="#2a1a22" />
          <path d="M150 760V335a180 180 0 0 1 360 0v425z" fill={`url(#${uid}glow)`} />
          <path d="M330 150v610M150 400h360" stroke="#2a1a22" strokeWidth="14" />
          <path d="M1060 0h160v900h-160zM1300 0h60v900h-60z" fill="#000" opacity=".06" />
          <path d="M520 770 L1180 770 L1500 900 L300 900z" fill="#000" opacity=".22" />
          <rect y="760" width="1600" height="140" fill={`url(#${uid}floor)`} />
          <path d="M700 770 L1240 770 L1560 880 L560 880z" fill="#fff3d6" opacity=".16" />
          <rect x="780" y="650" width="360" height="130" rx="6" fill="#efe3d3" />
          <rect x="830" y="560" width="260" height="95" rx="6" fill="#e0cfba" />
          <g>
            <rect x="900" y="270" width="120" height="300" rx="34" fill="#9f3a2c" />
            <rect x="900" y="270" width="120" height="300" rx="34" fill={`url(#${uid}glass)`} />
            <rect x="935" y="190" width="50" height="95" rx="10" fill="#d9a54a" />
            <rect x="925" y="168" width="70" height="30" rx="8" fill="#1d1218" />
            <rect x="918" y="395" width="84" height="96" rx="4" fill="#f5efe4" opacity=".92" />
            <path d="M930 425h60M930 445h40" stroke="#1d1218" strokeWidth="5" strokeLinecap="round" />
          </g>
          <ellipse cx="1000" cy="772" rx="150" ry="14" fill="#000" opacity=".25" />
          <circle cx="1220" cy="215" r="6" fill="#fff3d6" opacity=".8" /><circle cx="1330" cy="330" r="4" fill="#fff3d6" opacity=".6" /><circle cx="1180" cy="470" r="9" fill="#fff3d6" opacity=".35" />
        </svg>
        <div className="ph-crop__frame" aria-hidden="true" style={{ left: box.left * 100 + "%", top: box.top * 100 + "%", width: box.w * 100 + "%", height: box.h * 100 + "%" }}>
          <i /><i /><i /><i />
          <span>{current.label}</span>
        </div>
      </div>
      <div className="ph-crop__panel">
        <div role="radiogroup" aria-label="Choose an output format" className="ph-crop__tabs">
          {cropFormats.map((format, i) => (
            <button key={format.id} id={uid + format.id} type="button" role="radio" aria-checked={active === format.id} tabIndex={active === format.id ? 0 : -1}
              onClick={() => setActive(format.id)} onKeyDown={event => onKey(event, i)}>
              <span>{format.label}</span><small>{format.use}</small>
            </button>
          ))}
        </div>
        <p className="ph-crop__note" aria-live="polite"><strong>{current.use} / {current.label}</strong> {current.note}</p>
      </div>
    </div>
  );
}
