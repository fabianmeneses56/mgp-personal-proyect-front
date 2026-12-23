export const PDF_MIME_TYPE = "application/pdf";

// Same limit as the mobile app (helpers/files/picked-file.ts).
export const MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024;

/** Why a file can't be uploaded, or `null` when it can. */
export function getPdfError(file: File): string | null {
  // Some systems report no type at all; the extension is the only hint left.
  const isPdf = file.type
    ? file.type === PDF_MIME_TYPE
    : /\.pdf$/i.test(file.name);

  if (!isPdf) return "Selecciona un archivo PDF.";
  if (file.size > MAX_PDF_SIZE_BYTES) return "El PDF debe pesar 5 MB o menos.";
  return null;
}
