import { defineConfig, fontProviders } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import images from "./scripts/images.mjs";
import legendes from "./scripts/legendes.mjs";
import pseudo from "./scripts/pseudo.mjs";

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
  // Polices hébergées par le site.
  fonts: [
    plex("Sans", "--police-texte", ["Arial", "sans-serif"], [400, 600]),
    plex("Mono", "--police-mono", ["Courier New", "monospace"], [400]),
  ],
  markdown: {
    // Coloration du code : ajoutée avec le style des pages projet.
    syntaxHighlight: false,
    processor: unified({
      // Les guillemets et apostrophes des textes doivent rester tels quels.
      smartypants: false,
      remarkPlugins: [remarkMath],
      // KaTeX écrit aussi du MathML, pour les lecteurs d'écran.
      rehypePlugins: [[rehypeKatex, { strict: "error" }], legendes, images, pseudo],
    }),
  },
});
