import { WORDS } from "../scripts/page-words.ts";
import { type MeteorRate, meteorRates } from "../src/meteors.ts";
import type { SkyCamera } from "../src/my-sky/view.ts";
import type { Observer } from "../src/sky.ts";
import type { SkyLimit } from "../src/sky-light.ts";
import { direction, type MeteorView, track } from "./meteor-track.ts";

const SVG = "http://www.w3.org/2000/svg";
const words = () => WORDS[document.documentElement.lang === "ja" ? "ja" : "en"];

function marker(rate: MeteorRate, view: MeteorView): SVGElement | null {
  const spot = view.project(direction(rate));
  if (spot === null || spot.x < 0 || spot.y < 0 || spot.x > view.width || spot.y > view.height) return null;
  const group = document.createElementNS(SVG, "g");
  group.setAttribute("transform", `translate(${spot.x} ${spot.y})`);
  const ring = document.createElementNS(SVG, "circle");
  ring.setAttribute("r", "6");
  ring.setAttribute("fill", "none");
  ring.setAttribute("stroke", "#ffda83");
  ring.setAttribute("stroke-width", "2");
  const label = document.createElementNS(SVG, "text");
  label.setAttribute("y", "-10");
  label.setAttribute("text-anchor", "middle");
  label.setAttribute("font-size", "12");
  label.setAttribute("fill", "#ffda83");
  label.setAttribute("stroke", "#101830");
  label.setAttribute("stroke-width", "3");
  label.setAttribute("paint-order", "stroke");
  label.textContent = rate.shower.code;
  group.append(ring, label);
  return group;
}

function streak(view: MeteorView, rates: MeteorRate[], total: number): SVGPathElement | null {
  let choice = Math.random() * total;
  const rate = rates.find((r) => {
    choice -= r.perHour;
    return choice <= 0;
  }) ?? rates[0]!;
  const points = track(view, direction(rate));
  if (points === null) return null;
  const [a, b] = points;
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", `M${a.x} ${a.y} L${b.x} ${b.y}`);
  path.setAttribute("stroke", "#fff9de");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("pathLength", "100");
  path.setAttribute("stroke-dasharray", "35 100");
  return path;
}

interface Sky {
  observer: Observer;
  when: number;
  limit?: SkyLimit;
  camera?: SkyCamera;
  view: MeteorView;
}

export function attachMeteors(host: HTMLElement): (sky: Sky | null) => void {
  const toggle = document.querySelector<HTMLButtonElement>("#meteors")!;
  const play = document.querySelector<HTMLButtonElement>("#streaks")!;
  const note = document.querySelector<HTMLElement>("#meteor-note")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const layer = document.createElementNS(SVG, "svg");
  layer.classList.add("meteor-layer");
  layer.setAttribute("aria-hidden", "true");
  const markers = document.createElementNS(SVG, "g");
  layer.append(markers);
  let sky: Sky | null = null;
  let rates: MeteorRate[] = [];
  let total = 0;
  let enabled = false;
  let visible = false;
  let timer = 0;
  let due = 0;
  let animation: Animation | undefined;

  function clearStreak(): void {
    animation?.cancel();
    animation = undefined;
    layer.querySelector("path")?.remove();
  }

  function stop(): void {
    window.clearTimeout(timer);
    timer = 0;
    clearStreak();
    play.textContent = words().meteor_play;
  }

  function schedule(delay: number): void {
    window.clearTimeout(timer);
    due = performance.now() + delay;
    // Very low rates near the edge of a season can exceed the timeout range.
    timer = window.setTimeout(showStreak, Math.min(delay, 2_147_483_647));
  }

  function showStreak(): void {
    if (!visible || document.hidden || motion.matches || sky === null || total === 0) {
      stop();
      return;
    }
    const remaining = due - performance.now();
    if (timer !== 0 && remaining > 0) {
      schedule(remaining);
      return;
    }
    const path = streak(sky.view, rates, total);
    if (path !== null) {
      layer.append(path);
      animation = path.animate([{ strokeDashoffset: "35", opacity: 1 }, { strokeDashoffset: "-100", opacity: 0 }], 850);
      animation.onfinish = () => path.remove();
    }
    // One example on request, then the whole sky's mean interval in real time.
    schedule(3_600_000 / total);
  }

  function update(next: Sky | null): void {
    const old = sky;
    sky = next;
    if (!enabled || next === null) {
      stop();
      layer.remove();
      play.hidden = true;
      note.textContent = "";
      return;
    }
    const { observer, when, limit, view, camera } = next;
    const changedPlace = old === null || old.observer.latitude !== observer.latitude || old.observer.longitude !== observer.longitude;
    if (
      changedPlace ||
      old.view.width !== view.width ||
      old.view.height !== view.height ||
      old.camera?.heading !== camera?.heading ||
      old.camera?.pitch !== camera?.pitch ||
      old.camera?.fov !== camera?.fov
    ) {
      clearStreak();
    }
    if (changedPlace || old.when !== when || old.limit !== limit) {
      const previous = total;
      rates = meteorRates(observer, when, limit).filter((r) => r.perHour > 0);
      total = rates.reduce((sum, r) => sum + r.perHour, 0);
      // Keep the elapsed part of the interval when the sky clock advances.
      if (timer !== 0 && total > 0) schedule(Math.max(0, due - performance.now()) * previous / total);
    }
    if (layer.parentElement !== host) host.append(layer);
    layer.setAttribute("viewBox", `0 0 ${view.width} ${view.height}`);
    markers.replaceChildren(...rates.map((r) => marker(r, view)).filter((m) => m !== null));
    const names = rates.map(({ shower, perHour }) => {
      const name = document.documentElement.lang === "ja" ? shower.nameJa : shower.name;
      return `${name} (${shower.code}) ${perHour < 0.1 ? "<0.1" : perHour.toFixed(1)}`;
    });
    const caption = total === 0 ? words().meteor_none : `${words().meteor_note} · ${names.join(" · ")}`;
    if (note.textContent !== caption) note.textContent = caption;
    play.hidden = total === 0 || motion.matches;
    if (play.hidden) stop();
    const label = timer === 0 ? words().meteor_play : words().meteor_pause;
    if (play.textContent !== label) play.textContent = label;
  }

  toggle.addEventListener("click", () => {
    enabled = !enabled;
    toggle.setAttribute("aria-pressed", String(enabled));
    const next = sky;
    sky = null;
    update(next);
  });
  play.addEventListener("click", () => {
    if (timer !== 0) stop();
    else {
      play.textContent = words().meteor_pause;
      showStreak();
    }
  });
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (!visible) stop();
  }).observe(host);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("pagehide", stop);
  motion.addEventListener("change", () => update(sky));
  document.addEventListener("hoshi-language", () => update(sky));
  return (next) => {
    if (enabled) update(next);
    else sky = next;
  };
}
