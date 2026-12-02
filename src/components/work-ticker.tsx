import { workProjects } from "@/lib/work/projects";
import "./work-motion.css";

const defaultWords = [...workProjects.map((project) => project.client), "BEYOND THE NOISE"];

function Star() {
  return (
    <svg className="work-ticker__star" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="M12 0l2.2 8.1L21 3.5l-4.6 6.8L24 12l-7.6 1.7L21 20.5l-6.8-4.6L12 24l-2.2-8.1L3 20.5l4.6-6.8L0 12l7.6-1.7L3 3.5l6.8 4.6z" fill="currentColor" />
    </svg>
  );
}

/** Decorative client-name ticker; the real client list is in the directory below. */
export function WorkTicker({ words = defaultWords }: { words?: readonly string[] }) {
  const group = (suffix: string) => (
    <ul className="work-ticker__group" key={suffix}>
      {words.map((word, index) => (
        <li key={word + suffix}>
          {index % 2 ? <em>{word}</em> : <span>{word}</span>}
          <Star />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="work-ticker" aria-hidden="true" data-work-ticker>
      <div className="work-ticker__track">{group("a")}{group("b")}</div>
    </div>
  );
}
