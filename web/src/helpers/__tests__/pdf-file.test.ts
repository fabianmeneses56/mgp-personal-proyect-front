import { describe, expect, it } from "vitest";

import { getPdfError, MAX_PDF_SIZE_BYTES } from "../pdf-file";

const fileOf = (size: number, name = "dieta.pdf", type = "application/pdf") => {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

describe("getPdfError", () => {
  it("accepts a PDF up to the limit", () => {
    expect(getPdfError(fileOf(MAX_PDF_SIZE_BYTES))).toBeNull();
  });

  it("rejects a PDF over the limit", () => {
    expect(getPdfError(fileOf(MAX_PDF_SIZE_BYTES + 1))).toMatch(/5 MB/);
  });

  it("rejects other types, even when named .pdf", () => {
    expect(getPdfError(fileOf(10, "foto.png", "image/png"))).toMatch(/PDF/);
    expect(getPdfError(fileOf(10, "foto.pdf", "image/png"))).toMatch(/PDF/);
  });

  it("falls back to the extension when the browser reports no type", () => {
    expect(getPdfError(fileOf(10, "Dieta.PDF", ""))).toBeNull();
    expect(getPdfError(fileOf(10, "dieta", ""))).toMatch(/PDF/);
  });
});
