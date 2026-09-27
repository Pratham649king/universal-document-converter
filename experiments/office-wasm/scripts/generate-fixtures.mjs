import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  PageBreak,
} from "docx";
import ExcelJS from "exceljs";
import PptxGenJS from "pptxgenjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "fixtures");

await mkdir(out, { recursive: true });

const doc = new Document({
  sections: [
    {
      children: [
        new Paragraph({ text: "Synthetic DOCX", heading: HeadingLevel.HEADING_1 }),
        new Paragraph({
          children: [
            new TextRun({ text: "Bold ", bold: true }),
            new TextRun({ text: "italic", italics: true }),
          ],
        }),
        new Table({
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("A1")] }),
                new TableCell({ children: [new Paragraph("B1")] }),
              ],
            }),
          ],
        }),
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph("Second page paragraph."),
      ],
    },
  ],
});
const docxBuf = await Packer.toBuffer(doc);
await writeFile(join(out, "sample.docx"), docxBuf);

const wb = new ExcelJS.Workbook();
const sheet = wb.addWorksheet("Data");
sheet.getCell("A1").value = "Label";
sheet.getCell("B1").value = "Value";
sheet.getCell("A2").value = "Sum";
sheet.getCell("B2").value = { formula: "10+5", result: 15 };
sheet.getCell("A3").value = 42;
wb.addWorksheet("Sheet2").getCell("A1").value = "Second sheet";
await wb.xlsx.writeFile(join(out, "sample.xlsx"));

const pptx = new PptxGenJS();
const slide1 = pptx.addSlide();
slide1.addText("Synthetic PPTX Title", { x: 0.5, y: 0.5, w: 9, h: 1, fontSize: 24 });
slide1.addShape(pptx.ShapeType.rect, { x: 1, y: 2, w: 3, h: 1, fill: { color: "CCCCCC" } });
const slide2 = pptx.addSlide();
slide2.addText("Slide two body text.", { x: 0.5, y: 1, w: 8, h: 2 });
await pptx.writeFile({ fileName: join(out, "sample.pptx") });

console.log("Wrote fixtures to", out);
