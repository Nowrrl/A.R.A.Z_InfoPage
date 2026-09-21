// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// React Three Fiber forwards unknown props onto three.js objects, so the dev-only
// source tags injected into JSX crash the 3D scene. Strip them from 3D modules.
const stripDevSourceTags = {
  name: "strip-dev-source-tags-r3f",
  enforce: "post" as const,
  transform(code: string, id: string) {
    if (!id.includes("/components/araz/")) return null;
    if (!code.includes("data-tsd-source")) return null;
    return {
      code: code.replace(/"data-tsd-source":\s*"[^"]*",?/g, ""),
      map: null,
    };
  },
};

export default defineConfig({
  vite: { plugins: [stripDevSourceTags] },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
