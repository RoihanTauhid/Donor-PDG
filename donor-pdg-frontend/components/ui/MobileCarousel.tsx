"use client";

import React, { useRef, useState } from "react";

interface MobileCarouselProps {
  children: React.ReactNode;
  /** Desktop grid utility classes applied from `md:` breakpoint upwards */
  desktopGridClass: string;
  /** Number of items for dot indicators; inferred from children count if omitted */
  itemCount?: number;
  className?: string;
}

/**
 * Horizontal snap carousel on mobile viewports (`< md`) that transitions
 * cleanly into a CSS grid layout on `md:` and larger viewports.
 */
export function MobileCarousel({
  children,
  desktopGridClass,
  itemCount,
  className = "",
}: MobileCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = itemCount ?? React.Children.count(children);
  const currentIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container || count <= 1) return;

    const childNodes = Array.from(container.children) as HTMLElement[];
    if (childNodes.length === 0) return;

    const scrollCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIndex = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    childNodes.forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(scrollCenter - childCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = idx;
      }
    });

    setActiveIndex(closestIndex);
  };

  const scrollToIndex = (index: number) => {
    const container = scrollRef.current;
    if (!container) return;

    const bounded = Math.max(0, Math.min(index, count - 1));
    const target = container.children[bounded] as HTMLElement | undefined;
    if (!target) return;

    const offset =
      target.offsetLeft - (container.clientWidth - target.offsetWidth) / 2;
    container.scrollTo({
      left: Math.max(0, offset),
      behavior: "smooth",
    });
    setActiveIndex(bounded);
  };

  return (
    <div className={className}>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className={`flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-4 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] md:grid md:overflow-visible md:pb-0 ${desktopGridClass}`}
      >
        {children}
      </div>

      {count > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => scrollToIndex(currentIndex - 1)}
            disabled={currentIndex === 0}
            aria-label="Slide sebelumnya"
            className="w-8 h-8 rounded-full border border-red-200 bg-white text-[#c92b3c] flex items-center justify-center shadow-xs transition active:scale-95 disabled:opacity-35 disabled:pointer-events-none"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Navigasi slide">
            {Array.from({ length: count }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                onClick={() => scrollToIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                aria-selected={currentIndex === idx}
                className={`h-2 rounded-full transition-all ${
                  currentIndex === idx
                    ? "w-6 bg-[#c92b3c]"
                    : "w-2 bg-red-200 hover:bg-red-300"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToIndex(currentIndex + 1)}
            disabled={currentIndex === count - 1}
            aria-label="Slide berikutnya"
            className="w-8 h-8 rounded-full border border-red-200 bg-white text-[#c92b3c] flex items-center justify-center shadow-xs transition active:scale-95 disabled:opacity-35 disabled:pointer-events-none"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
