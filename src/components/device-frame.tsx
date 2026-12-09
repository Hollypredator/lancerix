import Image from "next/image";

import type { ImageFrame } from "@/lib/profile-media";

/**
 * Shows a reference image as-is, inside a phone (mobile app screens) or inside
 * a desktop monitor (websites). Pure CSS frames: no mockup assets to host, and
 * the screenshot itself is the only image loaded.
 */
export function DeviceFrame({
  src,
  alt,
  frame,
  sizes = "(min-width: 1024px) 420px, 90vw",
}: Readonly<{ src: string; alt: string; frame: ImageFrame; sizes?: string }>) {
  if (frame === "phone") {
    return (
      <div className="flex justify-center bg-gradient-to-b from-zinc-100 to-zinc-200 px-6 py-6 dark:from-zinc-800 dark:to-zinc-900">
        <div className="relative w-[46%] max-w-[220px] rounded-[2.2rem] bg-zinc-900 p-[7px] shadow-xl ring-1 ring-zinc-700">
          <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.8rem] bg-black">
            <Image
              src={src}
              alt={alt}
              fill
              sizes="220px"
              className="object-cover object-top"
            />
            <span
              aria-hidden
              className="absolute top-2 left-1/2 h-[18px] w-[34%] -translate-x-1/2 rounded-full bg-black"
            />
          </div>
        </div>
      </div>
    );
  }

  if (frame === "desktop") {
    return (
      <div className="flex flex-col items-center bg-gradient-to-b from-zinc-100 to-zinc-200 px-5 pt-5 pb-4 dark:from-zinc-800 dark:to-zinc-900">
        <div className="w-full rounded-xl bg-zinc-900 p-[6px] pb-[14px] shadow-xl ring-1 ring-zinc-700">
          <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-black">
            <Image
              src={src}
              alt={alt}
              fill
              sizes={sizes}
              className="object-cover object-top"
            />
          </div>
        </div>
        <span
          aria-hidden
          className="h-6 w-[14%] bg-gradient-to-b from-zinc-400 to-zinc-300 dark:from-zinc-600 dark:to-zinc-700"
        />
        <span
          aria-hidden
          className="h-1.5 w-[32%] rounded-full bg-zinc-400 dark:bg-zinc-600"
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}
