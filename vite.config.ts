import contentCollections from "@content-collections/vite";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const config = defineConfig({
  build: {
    rollupOptions: {
      external: ["/pagefind/pagefind.js"],
    },
  },
  optimizeDeps: {
    include: ["echo-text", "es-toolkit"],
  },
  ssr: {
    noExternal: ["echo-text", "es-toolkit"],
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
        filter: ({ path }) => !path.includes("#") && !path.includes("?"),
      },
    }),
    nitro({
      routeRules: {
        "/fonts/**": {
          headers: { "cache-control": "public, max-age=31536000, immutable" },
        },
        "/images/**": {
          headers: {
            "cache-control":
              "public, max-age=86400, stale-while-revalidate=604800",
          },
        },
      },
    }),
    contentCollections(),
    viteReact({
      babel: {
        plugins: ["babel-plugin-react-compiler"],
      },
    }),
  ],
});

export default config;
