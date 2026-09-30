import { notFound } from "next/navigation";
import { ToolPage } from "@/components/converter/tool-page";
import { getToolByPath } from "@/config/tools";
import { buildToolMetadata } from "@/lib/seo/metadata";

export function makeToolPage(path: string) {
  const tool = getToolByPath(path);
  if (!tool) {
    throw new Error(`Unknown tool path: ${path}`);
  }

  const metadata = buildToolMetadata(tool);

  function Page() {
    if (!getToolByPath(path)) notFound();
    return <ToolPage path={path} />;
  }

  return { metadata, Page };
}
