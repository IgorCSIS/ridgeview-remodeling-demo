/**
 * Object buttons make their move once, the first time they are fully in view.
 * It tells a phone visitor what a hover tells everyone else. Skipped when the
 * visitor asks for reduced motion.
 */
export function initObjects(): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const seen = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        seen.unobserve(el);
        window.setTimeout(() => el.classList.add("is-moving"), 700);
        window.setTimeout(() => el.classList.remove("is-moving"), 2500);
      });
    },
    { threshold: 1, rootMargin: "0px 0px -12% 0px" },
  );

  document.querySelectorAll("[data-object]").forEach((el) => seen.observe(el));
}
