/** Server-rendered factual schema, with script-safe serialization. */
export function SearchJsonLd({data}:{data:object}) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>;
}
