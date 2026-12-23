import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { shrinkPhoto } from "../shrink-photo";

// jsdom has neither image decoding nor a canvas.
const drawImage = vi.fn();
const close = vi.fn();
const stubImage = (width: number, height: number) =>
  vi.stubGlobal("createImageBitmap", async () => ({ width, height, close }));

const original = new File(["original"], "IMG_1.png", { type: "image/png" });

beforeEach(() => {
  drawImage.mockClear();
  close.mockClear();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage,
  } as unknown as null);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
    (callback, type) => callback(new Blob(["small"], { type })),
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("shrinkPhoto", () => {
  it.each([
    [4000, 3000, 2000, 1500],
    [3000, 4000, 1500, 2000],
    [800, 600, 800, 600],
  ])("draws %ix%i at %ix%i", async (width, height, newWidth, newHeight) => {
    stubImage(width, height);
    await shrinkPhoto(original);
    expect(drawImage).toHaveBeenCalledWith(
      expect.anything(),
      0,
      0,
      newWidth,
      newHeight,
    );
    expect(close).toHaveBeenCalledOnce();
  });

  // Even when it is already small: the new file is what drops the GPS location.
  it("returns a new JPEG file", async () => {
    stubImage(800, 600);
    const photo = await shrinkPhoto(original);
    expect(photo).not.toBe(original);
    expect(photo).toMatchObject({ name: "foto.jpg", type: "image/jpeg" });
  });

  it("fails when the browser can't encode the photo", async () => {
    stubImage(800, 600);
    vi.mocked(HTMLCanvasElement.prototype.toBlob).mockImplementation(
      (callback) => callback(null),
    );
    await expect(shrinkPhoto(original)).rejects.toThrow(
      "No pudimos procesar la foto.",
    );
  });
});
