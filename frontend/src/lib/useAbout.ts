"use client";

import { useEffect, useState } from "react";

import { aboutOf, here, NOTHING, type About } from "./about";

/** What there is to say about a place. Nothing at first, unless it was fetched before. */
export function useAbout(place: string): About {
  const [found, setFound] = useState<{ place: string; about: About } | null>(null);
  useEffect(() => {
    let current = true;
    aboutOf(place).then((about) => { if (current) setFound({ place, about }); });
    return () => { current = false; };
  }, [place]);
  return here.get(place) ?? (found?.place === place ? found.about : NOTHING);
}
