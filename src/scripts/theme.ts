// Bouton clair / sombre. Le choix est gardé dans le navigateur ; Page.astro l'applique avant l'affichage.
const racine = document.documentElement;
const bouton = document.querySelector<HTMLButtonElement>(".theme")!;

function appliquer(clair: boolean) {
  if (clair) racine.dataset.theme = "clair";
  else delete racine.dataset.theme;
  const nom = (clair ? bouton.dataset.sombre : bouton.dataset.clair)!;
  bouton.setAttribute("aria-label", nom);
  bouton.title = nom;
}
function lire() {
  try {
    return localStorage.getItem("theme") === "clair";
  } catch {
    return false;
  }
}

appliquer(lire());
bouton.closest("li")!.hidden = false;
bouton.addEventListener("click", () => {
  const clair = racine.dataset.theme !== "clair";
  appliquer(clair);
  try {
    localStorage.setItem("theme", clair ? "clair" : "sombre");
  } catch {
    // Stockage refusé : le choix vaut pour cette page seulement.
  }
});
// Autres onglets, et page retrouvée avec le bouton « Précédent » du navigateur.
addEventListener("storage", () => appliquer(lire()));
addEventListener("pageshow", (e) => e.persisted && appliquer(lire()));
