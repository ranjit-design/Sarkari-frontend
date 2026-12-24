import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sarkari Sathi — Civic & Sarkari Kaam Navigator",
    short_name: "Sarkari Sathi",
    description:
      "Interactive checklists, auto-filled Nepali nibedan letters, live office queue radar, and pre-visit document audits.",
    start_url: "/en",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#b91c1c",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
