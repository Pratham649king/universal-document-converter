import { describe, expect, it } from "vitest";
import { inspectFile } from "./inspect.js";

function fileFromBytes(
  bytes: Uint8Array,
  name: string,
  type = "",
): File {
  const copy = new Uint8Array(bytes);
  return new File([copy.buffer], name, { type });
}

describe("inspectFile security", () => {
  it("rejects extension spoofing (PNG bytes with .jpg name)", async () => {
    const png = Uint8Array.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
    ]);
    const result = await inspectFile(
      fileFromBytes(png, "fake.jpg", "image/jpeg"),
    );
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe("mime_extension_mismatch");
  });

  it("rejects MIME spoofing against magic bytes", async () => {
    const pdf = new TextEncoder().encode("%PDF-1.4\n");
    const result = await inspectFile(
      fileFromBytes(pdf, "doc.pdf", "image/png"),
    );
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe("mime_extension_mismatch");
  });

  it("rejects invalid PDF magic with pdf extension", async () => {
    const bad = Uint8Array.from([0x25, 0x50, 0x44, 0x00, 0x00, 0x00]);
    const result = await inspectFile(
      fileFromBytes(bad, "broken.pdf", "application/pdf"),
    );
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe("invalid_structure");
  });
});
