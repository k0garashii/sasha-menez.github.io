// Compare, mot à mot, les textes de l'ancien site (tag « ancien-portfolio »)
// aux fichiers Markdown de src/content, ou aux pages construites dans dist.
//
//   node scripts/controle-textes.mjs            fichiers Markdown
//   node scripts/controle-textes.mjs --site     pages construites (après « npm run build »)
//   node scripts/controle-textes.mjs --detail   liste aussi ce qui est écarté et non traduit
//
// Sont comparés dans l'ordre : mots, titres (avec leur niveau), code, formules,
// images (texte alternatif et fichier) et liens. Code de sortie 1 si une différence existe.
import fs from "node:fs";
import path from "node:path";
import { PROJETS, page, accueil, carte, analyser, chercher, classe, texteNet, texteBrut } from "./ancien-site.mjs";

const RACINE = path.join(import.meta.dirname, "..");
const detail = process.argv.includes("--detail");
const site = process.argv.includes("--site");
const net = (t) => t.replace(/\s+/g, " ").trim();
const nomFichier = (src) => path.posix.basename(src);
// « image1.CJ3x_Z1.webp » -> « image1 » : Astro ajoute une empreinte et change le format.
const nomImage = (src) => nomFichier(src).split(".")[0];

// --- Ce qui n'est volontairement pas repris --------------------------------
const cleI18n = (n) => n.attrs?.["data-i18n"] ?? n.attrs?.["data-i18n-html"] ?? "";
const ECARTS = [
  ["Boutons Précédent / Suivant (reconstruits par le nouveau menu)", (n) => classe(n, "engine-pager")],
  ["Flèches et icônes décoratives", (n) => ["engine-page-link-arrow", "download-icon", "download-arrow"].some((c) => classe(n, c))],
  ["Valeurs calculées par la démo du régime moteur", (n) => n.tag === "output" || classe(n, "rpm-bars")],
  ["Système solaire : « Ce qui sera ajouté ensuite » (décision de Sasha)", (n, p) => p.cle === "systeme-solaire" && cleI18n(n).startsWith("plannedAdditions")],
];
const ecartes = new Map();

// --- Corrections demandées par Sasha ---------------------------------------
// Chaque texte « nouveau » doit être présent une seule fois ; il est ramené à
// l'ancien avant la comparaison, pour que tout autre changement reste signalé.
const CORRECTIONS = [
  { page: "tornade", ancien: "FMath::Exp(A * dist", nouveau: "FMath::Exp(-A * dist" },
  { page: "rubiks-cube", langue: "fr", ancien: "quaternions, partiellement recodés.", nouveau: "quaternions, entièrement recodés." },
  { page: "rubiks-cube", langue: "en", ancien: "some of which were re-coded", nouveau: "all of which were re-coded" },
  { page: "enigma-engine-equipe", langue: "fr", ancien: "", nouveau: "Le projet est toujours en cours, avec Eliott Blesz." },
  { page: "enigma-engine-equipe", langue: "en", ancien: "", nouveau: "The project is still in progress, with Eliott Blesz." },
  { page: "vagues", langue: "fr", ancien: "", nouveau: "Le modèle combine les vagues de Gerstner et celui de Fournier & Reeves." },
  { page: "vagues", langue: "en", ancien: "", nouveau: "The model combines Gerstner waves with the Fournier & Reeves model." },
  { page: "tornade", langue: "fr", ancien: "sur quatre facteurs", nouveau: "sur trois facteurs" },
  { page: "tornade", langue: "en", ancien: "on four major", nouveau: "on three major" },
  // Galeries ajoutées avec des images jamais affichées sur l'ancien site.
  { page: "rubiks-cube", langue: "fr", ancien: "", nouveau: "⟦h2⟧ Galerie ⟦image:Un␠Rubik's␠Cube␠5×5␠mélangé,␠avec␠une␠face␠en␠train␠de␠tourner|ScreenShot1⟧ ⟦image:Un␠Rubik's␠Cube␠3×3␠résolu,␠avec␠le␠menu␠de␠réglages|ScreenShot2⟧" },
  { page: "rubiks-cube", langue: "en", ancien: "", nouveau: "⟦h2⟧ Gallery ⟦image:A␠scrambled␠5×5␠Rubik's␠Cube␠with␠one␠face␠turning|ScreenShot1⟧ ⟦image:A␠solved␠3×3␠Rubik's␠Cube␠with␠the␠settings␠menu|ScreenShot2⟧" },
  { page: "tornade", langue: "fr", ancien: "", nouveau: "⟦h2⟧ Galerie ⟦image:La␠tornade␠de␠particules␠à␠côté␠d'un␠mannequin␠dans␠Unreal␠Engine|image1⟧" },
  { page: "tornade", langue: "en", ancien: "", nouveau: "⟦h2⟧ Gallery ⟦image:The␠particle␠tornado␠next␠to␠a␠mannequin␠in␠Unreal␠Engine|image1⟧" },
];
function sansCorrections(liste, projet, langue, problemes) {
  let texte = liste.join(" ");
  for (const c of CORRECTIONS) {
    if (c.page !== projet.cle || (c.langue && c.langue !== langue)) continue;
    // Dans un bloc de code, les espaces sont codés.
    const formes = [(t) => t, (t) => t.replace(/ /g, "␠")];
    const forme = formes.find((f) => texte.split(f(c.nouveau)).length === 2);
    if (!forme) problemes.push(`correction absente ou en double : « ${c.nouveau} »`);
    else texte = texte.replace(forme(c.nouveau), () => forme(c.ancien));
  }
  return texte.split(/\s+/).filter(Boolean);
}

