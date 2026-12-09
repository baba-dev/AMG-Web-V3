/** Pages _headers does not apply to Functions; keep private API responses non-cacheable. */
type Context = { next: () => Promise<Response> };
export async function onRequest({ next }: Context): Promise<Response> {
  let response: Response;
  try { response = await next(); }
  catch {
    console.error("api_unhandled_error");
    response = new Response(JSON.stringify({ error: "Service temporarily unavailable." }), {
      status: 503, headers: { "Content-Type": "application/json" },
    });
  }
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("X-Frame-Options", "DENY");
  headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
