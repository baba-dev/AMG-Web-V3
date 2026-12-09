const steps = ["Basket", "Details", "Payment", "Brief"] as const;

/** Where the customer is in the purchase. Purely informational; `current` is 0-based. */
export function ShopSteps({ current }: { current: 0 | 1 | 2 | 3 }) {
  return (
    <ol className="shop-steps" aria-label="Purchase steps">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === current ? "step" : undefined} data-state={i < current ? "done" : i === current ? "now" : "next"}>
          <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{s}
        </li>
      ))}
    </ol>
  );
}
