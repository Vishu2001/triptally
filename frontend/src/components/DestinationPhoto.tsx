"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { ANYWHERE, photoOf, PHOTOS, SCENE_SIZES } from "./photos";

/** One place's photo at the top of the page. strip: this is the place's own page. onReady: it's here, or never will be. */
export function Scene({ place, shown, strip = false, onReady }: { place: string; shown: boolean; strip?: boolean; onReady?: () => void }) {
  const { tall, ...photo } = photoOf(place), wide = strip ? photo.strip : photo.wide;
  return (
    <div className="scene" data-shown={shown} data-tall-at={tall[1]}
      style={{ "--wide": wide[0], "--wide-zoom": wide[3] ?? 1, "--tall": tall[0], "--tall-zoom": tall[3] ?? 1 } as React.CSSProperties}>
      <Image src={`/scenes/${place}.jpg`} alt="" fill sizes={SCENE_SIZES} loading="eager" fetchPriority="high" onLoad={onReady} onError={onReady} />
    </div>
  );
}

// The chosen place at the top of the page: one photo, untouched where the title stands, that fades out behind the plan.
// Each photo loads the first time its place is picked. The last one stays up until the new one is ready, so the page
// never goes dark in between. onShown says which one is up: the title takes its corner and colour from it.
export default function DestinationPhoto({ destination, strip, first, onShown }: {
  destination: string;
  /** As on a place's own page. */
  strip?: boolean;
  /** The photo in the page's HTML. null: there's none to start with. */
  first: string | null;
  onShown: (key: string) => void;
}) {
  const active = destination in PHOTOS ? destination : ANYWHERE;
  const [visited, setVisited] = useState<string[]>(first ? [first] : []);
  const [loaded, setLoaded] = useState<string[]>(visited);
  const [shown, setShown] = useState(first);

  const markLoaded = (key: string) => setLoaded((l) => (l.includes(key) ? l : [...l, key]));

  // Remember every place picked so far, so switching back crossfades without reloading.
  if (!visited.includes(active)) setVisited([...visited, active]);
  if (shown !== active && loaded.includes(active)) setShown(active);
  useEffect(() => { if (shown) onShown(shown); }, [shown, onShown]);

  return visited.map((key) => <Scene key={key} place={key} strip={strip} shown={key === shown} onReady={() => markLoaded(key)} />);
}
