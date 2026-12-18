"use client";

import { useEffect, useState } from "react";

import { photoUrl, type DayPhoto } from "@/lib/placePhotos";
import Icon from "./Icon";

/** At most this many dots, like a phone's photo strip; they move along with the photos. */
const DOTS = 5;

const rowId = (day: number) => `photos-${day}`;

/** Slides a day's photos to the given one. Also used by the place names under the photos. */
export function slideTo(day: number, to: number) {
  const row = document.getElementById(rowId(day));
  if (!row) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  row.scrollTo({ left: to * row.clientWidth, behavior: calm ? "instant" : "smooth" });
}

// A day's photos, one at a time, in the order of the plan. The place's name is written on its photo,
// so there's never a doubt which place it is. Swipe or use the arrows; a tap opens the large ones.
export default function PhotoSlider({ day, photos, at, onShow, onOpen }: {
  day: number;
  photos: DayPhoto[];
  at: number;
  onShow: (i: number) => void;
  onOpen: () => void;
}) {
  // The next photo loads early only for someone who is looking at this day.
  const [used, setUsed] = useState(false);
  // Opened again, a day starts on the photo it was left on.
  const [start] = useState(at);
  useEffect(() => {
    const row = document.getElementById(rowId(day));
    row?.scrollTo({ left: start * row.clientWidth, behavior: "instant" });
  }, [day, start]);
  const firstDot = Math.max(0, Math.min(at - 2, photos.length - DOTS));
  const many = photos.length > 1;

  return (
    <div role="group" aria-label={`Photos of day ${day}`} className="slider" onPointerEnter={() => setUsed(true)} onFocus={() => setUsed(true)}>
      <div id={rowId(day)} className="slider-row" tabIndex={-1}
        onScroll={(e) => {
          const row = e.currentTarget;
          const i = Math.min(photos.length - 1, Math.max(0, Math.round(row.scrollLeft / row.clientWidth)));
          if (i !== at) onShow(i);
        }}>
        {photos.map((p, i) => (
          <div key={p.file} className="slider-photo" inert={i !== at}>
            <button type="button" onClick={onOpen} aria-label={`${p.place}: ${p.alt}. Open photo ${i + 1} of ${photos.length}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already the right size, and lazy */}
              <img src={photoUrl(p, "card")} alt="" width={800} height={600} loading={used && Math.abs(i - at) === 1 ? "eager" : "lazy"} draggable={false} />
              <span className="slider-name">
                <svg viewBox="0 0 12 16" className="mt-[3px] h-4 w-3 shrink-0 text-[#ef6a50]" aria-hidden="true">
                  <path d="M6 15.5C2.5 11 1 8.5 1 6a5 5 0 0 1 10 0c0 2.5-1.5 5-5 9.5Z" fill="currentColor" /><circle cx="6" cy="6" r="1.8" fill="#fff" />
                </svg>
                {p.place}
              </span>
            </button>
            {/* On the photo itself, so a swipe that starts on an arrow still slides. */}
            {i > 0 && <button type="button" aria-label="Previous photo" onClick={() => slideTo(day, i - 1)} className="slider-arrow left-2"><Icon name="next" className="size-5 rotate-180" /></button>}
            {i < photos.length - 1 && <button type="button" aria-label="Next photo" onClick={() => slideTo(day, i + 1)} className="slider-arrow right-2"><Icon name="next" className="size-5" /></button>}
          </div>
        ))}
      </div>

      {many && (
        <>
          <span className="slider-dots" aria-hidden>
            {photos.slice(firstDot, firstDot + DOTS).map((p, i) => <i key={p.file} data-on={firstDot + i === at} />)}
          </span>
          <button type="button" onClick={onOpen} className="slider-all">{photos.length} photos</button>
        </>
      )}
    </div>
  );
}
