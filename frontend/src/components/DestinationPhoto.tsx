"use client";

import Image from "next/image";
import { useState } from "react";

import { PHOTOS } from "./photos";

/** Shown while the traveller hasn't settled on a place. */
export const ANYWHERE = "leh";

// The chosen destination in the hero, fitted so its main subject is always in view. The rest of the
// page is a solid colour from the same photo (--mood in globals.css).
// Each photo loads the first time its destination is picked. The last one stays up until the new
// one is ready, so the page never goes dark in between.
export default function DestinationPhoto({ destination }: { destination: string }) {
  const active = destination in PHOTOS ? destination : ANYWHERE;
  const [visited, setVisited] = useState<string[]>([]);
  const [loaded, setLoaded] = useState<string[]>([]);
  const [shown, setShown] = useState("");

  const markLoaded = (key: string) => setLoaded((l) => (l.includes(key) ? l : [...l, key]));

  // Remember every destination picked so far, so switching back crossfades without reloading.
  if (!visited.includes(active)) setVisited([...visited, active]);
  if (shown !== active && loaded.includes(active)) setShown(active);

  return (
    <>
      {visited.map((key) => (
        <div key={key} className="transition-opacity duration-1000 ease-out" style={{ opacity: key === shown ? 1 : 0 }}>
          <div className="hero-band">
            {/* Blurred, so the smallest copy is enough. */}
            <Image src={`/scenes/${key}.jpg`} alt="" fill sizes="1px" loading="eager" className="hero-ambient" />
            <Image
              src={`/scenes/${key}.jpg`}
              alt=""
              width={1800}
              height={1200}
              sizes="(min-width: 1024px) 75vw, 140vw"
              loading="eager"
              // The first photo is in the page's HTML and can finish loading before React attaches onLoad.
              ref={(img) => { if (img?.complete) markLoaded(key); }}
              onLoad={() => markLoaded(key)}
              className="hero-photo"
              style={{ objectPosition: PHOTOS[key].focus }}
            />
          </div>
        </div>
      ))}
    </>
  );
}
