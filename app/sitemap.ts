import type { MetadataRoute } from "next";
import { indexable, siteOrigin } from "../lib/config";
import { publicPaths } from "../lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexable ? publicPaths.map((path) => ({ url: new URL(path, siteOrigin).href })) : [];
}
