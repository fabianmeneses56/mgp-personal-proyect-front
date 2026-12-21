// Mirror of an item of GET /mobility-exercises/files (and of
// GET /mobility-exercises/files/:id). POST /mobility-exercises/files answers
// only { id, url, mimeType }, so the file it adds to the cache lacks
// `sizeBytes` and `createdAt` until the list is refetched.
export interface MobilityFile {
  id: string;
  url: string;
  mimeType: string; // "application/pdf" | "image/jpeg" | "image/png" | "image/webp"
  sizeBytes?: number;
  createdAt?: string; // ISO 8601, e.g. "2026-12-21T15:51:22.000Z"
}

export interface PickedMobilityFile {
  uri: string;
  mimeType: string;
  fileName: string;
}

export const isImageFile = (file: Pick<MobilityFile, "mimeType">) =>
  file.mimeType.startsWith("image/");
