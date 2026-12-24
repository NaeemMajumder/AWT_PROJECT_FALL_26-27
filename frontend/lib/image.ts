import { MAX_UPLOAD_BYTES } from "@/lib/constants";

/**
 * Phone photos are often 3 to 8 MB and the API takes 2 MB. Instead of refusing them,
 * the browser makes them smaller before they are sent. `limit` is the biggest size that is fine.
 */
export async function shrinkPhoto(file: File, limit = MAX_UPLOAD_BYTES * 0.95): Promise<File> {
  if (!/^image\//.test(file.type) && !/\.(heic|heif)$/i.test(file.name)) throw new Error("This is not a photo. Choose a JPG or PNG.");
  if (["image/jpeg", "image/png"].includes(file.type) && file.size < Math.min(limit, MAX_UPLOAD_BYTES * 0.6)) return file;

  let picture: ImageBitmap;
  try {
    picture = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Your browser can not open this photo. Take a screenshot of it and choose that instead.");
  }

  for (const [longest, quality] of [
    [1800, 0.86],
    [1400, 0.8],
    [1000, 0.75],
    [800, 0.7],
  ]) {
    const scale = Math.min(1, longest / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const context = canvas.getContext("2d");
    if (!context) break;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size < limit) return new File([blob], "photo.jpg", { type: "image/jpeg" });
  }
  throw new Error("This photo is too big. Choose a smaller one.");
}
