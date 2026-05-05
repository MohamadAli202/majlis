"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface Props {
  /** Ordered list of CDN sources — browser uses the first that loads. */
  sources: string[];
  poster: string;
  className?: string;
}

/**
 * Full-bleed cinematic background video with a click-to-unmute button.
 *
 * Browsers block <video autoPlay> with sound enabled — autoplay is only
 * permitted when the video starts muted. We honour that, then expose a
 * speaker button so the user can enable audio after a single tap.
 */
export default function CinematicVideo({
  sources,
  poster,
  className = "",
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);
  const [showHint, setShowHint] = useState(true);

  // Hide the "tap to enable sound" hint after a few seconds even if untouched
  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(false), 6000);
    return () => window.clearTimeout(t);
  }, []);

  function toggleSound() {
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    setMuted(next);
    setShowHint(false);
    if (!next) {
      // Some browsers pause video when un-muting fails; try resuming.
      v.play().catch(() => {
        /* swallow autoplay errors */
      });
    }
  }

  return (
    <>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster={poster}
        className={`absolute inset-0 z-[-2] h-full w-full object-cover ${className}`}
      >
        {sources.map((src) => (
          <source key={src} src={src} type="video/mp4" />
        ))}
      </video>

      {/* Sound toggle */}
      <div className="pointer-events-none absolute right-5 top-5 z-20 flex flex-col items-end gap-2 sm:right-8 sm:top-8">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? "Enable sound" : "Mute"}
          className="pointer-events-auto group inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white shadow-lg backdrop-blur-md transition hover:border-[#E5C185]/60 hover:bg-[#E5C185]/15 hover:text-[#E5C185]"
        >
          {muted ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>

        {showHint && muted && (
          <span className="pointer-events-none animate-pulse rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
            Tap for sound
          </span>
        )}
      </div>
    </>
  );
}
