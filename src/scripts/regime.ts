// Illustration de la page Audio : poids des 8 couches selon ComputeLayerWeight.
const REGIMES = [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000];

function poids(regime: number, min: number, centre: number, max: number) {
  if (regime < min || regime > max) return 0;
  if (regime === centre) return 1;
  if (regime < centre) return (regime - min) / (centre - min);
  return 1 - (regime - centre) / (max - centre);
}

export function demarrer(demo: HTMLElement) {
  const langue = document.documentElement.lang;
  const unite = langue === "en" ? "rpm" : "tr/min";

  const label = document.createElement("label");
  label.htmlFor = "regime";
  label.append(...demo.childNodes);
  const valeur = document.createElement("output");
  valeur.htmlFor.add("regime");
  const tete = document.createElement("div");
  tete.className = "regime-tete";
  tete.append(label, valeur);

  const curseur = document.createElement("input");
  Object.assign(curseur, { id: "regime", type: "range", min: "0", max: "7000", step: "10", value: "2500" });

  const barres = document.createElement("div");
  barres.className = "regime-barres";
  barres.setAttribute("aria-hidden", "true");
  const niveaux = REGIMES.map((regime) => {
    const barre = document.createElement("div");
    const niveau = document.createElement("span");
    const nom = document.createElement("small");
    nom.textContent = `${regime / 1000}k`;
    barre.append(niveau, nom);
    barres.append(barre);
    return niveau;
  });
  demo.append(tete, curseur, barres);

  const afficher = () => {
    const regime = Number(curseur.value);
    valeur.textContent = `${regime.toLocaleString(langue)} ${unite}`;
    curseur.setAttribute("aria-valuetext", valeur.textContent);
    niveaux.forEach((niveau, i) => {
      const p = poids(regime, REGIMES[i - 1] ?? -1, REGIMES[i], REGIMES[i + 1] ?? 7001);
      niveau.style.height = `${Math.max(p * 100, 1.5)}%`;
    });
  };
  curseur.addEventListener("input", afficher);
  afficher();
}
