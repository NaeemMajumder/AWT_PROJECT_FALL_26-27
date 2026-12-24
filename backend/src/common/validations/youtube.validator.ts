import { applyDecorators } from "@nestjs/common";
import { Transform } from "class-transformer";
import { IsOptional, Matches } from "class-validator";
import { youtubeId, youtubeLink } from "@/common/helpers/youtube.helper";

/** Takes a YouTube link or embed code and keeps it as one normal link. Empty text removes the video. */
export function IsYoutubeVideo() {
  return applyDecorators(
    IsOptional(),
    Transform(({ value }) => {
      if (typeof value !== "string") return value;
      if (!value.trim()) return "";
      const id = youtubeId(value);
      return id ? youtubeLink(id) : value;
    }),
    Matches(/^$|^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/, {
      message:
        "video_url must be a YouTube link or the embed code of a YouTube video",
    }),
  );
}
