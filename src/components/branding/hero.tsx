import { brandingContent as content } from "@/lib/branding";
import { StaticPoster } from "./static-poster";

/** The Branding hero. Task 3 adds the ogl scene in fly mode; this is the calm version used everywhere else. */
export function BrandingHero() {
  return (
    <header className="br-hero spec-pad">
      <div className="br-hero__text">
        <span className="spec-kicker">{content.kicker}</span>
        <p className="br-hero__headline"><span>{content.heroHeadline[0]}</span><em>{content.heroHeadline[1]}</em></p>
        <p className="br-hero__lead">{content.lead}</p>
      </div>
      <StaticPoster />
    </header>
  );
}
