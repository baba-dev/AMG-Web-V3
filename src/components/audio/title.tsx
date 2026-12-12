/** A section title: the plain words in the display face, the last words in the italic emphasis face. */
export function Title({ id, parts }: { id: string; parts: readonly [string, string] }) {
  return <h2 id={id} className="au-title" data-reveal=""><span>{parts[0]}</span> <em>{parts[1]}</em></h2>;
}
