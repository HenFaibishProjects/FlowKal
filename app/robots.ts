import type { MetadataRoute } from "next";
import { indexable, siteOrigin } from "../lib/config";

export default function robots(): MetadataRoute.Robots {
  // Crawlers must be able to fetch preview pages to see their noindex metadata.
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: indexable ? siteOrigin + "/sitemap.xml" : undefined,
  };
}
