// Après la construction, retire de dist les images d'origine qu'aucune page n'utilise :
// Astro les copie à côté des versions allégées (et copie aussi celles des brouillons).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export default function menage() {
  return {
    name: "menage",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const racine = fileURLToPath(dir);
        const textes = fs
          .readdirSync(racine, { recursive: true })
          .filter((f) => /\.(html|css|js|xml)$/.test(f))
          .map((f) => fs.readFileSync(path.join(racine, f), "utf8"))
          .join("\n");
        const dossier = path.join(racine, "_astro");
        let octets = 0;
        for (const f of fs.readdirSync(dossier)) {
          if (!/\.(png|jpe?g|webp|avif)$/.test(f) || textes.includes(f)) continue;
          octets += fs.statSync(path.join(dossier, f)).size;
          fs.rmSync(path.join(dossier, f));
        }
        logger.info(`${(octets / 1e6).toFixed(1)} Mo d'images inutilisées retirées`);
      },
    },
  };
}
