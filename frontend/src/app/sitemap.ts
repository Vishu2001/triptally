import type { MetadataRoute } from "next";

import { SITE } from "@/lib/site";

export const dynamic = "force-static";

/** /sitemap.xml: the pages search engines should know about. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/long-weekends-2027", "/privacy"].map((page) => ({ url: SITE + page }));
}
