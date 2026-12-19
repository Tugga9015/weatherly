import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: "autoUpdate",

      manifest: {
        name: "Weatherly - Your Weather, Your World",
        short_name: "Weatherly",
        description:
          "A modern weather application that keeps you connected to your world.",
        theme_color: "#102B50",
        background_color: "#102B50",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",

        icons: [
          {
            src: "/pwa-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },

      workbox: {
        runtimeCaching: [
          {
            // Cache Open-Meteo forecast responses.
            urlPattern: /^https:\/\/api\.open-meteo\.com\/v1\/forecast/,
            handler: "NetworkFirst",

            options: {
              cacheName: "weatherly-forecast-cache",
              networkTimeoutSeconds: 5,

              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 30 * 60,
              },

              cacheableResponse: {
                statuses: [200],
              },
            },
          },
        ],
      },
    }),
  ],
});
