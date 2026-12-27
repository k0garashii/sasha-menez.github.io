// Demande à Astro plusieurs tailles pour chaque image du Markdown.
export default function images() {
  const visiter = (n) => {
    if (n.tagName === "img") {
      n.properties.widths = [480, 768, 1080, 1600];
      n.properties.sizes = "(min-width: 56rem) 60vw, calc(100vw - 48px)";
    }
    n.children?.forEach(visiter);
  };
  return visiter;
}
