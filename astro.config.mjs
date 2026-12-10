// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// Astro Cloudflare adapter + Tailwind v4 Vite plugin + Built-in Fonts API
// Sources:
// - https://docs.astro.build/en/guides/integrations-guide/cloudflare/
// - https://tailwindcss.com/docs/installation/framework-guides/astro
// - https://docs.astro.build/en/reference/configuration-reference/#fonts
export default defineConfig({
  output: "static",
  adapter: cloudflare({
    imageService: "compile",
  }),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Geist",
      cssVariable: "--font-geist",
      weights: [400, 500, 600, 700],
      styles: ["normal"],
    },
    {
      provider: fontProviders.google(),
      name: "Geist Mono",
      cssVariable: "--font-geist-mono",
      weights: [400, 500, 600],
      styles: ["normal"],
    },
    {
      provider: fontProviders.google(),
      name: "Instrument Serif",
      cssVariable: "--font-display",
      weights: [400],
      styles: ["normal", "italic"],
    },
  ],
});
