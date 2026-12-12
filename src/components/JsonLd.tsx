/** Renders schema.org JSON-LD. Content is serialised by us (never user HTML); "<" is escaped to be safe inside <script>. */
export function JsonLd({ data }: { data: object | object[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
