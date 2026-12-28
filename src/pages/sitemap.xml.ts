import type { APIRoute } from "astro";
import { ADRESSES } from "../i18n";
import { adresse, pagesProjet, traduction } from "../projets";

// Plan du site : chaque page avec sa version dans l'autre langue.
export const GET: APIRoute = async ({ site }) => {
  const paires = [
    ...(["accueil", "projets", "aPropos"] as const).map((p) => ({ fr: ADRESSES.fr[p], en: ADRESSES.en[p] })),
    ...(await Promise.all((await pagesProjet("fr")).map(async (p) => ({ fr: adresse(p), en: await traduction(p) })))),
  ];
  const absolue = (chemin: string) => new URL(chemin, site).href;
  const url = (ici: string, { fr, en }: { fr: string; en: string }) => `  <url>
    <loc>${absolue(ici)}</loc>
    <xhtml:link rel="alternate" hreflang="fr" href="${absolue(fr)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${absolue(en)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${absolue(en)}"/>
  </url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paires.flatMap((p) => [url(p.fr, p), url(p.en, p)]).join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
};
