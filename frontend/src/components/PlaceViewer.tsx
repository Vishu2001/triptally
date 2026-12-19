"use client";

import { useEffect, useRef, useState } from "react";

import { licenseUrl, photoPage, photoUrl, type DayPhoto } from "@/lib/placePhotos";
import Icon from "./Icon";

/** How far a finger has to pull the photo down to close the viewer. */
const PULL = 90;

// One stop's or dish's photos, large: the whole screen on a phone, a window on a laptop. The photos stand side by
// side in a row that scrolls and snaps, so swiping is the browser's own. The arrows and the keyboard
// scroll the same row. Each large photo only loads when it's next in line.
export default function PlaceViewer({ photos, day, destination, onClose }: { photos: DayPhoto[]; /** The stop's day; a dish has none. */ day?: number; destination: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number; pulling: boolean } | null>(null);
  const [at, setAt] = useState(0);
  const photo = photos[at];
  const terms = licenseUrl(photo.license);

  useEffect(() => {
    const box = dialog.current;
    const strip = row.current;
    if (!box || !strip) return;
    if (!box.open) box.showModal();
    // Turning the phone changes the width of every photo: stay on the same one.
    let width = strip.clientWidth;
    let shown = 0;
    const onScroll = () => {
      if (strip.clientWidth !== width) return;
      shown = Math.min(photos.length - 1, Math.max(0, Math.round(strip.scrollLeft / width)));
      setAt(shown);
    };
    const resized = new ResizeObserver(() => {
      if (strip.clientWidth === width) return;
      width = strip.clientWidth;
      strip.scrollTo({ left: shown * width, behavior: "instant" });
    });
    strip.addEventListener("scroll", onScroll, { passive: true });
    resized.observe(strip);
    return () => {
      strip.removeEventListener("scroll", onScroll);
      resized.disconnect();
    };
  }, [photos.length]);

  const go = (to: number) => {
    const strip = row.current;
    if (!strip || to < 0 || to >= photos.length) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({ left: to * strip.clientWidth, behavior: calm ? "instant" : "smooth" });
  };
  const close = () => dialog.current?.close();

  /** Moves the photos with the finger, and back when it lets go. */
  const pull = (y: number) => {
    if (!row.current) return;
    row.current.style.transform = y ? `translateY(${y}px)` : "";
    row.current.style.opacity = y ? String(Math.max(0.4, 1 - y / 400)) : "";
  };

  return (
    <dialog ref={dialog} aria-label={`Photos of ${photo.place}`} className="viewer" onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        go(at + (e.key === "ArrowRight" ? 1 : -1));
      }}>
      <div className="viewer-box">
        <div className="flex items-center gap-3 py-2 pr-2 pl-4">
          <p className="min-w-0 flex-1" aria-live="polite">
            <b className="block text-lg leading-snug font-semibold">{photo.place}</b>
            <span className="block truncate text-sm text-white/75 tabular-nums">{day && <>Day {day} · </>}{destination} &nbsp; / &nbsp; {at + 1} of {photos.length}</span>
          </p>
          <button type="button" autoFocus aria-label="Close photos" onClick={close} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/15">
            <Icon name="close" className="size-6" />
          </button>
        </div>

        <div className="relative min-h-0 flex-1">
          <div ref={row} className="viewer-row" tabIndex={-1}
            onTouchStart={(e) => { touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, pulling: false } : null; }}
            onTouchMove={(e) => {
              const from = touch.current;
              if (!from) return;
              // Two fingers zoom in.
              if (e.touches.length > 1) { touch.current = null; pull(0); return; }
              const x = Math.abs(e.touches[0].clientX - from.x);
              const y = e.touches[0].clientY - from.y;
              if (!from.pulling && y > 12 && y > x * 1.5 && (window.visualViewport?.scale ?? 1) === 1) from.pulling = true;
              if (from.pulling) pull(Math.max(0, y));
            }}
            onTouchEnd={(e) => {
              const from = touch.current;
              touch.current = null;
              if (from?.pulling && e.changedTouches[0].clientY - from.y > PULL) close();
              else pull(0);
            }}
            onTouchCancel={() => { touch.current = null; pull(0); }}>
            {photos.map((p, i) => (
              <div key={p.file} className="viewer-photo" aria-hidden={i !== at}>
                {/* eslint-disable-next-line @next/next/no-img-element -- already the right size, and lazy */}
                <img src={photoUrl(p, "large")} alt={p.alt} loading={Math.abs(i - at) <= 1 ? "eager" : "lazy"} draggable={false} />
              </div>
            ))}
          </div>
          {photos.length > 1 && (
            <>
              <button type="button" aria-label="Previous photo" disabled={at === 0} onClick={() => go(at - 1)} className="viewer-arrow left-3"><Icon name="next" className="size-6 rotate-180" /></button>
              <button type="button" aria-label="Next photo" disabled={at === photos.length - 1} onClick={() => go(at + 1)} className="viewer-arrow right-3"><Icon name="next" className="size-6" /></button>
            </>
          )}
        </div>

        <p className="px-4 pt-2 text-center text-sm">{photo.alt}</p>
        {photos.length > 1 && (
          <div className="flex shrink-0 items-center justify-center sm:gap-2" role="group" aria-label="Choose a photo">
            {photos.map((p, i) => (
              <button key={p.file} type="button" aria-label={`Show photo ${i + 1}`} aria-current={i === at} onClick={() => go(i)}
                className="group grid size-10 place-items-center sm:h-16 sm:w-20">
                <span className="size-2 rounded-full bg-white/40 group-aria-[current=true]:bg-hero-accent sm:hidden" />
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized local WebP */}
                <img alt="" src={photoUrl(p, "thumb")} className="hidden h-12 w-full rounded-lg object-cover opacity-60 group-aria-[current=true]:opacity-100 group-aria-[current=true]:ring-2 group-aria-[current=true]:ring-hero-accent sm:block" />
              </button>
            ))}
          </div>
        )}
        {photos.length > 1 && <p className="text-center text-xs text-white/75 sm:hidden">Swipe for more</p>}
        <p className="px-4 pt-2 pb-3 text-center text-xs text-white/70">
          Photo: <a href={photoPage(photo)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">{photo.by}</a>
          {", "}{terms ? <a href={terms} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">{photo.license}</a> : photo.license}, resized
        </p>
      </div>
    </dialog>
  );
}
