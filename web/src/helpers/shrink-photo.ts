const MAX_SIDE = 2000;

/** Re-encodes a photo: smaller, and without metadata such as the GPS location. */
export async function shrinkPhoto(file: File): Promise<File> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas
    .getContext("2d")!
    .drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob) throw new Error("No pudimos procesar la foto.");
  return new File([blob], "foto.jpg", { type: "image/jpeg" });
}
