import type { ConversionToolId } from "@udc/conversion-core";
import type { ToolDefinition } from "@/config/tools";
import { getToolByPath, getSupportedTools } from "@/config/tools";

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolSeoContent {
  metaTitle: string;
  metaDescription: string;
  intro: string;
  howToUse: string[];
  inputFormats: string;
  outputFormats: string;
  limitations: string[];
  faq: ToolFaqItem[];
  relatedToolIds: ConversionToolId[];
}

const LOCAL_PROCESSING =
  "Conversion runs in your browser; your file is not uploaded to our servers for this tool.";

const ACCOUNT_FAQ: ToolFaqItem = {
  question: "Do I need an account?",
  answer:
    "No. Guest use is supported. Optional accounts only store preferences, favorites, and metadata-only history — never your files.",
};

const UPLOAD_FAQ: ToolFaqItem = {
  question: "Is my file uploaded to your servers?",
  answer: LOCAL_PROCESSING,
};

const WATERMARK_FAQ: ToolFaqItem = {
  question: "Will you add a watermark to my download?",
  answer:
    "No branding is added to your file. Only the Watermark PDF tool adds text that you enter yourself.",
};

function baseFaq(extra: ToolFaqItem[] = []): ToolFaqItem[] {
  return [ACCOUNT_FAQ, UPLOAD_FAQ, WATERMARK_FAQ, ...extra];
}

