// 1. Section active : la dernière dont le titre est passé en haut de l'écran.
const titres = [...document.querySelectorAll<HTMLElement>(".corps h2[id]")];
const liens = [...document.querySelectorAll<HTMLAnchorElement>('.projet nav a[href^="#"]')];

const menu = document.querySelector<HTMLElement>(".menu")!;

function suivre() {
  const { scrollHeight, clientHeight } = document.documentElement;
  const enBas = scrollY > 0 && scrollY + clientHeight >= scrollHeight - 2;
  const active = enBas ? titres.at(-1) : titres.findLast((t) => t.getBoundingClientRect().top <= 140);
  for (const lien of liens) {
    if (active && decodeURIComponent(lien.hash) === `#${active.id}`) lien.setAttribute("aria-current", "location");
    else lien.removeAttribute("aria-current");
  }
  // Un menu plus haut que l'écran défile jusqu'à la section active.
  const actif = menu.querySelector<HTMLElement>('[aria-current="location"]');
  if (actif && menu.scrollHeight > menu.clientHeight) {
    const haut = actif.getBoundingClientRect().top - menu.getBoundingClientRect().top;
    if (haut < 0 || haut > menu.clientHeight - 80) menu.scrollTop += haut - menu.clientHeight / 2;
  }
}
let prevu = false;
function planifier() {
  if (prevu) return;
  prevu = true;
  requestAnimationFrame(() => {
    prevu = false;
    suivre();
  });
}
addEventListener("scroll", planifier, { passive: true });
addEventListener("resize", planifier);
suivre();

// 2. Images : un clic les affiche en grand.
const main = document.querySelector<HTMLElement>("main[data-agrandir]")!;
const images = main.querySelectorAll<HTMLImageElement>(":is(.tete, .corps) img:not(.video img)");
if (images.length > 0) {
  const fenetre = document.createElement("dialog");
  fenetre.className = "visionneuse";
  const fermer = document.createElement("button");
  fermer.type = "button";
  fermer.textContent = main.dataset.fermer!;
  fenetre.append(fermer);
  fenetre.addEventListener("click", () => fenetre.close());
  document.body.append(fenetre);

  for (const image of images) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "agrandir";
    bouton.title = main.dataset.agrandir!;
    image.replaceWith(bouton);
    bouton.append(image);
    bouton.addEventListener("click", () => {
      const grande = image.cloneNode() as HTMLImageElement;
      grande.sizes = "100vw";
      grande.loading = "eager";
      fenetre.querySelector("img")?.remove();
      fenetre.append(grande);
      fenetre.setAttribute("aria-label", image.alt);
      fenetre.showModal();
    });
  }
}

// 3. Vidéos : le lecteur YouTube n'est chargé qu'au clic. Ensuite, le titre redevient un lien vers YouTube.
for (const lien of main.querySelectorAll<HTMLAnchorElement>(".video")) {
  const lire = (evenement: MouseEvent) => {
    // Ctrl + clic et variantes ouvrent YouTube dans un nouvel onglet.
    if (evenement.ctrlKey || evenement.metaKey || evenement.shiftKey) return;
    evenement.preventDefault();
    lien.removeEventListener("click", lire);
    const lecteur = document.createElement("iframe");
    lecteur.className = "video-lecteur";
    lecteur.title = lien.textContent!.trim();
    lecteur.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    lecteur.referrerPolicy = "strict-origin-when-cross-origin";
    lecteur.src = `https://www.youtube-nocookie.com/embed/${lien.dataset.video}?autoplay=1`;
    lien.querySelector("img")!.remove();
    lien.classList.add("video-ouverte");
    lien.before(lecteur);
    lecteur.focus();
  };
  lien.addEventListener("click", lire);
}

// 4. Bouton « Copier » des blocs de code.
for (const bouton of main.querySelectorAll<HTMLButtonElement>(".code-tete button")) {
  const texte = bouton.textContent;
  let retour: ReturnType<typeof setTimeout>;
  bouton.hidden = false;
  bouton.addEventListener("click", async () => {
    await navigator.clipboard.writeText(bouton.closest(".code")!.querySelector("pre")!.textContent!.trimEnd());
    bouton.textContent = main.dataset.copie!;
    clearTimeout(retour);
    retour = setTimeout(() => (bouton.textContent = texte), 2000);
  });
}

// 5. Curseur du régime moteur (page Audio).
const demo = main.querySelector<HTMLElement>(".demo-regime");
if (demo) import("./regime.ts").then(({ demarrer }) => demarrer(demo));
