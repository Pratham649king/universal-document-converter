import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPage } from "@/components/converter/tool-page";
import { getToolByPath } from "@/config/tools";

export function makeToolPage(path: string) {
  const tool = getToolByPath(path);
  if (!tool) {
    throw new Error(`Unknown tool path: ${path}`);
  }

  const metadata: Metadata = {
    title: tool.title,
    description: tool.description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: tool.title,
      description: tool.description,
      url: path,
    },
  };

  function Page() {
    if (!getToolByPath(path)) notFound();
    return <ToolPage path={path} />;
  }

  return { metadata, Page };
}
