import type { Metadata } from "next";
import { indexable, siteOrigin } from "./config";

export function pageMeta(title: string, description: string, path: string): Metadata {
  const url = indexable ? new URL(path, siteOrigin).href : undefined;

  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title, description, url, siteName: "FlowKal", locale: "he_IL", type: "website",
      images: siteOrigin ? [{ url: "/brand/share.png", width: 1200, height: 630, alt: "סרט האור של FlowKal" }] : undefined,
    },
  };
}

export const publicPaths = ["/", "/automation", "/ai", "/websites", "/solutions", "/playground", "/faq", "/contact"];
