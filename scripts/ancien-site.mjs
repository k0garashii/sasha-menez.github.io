// Lit l'ancien portfolio dans le tag git « ancien-portfolio » et reconstruit
// chaque page telle qu'un visiteur la voit, en français ou en anglais.
//
// Le français affiché n'est pas toujours celui du HTML : au chargement, l'ancien
// JS remplace les textes par ceux de son dictionnaire quand la clé y existe.
import { execFileSync } from "node:child_process";
import vm from "node:vm";

const TAG = "ancien-portfolio";
const dejaLus = new Map();
function lire(chemin) {
  if (!dejaLus.has(chemin))
    dejaLus.set(chemin, execFileSync("git", ["show", `${TAG}:${chemin}`], { encoding: "utf8", maxBuffer: 1e8 }).replace(/\r\n/g, "\n"));
  return dejaLus.get(chemin);
}

// --- Pages ---------------------------------------------------------------
// source : page de l'ancien site ; fr / en : nouvelle adresse, sans la langue.
export const PROJETS = [
  { cle: "enigma-engine", source: "html/Engine/engine.html", carte: "p11", fr: "enigma-engine/index", en: "enigma-engine/index" },
  { cle: "enigma-engine-physique", source: "html/Engine/physics.html", fr: "enigma-engine/physique", en: "enigma-engine/physics" },
  { cle: "enigma-engine-scripting", source: "html/Engine/scripting.html", fr: "enigma-engine/scripting", en: "enigma-engine/scripting" },
  { cle: "enigma-engine-audio", source: "html/Engine/audio.html", fr: "enigma-engine/audio", en: "enigma-engine/audio" },
  { cle: "enigma-engine-rendu", source: "html/Engine/rendering.html", fr: "enigma-engine/rendu", en: "enigma-engine/rendering" },
  { cle: "enigma-engine-serialisation", source: "html/Engine/serialisation.html", fr: "enigma-engine/serialisation", en: "enigma-engine/serialization" },
  { cle: "enigma-engine-outils", source: "html/Engine/tools.html", fr: "enigma-engine/editeur-outils", en: "enigma-engine/editor-tools" },
  { cle: "enigma-engine-ia", source: "html/Engine/ai-chat-action.html", fr: "enigma-engine/ia", en: "enigma-engine/ai" },
  { cle: "enigma-engine-equipe", source: "html/Engine/team.html", fr: "enigma-engine/equipe-bilan", en: "enigma-engine/team-review" },
  { cle: "enigma-engine-galerie", source: "html/Engine/gallery.html", fr: "enigma-engine/galerie", en: "enigma-engine/gallery" },
  { cle: "vagues", source: "html/WaveSim/wave_sim.html", carte: "p17", fr: "simulation-vagues", en: "wave-simulation" },
  { cle: "tornade", source: "html/Tornado/tornado.html", carte: "p8", fr: "simulation-tornade", en: "tornado-simulation" },
  { cle: "systeme-solaire", source: "html/SolarSystem/solar_system.html", carte: "p7", fr: "systeme-solaire", en: "solar-system" },
  { cle: "rubiks-cube", source: "html/Rubik'sCube/quater_cube.html", carte: "p4", fr: "rubiks-cube", en: "rubiks-cube" },
  { cle: "canon", source: "html/Canon/canon.html", carte: "p3", fr: "tir-de-canon", en: "cannon-shot" },
  { cle: "chromestesia", source: "html/Chromestesia/chromestesia.html", carte: "p1", brouillon: true, fr: "chromestesia", en: "chromestesia" },
  { cle: "collision-3d", source: "html/Collision3D/collision3D.html", carte: "p5", brouillon: true, fr: "collision-3d", en: "collision-3d" },
];

// --- Dictionnaires -------------------------------------------------------
function evaluer(source, expression) {
  const contexte = vm.createContext({ window: {} });
  vm.runInContext(source, contexte);
  return vm.runInContext(expression, contexte);
}
const dictionnaire = (source) => source.slice(0, source.search(/^\};/m) + 2);

export const dicoAccueil = evaluer(dictionnaire(lire("script.js")), "translations");
const dicoPages = evaluer(dictionnaire(lire("annexe.js")), "translations");
const dicoMoteur = evaluer(lire("html/Engine/engine-i18n.js"), "window.extraTranslations");
for (const [langue, pages] of Object.entries(dicoMoteur))
  for (const [page, cles] of Object.entries(pages))
    dicoPages[langue][page] = { ...dicoPages[langue][page], ...cles };

