import {
  isTooLarge,
  MAX_UPLOAD_SIZE_BYTES,
  normalizePickedImage,
} from "@/helpers/files/picked-file";

describe("isTooLarge", () => {
  it("accepts files up to 5 MB", () => {
    expect(isTooLarge(MAX_UPLOAD_SIZE_BYTES)).toBe(false);
  });

  it("rejects files over 5 MB", () => {
    expect(isTooLarge(MAX_UPLOAD_SIZE_BYTES + 1)).toBe(true);
  });

  it("does not reject when the size is unknown", () => {
    expect(isTooLarge(undefined)).toBe(false);
    expect(isTooLarge(null)).toBe(false);
  });
});

describe("normalizePickedImage", () => {
  it("keeps an allowed image as is", () => {
    expect(
      normalizePickedImage({
        uri: "file:///a/photo.png",
        mimeType: "image/png",
        fileName: "photo.png",
        fallbackBaseName: "image",
      }),
    ).toEqual({ mimeType: "image/png", fileName: "photo.png" });
  });

  it("converts HEIC to JPEG, including the file extension", () => {
    expect(
      normalizePickedImage({
        uri: "file:///a/IMG_1.HEIC",
        mimeType: "image/HEIC",
        fileName: "IMG_1.HEIC",
        fallbackBaseName: "image",
      }),
    ).toEqual({ mimeType: "image/jpeg", fileName: "IMG_1.jpg" });
  });

  it("rejects a type that is not allowed", () => {
    expect(
      normalizePickedImage({
        uri: "file:///a/anim.gif",
        mimeType: "image/gif",
        fileName: "anim.gif",
        fallbackBaseName: "image",
      }),
    ).toBeNull();
  });

  it("derives the file name from the uri when the picker gives none", () => {
    expect(
      normalizePickedImage({
        uri: "file:///a/from-uri.jpg",
        mimeType: "image/jpeg",
        fallbackBaseName: "image",
      }),
    ).toEqual({ mimeType: "image/jpeg", fileName: "from-uri.jpg" });
  });
});
