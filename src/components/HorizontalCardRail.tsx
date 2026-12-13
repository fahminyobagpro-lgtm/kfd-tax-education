"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HorizontalCardRailProps {
  ariaLabel: string;
  children: React.ReactNode;
  itemCount: number;
  headerSlot?: React.ReactNode;
}

/**
 * Horizontal Swipeable Card Rail ala DDTC:
 * - overflow-x-auto snap-x snap-mandatory dengan peeking card di tepi kanan
 * - Gestur swipe mulus di mobile + tombol panah kiri/kanan (>= 44x44px) & indikator progres di desktop
 * - Nol auto-slide dan nol horizontal overflow pada body halaman
 */
export function HorizontalCardRail({
  ariaLabel,
  children,
  itemCount,
  headerSlot,
}: HorizontalCardRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progressRatio, setProgressRatio] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
    setCanPrev(left > 8);
    setCanNext(left < maxScroll - 8);
    setProgressRatio(Math.min(1, Math.max(0, left / maxScroll)));
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  function scrollByDirection(dir: "prev" | "next") {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.78));
    el.scrollBy({
      left: dir === "next" ? step : -step,
      behavior: "smooth",
    });
  }

  return (
    <div className="w-full">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">{headerSlot}</div>

        {/* Kontrol Navigasi Kiri/Kanan (>= 44x44px) */}
        <div className="flex shrink-0 items-center gap-2 self-end sm:self-end">
          <span className="verita-tabular mr-2 hidden text-xs font-semibold text-[#4A5568] sm:inline">
            Geser ({itemCount} item)
          </span>
          <button
            type="button"
            onClick={() => scrollByDirection("prev")}
            disabled={!canPrev}
            aria-label={`Geser kiri pada ${ariaLabel}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded border border-[#0E1F3A]/20 bg-[#FAF9F6] text-[#0E1F3A] transition-[transform,background-color,border-color] duration-150 hover:border-[#2F5D8C] hover:bg-[#EEF1F5] active:scale-[0.96] disabled:opacity-35"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection("next")}
            disabled={!canNext}
            aria-label={`Geser kanan pada ${ariaLabel}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded border border-[#0E1F3A]/20 bg-[#0E1F3A] text-[#FAF9F6] transition-[transform,background-color,border-color] duration-150 hover:bg-[#2F5D8C] active:scale-[0.96] disabled:opacity-35"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scroll Container dengan snap & peeking card di tepi kanan */}
      <div
        ref={scrollRef}
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 pr-8 focus-visible:outline-2"
      >
        {children}
      </div>

      {/* Indikator Progres Horizontal (composite transform: scaleX) */}
      <div className="mt-2 flex items-center gap-3">
        <div className="h-[2px] flex-1 overflow-hidden bg-[#0E1F3A]/15">
          <div
            className="h-full origin-left bg-[#C9A227] transition-transform duration-150 ease-out"
            style={{
              transform: `scaleX(${Math.max(0.18, progressRatio)})`,
            }}
          />
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4A5568]">
          Geser horizontal
        </span>
      </div>
    </div>
  );
}
