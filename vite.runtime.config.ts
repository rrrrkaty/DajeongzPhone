import { localIconPlugin } from "./scripts/local-icon-plugin";
import { localVideoPlugin } from "./scripts/local-video-plugin";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig(({ command }) => ({
  base: "./",
  optimizeDeps: { entries: ["index.html"] },
  plugins: [
    localIconPlugin(command),
    localVideoPlugin(),
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "주운 휴대폰",
        short_name: "주운 휴대폰",
        display: "standalone",
        background_color: "#000000",
        theme_color: "#000000",
        icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
      workbox: {
        clientsClaim: true,
        skipWaiting: true,
        cleanupOutdatedCaches: true,
        // index.html is runtime-cached below, not precached, so the
        // default precache-bound navigation fallback must be off.
        navigateFallback: undefined,
        importScripts: ["sw-update-reload.js"],
        globPatterns: ["**/*.{js,css,html,svg,json,txt,png,jpg}"],
        // The entry page and story data must not be served stale from the
        // precache: a returning visitor would keep seeing the old desktop
        // for a whole visit. They are runtime-cached NetworkFirst instead,
        // so updates show immediately and offline still works after the
        // first online visit.
        globIgnores: [
          "index.html",
          "work.json",
          "work-zh.json",
          "blank-work.json",
          "test-work.json",
          "videos/**",
        ],
        runtimeCaching: [
          {
            urlPattern: /\/(?:work|work-zh|blank-work|test-work)\.json(?:\?.*)?$/,
            handler: "NetworkFirst",
            options: {
              cacheName: "foundphone-story-data",
              networkTimeoutSeconds: 3,
              fetchOptions: { cache: "no-cache" },
              expiration: { maxEntries: 4 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern: /\/(?:index\.html)?(?:\?.*)?$/,
            handler: "NetworkFirst",
            options: {
              cacheName: "foundphone-pages",
              networkTimeoutSeconds: 3,
              fetchOptions: { cache: "no-cache" },
              expiration: { maxEntries: 4 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
        maximumFileSizeToCacheInBytes: 4000000,
      },
    }),
  ],
}));
