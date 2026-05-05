"use client";

import { useEffect, useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Users,
  Clock,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { formatKwd } from "@/lib/format";
import type { Venue } from "@/lib/types";

interface Props {
  venue: Venue | null;
  onClose: () => void;
  onSelect: (venueId: string) => void;
}

export default function VenueDetailModal({ venue, onClose, onSelect }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Reset gallery to first image whenever the modal opens for a new venue.
  useEffect(() => {
    setActiveIndex(0);
  }, [venue?.id]);

  // Close on ESC, navigate gallery on arrow keys.
  useEffect(() => {
    if (!venue) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venue?.id]);

  if (!venue) return null;
  const total = venue.gallery.length;

  function next() {
    setActiveIndex((i) => (i + 1) % total);
  }
  function prev() {
    setActiveIndex((i) => (i - 1 + total) % total);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="venue-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8 sm:px-6"
    >
      {/* Scrim */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />

      {/* Modal panel */}
      <div className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-slate-950 shadow-2xl animate-fade-in-up">
        {/* Close button (top-right, floats over image on mobile) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition hover:border-[#E5C185]/60 hover:bg-[#E5C185]/15 hover:text-[#E5C185]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
          {/* Gallery */}
          <Gallery
            images={venue.gallery}
            alt={venue.name}
            activeIndex={activeIndex}
            onSelect={setActiveIndex}
            onPrev={prev}
            onNext={next}
          />

          {/* Details */}
          <div className="flex max-h-[80vh] flex-col overflow-y-auto p-6 sm:p-8">
            <header className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C185]/40 bg-[#E5C185]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E5C185]">
                <span className="h-1 w-1 rounded-full bg-[#E5C185]" />
                {venue.type}
              </span>
              <h2
                id="venue-detail-title"
                className="text-2xl font-semibold tracking-tight text-white sm:text-3xl"
              >
                {venue.name}
              </h2>
              <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#E5C185]" />
                  Up to {venue.capacity} guests
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#E5C185]" />
                  {venue.supportsTimeSlots
                    ? "Half-day & full-day options"
                    : "Full-day exclusive"}
                </span>
              </div>
            </header>

            <p className="mt-5 text-sm leading-relaxed text-slate-300">
              {venue.description}
            </p>

            <section className="mt-6 space-y-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Highlights
              </p>
              <ul className="space-y-2">
                {venue.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-2.5 text-sm text-slate-200"
                  >
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#E5C185]/20 text-[#E5C185]">
                      <Check className="h-3 w-3" />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                From
              </p>
              <p className="text-2xl font-semibold text-[#E5C185]">
                {formatKwd(venue.basePrice)}
                <span className="ml-1 text-sm font-medium text-slate-400">
                  / day
                </span>
              </p>
            </div>

            <div className="mt-auto flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelect(venue.id);
                  onClose();
                }}
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5C185] px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_10px_30px_-12px_rgba(229,193,133,0.7)] transition hover:bg-[#F0D6A1]"
              >
                Select this venue
                <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Gallery({
  images,
  alt,
  activeIndex,
  onSelect,
  onPrev,
  onNext,
}: {
  images: string[];
  alt: string;
  activeIndex: number;
  onSelect: (i: number) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const total = images.length;
  return (
    <div className="relative bg-slate-900">
      {/* Main image */}
      <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[520px]">
        {images.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={`${alt} — photo ${i + 1}`}
            className={[
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
              i === activeIndex ? "opacity-100" : "opacity-0",
            ].join(" ")}
          />
        ))}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        {/* Prev / Next */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition hover:bg-[#E5C185]/20 hover:text-[#E5C185]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition hover:bg-[#E5C185]/20 hover:text-[#E5C185]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Counter */}
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
          {activeIndex + 1} / {total}
        </span>
      </div>

      {/* Thumbnails */}
      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto bg-black/70 p-3 scrollbar-hide">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => onSelect(i)}
              aria-label={`Show photo ${i + 1}`}
              className={[
                "relative h-14 w-20 shrink-0 overflow-hidden rounded-md border-2 transition",
                i === activeIndex
                  ? "border-[#E5C185] ring-2 ring-[#E5C185]/40"
                  : "border-transparent opacity-60 hover:opacity-100",
              ].join(" ")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
