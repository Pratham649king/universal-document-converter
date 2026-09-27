import type { ConversionToolId } from "@udc/conversion-core";

export type ToolStatus = "supported" | "experimental" | "planned";

export interface ToolDefinition {
  id: ConversionToolId;
  path: string;
  title: string;
  description: string;
  status: ToolStatus;
  accept: string;
  multiple: boolean;
  category: "pdf" | "image" | "text";
  privacyLocal: boolean;
}

export const TOOLS: ToolDefinition[] = [
  {
    id: "merge-pdf",
    path: "/merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDFs into one file in your browser.",
    status: "supported",
    accept: ".pdf,application/pdf",
    multiple: true,
    category: "pdf",
    privacyLocal: true,
  },
  {
    id: "split-pdf",
    path: "/split-pdf",
    title: "Split PDF",
    description: "Split a PDF into separate pages — processed locally.",
    status: "supported",
    accept: ".pdf,application/pdf",
    multiple: false,
    category: "pdf",
    privacyLocal: true,
  },
  {
    id: "rotate-pdf",
    path: "/rotate-pdf",
    title: "Rotate PDF",
    description: "Rotate all pages 90° clockwise in your browser.",
    status: "supported",
    accept: ".pdf,application/pdf",
    multiple: false,
    category: "pdf",
    privacyLocal: true,
  },
  {
    id: "jpg-to-pdf",
    path: "/jpg-to-pdf",
    title: "JPG to PDF",
    description: "Turn JPG photos into a PDF without uploading.",
    status: "supported",
    accept: ".jpg,.jpeg,image/jpeg",
    multiple: false,
    category: "pdf",
    privacyLocal: true,
  },
  {
    id: "png-to-pdf",
    path: "/png-to-pdf",
    title: "PNG to PDF",
    description: "Convert PNG images to PDF locally.",
    status: "supported",
    accept: ".png,image/png",
    multiple: false,
    category: "pdf",
    privacyLocal: true,
  },
  {
    id: "images-to-pdf",
    path: "/images-to-pdf",
    title: "Images to PDF",
    description: "Combine multiple JPG or PNG images into one PDF.",
    status: "supported",
    accept: ".jpg,.jpeg,.png,image/jpeg,image/png",
    multiple: true,
    category: "pdf",
    privacyLocal: true,
  },
  {
    id: "pdf-to-jpg",
    path: "/pdf-to-jpg",
    title: "PDF to JPG",
    description: "Export each PDF page as a JPG image in your browser.",
    status: "supported",
    accept: ".pdf,application/pdf",
    multiple: false,
    category: "pdf",
    privacyLocal: true,
  },
  {
    id: "pdf-to-png",
    path: "/pdf-to-png",
    title: "PDF to PNG",
    description: "Export PDF pages as PNG images locally.",
    status: "supported",
    accept: ".pdf,application/pdf",
    multiple: false,
    category: "pdf",
    privacyLocal: true,
  },
  {
    id: "pdf-to-txt",
    path: "/pdf-to-text",
    title: "PDF to Text",
    description: "Extract selectable text from PDFs (not OCR for scans).",
    status: "supported",
    accept: ".pdf,application/pdf",
    multiple: false,
    category: "pdf",
    privacyLocal: true,
  },
  {
    id: "txt-to-pdf",
    path: "/txt-to-pdf",
    title: "Text to PDF",
    description: "Create a PDF from a plain text file.",
    status: "supported",
    accept: ".txt,text/plain",
    multiple: false,
    category: "text",
    privacyLocal: true,
  },
  {
    id: "jpg-to-png",
    path: "/jpg-to-png",
    title: "JPG to PNG",
    description: "Convert JPG to PNG in your browser.",
    status: "supported",
    accept: ".jpg,.jpeg,image/jpeg",
    multiple: false,
    category: "image",
    privacyLocal: true,
  },
  {
    id: "png-to-jpg",
    path: "/png-to-jpg",
    title: "PNG to JPG",
    description: "Convert PNG to JPG locally.",
    status: "supported",
    accept: ".png,image/png",
    multiple: false,
    category: "image",
    privacyLocal: true,
  },
  {
    id: "compress-image",
    path: "/compress-image",
    title: "Compress Image",
    description: "Reduce image file size with adjustable quality.",
    status: "supported",
    accept: ".jpg,.jpeg,.png,.webp,image/*",
    multiple: false,
    category: "image",
    privacyLocal: true,
  },
  {
    id: "resize-image",
    path: "/resize-image",
    title: "Resize Image",
    description: "Resize images to fit max dimensions.",
    status: "supported",
    accept: ".jpg,.jpeg,.png,.webp,image/*",
    multiple: false,
    category: "image",
    privacyLocal: true,
  },
];

export function getToolByPath(path: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.path === path);
}

export function getSupportedTools(): ToolDefinition[] {
  return TOOLS.filter((t) => t.status === "supported");
}
