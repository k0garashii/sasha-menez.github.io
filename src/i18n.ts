export type Langue = "fr" | "en";

export const LIENS = {
  email: "sashadelinas@gmail.com",
  linkedin: "https://www.linkedin.com/in/sasha-menez",
  github: "https://github.com/k0garashii",
  cv: "/CV_Sasha_Menez.pdf",
};

/** L'anglais est la langue par défaut, à la racine du site. */
export const ADRESSES = {
  fr: { accueil: "/fr/", projets: "/fr/projets/", aPropos: "/fr/a-propos/" },
  en: { accueil: "/", projets: "/projects/", aPropos: "/about/" },
};

// Uniquement les textes d'interface. Le contenu est dans src/content.
export const TEXTES = {
  fr: {
    accueil: "Accueil",
    projets: "Projets",
    aPropos: "À propos",
    cv: "CV",
    autreLangue: "EN",
    autreLangueLong: "EN, English version",
    menuPrincipal: "Menu principal",
    themeClair: "Passer au thème clair",
    themeSombre: "Passer au thème sombre",
    parcours: "Parcours",
    actuellement: "Actuellement",
    aussi: "Aussi",
    derniersProjets: "Derniers projets",
    tousLesProjets: "Tous les projets",
    voirCode: "Voir le code sur GitHub",
    videoAVenir: "Vidéo à venir",
    menuProjet: "Menu du projet",
    sommaire: "Sommaire",
    agrandir: "Agrandir l'image",
    fermer: "Fermer",
    copie: "Copié",
    pagesMoteur: "Pages du moteur",
    projetSuivant: "Projet suivant :",
    precedent: "Précédent :",
    suivant: "Suivant :",
    enCours: "en cours",
  },
  en: {
    accueil: "Home",
    projets: "Projects",
    aPropos: "About",
    cv: "CV",
    autreLangue: "FR",
    autreLangueLong: "FR, version française",
    menuPrincipal: "Main menu",
    themeClair: "Switch to light theme",
    themeSombre: "Switch to dark theme",
    parcours: "Background",
    actuellement: "Currently",
    aussi: "Also",
    derniersProjets: "Latest projects",
    tousLesProjets: "All projects",
    voirCode: "View the code on GitHub",
    videoAVenir: "Video coming soon",
    menuProjet: "Project menu",
    sommaire: "Contents",
    agrandir: "Enlarge the image",
    fermer: "Close",
    copie: "Copied",
    pagesMoteur: "Engine pages",
    projetSuivant: "Next project:",
    precedent: "Previous:",
    suivant: "Next:",
    enCours: "present",
  },
};

const MOIS = {
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

/** « nov. – déc. 2026 », « déc. 2025 – janv. 2026 », « mars 2026 – en cours » */
export function periode(langue: Langue, debut?: string, fin?: string): string | undefined {
  if (!debut) return undefined;
  const lire = (date: string) => ({ annee: date.slice(0, 4), mois: MOIS[langue][Number(date.slice(5)) - 1] });
  const d = lire(debut);
  if (!fin) return `${d.mois} ${d.annee} – ${TEXTES[langue].enCours}`;
  if (fin === debut) return `${d.mois} ${d.annee}`;
  const f = lire(fin);
  return d.annee === f.annee ? `${d.mois} – ${f.mois} ${f.annee}` : `${d.mois} ${d.annee} – ${f.mois} ${f.annee}`;
}
