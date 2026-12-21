const maxImageDataBytes = 220 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function prepareProfileImage(file: File, maxUploadMb = 5): Promise<string> {
  if (!allowedImageTypes.has(file.type)) throw new Error("Choose a JPEG, PNG, or WebP image.");
  if (file.size > maxUploadMb * 1024 * 1024) throw new Error(`Choose an image that is ${maxUploadMb} MB or smaller.`);

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("This image could not be opened. Choose another file."));
    });

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 384 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image editing is not available in this browser.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.84, 0.72, 0.6, 0.48]) {
      const dataUrl = canvas.toDataURL("image/webp", quality);
      const encodedPart = dataUrl.split(",", 2)[1] ?? "";
      const size = Math.ceil(encodedPart.length * 0.75);
      if (dataUrl.startsWith("data:image/webp;base64,") && size <= maxImageDataBytes) return dataUrl;
    }
    throw new Error("This image could not be compressed enough. Try a smaller picture.");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