const SEO = {
  "merge-pdf": {
    metaTitle: "Merge PDF — Combine Files in Your Browser",
    metaDescription:
      "Merge multiple PDFs into one file locally. Free, no signup, no upload to our servers.",
    intro:
      "Combine PDFs in the order you choose. Processing stays on your device — useful for reports, scans, and handouts.",
    howToUse: [
      "Select two or more PDF files (order matches merge order).",
      "Click Convert and wait for processing to finish.",
      "Download the merged PDF.",
    ],
    inputFormats: "PDF",
    outputFormats: "Single PDF",
    limitations: [
      "Very large PDFs may exceed available device memory.",
      "Encrypted PDFs may fail until unlocked.",
    ],
    faq: baseFaq([
      {
        question: "Can I change the page order before merging?",
        answer:
          "File order in the picker determines merge order. Reorder files in your file dialog, or merge first then use Reorder PDF Pages.",
      },
    ]),
    relatedToolIds: ["split-pdf", "rotate-pdf", "extract-pdf-pages"],
  },
  "split-pdf": {
    metaTitle: "Split PDF — Separate Pages in Your Browser",
    metaDescription:
      "Split a PDF into individual page files locally. Free PDF splitter with no forced account.",
    intro:
      "Extract each page of a PDF as its own file. Runs locally in your browser.",
    howToUse: ["Choose one PDF.", "Convert to generate one file per page.", "Download the results."],
    inputFormats: "PDF",
    outputFormats: "One PDF per page",
    limitations: ["Large documents need enough free RAM.", "Password-protected PDFs may not open."],
    faq: baseFaq(),
    relatedToolIds: ["merge-pdf", "extract-pdf-pages", "delete-pdf-pages"],
  },
  "rotate-pdf": {
    metaTitle: "Rotate PDF — Turn Pages 90° in Your Browser",
    metaDescription:
      "Rotate all pages in a PDF clockwise by 90°. Local processing, no upload required.",
    intro: "Fix sideways scans by rotating every page in a PDF at once.",
    howToUse: ["Upload a PDF.", "Click Convert.", "Download the rotated PDF."],
    inputFormats: "PDF",
    outputFormats: "PDF (all pages rotated 90° clockwise)",
    limitations: ["Only 90° clockwise rotation is supported on this page.", "Encrypted PDFs may fail."],
    faq: baseFaq(),
    relatedToolIds: ["reorder-pdf", "merge-pdf", "split-pdf"],
  },
  "extract-pdf-pages": {
    metaTitle: "Extract PDF Pages — Save Selected Pages",
    metaDescription:
      "Pull specific pages from a PDF into a new file. Processed locally in your browser.",
    intro: "Keep only the pages you need in a new PDF without re-scanning.",
    howToUse: [
      "Upload a PDF and enter page numbers or ranges (e.g. 1,3,5-7).",
      "Convert and download the new PDF.",
    ],
    inputFormats: "PDF",
    outputFormats: "PDF containing selected pages",
    limitations: ["Invalid page ranges show a clear error.", "Scanned pages stay as images — no OCR."],
    faq: baseFaq(),
    relatedToolIds: ["delete-pdf-pages", "split-pdf", "merge-pdf"],
  },
  "delete-pdf-pages": {
    metaTitle: "Delete PDF Pages — Remove Pages Locally",
    metaDescription:
      "Remove unwanted pages from a PDF in your browser. Free tool, no signup.",
    intro: "Drop pages you do not need and download a slimmer PDF.",
    howToUse: [
      "Upload a PDF and list pages to remove.",
      "Convert to produce a PDF without those pages.",
    ],
    inputFormats: "PDF",
    outputFormats: "PDF without deleted pages",
    limitations: ["You cannot undo after download — keep a backup if unsure.", "Encrypted PDFs may fail."],
    faq: baseFaq(),
    relatedToolIds: ["extract-pdf-pages", "reorder-pdf", "merge-pdf"],
  },
  "reorder-pdf": {
    metaTitle: "Reorder PDF Pages — Change Page Order",
    metaDescription:
      "Rearrange PDF page order before downloading. Local browser processing.",
    intro: "Specify a new page sequence when exports or scans are out of order.",
    howToUse: [
      "Upload a PDF and enter the desired page order.",
      "Convert and download the reordered PDF.",
    ],
    inputFormats: "PDF",
    outputFormats: "PDF with pages in your order",
    limitations: ["Each page number must appear once.", "Large files need sufficient device memory."],
    faq: baseFaq(),
    relatedToolIds: ["rotate-pdf", "extract-pdf-pages", "merge-pdf"],
  },
  "add-watermark": {
    metaTitle: "Watermark PDF — Add Text Locally",
    metaDescription:
      "Add a text watermark to every PDF page in your browser. You control the watermark text.",
    intro:
      "Stamp draft or confidential labels on a PDF. Only text you provide is applied — we do not add our branding.",
    howToUse: [
      "Upload a PDF and enter watermark text.",
      "Adjust placement if options are shown, then convert.",
      "Download the watermarked PDF.",
    ],
    inputFormats: "PDF",
    outputFormats: "PDF with text watermark on each page",
    limitations: ["Text watermarks only on this tool.", "Very long watermark strings may not fit small pages."],
    faq: [
      ACCOUNT_FAQ,
      UPLOAD_FAQ,
      {
        question: "Is this the only tool that adds a watermark?",
        answer:
          "Yes. Other tools do not add watermarks or branding to your downloads.",
      },
    ],
    relatedToolIds: ["add-page-numbers", "edit-pdf-metadata", "merge-pdf"],
  },
  "add-page-numbers": {
    metaTitle: "Add Page Numbers to PDF — Local Tool",
    metaDescription:
      "Number PDF pages in your browser. Free, private, no account required.",
    intro: "Add consistent page numbers for printouts, submissions, or shared documents.",
    howToUse: ["Upload a PDF.", "Choose numbering options if shown.", "Convert and download."],
    inputFormats: "PDF",
    outputFormats: "PDF with page numbers",
    limitations: ["Existing footer content may overlap numbers.", "Encrypted PDFs may fail."],
    faq: baseFaq(),
    relatedToolIds: ["add-watermark", "reorder-pdf", "merge-pdf"],
  },
  "edit-pdf-metadata": {
    metaTitle: "Edit PDF Metadata — Title, Author, Keywords",
    metaDescription:
      "Update PDF document properties locally. Title, author, subject, and keywords.",
    intro: "Fix missing or incorrect PDF properties before sharing or archiving.",
    howToUse: [
      "Upload a PDF and fill in metadata fields.",
      "Convert to apply changes and download.",
    ],
    inputFormats: "PDF",
    outputFormats: "PDF with updated metadata",
    limitations: [
      "Does not change visible page content.",
      "Some viewers cache old metadata until the file is reopened.",
    ],
    faq: baseFaq(),
    relatedToolIds: ["add-page-numbers", "merge-pdf", "split-pdf"],
  },
  "jpg-to-pdf": {
    metaTitle: "JPG to PDF — Convert Photos Locally",
    metaDescription:
      "Turn JPG images into a PDF in your browser. No upload, no forced signup.",
    intro: "Package JPEG photos as a PDF for email, printing, or submission.",
    howToUse: ["Choose a JPG or JPEG file.", "Convert and download the PDF."],
    inputFormats: "JPG, JPEG",
    outputFormats: "PDF",
    limitations: ["One image per conversion on this page — use Images to PDF for multiples.", "Huge images are limited by device memory."],
    faq: baseFaq(),
    relatedToolIds: ["png-to-pdf", "images-to-pdf", "pdf-to-jpg"],
  },
  "png-to-pdf": {
    metaTitle: "PNG to PDF — Convert Locally",
    metaDescription:
      "Convert PNG images to PDF in your browser. Transparency is flattened for PDF output.",
    intro: "Save PNG graphics or screenshots as a PDF without uploading them.",
    howToUse: ["Select a PNG file.", "Convert and download the PDF."],
    inputFormats: "PNG",
    outputFormats: "PDF",
    limitations: ["One PNG per run — combine multiple images via Images to PDF.", "Extremely large PNGs may be slow on low-memory devices."],
    faq: baseFaq(),
    relatedToolIds: ["jpg-to-pdf", "images-to-pdf", "pdf-to-png"],
  },
  "images-to-pdf": {
    metaTitle: "Images to PDF — Combine JPG & PNG",
    metaDescription:
      "Merge multiple JPG or PNG images into one PDF locally. Order follows file selection.",
    intro: "Build a multi-page PDF from several images — handy for scans and photo sets.",
    howToUse: [
      "Select multiple JPG or PNG files in the order you want.",
      "Convert and download one PDF.",
    ],
    inputFormats: "JPG, JPEG, PNG",
    outputFormats: "Single multi-page PDF",
    limitations: ["Mixed sizes are not auto-cropped.", "Total size limited by device memory."],
    faq: baseFaq(),
    relatedToolIds: ["jpg-to-pdf", "png-to-pdf", "merge-pdf"],
  },
  "pdf-to-jpg": {
    metaTitle: "PDF to JPG — Export Pages as Images",
    metaDescription:
      "Convert each PDF page to JPG in your browser. No upload to our servers.",
    intro: "Get JPG images for slides, thumbnails, or editing in photo tools.",
    howToUse: ["Upload a PDF.", "Convert to export one JPG per page.", "Download the images."],
    inputFormats: "PDF",
    outputFormats: "JPG (one per page)",
    limitations: ["Vector content is rasterized — quality depends on page size.", "Encrypted PDFs may fail."],
    faq: baseFaq(),
    relatedToolIds: ["pdf-to-png", "pdf-to-txt", "jpg-to-pdf"],
  },
  "pdf-to-png": {
    metaTitle: "PDF to PNG — Export Pages Locally",
    metaDescription:
      "Export PDF pages as PNG images in your browser. Free and private.",
    intro: "PNG output preserves sharp edges — useful for diagrams and UI captures.",
    howToUse: ["Choose a PDF.", "Convert to receive one PNG per page.", "Download the files."],
    inputFormats: "PDF",
    outputFormats: "PNG (one per page)",
    limitations: ["Large page counts produce many files.", "Scanned PDFs export as image pages only."],
    faq: baseFaq(),
    relatedToolIds: ["pdf-to-jpg", "png-to-pdf", "merge-pdf"],
  },
  "pdf-to-txt": {
    metaTitle: "PDF to Text — Extract Selectable Text",
    metaDescription:
      "Extract text from PDFs in your browser. Not OCR — scanned pages need separate OCR tools.",
    intro: "Copy-friendly text from PDFs that already contain selectable text layers.",
    howToUse: ["Upload a PDF.", "Convert and download a .txt file."],
    inputFormats: "PDF with selectable text",
    outputFormats: "Plain text (.txt)",
    limitations: [
      "Does not OCR scanned or photographed pages.",
      "Complex layouts may lose column order.",
    ],
    faq: baseFaq([
      {
        question: "Will this read scanned PDFs?",
        answer:
          "No. It extracts embedded text only. Scanned pages appear empty unless another tool added a text layer.",
      },
    ]),
    relatedToolIds: ["txt-to-pdf", "pdf-to-jpg", "split-pdf"],
  },
  "txt-to-pdf": {
    metaTitle: "Text to PDF — Create PDF from TXT",
    metaDescription:
      "Turn a plain text file into a PDF locally. Simple formatting for sharing or printing.",
    intro: "Wrap a .txt file in a PDF container without sending it to a server.",
    howToUse: ["Choose a .txt file.", "Convert and download the PDF."],
    inputFormats: "Plain text (.txt)",
    outputFormats: "PDF",
    limitations: ["Long lines wrap — not a full word processor.", "Only UTF-8 friendly text is recommended."],
    faq: baseFaq(),
    relatedToolIds: ["pdf-to-txt", "jpg-to-pdf", "merge-pdf"],
  },
  "jpg-to-png": {
    metaTitle: "JPG to PNG — Convert Locally",
    metaDescription: "Convert JPG to PNG in your browser. Free image converter, no upload.",
    intro: "Switch JPEG photos to PNG when you need lossless saves or transparency workflows.",
    howToUse: ["Select a JPG.", "Convert and download PNG."],
    inputFormats: "JPG, JPEG",
    outputFormats: "PNG",
    limitations: ["JPEG artifacts remain — PNG will not restore lost detail.", "Output may be larger than the JPG."],
    faq: baseFaq(),
    relatedToolIds: ["png-to-jpg", "jpg-to-webp", "compress-image"],
  },
  "png-to-jpg": {
    metaTitle: "PNG to JPG — Convert Locally",
    metaDescription:
      "Convert PNG to JPG in your browser. Smaller photos for web or email when appropriate.",
    intro: "Export PNG graphics to JPG when file size matters and transparency is not needed.",
    howToUse: ["Pick a PNG.", "Convert and download JPG."],
    inputFormats: "PNG",
    outputFormats: "JPG",
    limitations: ["Transparency is flattened to a solid background.", "Fine text may soften due to JPG compression."],
    faq: baseFaq(),
    relatedToolIds: ["jpg-to-png", "png-to-webp", "compress-image"],
  },
  "jpg-to-webp": {
    metaTitle: "JPG to WebP — Convert in Your Browser",
    metaDescription:
      "Convert JPG to WebP locally. Often smaller files for the web — results vary by image.",
    intro: "Modern WebP output from JPEG sources without uploading your photo.",
    howToUse: ["Choose a JPG.", "Convert and download WebP."],
    inputFormats: "JPG, JPEG",
    outputFormats: "WebP",
    limitations: ["Some older apps do not open WebP.", "Compression may not shrink every file."],
    faq: baseFaq(),
    relatedToolIds: ["webp-to-jpg", "png-to-webp", "compress-image"],
  },
  "png-to-webp": {
    metaTitle: "PNG to WebP — Convert Locally",
    metaDescription:
      "Convert PNG to WebP in your browser. Supports transparency in WebP output.",
    intro: "Smaller web assets from PNG sources while keeping alpha when supported.",
    howToUse: ["Select a PNG.", "Convert and download WebP."],
    inputFormats: "PNG",
    outputFormats: "WebP",
    limitations: ["Very large PNGs need enough RAM.", "Size reduction is not guaranteed."],
    faq: baseFaq(),
    relatedToolIds: ["webp-to-png", "jpg-to-webp", "compress-image"],
  },
  "webp-to-png": {
    metaTitle: "WebP to PNG — Convert Locally",
    metaDescription: "Convert WebP images to PNG in your browser. Free, no account.",
    intro: "Open WebP files in tools that expect PNG.",
    howToUse: ["Upload WebP.", "Convert and download PNG."],
    inputFormats: "WebP",
    outputFormats: "PNG",
    limitations: ["Animated WebP is not supported.", "Huge images may be slow on low-end devices."],
    faq: baseFaq(),
    relatedToolIds: ["webp-to-jpg", "png-to-webp", "resize-image"],
  },
  "webp-to-jpg": {
    metaTitle: "WebP to JPG — Convert Locally",
    metaDescription:
      "Convert WebP to JPG in your browser. Flatten transparency for JPG output.",
    intro: "Use JPG where WebP is not accepted.",
    howToUse: ["Choose a WebP file.", "Convert and download JPG."],
    inputFormats: "WebP",
    outputFormats: "JPG",
    limitations: ["Transparency becomes a solid background.", "Animated WebP is not supported."],
    faq: baseFaq(),
    relatedToolIds: ["webp-to-png", "jpg-to-webp", "compress-image"],
  },
  "compress-image": {
    metaTitle: "Compress Image — JPG, PNG, WebP",
    metaDescription:
      "Reduce image file size with adjustable quality in your browser. May not shrink every file.",
    intro:
      "Lower quality or re-encode images to save space. Some files grow after re-encoding — the tool shows size comparison.",
    howToUse: [
      "Upload JPG, PNG, or WebP.",
      "Set quality or options shown on the page.",
      "Convert and compare download size to the original.",
    ],
    inputFormats: "JPG, PNG, WebP",
    outputFormats: "Same family as input (see on-page options)",
    limitations: [
      "Already heavily compressed images may not get smaller.",
      "Resize Image is better when dimensions are the issue.",
    ],
    faq: baseFaq([
      {
        question: "Will compression always reduce file size?",
        answer:
          "No. Re-encoding can increase size. Check the size summary after conversion.",
      },
    ]),
    relatedToolIds: ["resize-image", "png-to-webp", "jpg-to-webp"],
  },
  "resize-image": {
    metaTitle: "Resize Image — Width & Height in Browser",
    metaDescription:
      "Resize JPG, PNG, or WebP by width, height, or both. Local processing, aspect ratio aware.",
    intro: "Scale images down (or up) for web, email, or document limits.",
    howToUse: [
      "Upload an image.",
      "Enter target width and/or height.",
      "Convert and download the resized file.",
    ],
    inputFormats: "JPG, PNG, WebP",
    outputFormats: "Same format as input (see options)",
    limitations: [
      "Upsizing cannot invent detail.",
      "Very large outputs may exceed device memory.",
    ],
    faq: baseFaq(),
    relatedToolIds: ["compress-image", "webp-to-png", "jpg-to-png"],
  },
} satisfies Partial<Record<ConversionToolId, ToolSeoContent>>;

type SeoToolId = keyof typeof SEO;

export function getToolSeo(tool: ToolDefinition): ToolSeoContent {
  const content = SEO[tool.id as SeoToolId];
  if (!content) {
    throw new Error(`Missing SEO content for supported tool: ${tool.id}`);
  }
  return content;
}

export function getToolSeoByPath(path: string): ToolSeoContent | undefined {
  const tool = getToolByPath(path);
  if (!tool || tool.status !== "supported") return undefined;
  return getToolSeo(tool);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  const seo = getToolSeo(tool);
  const supported = getSupportedTools();
  return seo.relatedToolIds
    .map((id) => supported.find((t) => t.id === id))
    .filter((t): t is ToolDefinition => !!t);
}

export function assertAllSupportedToolsHaveSeo(): void {
  for (const tool of getSupportedTools()) {
    getToolSeo(tool);
  }
}