// --- Texte -> suite de jetons ----------------------------------------------
const FORMULE = /\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g;
const formule = (f) => `⟦formule:${f.replace(/\s+/g, "")}⟧`;
const bloc = (type, contenu) => ` ⟦${type}:${contenu.replace(/ /g, "␠").replace(/\n/g, "⏎")}⟧ `;
const EN_LIGNE = new Set(["span", "strong", "em", "code", "a", "small", "label"]);

const parAncienLien = new Map(PROJETS.map((p) => [nomFichier(p.source), p.cle]));
const parNouveauLien = new Map(
  PROJETS.flatMap((p) => [
    [`/projets/${p.fr}/`.replace("/index/", "/"), `fr:${p.cle}`],
    [`/en/projects/${p.en}/`.replace("/index/", "/"), `en:${p.cle}`],
  ]),
);
function lien(href, langue, ancien) {
  if (/\.zip$/.test(href)) return nomFichier(href);
  if (ancien) return `${langue}:${parAncienLien.get(nomFichier(href)) ?? "INCONNU " + href}`;
  return parNouveauLien.get(href) ?? `INCONNU ${href}`;
}

function aplatir(n, c) {
  if (typeof n === "string") return n.replace(FORMULE, (_, a, b) => formule(a ?? b));
  const ecart = c.ancien && ECARTS.find(([, test]) => test(n, c.projet));
  if (ecart) {
    const texte = texteNet(n);
    if (texte) ecartes.set(ecart[0], (ecartes.get(ecart[0]) ?? new Set()).add(texte));
    return " ";
  }
  if (["svg", "script", "style", "input"].includes(n.tag)) return " ";
  if (n.tag === "iframe") return bloc("video", `${n.attrs.title}|${n.attrs.src.match(/embed\/([\w-]+)/)[1]}`);
  // KaTeX écrit chaque formule deux fois : seul le MathML compte.
  if (classe(n, "katex-html")) return "";
  if (classe(n, "pseudo") || classe(n, "code-tete")) return " ";
  // Formule rendue par KaTeX : sa source LaTeX est gardée dans <annotation>.
  if (n.tag === "math") return formule(texteBrut(chercher(n, (e) => e.tag === "annotation")[0]));
  if (n.tag === "br") return "\n";
  if (n.tag === "img") return bloc("image", `${n.attrs.alt}|${nomImage(n.attrs.src)}`);
  if (n.tag === "pre") {
    const lignes = texteBrut(n).split("\n").map((l) => l.trimEnd());
    while (lignes.length && !lignes[0]) lignes.shift();
    while (lignes.length && !lignes.at(-1)) lignes.pop();
    return bloc("code", lignes.join("\n"));
  }
  const dedans = n.enfants.map((e) => aplatir(e, c)).join("");
  const video = n.tag === "a" && n.attrs.href.match(/youtube\.com\/watch\?v=([\w-]+)/);
  // Page construite : le lien contient aussi l'image de la vidéo.
  if (video) return bloc("video", `${texteNet(n)}|${video[1]}`);
  if (/^h[1-6]$/.test(n.tag)) return `\n⟦${n.tag}⟧ ${dedans}\n`;
  if (n.tag === "a" && !chercher(n, (e) => e.tag === "img").length) return `${dedans.trim()}⟦→${lien(n.attrs.href, c.langue, c.ancien)}⟧`;
  // Ancien site : le titre d'une étape et le texte d'une carte étaient séparés par le CSS.
  const separe = c.ancien && ((n.tag === "strong" && c.etapes) || /^engine-(page-link|owner)/.test(n.attrs.class ?? ""));
  return EN_LIGNE.has(n.tag) && !separe ? dedans : `\n${dedans}\n`;
}
function jetons(noeuds, c) {
  const texte = noeuds.map((n) => aplatir(n, c)).join("\n");
  // « - » en début de ligne : puces tapées à la main dans l'ancien site.
  return (c.ancien ? texte.replace(/(^|\n)\s*- /g, "$1") : texte).split(/\s+/).filter(Boolean);
}
// Les listes d'étapes ont besoin du contexte « étapes » : on isole chaque titre d'étape.
function preparer(n) {
  for (const flux of chercher(n, (e) => classe(e, "engine-flow")))
    for (const li of flux.enfants.filter((e) => e.tag === "li")) li.enfants.splice(1, 0, { tag: "br", attrs: {}, enfants: [] });
  // Idem pour les cartes qui mènent aux pages du moteur : le lien porte sur le titre seul.
  for (const a of chercher(n, (e) => classe(e, "engine-page-link"))) {
    const titre = chercher(a, (e) => classe(e, "engine-page-link-title"))[0];
    titre.enfants = [{ tag: "a", attrs: { href: a.attrs.href }, enfants: titre.enfants }];
    a.tag = "div";
  }
  return n;
}

