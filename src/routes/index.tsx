import { createFileRoute } from "@tanstack/react-router";
import { ArazWebsite } from "@/components/araz/ArazWebsite";

// No head() here: the home route inherits title/description/og/twitter from
// __root.tsx, and ships no og:image so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "A.R.A.Z. — Satellite Building Change Detection" },
      { name: "description", content: "Advanced Remote Analytic Zone uses Sentinel-2 imagery and AI to detect construction and demolition across Azerbaijan." },
      { property: "og:title", content: "A.R.A.Z. — Satellite Building Change Detection" },
      { property: "og:description", content: "Satellite-based monitoring of new and demolished buildings across Azerbaijan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: ArazWebsite,
});
