/**
 * Serializes a JSON-LD payload for a <script type="application/ld+json">
 * tag. Escapes "<" as its Unicode escape so the payload can never contain a
 * literal "</script>" (or "<script") sequence that would prematurely close
 * the surrounding tag or open a new one — the standard mitigation for the
 * </script>-breakout stored-XSS vector when injecting JSON via
 * dangerouslySetInnerHTML. "<" never appears in valid JSON output otherwise,
 * so this is safe for every JSON-LD payload regardless of shape.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
