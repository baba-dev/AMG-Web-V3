import { Aperture, AudioLines, Move3D, Sun } from "lucide-react";
import "./film-equipment.css";

const equipment = [
  {
    type: "Camera", icon: Aperture, maker: "ARRI", model: "ALEXA 35",
    detail: "17 stops of dynamic range",
    copy: "When a face is in shade against a bright Muscat sky, we use the ALEXA 35 to hold detail in both. That gives our colourist room to shape the contrast while keeping skin tones natural.",
  },
  {
    type: "Movement", icon: Move3D, maker: "DJI", model: "RS 4 Pro",
    detail: "Three-axis stabilisation",
    copy: "For a walk-through or a tracking shot, we balance a compact camera on the RS 4 Pro. The gimbal smooths the operator’s steps so your eye stays with the subject.",
  },
  {
    type: "Lighting", icon: Sun, maker: "Aputure", model: "STORM 1200x",
    detail: "Adjustable colour and tint",
    copy: "Daylight through a window and overhead lights can give the same face two different colours. We tune the STORM 1200x to bring them together and keep the look consistent between takes.",
  },
  {
    type: "Sound", icon: AudioLines, maker: "Sennheiser", model: "MKH 416",
    detail: "Directional shotgun microphone",
    copy: "On location, we aim the MKH 416 at the speaker from just outside the frame. Its directional pickup helps separate the voice from the bustle around it.",
  },
] as const;

function Drawing({ type }: { type: typeof equipment[number]["type"] }) {
  return (
    <svg className="kit-drawing" viewBox="0 0 400 224" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <g opacity=".25" strokeWidth="1">
        <path d="M20 112H380M200 12V212" strokeDasharray="2 6"/>
        <circle cx="200" cy="112" r="96" strokeDasharray="1 7"/>
        <path d="M16 32V16H32 M368 16H384V32 M16 192V208H32 M368 208H384V192"/>
      </g>
      <g className="kit-object">
        {type==="Camera" && <>
          <path className="kit-solid" d="M64 82h31v76H64zM95 70l14-11h113l19 21v87H95zM120 59V30h106v11h-79v18M114 167h117v12H114z"/>
          <rect x="109" y="78" width="76" height="54" rx="5"/>
          <path d="M117 86h60v27h-60zM120 144h56M120 151h56M134 179h78v9h-78z"/>
          <circle cx="204" cy="124" r="11"/><circle cx="204" cy="92" r="6" className="kit-glow"/>
          <path className="kit-solid" d="M241 94h22V83h46l35-15v99l-35-15h-46v-10h-22z"/>
          <path d="M249 94v48M263 94v48M309 83v69M334 73v89M72 91v57"/>
          <path className="kit-stroke" d="M295 84v67M121 102h8l5-9 6 13 8-6h22"/>
          {Array.from({length:5},(_,i)=><path key={i} d={`M${271+i*4} 88v59`} opacity=".55"/>)}
        </>}
        {type==="Movement" && <>
          <path className="kit-solid" d="M184 135h32v66h-32zM181 128h38v14h-38zM139 84v22h122V66h12v52H127V84z"/>
          <path d="M160 106V54h24l7-12h26l9 12h17v52M184 149h32M184 193h32M200 118v10"/>
          <circle cx="200" cy="78" r="25" className="kit-solid"/><circle cx="200" cy="78" r="17"/>
          <circle cx="133" cy="82" r="15" className="kit-solid"/><circle cx="267" cy="64" r="15" className="kit-solid"/>
          <path className="kit-stroke" d="M187 78a13 13 0 0 1 13-13M110 65a30 30 0 0 0 5 41l-10-2m10 2-2-10M291 85a32 32 0 0 0-2-44l10 2m-10-2 1 10"/>
          <circle cx="200" cy="162" r="6"/><path d="M193 177h14m-14 5h14"/>
        </>}
        {type==="Lighting" && <>
          <path className="kit-glow" opacity=".2" d="M266 38l113-30v166l-113-35z"/>
          <path className="kit-solid" d="M84 54h124v73H84zM208 65l58-27v102l-58-25zM71 68h13v45H71z"/>
          <path d="M109 127v26h60V98h-12v43h-36v-14M132 154h15v40h-15zM120 194h40M218 63v55M100 68h42v42h-42z"/>
          <circle cx="163" cy="90" r="12"/>
          {Array.from({length:6},(_,i)=><path key={i} d={`M106 ${74+i*6}h30`}/>)}
          <path className="kit-stroke" d="M266 39v100M285 90h70m-70-24 59-16m-59 64 59 16"/>
        </>}
        {type==="Sound" && <g transform="rotate(-18 200 112)">
          <rect className="kit-solid" x="55" y="98" width="263" height="28" rx="5"/>
          <path d="M68 98v28M145 98v28M310 98v28M55 104H38v16h17"/>
          {Array.from({length:28},(_,i)=><path key={i} d={`M${160+i*5} 104v16`}/>)}
          <path className="kit-stroke" d="M331 100q10 12 0 24M342 90q19 22 0 44M354 80q26 32 0 64M81 112h12l6-6 9 12 6-6h17"/>
        </g>}
      </g>
    </svg>
  );
}

export function FilmEquipment() {
  return (
    <section className="fm-kit" aria-labelledby="film-kit-title">
      <header>
        <h2 id="film-kit-title">Behind<br/><em>the shot</em></h2>
        <p>We choose our kit for the demands of each scene. Here’s what we use to keep the image, movement, light and sound working together.</p>
      </header>
      <ol>
        {equipment.map(({type,icon: Icon,maker,model,detail,copy},i)=>(
          <li key={model}>
            <div className="kit-plate">
              <div className="kit-label"><Icon size={20} aria-hidden="true"/>{type}<span>0{i+1} / 04</span></div>
              <Drawing type={type}/>
              <div className="kit-label">{detail}</div>
            </div>
            <div className="kit-copy">
              <h3><span>{maker} </span>{model}</h3>
              <p>{copy}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
