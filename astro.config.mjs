import { defineConfig, fontProviders } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import images from "./scripts/images.mjs";
import cartes from "./scripts/cartes.mjs";
import legendes from "./scripts/legendes.mjs";
import code from "./scripts/code.mjs";
import menage from "./scripts/menage.mjs";
import videos from "./scripts/videos.mjs";

const plex = (nom, cssVariable, fallbacks, graisses) => ({
  provider: fontProviders.local(),
  name: `IBM Plex ${nom}`,
  cssVariable,
  fallbacks,
  options: {
    variants: graisses.map((weight) => ({
      src: [`./src/assets/polices/ibm-plex-${nom.toLowerCase()}-latin-${weight}-normal.woff2`],
      weight,
      style: "normal",
    })),
  },
});

export default defineConfig({
  site: "https://sasha-menez-portfolio.vercel.app",
  trailingSlash: "always",
  // « true » garde les espaces entre les éléments en ligne (le défaut d'Astro 7 les retire).
  compressHTML: true,
  integrations: [menage()],
  // Polices hébergées par le site.
  fonts: [
    plex("Sans", "--police-texte", ["Arial", "sans-serif"], [400, 600]),
    plex("Mono", "--police-mono", ["Courier New", "monospace"], [400]),
  ],
  markdown: {
    // Le code est coloré à la construction, sans JavaScript dans la page.
    syntaxHighlight: { type: "shiki", excludeLangs: ["math", "pseudo"] },
    shikiConfig: {
      themes: { light: "github-light-high-contrast", dark: "github-dark-high-contrast" },
      defaultColor: false,
    },
    processor: unified({
      // Les guillemets et apostrophes des textes doivent rester tels quels.
      smartypants: false,
      remarkPlugins: [remarkMath, videos],
      // KaTeX écrit aussi du MathML, pour les lecteurs d'écran.
      rehypePlugins: [[rehypeKatex, { strict: "error" }], legendes, images, code, cartes],
    }),
  },
});
