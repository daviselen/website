// A JSON-LD <script>. Children, not dangerouslySetInnerHTML: React inserts the
// string as a text node, so the script's textContent is exactly the JSON and
// JSON.parse() round-trips it.
//
// The "<" escape is the standard JSON-LD hardening. Some of this data is raw
// third-party HTML (job descriptions from ADP's editor), and a literal
// "</script>" in it would end the tag early in any context that re-parses the
// output as HTML. "<" parses back to "<" identically.
export default function JsonLd({ data }) {
  return (
    <script type="application/ld+json">
      {JSON.stringify(data).replace(/</g, "\\u003c")}
    </script>
  );
}
