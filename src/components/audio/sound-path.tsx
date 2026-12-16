import type { PathNodeId } from "@/lib/audio";

/** One small original glyph per step from brief to master; decorative, the list text carries the meaning. */
const glyphs: Record<PathNodeId, React.ReactNode> = {
  brief: <><rect x="22" y="18" width="56" height="64" rx="6" className="ip-ink" /><path d="M34 38h32M34 50h32M34 62h18" className="ip-ink" /><circle cx="68" cy="68" r="5" className="ip-fill" /></>,
  voice: <><rect x="38" y="14" width="24" height="42" rx="12" className="ip-ink" /><path d="M26 46c0 14 10 24 24 24s24-10 24-24M50 70v14M38 84h24" className="ip-ink" /><circle cx="50" cy="32" r="4" className="ip-fill" /></>,
  sound: <><path d="M20 40h14l18-16v52L34 60H20z" className="ip-ink" /><path d="M62 36c6 8 6 20 0 28M72 28c10 14 10 30 0 44" className="ip-ink" /><circle cx="84" cy="50" r="3" className="ip-fill" /></>,
  master: <><path d="M26 20v60M50 20v60M74 20v60" className="ip-ink" /><rect x="19" y="56" width="14" height="10" rx="2" className="ip-soft" /><rect x="43" y="30" width="14" height="10" rx="2" className="ip-fill" /><rect x="67" y="46" width="14" height="10" rx="2" className="ip-soft" /></>,
};

/** The route of a message as an ordered list of parts, each with its glyph and a connector that draws between neighbours. */
export function SoundPath({ nodes }: { nodes: readonly { id: PathNodeId; label: string; line: string }[] }) {
  return (
    <ol className="au-aim" data-aim>
      {nodes.map((node, i) => (
        <li key={node.id} className="au-aim__node" data-node={node.id} data-reveal="" data-reveal-delay={i * 0.1} style={{ "--node-i": i } as React.CSSProperties}>
          <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className="ip">{glyphs[node.id]}</svg>
          <span className="au-aim__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <strong>{node.label}</strong>
          <span>{node.line}</span>
        </li>
      ))}
    </ol>
  );
}
