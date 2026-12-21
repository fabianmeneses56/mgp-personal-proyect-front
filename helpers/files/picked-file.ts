// Shared validation for files picked on the device before uploading them.
// Used by the exercise image picker and the mobility file picker.

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

// iOS camera photos default to HEIC/HEIF. expo-image-picker transcodes them to
// JPEG when `quality` < 1 and/or `allowsEditing` is set, but some devices still
// report the original mime type. Treat them as JPEG instead of rejecting them.
const HEIC_MIME_TYPES = ["image/heic", "image/heif"];

export const isTooLarge = (size?: number | null) =>
  !!size && size > MAX_UPLOAD_SIZE_BYTES;

export interface NormalizedImage {
  mimeType: string;
  fileName: string;
}

/**
 * Normalizes the mime type and file name of a picked image (HEIC → JPEG).
 * Returns `null` when the resulting type is not an allowed image type.
 */
export const normalizePickedImage = ({
  uri,
  mimeType: rawMimeType,
  fileName,
  fallbackBaseName,
}: {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
  fallbackBaseName: string;
}): NormalizedImage | null => {
  const lowerMimeType = (rawMimeType ?? "").toLowerCase();
  const isHeic = HEIC_MIME_TYPES.includes(lowerMimeType);
  const mimeType = isHeic ? "image/jpeg" : lowerMimeType;

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType)) return null;

  const baseFileName =
    fileName ||
    uri.split("/").pop() ||
    `${fallbackBaseName}.${mimeType.split("/").pop()}`;

  return {
    mimeType,
    fileName: isHeic
      ? baseFileName.replace(/\.(heic|heif)$/i, ".jpg")
      : baseFileName,
  };
};
