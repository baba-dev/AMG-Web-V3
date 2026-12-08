export const stepLabels = ["Agent", "Day", "Time", "Details", "Review"] as const;

export function ProgressRail({ step, onGo }: { step: number; onGo: (n: number) => void }) {
  return (
    <nav aria-label="Booking progress">
      <ol className="bk-rail" style={{ "--bk-progress": (step - 1) / (stepLabels.length - 1) } as React.CSSProperties}>
        {stepLabels.map((label, i) => {
          const n = i + 1, done = n < step;
          return (
            <li key={label} data-state={n === step ? "current" : done ? "done" : "todo"}>
              <button type="button" disabled={!done} aria-current={n === step ? "step" : undefined} onClick={() => onGo(n)}>
                <span className="bk-rail__n" aria-hidden="true">{String(n).padStart(2, "0")}</span>
                <span className="bk-rail__label">{label}</span>
                {done && <span className="bk-sr"> (completed, go back)</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
