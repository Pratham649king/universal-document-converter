import type { Metadata } from "next";
import type { ToolDefinition } from "@/config/tools";
import { getToolSeo } from "@/lib/seo/tool-seo";

export function buildToolMetadata(tool: ToolDefinition): Metadata {
  const seo = getToolSeo(tool);
  const path = tool.path;

  return {
    title: { absolute: seo.metaTitle },
    description: seo.metaDescription,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: seo.metaTitle,
      description: seo.metaDescription,
      url: path,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: seo.metaTitle,
      description: seo.metaDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}
