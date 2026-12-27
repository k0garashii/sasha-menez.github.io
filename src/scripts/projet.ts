// 1. Section active : la dernière dont le titre est passé en haut de l'écran.
const titres = [...document.querySelectorAll<HTMLElement>(".corps h2[id]")];
const liens = [...document.querySelectorAll<HTMLAnchorElement>('.projet nav a[href^="#"]')];

function suivre() {
  const { scrollHeight, clientHeight } = document.documentElement;
  const enBas = scrollY > 0 && scrollY + clientHeight >= scrollHeight - 2;
  const active = enBas ? titres.at(-1) : titres.findLast((t) => t.getBoundingClientRect().top <= 140);
  for (const lien of liens) {
    if (active && decodeURIComponent(lien.hash) === `#${active.id}`) lien.setAttribute("aria-current", "location");
    else lien.removeAttribute("aria-current");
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
const images = main.querySelectorAll<HTMLImageElement>(".corps img");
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