// --- Lecture du HTML -----------------------------------------------------
const VIDES = new Set(["img", "br", "meta", "link", "input", "hr", "path", "circle", "rect", "ellipse", "source"]);
const ENTITES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", larr: "←", rarr: "→" };
export const decoder = (texte) =>
  texte.replace(/&(#x?[0-9a-f]+|\w+);/gi, (tout, nom) => {
    if (nom[0] === "#") return String.fromCodePoint(/^#x/i.test(nom) ? parseInt(nom.slice(2), 16) : +nom.slice(1));
    if (!(nom in ENTITES)) throw new Error(`Entité inconnue : ${tout}`);
    return ENTITES[nom];
  });

export function analyser(html) {
  const racine = { tag: "racine", attrs: {}, enfants: [] };
  const pile = [racine];
  const motif = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([a-z][\w-]*)((?:\s+[\w:@-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>/gi;
  let fin = 0;
  let m;
  const texte = (brut) => brut && pile.at(-1).enfants.push(decoder(brut));
  while ((m = motif.exec(html))) {
    texte(html.slice(fin, m.index));
    fin = motif.lastIndex;
    if (!m[2]) continue;
    const tag = m[2].toLowerCase();
    if (m[1]) {
      const i = pile.findLastIndex((n) => n.tag === tag);
      if (i > 0) pile.length = i;
      continue;
    }
    const attrs = {};
    for (const a of m[3].matchAll(/([\w:@-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g))
      attrs[a[1]] = decoder(a[2] ?? a[3] ?? a[4] ?? "");
    const noeud = { tag, attrs, enfants: [] };
    pile.at(-1).enfants.push(noeud);
    if (m[4] || VIDES.has(tag)) continue;
    if (tag === "script" || tag === "style") {
      fin = motif.lastIndex = html.indexOf(`</${tag}>`, fin) + tag.length + 3;
      continue;
    }
    pile.push(noeud);
  }
  texte(html.slice(fin));
  return racine;
}

export const classe = (n, nom) => (n.attrs?.class ?? "").split(/\s+/).includes(nom);
export function* parcourir(n) {
  if (typeof n === "string") return;
  yield n;
  for (const e of n.enfants) yield* parcourir(e);
}
export const chercher = (n, test) => [...parcourir(n)].filter(test);
export const texteBrut = (n) => (typeof n === "string" ? n : n.enfants.map(texteBrut).join(""));
export const texteNet = (n) => texteBrut(n).replace(/\s+/g, " ").trim();

// --- Traduction, comme le faisait l'ancien JS ----------------------------
function traduire(racine, chercherCle) {
  for (const n of parcourir(racine)) {
    const a = n.attrs;
    const simple = a["data-i18n"] && chercherCle(a["data-i18n"]);
    const riche = a["data-i18n-html"] && chercherCle(a["data-i18n-html"]);
    const alt = a["data-i18n-alt"] && chercherCle(a["data-i18n-alt"]);
    if (simple) n.enfants = [simple];
    if (riche) n.enfants = analyser(riche).enfants;
    if (alt) a.alt = alt;
    n.traduit = Boolean(simple || riche);
    n.altTraduit = Boolean(alt);
  }
  return racine;
}

export function page(source, langue) {
  const racine = analyser(lire(source));
  const corps = chercher(racine, (n) => n.tag === "body")[0];
  const cle = corps.attrs["data-page"] ?? "common";
  const trouver = (k) => dicoPages[langue][cle]?.[k] ?? dicoPages[langue].common[k];
  const titre = chercher(racine, (n) => n.tag === "title")[0];
  const description = chercher(racine, (n) => n.tag === "meta" && n.attrs.name === "description")[0];
  traduire(corps, trouver);
  return {
    titreOnglet: trouver(corps.attrs["data-title-key"]) ?? (langue === "fr" ? texteNet(titre) : undefined),
    description: description?.attrs.content,
    principal: chercher(corps, (n) => n.tag === "main")[0],
    corps,
  };
}

export function accueil(langue) {
  // Les cartes en commentaire (projets non publiés) font partie des textes à garder.
  const html = lire("index.html").replace(/<!-- (<div class="project-card"[\s\S]*?) -->/g, "$1");
  const racine = analyser(html);
  return traduire(chercher(racine, (n) => n.tag === "body")[0], (k) => dicoAccueil[langue][k]);
}

export function carte(corpsAccueil, prefixe) {
  const bloc = chercher(
    corpsAccueil,
    (n) => classe(n, "project-card") && chercher(n, (e) => e.attrs["data-i18n"] === `${prefixe}-title`).length,
  )[0];
  const lu = (suffixe) => texteNet(chercher(bloc, (n) => n.attrs["data-i18n"] === `${prefixe}-${suffixe}`)[0]);
  const image = chercher(bloc, (n) => n.tag === "img")[0];
  return { titre: lu("title"), resume: lu("desc"), imageAlt: image.attrs.alt, image: image.attrs.src };
}
