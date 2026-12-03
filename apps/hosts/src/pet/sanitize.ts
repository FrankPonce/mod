// Generated clothing is SVG markup from a model. Only whitelisted shape elements and presentation attributes survive;
// ids are namespaced per item so gradients never collide, and url() may only point at those local ids.
const TAGS = new Set(["g", "path", "circle", "ellipse", "rect", "polygon", "polyline", "line", "defs", "lineargradient", "radialgradient", "stop", "clippath"]);
const ATTRS = new Set([
  "d", "cx", "cy", "r", "rx", "ry", "x", "y", "x1", "y1", "x2", "y2", "width", "height", "points", "transform", "id",
  "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity", "fill-rule",
  "offset", "stop-color", "stop-opacity", "gradientunits", "gradienttransform", "fx", "fy", "clip-path", "clippathunits",
]);
const SAFE_VALUE = /^[\w\s.,#%()+\-/:]*$/;

export function sanitizeSvg(markup: string, ns: string): string {
  const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`, "image/svg+xml");
  const root = doc.documentElement;
  if (root.querySelector("parsererror") || root.nodeName === "parsererror") return "";
  const ids = new Map<string, string>();
  root.querySelectorAll("[id]").forEach((el) => ids.set(el.id, `${ns}-${el.id}`.replace(/[^\w-]/g, "")));
  const clean = (el: Element) => {
    for (const child of Array.from(el.children)) {
      if (!TAGS.has(child.localName.toLowerCase())) { child.remove(); continue; }
      for (const a of Array.from(child.attributes)) {
        const name = a.name.toLowerCase();
        let v = a.value;
        if (!ATTRS.has(name) || !SAFE_VALUE.test(v) || /javascript|data:|https?:/i.test(v)) { child.removeAttribute(a.name); continue; }
        if (name === "id") v = ids.get(v) ?? "";
        if (v.includes("url(")) {
          const m = /^url\(#([\w-]+)\)$/.exec(v.trim());
          v = m && ids.has(m[1]!) ? `url(#${ids.get(m[1]!)})` : "none";
        }
        child.setAttribute(a.name, v);
      }
      clean(child);
    }
    // Text nodes never render anything we want.
    for (const n of Array.from(el.childNodes)) if (n.nodeType === Node.TEXT_NODE) n.remove();
  };
  clean(root);
  return root.innerHTML.slice(0, 40_000);
}
