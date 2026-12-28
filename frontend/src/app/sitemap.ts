import type { MetadataRoute } from "next";

import { PLACES } from "@/lib/places";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

/** /sitemap.xml: the pages search engines should know about. */
export default function sitemap(): MetadataRoute.Sitemap {
  const places = Object.keys(PLACES).map((place) => `/trips/${place}`);
  return ["/", "/trips", "/long-weekends-2027", ...places, "/privacy"].map((page) => ({ url: SITE + page }));
}
