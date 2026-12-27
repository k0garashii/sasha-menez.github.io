import { getCollection, type CollectionEntry } from "astro:content";
import { ADRESSES, type Langue } from "./i18n";

export type Projet = CollectionEntry<"projets">;

const MOTEUR = "enigma-engine";
export const estPageMoteur = (p: Projet) => p.data.ordre !== undefined;

/** « fr/enigma-engine/physique » -> « enigma-engine/physique » */
export const chemin = (p: Projet) => p.id.slice(3);
export const adresse = (p: Projet) => `${ADRESSES[p.id.slice(0, 2) as Langue].projets}${chemin(p)}/`;

/** Toutes les pages publiées d'une langue. */
export const pagesProjet = (langue: Langue) =>
  getCollection("projets", (p) => p.id.startsWith(`${langue}/`) && !p.data.brouillon);

/** Un élément par projet : en cours d'abord, puis du plus récent au plus ancien, sans date à la fin. */
export async function listeProjets(langue: Langue) {
  const rang = ({ data }: Projet) => (!data.debut ? "0" : (data.fin ?? "9999"));
  const projets = (await pagesProjet(langue)).filter((p) => !estPageMoteur(p) || p.data.cle === MOTEUR);
  return projets.sort((a, b) => rang(b).localeCompare(rang(a)));
}

export async function pagesMoteur(langue: Langue) {
  return (await pagesProjet(langue)).filter(estPageMoteur).sort((a, b) => a.data.ordre! - b.data.ordre!);
}

/** Le projet qui suit dans la liste ; une page du moteur compte comme le moteur entier. */
export async function projetSuivant(p: Projet, langue: Langue) {
  const projets = await listeProjets(langue);
  const cle = estPageMoteur(p) ? MOTEUR : p.data.cle;
  return projets[(projets.findIndex((q) => q.data.cle === cle) + 1) % projets.length];
}

export async function traduction(p: Projet) {
  const autre: Langue = p.id.startsWith("fr/") ? "en" : "fr";
  const page = (await pagesProjet(autre)).find((q) => q.data.cle === p.data.cle);
  if (!page) throw new Error(`Pas de version « ${autre} » pour ${p.id}`);
  return adresse(page);
}
