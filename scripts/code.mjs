// Donne à chaque bloc de code un en-tête (langage et bouton « Copier »).
//
// Pseudo-code, facultatif. Dans le Markdown :
//
//   ```pseudo Titre facultatif
//   pour chaque vague
//       ...
//   ```
const LANGAGES = { cpp: "C++" };

const texte = (value) => ({ type: "text", value });
const element = (tagName, properties, children) => ({ type: "element", tagName, properties, children });

export default function code() {
  return (arbre, fichier) => {
    const anglais = /[\\/]en[\\/]/.test(fichier.path ?? "");
    const visiter = (parent) => {
      parent.children?.forEach((n, i) => {
        if (n.tagName !== "pre") return visiter(n);
        const interieur = n.children[0];
        const pseudo = interieur.properties?.className?.includes("language-pseudo");
        const langage = n.properties.dataLanguage;
        const titre = pseudo && interieur.data?.meta?.trim();
        // Le bloc peut défiler : il doit être accessible au clavier.
        n.properties.tabIndex = 0;
        parent.children[i] = element("div", { className: ["code", ...(pseudo ? ["pseudo"] : [])] }, [
          element("div", { className: ["code-tete"] }, [
            element("p", {}, [
              element("span", {}, [texte(pseudo ? (anglais ? "Pseudocode" : "Pseudo-code") : (LANGAGES[langage] ?? langage))]),
              ...(titre ? [texte(` · ${titre}`)] : []),
            ]),
            // Affiché par src/scripts/projet.ts : sans JavaScript, il ne servirait à rien.
            element("button", { type: "button", hidden: true }, [texte(anglais ? "Copy" : "Copier")]),
          ]),
          n,
        ]);
      });
    };
    visiter(arbre);
  };
}
