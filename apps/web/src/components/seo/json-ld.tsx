import type { JsonLdObject } from "@/lib/seo/structured-data";
import { serializeJsonLd } from "@/lib/security/serialize-json-ld";

interface JsonLdProps {
  data: JsonLdObject | JsonLdObject[];
}

export function JsonLd({ data }: JsonLdProps) {
  const payload = Array.isArray(data) ? data : [data];
  return (
    <>
      {payload.map((node, index) => (
        <script
          key={`${node["@type"]}-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(node) }}
        />
      ))}
    </>
  );
}
