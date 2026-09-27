import type { ConversionEventRecord } from "./types.js";

export interface ToolLabelResolver {
  (toolId: string): string | null;
}

export interface HistoryRowView {
  id: string;
  label: string;
  detail: string;
  status: "completed" | "failed";
  when: string;
}

export function formatHistoryRow(
  event: ConversionEventRecord,
  resolveToolLabel: ToolLabelResolver,
): HistoryRowView {
  const label = resolveToolLabel(event.toolId) ?? event.toolId;
  const parts: string[] = [];
  if (event.pageCountBucket) {
    parts.push(event.pageCountBucket);
  }
  parts.push(event.success ? "Completed" : "Failed");
  return {
    id: event.id,
    label,
    detail: parts.join(" · "),
    status: event.success ? "completed" : "failed",
    when: event.createdAt,
  };
}
