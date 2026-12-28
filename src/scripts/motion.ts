/**
 * Site motion: Lenis smooth scroll, GSAP entrances, and DrawSVG on the
 * Ridgeview lockup. Everything here is skipped when the visitor asks for
 * reduced motion, and every target starts visible so a slow or missing
 * script never leaves the page blank.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

let lenis: Lenis | null = null;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function coarsePointer(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

function markReady(): void {
  (window as Window & { __ridgeviewMotionReady?: boolean }).__ridgeviewMotionReady = true;
}

function revealAll(): void {
  document.documentElement.classList.remove("motion");
  document.querySelectorAll<HTMLElement>("[data-reveal], [data-split], [data-hero-fade]").forEach((el) => {
    el.classList.add("is-visible");
    el.style.opacity = "1";
    el.style.transform = "none";
    el.style.filter = "none";
  });
  document.querySelectorAll<SVGElement>("[data-brand-fill]").forEach((el) => {
    el.style.opacity = "1";
  });
  document.querySelectorAll<SVGElement>("[data-draw]").forEach((el) => {
    el.style.opacity = "1";
  });
  document.querySelectorAll<SVGElement>("[data-draw-overlay]").forEach((el) => {
    el.style.opacity = "0";
  });
}

export function scrollToId(id: string): void {
  const target = document.getElementById(id.replace(/^#/, ""));
  if (!target) return;

  if (lenis) {
    lenis.scrollTo(target);
    return;
  }

  target.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}

function initLenis(): void {
  // Touch phones stay on native scroll. Fine-pointer desktops get the
  // weighted Lenis feel without fighting a coarse pointer.
  if (coarsePointer() || window.innerWidth < 768) return;

  document.documentElement.style.scrollBehavior = "auto";

  lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    syncTouch: false,
    anchors: true,
    autoRaf: false,
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}

function initLogoDraw(): void {
  const marks = document.querySelectorAll<HTMLElement>("[data-brand-draw]");
  if (marks.length === 0) return;

  marks.forEach((mark) => {
    const strokes = mark.querySelectorAll<SVGGeometryElement>("[data-draw]");
    const fills = mark.querySelectorAll<SVGElement>("[data-brand-fill]");
    const overlays = mark.querySelectorAll<SVGElement>("[data-draw-overlay]");
    if (strokes.length === 0) return;

    gsap.set(strokes, { drawSVG: "0%" });
    if (fills.length > 0) gsap.set(fills, { opacity: 0 });

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.to(strokes, { drawSVG: "100%", duration: 0.75, stagger: 0.028 });
    if (fills.length > 0) tl.to(fills, { opacity: 1, duration: 0.28 }, "-=0.28");
    if (overlays.length > 0) tl.to(overlays, { opacity: 0, duration: 0.22 }, "-=0.18");
  });
}

function splitHeading(heading: HTMLElement): void {
  SplitText.create(heading, {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    aria: "auto",
    linesClass: "split-line",
    onSplit(self) {
      gsap.set(heading, { opacity: 1 });
      return gsap.from(self.lines, {
        yPercent: 110,
        duration: 0.82,
        stagger: 0.07,
        ease: "power3.out",
        delay: 0.08,
      });
    },
  });
}

function initHeadlineReveals(): void {
  document.querySelectorAll<HTMLElement>("[data-split]").forEach((heading) => {
    splitHeading(heading);
  });
}

function initHeroEntrance(): void {
  const fades = document.querySelectorAll<HTMLElement>("[data-hero-fade]");
  if (fades.length === 0) return;

  gsap.fromTo(
    fades,
    { autoAlpha: 0, y: 18 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.78,
      stagger: 0.08,
      delay: 0.18,
      ease: "power3.out",
    },
  );
}

function settleReveal(targets: HTMLElement[]): void {
  targets.forEach((el) => {
    el.classList.add("is-visible");
  });
  gsap.set(targets, { clearProps: "transform" });
}

function initSectionReveals(): void {
  const singles = gsap.utils.toArray<HTMLElement>("[data-reveal]").filter((el) => {
    return !el.closest("[data-stagger]");
  });

  singles.forEach((el) => {
    const delay = Number(el.dataset.revealDelay ?? 0) / 1000;
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 16 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        delay,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
        onComplete: () => settleReveal([el]),
      },
    );
  });

  document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((group) => {
    const items = Array.from(
      group.querySelectorAll<HTMLElement>(":scope > [data-reveal], :scope > li[data-reveal], :scope > article[data-reveal]"),
    );
    if (items.length === 0) return;

    gsap.fromTo(
      items,
      { autoAlpha: 0, y: 20 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.68,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: group,
          start: "top 84%",
          once: true,
        },
        onComplete: () => settleReveal(items),
      },
    );
  });
}

export function initMotion(): void {
  if (prefersReducedMotion()) {
    revealAll();
    markReady();
    return;
  }

  document.documentElement.classList.add("motion");

  try {
    initLenis();
    initLogoDraw();
    initHeadlineReveals();
    initHeroEntrance();
    initSectionReveals();
    markReady();
    ScrollTrigger.refresh();
  } catch (error) {
    console.error(error);
    revealAll();
    markReady();
  }
}
