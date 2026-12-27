// Transforme ![alt](image "légende") en <figure> avec <figcaption>.
export default function legendes() {
  const image = (n) => n.type === "element" && n.tagName === "img";
  const visiter = (parent) => {
    parent.children?.forEach((n, i) => {
      const seule = n.tagName === "p" && n.children.length === 1 && image(n.children[0]) && n.children[0];
      if (seule && seule.properties.title) {
        const legende = seule.properties.title;
        delete seule.properties.title;
        parent.children[i] = {
          type: "element",
          tagName: "figure",
          properties: {},
          children: [
            seule,
            { type: "element", tagName: "figcaption", properties: {}, children: [{ type: "text", value: legende }] },
          ],
        };
      } else visiter(n);
    });
  };
  return visiter;
}
