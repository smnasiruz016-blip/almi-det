// RR-476 · lets a phone add AlmiDET to its home screen and open it like an app. No service worker: nothing is cached, so a learner never
// gets an old page or an old clock.

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AlmiDET: Duolingo English Test practice",
    short_name: "AlmiDET",
    description: "Practice for the Duolingo English Test on the 10–160 scale. Not affiliated with Duolingo.",
    start_url: "/practice",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [{ src: "/icon.svg", type: "image/svg+xml", sizes: "any" }],
  };
}
