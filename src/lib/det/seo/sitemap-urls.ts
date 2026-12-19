import type { MetadataRoute } from "next";
import { ALWAYS_FREE_IN_ORDER } from "@/lib/det/always-free";
import { DET_TASKS } from "@/lib/det/registry";

export const SITE_URL = "https://almidet.almiworld.com";
export const CHUNK_SIZE = 45_000;

// Cost fix (Oct 2026, owner ruling 17 Oct): the programmatic /prepare/** and
// /requirements/** pages (about a million destination × university × subject ×
// origin URLs) were deleted. They now answer 410 Gone (src/proxy.ts), so no
// sitemap lists them. The sitemap keeps its chunked shape (/sitemap/N.xml plus
// /sitemap-index.xml) so the URL submitted to Google stays the same.

function allUrls(): MetadataRoute.Sitemap {
  const now = new Date();
  // RR-476: the free practice pages (the product itself, one per task, no combinations)
  const free = ["/free", ...ALWAYS_FREE_IN_ORDER.map((t) => `/free/${DET_TASKS[t].slug}`)];
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    ...free.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}

export function totalUrlCount(): number {
  return allUrls().length;
}

export function numSitemapChunks(): number {
  return Math.max(1, Math.ceil(totalUrlCount() / CHUNK_SIZE));
}

/** The URLs for one chunk. */
export function urlsForChunk(chunkIndex: number): MetadataRoute.Sitemap {
  const start = chunkIndex * CHUNK_SIZE;
  return allUrls().slice(start, start + CHUNK_SIZE);
}
