// Bloc de pseudo-code, facultatif. Dans le Markdown :
//
//   ```pseudo Titre facultatif
//   pour chaque vague
//       ...
//   ```
export default function pseudo() {
  return (arbre, fichier) => {
    const anglais = /[\\/]en[\\/]/.test(fichier.path ?? "");
    const visiter = (parent) => {
      parent.children?.forEach((n, i) => {
        const code = n.tagName === "pre" && n.children[0];
        if (!code || !code.properties?.className?.includes("language-pseudo")) return visiter(n);
        const texte = (value) => ({ type: "text", value });
        const element = (tagName, children, properties = {}) => ({ type: "element", tagName, properties, children });
        const titre = code.data?.meta?.trim();
        parent.children[i] = element(
          "figure",
          [
            element("figcaption", [
              element("span", [texte(anglais ? "Pseudocode" : "Pseudo-code")]),
              ...(titre ? [texte(` · ${titre}`)] : []),
            ]),
            n,
          ],
          { className: ["pseudo"] },
        );
      });
    };
    visiter(arbre);
  };
}
