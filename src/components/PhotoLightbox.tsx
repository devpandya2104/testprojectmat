"use client";

import { useEffect, useRef, useState } from "react";

export default function PhotoLightbox({
  src,
  alt,
  onClose,
}: {
  src: string;
  alt: string;
  onClose: () => void;
}) {
  const [zoomed, setZoomed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  function centerScroll() {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
  }

  useEffect(() => {
    if (zoomed) requestAnimationFrame(centerScroll);
  }, [zoomed]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div className="flex items-center justify-between p-3">
        <span className="truncate px-2 text-lg font-medium text-white">{alt}</span>
        <button
          onClick={onClose}
          aria-label="Close"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20"
        >
          ✕
        </button>
      </div>

      <div
        ref={scrollRef}
        className={`flex-1 ${zoomed ? "overflow-auto" : "flex items-center justify-center overflow-hidden"}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          onClick={() => setZoomed((z) => !z)}
          className={
            zoomed
              ? "block h-auto w-[220%] max-w-none cursor-zoom-out sm:w-[170%]"
              : "max-h-full max-w-full cursor-zoom-in object-contain"
          }
        />
      </div>

      <div
        className="flex items-center justify-center gap-3 p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setZoomed(false)}
          disabled={!zoomed}
          className="rounded-full bg-white/10 px-6 py-3 text-lg font-medium text-white disabled:opacity-30"
        >
          − Zoom out
        </button>
        <button
          onClick={() => setZoomed(true)}
          disabled={zoomed}
          className="rounded-full bg-white/10 px-6 py-3 text-lg font-medium text-white disabled:opacity-30"
        >
          + Zoom in
        </button>
      </div>
    </div>
  );
}
