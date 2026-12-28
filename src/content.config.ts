import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const mois = z.string().regex(/^\d{4}-\d{2}$/, "Format attendu : AAAA-MM");

const projets = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projets" }),
  schema: ({ image }) =>
    z.strictObject({
      // Identique en français et en anglais : relie les deux versions d'une page.
      cle: z.string(),
      titre: z.string(),
      titreCarte: z.string().optional(),
      resume: z.string().optional(),
      titreOnglet: z.string(),
      description: z.string().optional(),
      // Place dans les pages d'EnigmaEngine.
      ordre: z.number().optional(),
      debut: mois.optional(),
      // Vide si le projet est en cours.
      fin: mois.optional(),
      duree: z.string().optional(),
      // « false » : la page n'affiche que la durée. Les dates restent sur les cartes et pour le tri.
      datesSurLaPage: z.boolean().default(true),
      equipe: z.string().optional(),
      // Les trois premières sont les pastilles de la carte.
      technos: z.array(z.string()).default([]),
      themes: z.array(z.string()).default([]),
      statut: z.string().optional(),
      part: z.string().optional(),
      surtitre: z.string().optional(),
      chapo: z.string().optional(),
      etiquettes: z.array(z.string()).default([]),
      image: image().optional(),
      imageAlt: z.string().optional(),
      imagePage: image().optional(),
      imagePageAlt: z.string().optional(),
      videoPrevue: z.boolean().default(false),
      github: z.url().optional(),
      brouillon: z.boolean().default(false),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/pages" }),
  schema: z.strictObject({
    cle: z.string(),
    titre: z.string(),
    titrePage: z.string().optional(),
    titreOnglet: z.string().optional(),
    description: z.string().optional(),
    ordre: z.number().optional(),
    sousTitre: z.string().optional(),
    aussi: z.string().optional(),
    photoAlt: z.string().optional(),
    boutonCv: z.string().optional(),
    parcours: z.array(z.object({ date: z.string(), texte: z.string() })).default([]),
    miseAJour: z.string().optional(),
    brouillon: z.boolean().default(false),
  }),
});

export const collections = { projets, pages };
