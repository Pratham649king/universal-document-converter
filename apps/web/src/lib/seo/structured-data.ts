import type { ToolFaqItem } from "@/lib/seo/tool-seo";
import { getSiteUrl } from "@/lib/seo/site-url";

const SCHEMA_CONTEXT = "https://schema.org";

export interface JsonLdObject {
  "@context": typeof SCHEMA_CONTEXT;
  "@type": string;
  [key: string]: unknown;
}

export function webApplicationJsonLd(params: {
  name: string;
  description: string;
  url: string;
  applicationCategory?: string;
}): JsonLdObject {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "WebApplication",
    name: params.name,
    description: params.description,
    url: params.url,
    applicationCategory: params.applicationCategory ?? "UtilitiesApplication",
    browserRequirements: "Requires JavaScript. Runs in a modern web browser.",
  };
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[],
  siteUrl = getSiteUrl(),
): JsonLdObject {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? siteUrl : `${siteUrl}${item.path}`,
    })),
  };
}

export function faqPageJsonLd(faq: ToolFaqItem[]): JsonLdObject {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

const FORBIDDEN_SCHEMA_KEYS = [
  "aggregateRating",
  "review",
  "award",
] as const;

export function validateJsonLdShape(value: unknown): string[] {
  const errors: string[] = [];
  if (!value || typeof value !== "object") {
    return ["JSON-LD must be an object"];
  }
  const obj = value as Record<string, unknown>;
  if (obj["@context"] !== SCHEMA_CONTEXT) {
    errors.push("@context must be https://schema.org");
  }
  if (typeof obj["@type"] !== "string" || !obj["@type"]) {
    errors.push("@type must be a non-empty string");
  }
  for (const key of FORBIDDEN_SCHEMA_KEYS) {
    if (key in obj) {
      errors.push(`forbidden key: ${key}`);
    }
  }
  return errors;
}

export function validateJsonLdGraph(graph: JsonLdObject[]): string[] {
  return graph.flatMap((node, index) =>
    validateJsonLdShape(node).map((e) => `[${index}] ${e}`),
  );
}
