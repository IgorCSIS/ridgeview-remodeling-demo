/**
 * Before and after divider for the rooms.
 *
 * The first time a room scrolls into view it opens on the old room, then the
 * divider sweeps across to show the new one. After that the divider belongs
 * to the visitor. Vertical swipes still scroll the page on a phone.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Where the sweep settles: mostly the new room, with a strip of the old. */
const REST = 30;

export function initCompare(): void {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll<HTMLElement>("[data-compare]").forEach((figure) => {
    const range = figure.querySelector<HTMLInputElement>("input");
    // In a full-width scene only the room side drags, not the copy side.
    const area = figure.querySelector<HTMLElement>(".scene-area") ?? figure;
    if (!range) return;

    const state = { at: Number(range.value) };
    let intro: gsap.core.Tween | undefined;

    const paint = (): void => {
      figure.style.setProperty("--at", `${state.at}%`);
      figure.style.setProperty("--n", String(state.at / 100));
      figure.dataset.side = state.at > 80 ? "before" : state.at < 20 ? "after" : "both";
      range.value = String(state.at);
      range.setAttribute("aria-valuetext", `${Math.round(state.at)}% before`);
    };

    const take = (): void => {
      intro?.scrollTrigger?.kill();
      intro?.kill();
      gsap.killTweensOf(state);
    };

    const follow = (event: PointerEvent, seconds: number): void => {
      const box = area.getBoundingClientRect();
      const at = Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100));
      gsap.to(state, { at, duration: still ? 0 : seconds, ease: "power3.out", overwrite: true, onUpdate: paint, onComplete: paint });
    };

    // A finger that lands here may only be scrolling the page. Wait until it
    // moves sideways, or lifts again as a tap, before the divider follows it.
    let touch: { x: number; y: number } | undefined;

    figure.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      if (event.pointerType === "touch") {
        touch = { x: event.clientX, y: event.clientY };
        return;
      }
      take();
      figure.setPointerCapture(event.pointerId);
      follow(event, 0.35);
    });
    figure.addEventListener("pointermove", (event) => {
      if (touch) {
        const dx = Math.abs(event.clientX - touch.x);
        if (dx < 8 || dx < Math.abs(event.clientY - touch.y)) return;
        touch = undefined;
        take();
        figure.setPointerCapture(event.pointerId);
      }
      if (figure.hasPointerCapture(event.pointerId)) follow(event, 0.12);
    });

    figure.addEventListener("pointerup", (event) => {
      if (!touch) return;
      touch = undefined;
      take();
      follow(event, 0.35);
    });
    figure.addEventListener("pointercancel", () => { touch = undefined; });

    range.addEventListener("input", () => {
      take();
      state.at = Number(range.value);
      paint();
    });

    if (still) {
      paint();
      return;
    }

    state.at = 100;
    paint();
    intro = gsap.to(state, {
      at: REST,
      duration: 1.7,
      delay: 0.25,
      ease: "power2.inOut",
      onUpdate: paint,
      scrollTrigger: { trigger: figure, start: "top 55%", once: true },
    });
  });
}
