import { BadRequestException } from "@nestjs/common";
import { MAX_GALLERY_PHOTOS } from "@/common/constants/upload.constants";

export const NEW_PHOTO = "new";

/** Reads the wanted order of the photos: saved paths, and "new" for each file sent along */
export function readPhotoOrder(
  order: string,
  saved: string[],
  fileCount: number,
): string[] {
  let list: unknown;
  try {
    list = JSON.parse(order);
  } catch {
    throw new BadRequestException("order must be a list of photos");
  }
  if (!Array.isArray(list) || list.some((item) => typeof item !== "string")) {
    throw new BadRequestException("order must be a list of photos");
  }
  const photos = list as string[];
  if (photos.length > MAX_GALLERY_PHOTOS) {
    throw new BadRequestException(
      "You can add up to " + MAX_GALLERY_PHOTOS + " photos",
    );
  }
  const kept = photos.filter((item) => item !== NEW_PHOTO);
  if (
    new Set(kept).size !== kept.length ||
    kept.some((path) => !saved.includes(path))
  ) {
    throw new BadRequestException(
      "One of the photos does not belong to this listing",
    );
  }
  if (photos.length - kept.length !== fileCount) {
    throw new BadRequestException(
      "The number of new photos does not match the order",
    );
  }
  return photos;
}
