import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://campus-soko.vercel.app";
  return { rules: { userAgent: "*", allow: "/", disallow: ["/account", "/admin", "/messages"] }, sitemap: base + "/sitemap.xml" };
}