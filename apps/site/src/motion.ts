// Scroll motion without dependencies.
// - [data-reveal] (up | left | right | zoom) slides + un-blurs into view once (IntersectionObserver).
// - [data-stagger] tags its children as reveals with increasing delays.
// - [data-parallax="0.15"] drifts with scroll via the CSS `translate` property (doesn't clash with transforms/animations); off below 768px.
// Skipped entirely under prefers-reduced-motion; content is only hidden once JS has added `.js-motion`.
import { useEffect } from "react";

export function useMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;

    document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((group) => {
      const step = Number(group.dataset.stagger) || 90;
      [...group.children].forEach((child, i) => {
        const el = child as HTMLElement;
        if (!el.dataset.reveal) el.dataset.reveal = "up";
        el.style.setProperty("--d", `${i * step}ms`);
      });
    });

    root.classList.add("js-motion");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const layers = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      const off = window.innerWidth < 768; // no parallax on phones: content stacks and would collide
      for (const el of layers) {
        if (off) { el.style.translate = ""; continue; }
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) continue;
        const speed = Number(el.dataset.parallax) || 0.1;
        el.style.translate = `0 ${((r.top + r.height / 2 - mid) * -speed).toFixed(1)}px`;
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      root.classList.remove("js-motion");
    };
  }, []);
}
