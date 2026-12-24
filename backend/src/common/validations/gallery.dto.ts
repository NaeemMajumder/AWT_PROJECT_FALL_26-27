import { IsOptional, IsString } from "class-validator";
import { IsYoutubeVideo } from "@/common/validations/youtube.validator";

export class UpdateGalleryDto {
  @IsOptional()
  @IsString()
  order?: string;

  @IsYoutubeVideo()
  video_url?: string;
}
