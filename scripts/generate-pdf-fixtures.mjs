import { PDFDocument, StandardFonts } from "pdf-lib";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "tests", "fixtures", "synthetic");

async function writePdf(name, build) {
  const doc = await PDFDocument.create();
  await build(doc);
  const bytes = await doc.save();
  await writeFile(join(outDir, name), bytes);
}

await mkdir(outDir, { recursive: true });

await writePdf("one-page.pdf", async (doc) => {
  const page = doc.addPage([400, 500]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText("Synthetic one page", { x: 40, y: 400, size: 14, font });
});

await writePdf("multi-page.pdf", async (doc) => {
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 4; i++) {
    const page = doc.addPage([400, 500]);
    page.drawText(`Synthetic page ${i}`, { x: 40, y: 400, size: 14, font });
  }
});

await writePdf("wide-page.pdf", async (doc) => {
  const page = doc.addPage([800, 400]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText("Wide layout", { x: 40, y: 300, size: 12, font });
});

await writeFile(join(outDir, "malformed.pdf"), Buffer.from("%PDF-not-valid"));

const publicDir = join(root, "apps", "web", "public", "fixtures");
await mkdir(publicDir, { recursive: true });
const multi = await readFile(join(outDir, "multi-page.pdf"));
await writeFile(join(publicDir, "multi-page.pdf"), multi);

const e2eDir = join(root, "tests", "e2e", "fixtures");
await mkdir(e2eDir, { recursive: true });
const onePage = await readFile(join(outDir, "one-page.pdf"));
await writeFile(join(e2eDir, "one-page.pdf"), onePage);
await writeFile(join(e2eDir, "multi-page.pdf"), multi);
await writeFile(join(e2eDir, "malformed.pdf"), await readFile(join(outDir, "malformed.pdf")));

console.log("Wrote synthetic PDF fixtures to", outDir);
