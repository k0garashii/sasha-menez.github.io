// Affiche en cartes les sous-tâches d'un projet, sans rien changer dans le Markdown.
// Trois écritures sont reconnues :
//
//   - **[Titre](/adresse/)**\          ### Titre          - **Titre** : texte
//     Texte.\
//     *Statut*                          Texte.            - [Titre](/adresse/) : texte
//
// Le statut est facultatif. La dernière écriture marche aussi sans puces, une ligne par élément.
// Il faut au moins deux éléments de suite (trois sans puces, pour laisser les légendes de formules). Un sous-titre suivi de plus de deux paragraphes,
// d'une formule ou d'un code reste affiché normalement, comme les étapes numérotées.
const element = (tagName, className, children) => ({ type: "element", tagName, properties: className ? { className } : {}, children });
const blanc = (n) => n.type === "text" && !n.value.trim();
const est = (n, ...noms) => n?.type === "element" && noms.includes(n.tagName);
const contient = (n, nom) => est(n, nom) || (n.children ?? []).some((e) => contient(e, nom));
const carte = (balise, titre, reste, ...classes) =>
  element(balise, ["sous-tache", ...(contient(titre, "a") ? ["cliquable"] : []), ...classes], [titre, ...reste]);

/** Coupe une suite de nœuds à chaque retour à la ligne. */
function lignes(enfants) {
  const parties = [[]];
  for (const n of enfants) est(n, "br") ? parties.push([]) : parties.at(-1).push(n);
  return parties.map((l) => (blanc(l[0] ?? { type: "" }) ? l.slice(1) : l));
}

/** « **[Titre](/adresse/)**<br>Texte.<br>*Statut* » */
function avecRetours(enfants) {
  if (!est(enfants[0], "strong") || !contient(enfants[0], "a")) return;
  const [titre, texte, statut, ...trop] = lignes(enfants);
  if (!texte || trop.length) return;
  return carte("li", element("p", ["titre"], titre), [element("p", [], texte), ...(statut ? [element("p", ["statut"], statut)] : [])]);
}

/** « **Titre** : texte » : les deux-points restent dans la page, mais ne sont pas affichés. */
function avecDeuxPoints(enfants) {
  const [tete, suite, ...fin] = enfants;
  const m = est(tete, "strong", "a") && suite?.type === "text" && suite.value.match(/^([^:]*?)(\s*:)\s+([\s\S]*)$/);
  if (!m) return;
  const titre = element("p", ["titre"], [
    tete,
    { type: "text", value: m[1] },
    element("span", ["deux-points"], [{ type: "text", value: m[2] }]),
  ]);
  return carte("li", titre, [element("p", ["texte"], [{ type: "text", value: m[3] }, ...fin])]);
}

export default function cartes() {
  return (arbre) => {
    // 1. Listes à puces, ou paragraphe d'une ligne par élément
    for (const [i, ul] of arbre.children.entries()) {
      if (est(ul, "p")) {
        const nouvelles = lignes(ul.children).map(avecDeuxPoints);
        if (nouvelles.length > 2 && nouvelles.every(Boolean)) arbre.children[i] = element("ul", ["sous-taches"], nouvelles);
      }
      if (!est(ul, "ul")) continue;
      const items = ul.children.filter((n) => est(n, "li"));
      for (const lire of [avecRetours, avecDeuxPoints]) {
        const nouvelles = items.map((li) => {
          const enfants = li.children.filter((n) => !blanc(n));
          return lire(enfants.length === 1 && est(enfants[0], "p") ? enfants[0].children : li.children);
        });
        if (items.length < 2 || !nouvelles.every(Boolean)) continue;
        ul.properties.className = ["sous-taches"];
        ul.children = nouvelles;
        break;
      }
    }

    // 2. Sous-titres suivis d'un ou deux paragraphes. Une image peut suivre le dernier.
    const noeuds = arbre.children.filter((n) => !blanc(n));
    const sortie = [];
    for (let i = 0; i < noeuds.length; ) {
      const groupe = [];
      let j = i;
      const paragraphe = (n) => est(n, "p") && !contient(n, "img");
      while (est(noeuds[j], "h3") && paragraphe(noeuds[j + 1])) {
        const fin = paragraphe(noeuds[j + 2]) ? j + 3 : j + 2;
        const apres = noeuds[fin];
        const image = apres && (est(apres, "figure") || contient(apres, "img"));
        if (apres && !est(apres, "h2", "h3", "blockquote") && apres.type !== "raw" && !image) break;
        groupe.push(element("div", ["sous-tache"], noeuds.slice(j, fin)));
        j = fin;
      }
      if (groupe.length > 1) {
        sortie.push(element("div", ["sous-taches"], groupe));
        i = j;
      } else sortie.push(noeuds[i++]);
    }
    arbre.children = sortie.flatMap((n) => [n, { type: "text", value: "\n" }]);
  };
}
