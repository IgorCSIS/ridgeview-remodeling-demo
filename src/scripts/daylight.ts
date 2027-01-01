/**
 * Daylight dial for the hero.
 *
 * Position runs from 0 (dawn) to 3 (dusk). The frame below the position is
 * fully opaque and the one above fades in over it, so the picture never dips
 * through the background color. Letting go settles on the nearest stop.
 * Scrolling away from the resting state brings on dusk once, unless the
 * visitor has already taken the dial.
 */

import gsap from "gsap";

/** Past this point the picture is dark enough to need light text. */
const NIGHT_FROM = 2.5;

/** Share of the hero scrolled before the lights come on. */
const DUSK_AT = 0.18;

/** Sky at the top of each picture, so the ground behind the copy matches it. */
const SKY = ["#d9cfce", "#e4e1dd", "#d1bba8", "#0a2037"];

export function initDaylight(): void {
  const root = document.querySelector<HTMLElement>("[data-daylight]");
  const dial = root?.querySelector<HTMLElement>("[data-dial]");
  const range = dial?.querySelector<HTMLInputElement>("input");
  if (!root || !dial || !range) return;

  const frames = [...root.querySelectorAll<HTMLElement>("[data-frame]")];
  const stops = [...dial.querySelectorAll<HTMLButtonElement>("[data-stop]")];
  const resting = Number(root.dataset.resting ?? 0);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = { at: resting };
  let touched = false;

  const paint = (): void => {
    const low = Math.floor(state.at);
    const part = state.at - low;
    const blend = part * part * (3 - 2 * part);
    frames.forEach((frame, i) => {
      frame.style.opacity = String(i === low ? 1 : i === low + 1 ? blend : 0);
    });
    root.style.backgroundColor = gsap.utils.interpolate(SKY[low], SKY[low + 1] ?? SKY[low], blend);
    root.classList.toggle("is-night", state.at >= NIGHT_FROM);

    const near = Math.round(state.at);
    range.value = String(state.at);
    range.setAttribute("aria-valuetext", stops[near]?.textContent?.trim() ?? "");
    stops.forEach((stop, i) => stop.setAttribute("aria-pressed", String(i === near)));
  };

  const goTo = (at: number, seconds: number): void => {
    gsap.to(state, {
      at,
      duration: still ? 0 : seconds,
      ease: "power2.inOut",
      overwrite: true,
      onUpdate: paint,
      onComplete: paint,
    });
  };

  const loadFrames = async (): Promise<void> => {
    const waiting = frames.map(async (frame) => {
      const source = frame.querySelector<HTMLSourceElement>("source[data-srcset]");
      const img = frame.querySelector<HTMLImageElement>("img[data-src]");
      if (!source || !img) return;
      source.srcset = source.dataset.srcset ?? "";
      img.src = img.dataset.src ?? "";
      await img.decode();
    });
    await Promise.all(waiting);
  };

  const enable = (): void => {
    dial.hidden = false;

    range.addEventListener("input", () => {
      touched = true;
      gsap.killTweensOf(state);
      state.at = Number(range.value);
      paint();
    });
    range.addEventListener("change", () => goTo(Math.round(state.at), 0.5));

    // Arrow keys move a whole stop. A hundredth at a time would be useless.
    range.addEventListener("keydown", (event) => {
      const up = event.key === "ArrowRight" || event.key === "ArrowUp";
      const down = event.key === "ArrowLeft" || event.key === "ArrowDown";
      if (!up && !down) return;
      event.preventDefault();
      touched = true;
      const next = Math.round(state.at) + (up ? 1 : -1);
      goTo(Math.min(stops.length - 1, Math.max(0, next)), 0.9);
    });

    stops.forEach((stop, i) => {
      stop.addEventListener("click", () => {
        touched = true;
        goTo(i, 1.2);
      });
    });

    let wasPast = false;
    const onScroll = (): void => {
      if (touched) {
        window.removeEventListener("scroll", onScroll);
        return;
      }
      const past = window.scrollY > root.offsetHeight * DUSK_AT;
      if (past === wasPast) return;
      wasPast = past;
      goTo(past ? stops.length - 1 : resting, 1.4);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  };

  const start = (): void => {
    // If a frame fails to load, golden hour simply stays up without a dial.
    loadFrames().then(enable, () => undefined);
  };

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
