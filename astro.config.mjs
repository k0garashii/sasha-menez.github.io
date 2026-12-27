import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import legendes from "./scripts/legendes.mjs";

export default defineConfig({
  site: "https://sasha-menez-portfolio.vercel.app",
  trailingSlash: "always",
  // « true » garde les espaces entre les éléments en ligne (le défaut d'Astro 7 les retire).
  compressHTML: true,
  markdown: {
    // Coloration du code : ajoutée avec le style des pages projet.
    syntaxHighlight: false,
    processor: unified({
      // Les guillemets et apostrophes des textes doivent rester tels quels.
      smartypants: false,
      remarkPlugins: [remarkMath],
      // MathML : lisible sans CSS.
      rehypePlugins: [[rehypeKatex, { output: "mathml", strict: "error" }], legendes],
    }),
  },
});
