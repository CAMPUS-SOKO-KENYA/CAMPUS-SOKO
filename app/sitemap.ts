import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://campus-soko.vercel.app";
  return ["", "/login", "/signup", "/sell", "/safety", "/privacy", "/terms"].map(path => ({ url: base + path, lastModified: new Date(), changeFrequency: "weekly", priority: path === "" ? 1 : 0.5 }));
}