"use client";

import Image from "next/image";
import { useState } from "react";
import { youtubeStill } from "@/lib/youtube";

/** The picture of a video, 16 by 9. Without internet or picture the dark box behind it stays. */
export function YoutubeStill({ id, sizes, small }: { id: string; sizes: string; small?: boolean }) {
  const [failed, setFailed] = useState<string>();
  if (failed === id) return null;
  return <Image src={youtubeStill(id, small)} alt="" fill sizes={sizes} className="object-cover" onError={() => setFailed(id)} />;
}
