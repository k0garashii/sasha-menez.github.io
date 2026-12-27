// Un lien YouTube seul dans son paragraphe devient une image cliquable.
// L'image vient de src/assets/videos/<identifiant>.jpg ; le lecteur n'est chargé
// qu'au clic (src/scripts/projet.ts). Sans JavaScript, le lien ouvre YouTube.
import path from "node:path";

const DOSSIER = path.join(import.meta.dirname, "../src/assets/videos");

export default function videos() {
  return (arbre, fichier) => {
    for (const p of arbre.children) {
      const lien = p.type === "paragraph" && p.children.length === 1 && p.children[0];
      const id = lien && lien.type === "link" && lien.url.match(/youtube\.com\/watch\?v=([\w-]+)/)?.[1];
      if (!id) continue;
      const image = path.relative(path.dirname(fichier.path), path.join(DOSSIER, `${id}.jpg`)).replaceAll("\\", "/");
      lien.data = { hProperties: { className: ["video"], dataVideo: id } };
      lien.children = [
        { type: "image", url: image, alt: "" },
        { type: "emphasis", data: { hName: "span" }, children: lien.children },
      ];
    }
  };
}
