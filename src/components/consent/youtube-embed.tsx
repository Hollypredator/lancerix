"use client";

import { Play } from "lucide-react";
import { useState } from "react";

import { allowsOptional } from "@/lib/consent/consent";

import { useConsent } from "./use-consent";

/**
 * Nothing is requested from YouTube until the visitor accepted all cookies or
 * pressed play for this one video.
 */
export function YoutubeEmbed({
  src,
  title,
}: Readonly<{ src: string; title: string }>) {
  const choice = useConsent();
  const [loaded, setLoaded] = useState(false);

  if (!loaded && !allowsOptional(choice)) {
    return (
      <button
        type="button"
        onClick={() => setLoaded(true)}
        className="flex size-full flex-col items-center justify-center gap-3 bg-muted p-6 text-center hover:bg-muted/70"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-foreground text-background">
          <Play className="size-5" aria-hidden />
        </span>
        <span className="text-sm font-semibold text-foreground">Videoyu yükle</span>
        <span className="max-w-[40ch] text-xs text-muted-foreground">
          Video YouTube&apos;dan yüklenir; tarayıcın Google sunucularına bağlanır.
        </span>
      </button>
    );
  }

  return (
    <iframe
      src={src}
      title={title}
      loading="lazy"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className="size-full"
    />
  );
}
