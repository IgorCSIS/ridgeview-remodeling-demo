/**
 * Ballpark remodel estimator.
 *
 * Project type, finish tier, and a rough size produce a live East County
 * range and timeline. The send button prefills the existing quote form
 * and scrolls to it. The Web3Forms lead flow itself is unchanged.
 */

import { scrollToId } from "./motion";

type ProjectId = "kitchen" | "bathroom" | "adu" | "wholehome";
type FinishId = "essential" | "custom" | "architectural";

interface ScopeOption {
  id: string;
  label: string;
}

interface Band {
  min: number;
  max: number;
  timeline: string;
}

const SCOPES: Record<ProjectId, ScopeOption[]> = {
  kitchen: [
    { id: "compact", label: "Compact, under 120 sq ft" },
    { id: "standard", label: "Standard, 120 to 200 sq ft" },
    { id: "large", label: "Large, over 200 sq ft" },
  ],
  bathroom: [
    { id: "powder", label: "Powder room" },
    { id: "hall", label: "Hall bath" },
    { id: "primary", label: "Primary bath" },
  ],
  adu: [
    { id: "garage", label: "Garage conversion" },
    { id: "detached-small", label: "Detached, 400 to 600 sq ft" },
    { id: "detached-large", label: "Detached, 600 to 900 sq ft" },
  ],
  wholehome: [
    { id: "partial", label: "Kitchen and one bath" },
    { id: "most", label: "Most rooms, house stays livable" },
    { id: "full", label: "Full house, down to systems" },
  ],
};

const BANDS: Record<ProjectId, Record<string, Record<FinishId, Band>>> = {
  kitchen: {
    compact: {
      essential: { min: 45000, max: 60000, timeline: "6 to 8 weeks" },
      custom: { min: 60000, max: 85000, timeline: "7 to 9 weeks" },
      architectural: { min: 85000, max: 110000, timeline: "8 to 10 weeks" },
    },
    standard: {
      essential: { min: 55000, max: 75000, timeline: "7 to 9 weeks" },
      custom: { min: 75000, max: 100000, timeline: "8 to 10 weeks" },
      architectural: { min: 95000, max: 130000, timeline: "9 to 12 weeks" },
    },
    large: {
      essential: { min: 70000, max: 95000, timeline: "8 to 10 weeks" },
      custom: { min: 95000, max: 125000, timeline: "9 to 12 weeks" },
      architectural: { min: 120000, max: 160000, timeline: "10 to 14 weeks" },
    },
  },
  bathroom: {
    powder: {
      essential: { min: 18000, max: 28000, timeline: "2 to 3 weeks" },
      custom: { min: 25000, max: 38000, timeline: "3 to 4 weeks" },
      architectural: { min: 35000, max: 50000, timeline: "3 to 5 weeks" },
    },
    hall: {
      essential: { min: 25000, max: 40000, timeline: "3 to 4 weeks" },
      custom: { min: 35000, max: 50000, timeline: "3 to 5 weeks" },
      architectural: { min: 45000, max: 60000, timeline: "4 to 6 weeks" },
    },
    primary: {
      essential: { min: 35000, max: 50000, timeline: "4 to 5 weeks" },
      custom: { min: 48000, max: 65000, timeline: "4 to 6 weeks" },
      architectural: { min: 60000, max: 85000, timeline: "5 to 7 weeks" },
    },
  },
  adu: {
    garage: {
      essential: { min: 150000, max: 190000, timeline: "5 to 7 months, including permitting" },
      custom: { min: 180000, max: 230000, timeline: "5 to 8 months, including permitting" },
      architectural: { min: 220000, max: 280000, timeline: "6 to 8 months, including permitting" },
    },
    "detached-small": {
      essential: { min: 250000, max: 320000, timeline: "6 to 8 months, including permitting" },
      custom: { min: 300000, max: 380000, timeline: "6 to 9 months, including permitting" },
      architectural: { min: 360000, max: 450000, timeline: "7 to 10 months, including permitting" },
    },
    "detached-large": {
      essential: { min: 300000, max: 380000, timeline: "7 to 9 months, including permitting" },
      custom: { min: 360000, max: 450000, timeline: "7 to 10 months, including permitting" },
      architectural: { min: 430000, max: 540000, timeline: "8 to 11 months, including permitting" },
    },
  },
  wholehome: {
    partial: {
      essential: { min: 80000, max: 120000, timeline: "3 to 4 months" },
      custom: { min: 110000, max: 160000, timeline: "3 to 5 months" },
      architectural: { min: 150000, max: 210000, timeline: "4 to 6 months" },
    },
    most: {
      essential: { min: 140000, max: 200000, timeline: "4 to 5 months" },
      custom: { min: 180000, max: 260000, timeline: "4 to 6 months" },
      architectural: { min: 240000, max: 340000, timeline: "5 to 7 months" },
    },
    full: {
      essential: { min: 200000, max: 280000, timeline: "5 to 6 months" },
      custom: { min: 260000, max: 360000, timeline: "5 to 7 months" },
      architectural: { min: 340000, max: 480000, timeline: "6 to 8 months" },
    },
  },
};

const PROJECT_LABEL: Record<ProjectId, string> = {
  kitchen: "Kitchen remodel",
  bathroom: "Bathroom remodel",
  adu: "ADU or garage conversion",
  wholehome: "Whole-home remodel",
};