// --- Markdown (sous-ensemble utilisé par le projet) -> HTML ------------------
const echapper = (t) => t.replace(/&(?!#?\w+;)/g, "&amp;").replace(/</g, "&lt;");
function enLigne(t) {
  const garde = [];
  const poser = (html) => `\u0002${garde.push(html) - 1}\u0002`;
  t = t
    .replace(/`([^`]+)`/g, (_, c) => poser(`<code>${c.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</code>`))
    .replace(/(?<!\\)\$([^$]+)\$/g, (_, f) => poser(`\\(${f.replace(/&/g, "&amp;").replace(/</g, "&lt;")}\\)`))
    .replace(/\\\n\s*/g, () => poser("<br>"))
    .replace(/\\([\\*`\[\]~|_+#>.-])/g, (_, c) => poser(c === ">" ? "&gt;" : c));
  t = echapper(t)
    .replace(/!\[([^\]]*)\]\((\S+?)(?: "((?:[^"\\]|\\.)*)")?\)/g, (_, alt, src, leg) =>
      poser(`<img alt="${alt.replace(/"/g, "&quot;")}" src="${src}">${leg ? ` ${leg.replace(/\\"/g, '"')}` : ""}`))
    .replace(/\*\*(.+?)\*\*/gs, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/gs, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  while (/\u0002\d+\u0002/.test(t)) t = t.replace(/\u0002(\d+)\u0002/g, (_, i) => garde[i]);
  return t;
}
function markdown(texte) {
  const lignes = texte.split("\n");
  const html = [];
  for (let i = 0; i < lignes.length; ) {
    const l = lignes[i];
    const prendre = (test) => {
      const pris = [];
      while (i < lignes.length && test(lignes[i])) pris.push(lignes[i++]);
      return pris;
    };
    if (!l.trim()) i++;
    else if (l.startsWith("```")) {
      i++;
      const code = prendre((x) => x !== "```");
      i++;
      // Le pseudo-code est un ajout de Sasha : il n'existe pas sur l'ancien site.
      if (l.startsWith("```pseudo")) continue;
      html.push(`<pre><code>${code.join("\n").replace(/&/g, "&amp;").replace(/</g, "&lt;")}</code></pre>`);
    } else if (l === "$$") {
      i++;
      html.push(`<p>\\[${prendre((x) => x !== "$$").join("\n").replace(/&/g, "&amp;").replace(/</g, "&lt;")}\\]</p>`);
      i++;
    } else if (/^#{1,6} /.test(l)) {
      const [, d, t] = l.match(/^(#+) (.*)/);
      html.push(`<h${d.length}>${enLigne(t)}</h${d.length}>`);
      i++;
    } else if (l.startsWith("<")) html.push(prendre((x) => x.trim()).join("\n"));
    else if (l.startsWith("> ")) html.push(`<blockquote>${enLigne(prendre((x) => x.startsWith(">")).map((x) => x.replace(/^> ?/, "")).join("\n"))}</blockquote>`);
    else if (l.startsWith("|")) {
      const rangs = prendre((x) => x.startsWith("|")).filter((_, k) => k !== 1);
      html.push(`<table>${rangs.map((r) => `<tr>${r.slice(1, -1).split(/(?<!\\)\|/).map((x) => `<td>${enLigne(x.trim())}</td>`).join("")}</tr>`).join("")}</table>`);
    } else if (/^(- |\d+\. )/.test(l)) {
      const items = [];
      for (const x of prendre((y) => /^(- |\d+\. |\s+\S)/.test(y)))
        if (/^(- |\d+\. )/.test(x)) items.push(x.replace(/^(- |\d+\. )/, ""));
        else items[items.length - 1] += `\n${x}`;
      html.push(`<ul>${items.map((x) => `<li>${enLigne(x)}</li>`).join("")}</ul>`);
    } else html.push(`<p>${enLigne(prendre((x) => x.trim() && !/^(#{1,6} |```|\$\$|> |\|)/.test(x)).join("\n"))}</p>`);
  }
  return analyser(html.join("\n"));
}

// --- Pages construites -------------------------------------------------------
function lirePage(adresse) {
  const fichier = path.join(RACINE, "dist", adresse, "index.html");
  return fs.existsSync(fichier) ? analyser(fs.readFileSync(fichier, "utf8")) : undefined;
}
const adresseDe = (projet, langue) => (langue === "fr" ? "projets/" : "en/projects/") + projet[langue].replace(/\/index$/, "");
const partie = (racine, nom) => chercher(racine, (n) => nom in n.attrs)[0];

function lireMd(fichier) {
  const brut = fs.readFileSync(path.join(RACINE, fichier), "utf8").replace(/\r\n/g, "\n");
  const [, tete, corps] = brut.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = {};
  for (const l of tete.split("\n")) {
    const m = l.match(/^(\w+): (.+)$/);
    if (m) meta[m[1]] = JSON.parse(m[2]);
  }
  return { meta, corps };
}

// --- Différences entre deux suites (plus longue sous-suite commune) ----------
function differences(a, b) {
  const h = a.length, w = b.length;
  const t = Array.from({ length: h + 1 }, () => new Uint16Array(w + 1));
  for (let i = h - 1; i >= 0; i--)
    for (let j = w - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const sortie = [];
  let i = 0, j = 0;
  while (i < h || j < w) {
    if (i < h && j < w && a[i] === b[j]) { i++; j++; continue; }
    const debut = i;
    const moins = [], plus = [];
    while ((i < h || j < w) && !(i < h && j < w && a[i] === b[j]))
      if (j >= w || (i < h && t[i + 1][j] >= t[i][j + 1])) moins.push(a[i++]);
      else plus.push(b[j++]);
    sortie.push({ avant: a.slice(Math.max(0, debut - 4), debut).join(" "), moins: moins.join(" "), plus: plus.join(" ") });
  }
  return sortie;
}

// --- Contrôle ---------------------------------------------------------------
let total = 0, mots = 0, pages = 0;
const nonTraduits = [];
function rapport(nom, problemes, compte) {
  pages++;
  mots += compte;
  total += problemes.length;
  console.log(`${problemes.length ? "✗" : "✓"} ${nom} (${compte} jetons)`);
  for (const p of problemes) console.log(`    ${p}`);
}
const ecrire = (d) => `après « ${d.avant} » : perdu « ${d.moins} », ajouté « ${d.plus} »`;

for (const langue of ["fr", "en"]) {
  const maison = accueil(langue);

  for (const projet of PROJETS) {
    const fichier = `src/content/projets/${langue}/${projet[langue]}.md`;
    const ancienne = page(projet.source, langue);
    const { meta, corps } = lireMd(fichier);
    const problemes = [];
    const verifier = (nom, attendu, obtenu) =>
      net(String(attendu ?? "")) === net(String(obtenu ?? "")) || problemes.push(`${nom} : attendu « ${attendu} », trouvé « ${obtenu} »`);

    // En-tête de page : chaque texte a son champ dédié.
    const principal = preparer(ancienne.principal);
    const tete = chercher(principal, (n) => ["detail-header", "engine-subhero", "engine-hero"].some((c) => classe(n, c)))[0];
    const un = (test) => chercher(tete, test)[0];
    const texteDe = (n) => n && texteNet(n);
    verifier("titre", texteDe(un((n) => n.tag === "h1")), meta.titre);
    // Étape 6 : les titres d'onglet peu parlants (« Détails du Projet | Canon ») reprennent le titre de la page.
    const peuParlant = !projet.brouillon && /^(Détails du Projet|Project Details) \||^Simulation de vagues$/.test(ancienne.titreOnglet);
    verifier("titreOnglet", peuParlant ? `${meta.titre} | Sasha Menez` : ancienne.titreOnglet, meta.titreOnglet);
    if (langue === "fr") verifier("description", ancienne.description, meta.description);
    verifier("part", texteDe(un((n) => classe(n, "engine-owner"))), meta.part);
    verifier("surtitre", texteDe(un((n) => classe(n, "engine-section-label"))), meta.surtitre);
    verifier("chapo", texteDe(un((n) => classe(n, "detail-lead") || classe(n, "engine-hero-subtitle"))), meta.chapo);
    const etiquettes = chercher(tete, (n) => classe(n, "engine-tags")).flatMap((u) => u.enfants.filter((e) => e.tag).map(texteNet));
    verifier("etiquettes", etiquettes.join(" | "), (meta.etiquettes ?? []).join(" | "));
    // Les anciennes pastilles sont réparties entre durée, équipe, thèmes, statut et technologies.
    const ranges = [meta.duree, meta.equipe, meta.statut, ...(meta.themes ?? []), ...(meta.technos ?? [])];
    for (const b of chercher(tete, (n) => classe(n, "badge")).map(texteNet))
      if (!ranges.includes(b === "UE5" ? "Unreal Engine 5" : b)) problemes.push(`pastille perdue : « ${b} »`);
    if (projet.cle === "enigma-engine") {
      const image = un((n) => n.tag === "img");
      verifier("imagePageAlt", image.attrs.alt, meta.imagePageAlt);
      verifier("imagePage", nomFichier(image.attrs.src), nomFichier(meta.imagePage));
    }
    // Carte de l'accueil.
    if (projet.carte) {
      const c = carte(maison, projet.carte);
      verifier("titreCarte", c.titre, meta.titreCarte);
      verifier("resume", c.resume, meta.resume);
      verifier("imageAlt", c.imageAlt, meta.imageAlt);
      verifier("image", nomFichier(c.image), nomFichier(meta.image));
    }
    // Images présentes sur le disque.
    const chemins = [meta.image, meta.imagePage, ...[...corps.matchAll(/!\[[^\]]*\]\((\S+?)(?: "|\))/g)].map((m) => m[1])].filter(Boolean);
    for (const src of chemins)
      if (!fs.existsSync(path.join(RACINE, path.dirname(fichier), src))) problemes.push(`image absente : ${src}`);

    // Corps : tout ce qui n'est pas l'en-tête.
    const exclus = new Set(
      classe(tete, "engine-hero")
        ? tete.enfants.filter((e) => classe(e, "engine-hero-copy") || classe(e, "engine-hero-visuals"))
        : [tete],
    );
    const retirer = (n) => {
      if (typeof n === "string") return;
      n.enfants = n.enfants.filter((e) => !exclus.has(e));
      n.enfants.forEach(retirer);
    };
    retirer(principal);
    const a = jetons([principal], { ancien: true, langue, projet });
    let contenu = markdown(corps);
    if (site) {
      const construite = lirePage(adresseDe(projet, langue));
      if (projet.brouillon) {
        if (construite) problemes.push("brouillon publié");
        rapport(`dist/${adresseDe(projet, langue)} (brouillon non publié)`, problemes, 0);
        continue;
      }
      if (!construite) {
        rapport(`dist/${adresseDe(projet, langue)}`, ["page absente"], 0);
        continue;
      }
      contenu = partie(construite, "data-corps");
      const visible = (racine, textes, ou) => {
        const texte = texteNet(racine);
        for (const t of textes) if (t && !texte.includes(net(t))) problemes.push(`absent de ${ou} : « ${t} »`);
      };
      visible(partie(construite, "data-tete"), [meta.titre, meta.part, meta.surtitre, meta.chapo, meta.duree, meta.equipe, ...(meta.etiquettes ?? []), ...(meta.technos ?? [])], "l'en-tête");
      verifier("onglet", meta.titreOnglet, texteNet(chercher(construite, (n) => n.tag === "title")[0]));
      if (projet.carte) {
        const accueilConstruit = lirePage(langue === "fr" ? "" : "en");
        // La description n'est plus sur les cartes (décision de Sasha) : elle reste dans la liste des projets.
        visible(accueilConstruit, [meta.titreCarte], "l'accueil");
        if (!chercher(accueilConstruit, (n) => n.tag === "img" && n.attrs.alt === meta.imageAlt).length) problemes.push("image de carte absente de l'accueil");
        visible(lirePage(langue === "fr" ? "projets" : "en/projects"), [meta.titreCarte, meta.resume], "la liste des projets");
      }
    }
    const b = sansCorrections(jetons([contenu], { ancien: false, langue, projet }), projet, langue, problemes);
    problemes.push(...differences(a, b).map(ecrire));
    rapport(site ? fichier.replace("src/content", "dist <-") : fichier, problemes, a.length);

    // Textes restés en français sur la page anglaise.
    if (langue === "en") {
      const francais = page(projet.source, "fr").principal;
      const memes = (x, y) => {
        if (typeof x === "string") return;
        x.enfants.forEach((e, i) => {
          if (typeof e === "string") return;
          if (e.tag === "img" && e.attrs.alt === y.enfants[i]?.attrs?.alt) nonTraduits.push(`${projet[langue]} | image | ${e.attrs.alt}`);
          else if (e.enfants.some((t) => typeof t === "string" && /[a-zà-ÿ]{3}/i.test(t)) && !e.traduit && !classe(e, "equation") && !["code", "span", "pre"].includes(e.tag))
            nonTraduits.push(`${projet[langue]} | texte | ${texteNet(e)}`);
          else if (!e.traduit && y.enfants[i]?.enfants) memes(e, y.enfants[i]);
        });
      };
      memes(page(projet.source, "en").principal, francais);
    }
  }

  // Page À propos : blocs « À propos » et « Domaines » de l'ancien accueil.
  const fichier = langue === "fr" ? "src/content/pages/fr/a-propos/1-qui-je-suis.md" : "src/content/pages/en/about/1-who-i-am.md";
  const { meta, corps } = lireMd(fichier);
  const attributs = (n, k) => n.attrs?.["data-i18n"] === k;
  const blocs = [
    chercher(maison, (n) => classe(n, "about-content"))[0],
    chercher(maison, (n) => n.attrs.id === "domains")[0],
  ];
  const titre = texteNet(chercher(blocs[0], (n) => attributs(n, "about-title"))[0]);
  const bouton = texteNet(chercher(blocs[0], (n) => attributs(n, "about-cv"))[0]);
  const sansNiveau = (l) => l.filter((x) => !/^⟦h\d⟧$/.test(x));
  for (const n of chercher(blocs[0], () => true)) n.enfants = n.enfants.filter((e) => !e.attrs || (!attributs(e, "about-title") && !classe(e, "about-actions")));
  const a = sansNiveau(jetons(blocs, { ancien: true, langue, projet: {} }));
  const contenu = site ? partie(lirePage(langue === "fr" ? "a-propos" : "en/about"), "data-corps") : markdown(corps);
  const b = sansNiveau(jetons([contenu], { ancien: false, langue, projet: {} }));
  const problemes = differences(a, b).map(ecrire);
  if (meta.titrePage !== titre) problemes.push(`titrePage : attendu « ${titre} », trouvé « ${meta.titrePage} »`);
  const pageAccueil = lireMd(langue === "fr" ? "src/content/pages/fr/accueil.md" : "src/content/pages/en/home.md").meta;
  if (pageAccueil.boutonCv !== bouton) problemes.push(`boutonCv : attendu « ${bouton} »`);
  if (pageAccueil.photoAlt !== "Portrait de Sasha Menez") problemes.push("photoAlt différent");
  rapport(site ? fichier.replace("src/content", "dist <-") : fichier, problemes, a.length);
}

console.log(`\n${site ? "Pages construites" : "Fichiers Markdown"} : ${pages} pages contrôlées, ${mots} jetons comparés, ${total} différence(s).`);
if (detail) {
  console.log("\nCorrections demandées par Sasha :");
  for (const c of CORRECTIONS) console.log(`- ${c.page} : « ${c.ancien} » → « ${c.nouveau} »`);
  console.log("\nÉcartés volontairement :");
  for (const [raison, textes] of ecartes) console.log(`- ${raison}\n    ${[...textes].join("\n    ")}`);
  console.log("- Accueil : slogan, bloc « Projet phare » (décision de Sasha), filtres, titre « Mes Projets », pastilles des cartes, menu, mode RPG");
  console.log("\nNon traduits en anglais sur l'ancien site :");
  for (const t of new Set(nonTraduits)) console.log(`- ${t}`);
}
process.exitCode = total ? 1 : 0;
