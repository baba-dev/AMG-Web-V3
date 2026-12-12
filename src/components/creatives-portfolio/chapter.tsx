import type { CreativesChapter } from "@/lib/creatives-portfolio";
import { ChapterArt } from "./chapter-art";

/** One craft chapter. Everything is visible at rest; motion only enhances. */
export function Chapter({ chapter, index }: { chapter: CreativesChapter; index: number }) {
  const headingId = `cp-${chapter.id}-heading`;
  const { media } = chapter;
  return (
    <section id={`chapter-${chapter.id}`} className="cp-chapter" data-chapter={chapter.id} data-side={index % 2 === 0 ? "left" : "right"} aria-labelledby={headingId}>
      <div className="cp-chapter__text">
        <div className="cp-chapter__art" data-reveal=""><ChapterArt id={chapter.id} /></div>
        <p className="cp-meta" data-reveal="">{chapter.number} / {chapter.verb.toUpperCase()} / {chapter.discipline.toUpperCase()}</p>
        <h2 id={headingId} data-reveal="">{chapter.headline}</h2>
        <div className="cp-chapter__body" data-reveal="">{chapter.body.map(sentence => <p key={sentence}>{sentence}</p>)}</div>
      </div>
      <figure className="cp-chapter__media" data-reveal="">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={media.src}
          srcSet={`${media.smallSrc} 720w, ${media.src} ${media.width}w`}
          sizes="(min-width: 900px) 51vw, 94vw"
          alt={media.alt} width={media.width} height={media.height} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
        <figcaption className="cp-meta">{media.caption}</figcaption>
      </figure>
    </section>
  );
}