const FINISH_LABEL: Record<FinishId, string> = {
  essential: "Essential",
  custom: "Custom",
  architectural: "Architectural",
};

function money(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}

function budgetOption(min: number, max: number): string {
  const mid = (min + max) / 2;
  if (mid < 30000) return "Under $30,000";
  if (mid < 60000) return "$30,000 to $60,000";
  if (mid < 100000) return "$60,000 to $100,000";
  if (mid < 150000) return "$100,000 to $150,000";
  return "$150,000 or more";
}

function isProjectId(value: string): value is ProjectId {
  return value === "kitchen" || value === "bathroom" || value === "adu" || value === "wholehome";
}

function isFinishId(value: string): value is FinishId {
  return value === "essential" || value === "custom" || value === "architectural";
}

function fillScopes(select: HTMLSelectElement, project: ProjectId, preferred?: string): void {
  const options = SCOPES[project];
  select.replaceChildren();
  options.forEach((scope) => {
    const option = document.createElement("option");
    option.value = scope.id;
    option.textContent = scope.label;
    select.append(option);
  });
  const match = options.find((scope) => scope.id === preferred);
  select.value = match ? match.id : options[0].id;
}

export function initEstimator(): void {
  const root = document.querySelector<HTMLElement>("[data-estimator]");
  if (!root) return;

  const typeButtons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-estimate-type]"));
  const finishButtons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-estimate-finish]"));
  const scopeSelect = root.querySelector<HTMLSelectElement>("[data-estimate-scope]");
  const priceEl = root.querySelector<HTMLElement>("[data-estimate-price]");
  const timelineEl = root.querySelector<HTMLElement>("[data-estimate-timeline]");
  const noteEl = root.querySelector<HTMLElement>("[data-estimate-note]");
  const finishNote = root.querySelector<HTMLElement>("[data-estimate-finish-note]");
  const pictures = Array.from(root.querySelectorAll<HTMLElement>("[data-estimate-room]"));
  const boards = Array.from(root.querySelectorAll<HTMLElement>("[data-estimate-board]"));
  const send = root.querySelector<HTMLButtonElement>("[data-estimate-send]");

  let project: ProjectId = "kitchen";
  let finish: FinishId = "custom";

  const currentBand = (): Band | null => {
    if (!scopeSelect) return null;
    return BANDS[project][scopeSelect.value]?.[finish] ?? null;
  };

  const render = (): void => {
    typeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.estimateType === project));
    });
    finishButtons.forEach((button) => {
      const chosen = button.dataset.estimateFinish === finish;
      button.setAttribute("aria-pressed", String(chosen));
      if (chosen && finishNote) finishNote.textContent = button.dataset.note ?? "";
    });
    pictures.forEach((picture) => {
      picture.classList.toggle("is-shown", picture.dataset.estimateRoom === project);
    });

    boards.forEach((board) => {
      board.classList.toggle("is-shown", board.dataset.estimateBoard === finish);
    });

    const band = currentBand();
    if (!band) return;

    const scopeLabel = scopeSelect?.selectedOptions[0]?.textContent ?? "";
    if (priceEl) priceEl.textContent = `${money(band.min)} to ${money(band.max)}`;
    if (timelineEl) timelineEl.textContent = band.timeline;
    if (noteEl) {
      noteEl.textContent = `${PROJECT_LABEL[project]}, ${FINISH_LABEL[finish]} finish, ${scopeLabel}. Planning range for East County, not a quote.`;
    }
  };

  if (scopeSelect) fillScopes(scopeSelect, project, "standard");

  const pickProject = (next: string): void => {
    if (!isProjectId(next) || !scopeSelect) return;
    project = next;
    fillScopes(scopeSelect, project);
    render();
  };

  typeButtons.forEach((button) => {
    button.addEventListener("click", () => pickProject(button.dataset.estimateType ?? ""));
  });

  // "Price a kitchen" and its siblings arrive with the project already picked.
  document.querySelectorAll<HTMLElement>("[data-estimate-pick]").forEach((link) => {
    link.addEventListener("click", () => pickProject(link.dataset.estimatePick ?? ""));
  });

  finishButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.dataset.estimateFinish ?? "";
      if (!isFinishId(next)) return;
      finish = next;
      render();
    });
  });

  scopeSelect?.addEventListener("change", render);

  send?.addEventListener("click", () => {
    const band = currentBand();
    if (!band || !scopeSelect) return;

    const projectField = document.querySelector<HTMLSelectElement>("#q-project");
    const budgetField = document.querySelector<HTMLSelectElement>("#q-budget");
    const detailsField = document.querySelector<HTMLTextAreaElement>("#q-details");
    const scopeLabel = scopeSelect.selectedOptions[0]?.textContent ?? "";

    if (projectField) projectField.value = PROJECT_LABEL[project];
    if (budgetField) budgetField.value = budgetOption(band.min, band.max);
    if (detailsField) {
      detailsField.value = `I used the ballpark estimator. Project: ${PROJECT_LABEL[project]}. Finish: ${FINISH_LABEL[finish]}. Scope: ${scopeLabel}. Estimated range: ${money(band.min)} to ${money(band.max)}. Timeline: ${band.timeline}.`;
    }

    scrollToId("quote");
    detailsField?.focus();
  });

  render();
}
