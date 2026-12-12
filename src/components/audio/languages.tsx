import type { AudioContent } from "@/lib/audio";
import { Title } from "./title";

/** Arabic, English and multilingual voiceover as three large, quiet tiles. Plain text, readable with no JavaScript. */
export function Languages({ languages }: { languages: AudioContent["languages"] }) {
  return (
    <section id="languages" className="au-languages spec-pad" aria-labelledby="languages-heading">
      <span className="au-kicker">{languages.kicker}</span>
      <Title id="languages-heading" parts={languages.title} />
      <p className="au-languages__line" data-reveal="">{languages.line}</p>
      <ul className="au-languages__list">
        {languages.items.map((item, i) => (
          <li key={item.id} className="au-languages__item" data-language={item.id} data-reveal="" data-reveal-delay={i * 0.1}>
            <span className="au-languages__label">{item.label}</span>
            <span className="au-languages__note">{item.note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
