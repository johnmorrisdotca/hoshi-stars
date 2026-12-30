import { WORDS } from "../scripts/page-words.ts";
import { type MeteorRate, meteorRates } from "../src/meteors.ts";
import type { HoshiMySkyElement } from "../src/my-sky/element.ts";
import { compassPoint, mySkyWords } from "../src/my-sky/words.ts";
import type { SkyCamera } from "../src/my-sky/view.ts";
import type { Observer } from "../src/sky.ts";
import type { SkyLimit } from "../src/sky-light.ts";
import { direction, type MeteorView, track } from "./meteor-track.ts";

const SVG = "http://www.w3.org/2000/svg";
const words = () => WORDS[document.documentElement.lang === "ja" ? "ja" : "en"];

export interface MeteorBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const showerName = (rate: MeteorRate) => (document.documentElement.lang === "ja" ? rate.shower.nameJa : rate.shower.name);
const overlaps = (a: MeteorBox, b: MeteorBox) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const measure = document.createElement("canvas").getContext("2d")!;
// Where a name may sit around its ring: above, below, right, left, then farther off.
const PLACES = [[0, -11, "middle"], [0, 20, "middle"], [11, 4, "start"], [-11, 4, "end"], [0, -28, "middle"], [0, 37, "middle"]] as const;

function markers(rates: MeteorRate[], view: MeteorView, taken: MeteorBox[]): SVGElement[] {
  const shown = rates.flatMap((rate) => {
    const spot = view.project(direction(rate));
    return spot === null || spot.x < 0 || spot.y < 0 || spot.x > view.width || spot.y > view.height ? [] : [{ rate, x: spot.x, y: spot.y }];
  });
  const boxes = [...taken, ...shown.map(({ x, y }) => ({ x0: x - 7, y0: y - 7, x1: x + 7, y1: y + 7 }))];
  measure.font = "12px sans-serif";
  return shown.map(({ rate, x, y }) => {
    const text = showerName(rate);
    const width = measure.measureText(text).width;
    const placed = PLACES.map(([dx, dy, anchor]) => {
      const x0 = x + dx - (anchor === "middle" ? width / 2 : anchor === "end" ? width : 0);
      return { dx, dy, anchor, box: { x0: x0 - 2, y0: y + dy - 11, x1: x0 + width + 2, y1: y + dy + 4 } };
    });
    const { dx, dy, anchor, box } = placed.find(({ box }) => box.x0 >= 0 && box.y0 >= 0 && box.x1 <= view.width && box.y1 <= view.height && !boxes.some((other) => overlaps(box, other))) ?? placed[0]!;
    boxes.push(box);
    const group = document.createElementNS(SVG, "g");
    group.setAttribute("transform", `translate(${x} ${y})`);
    const ring = document.createElementNS(SVG, "circle");
    ring.setAttribute("r", "6");
    ring.setAttribute("fill", "none");
    ring.setAttribute("stroke", "#ffda83");
    ring.setAttribute("stroke-width", "2");
    const label = document.createElementNS(SVG, "text");
    label.setAttribute("x", String(dx));
    label.setAttribute("y", String(dy));
    label.setAttribute("text-anchor", anchor);
    label.setAttribute("font-size", "12");
    label.setAttribute("fill", "#ffda83");
    label.setAttribute("stroke", "#101830");
    label.setAttribute("stroke-width", "3");
    label.setAttribute("paint-order", "stroke");
    label.textContent = text;
    group.append(ring, label);
    return group;
  });
}

// A tapering trail, bright at its head, that runs out along its track away from the radiant.
function streak(view: MeteorView, rates: MeteorRate[], total: number, tail: SVGLinearGradientElement): { path: SVGPathElement; dx: number; dy: number } | null {
  let choice = Math.random() * total;
  const rate = rates.find((r) => {
    choice -= r.perHour;
    return choice <= 0;
  }) ?? rates[0]!;
  const points = track(view, direction(rate));
  if (points === null) return null;
  const [a, b] = points;
  const head = { x: a.x + (b.x - a.x) * 0.65, y: a.y + (b.y - a.y) * 0.65 };
  const length = Math.hypot(head.x - a.x, head.y - a.y) || 1;
  const nx = -(head.y - a.y) / length * 2;
  const ny = (head.x - a.x) / length * 2;
  tail.setAttribute("x1", String(a.x));
  tail.setAttribute("y1", String(a.y));
  tail.setAttribute("x2", String(head.x));
  tail.setAttribute("y2", String(head.y));
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", `M${a.x} ${a.y} L${head.x + nx} ${head.y + ny} A2 2 0 0 0 ${head.x - nx} ${head.y - ny} Z`);
  path.setAttribute("fill", "url(#meteor-tail)");
  return { path, dx: b.x - head.x, dy: b.y - head.y };
}

interface Sky {
  observer: Observer;
  when: number;
  limit?: SkyLimit;
  camera?: SkyCamera;
  view: MeteorView;
  taken?: MeteorBox[];
}

export function attachMeteors(host: HTMLElement, turned?: HoshiMySkyElement): (sky: Sky | null) => void {
  const toggle = document.querySelector<HTMLButtonElement>("#meteors")!;
  const play = document.querySelector<HTMLButtonElement>("#streaks")!;
  const note = document.querySelector<HTMLElement>("#meteor-note")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const layer = document.createElementNS(SVG, "svg");
  layer.classList.add("meteor-layer");
  layer.setAttribute("aria-hidden", "true");
  const defs = document.createElementNS(SVG, "defs");
  defs.innerHTML = '<linearGradient id="meteor-tail" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff9de" stop-opacity="0"/><stop offset="1" stop-color="#ffffff"/></linearGradient>';
  const tail = defs.firstChild as SVGLinearGradientElement;
  const radiants = document.createElementNS(SVG, "g");
  layer.append(defs, radiants);
  // The shower the view was turned to, for as long as the view stays there.
  let aimed: { rate: MeteorRate; heading: number; pitch: number } | undefined;
  let sky: Sky | null = null;
  let rates: MeteorRate[] = [];
  let total = 0;
  let faint = false;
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
    const flash = streak(sky.view, rates, total, tail);
    if (flash !== null) {
      const { path, dx, dy } = flash;
      layer.append(path);
      animation = path.animate([{ transform: "translate(0, 0)", opacity: 1 }, { opacity: 1, offset: 0.65 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }], 850);
      animation.onfinish = () => path.remove();
    }
    // One example on request, then the whole sky's mean interval in real time.
    schedule(3_600_000 / total);
  }

  function sayFacing(): void {
    if (turned === undefined || aimed === undefined) return;
    const lang = document.documentElement.lang === "ja" ? "ja" : "en";
    const towards = mySkyWords(lang).direction[compassPoint(aimed.heading)];
    const facing = words().meteor_toward.replace("{direction}", towards).replace("{name}", showerName(aimed.rate));
    // Writing the same words again would redraw the sky, which calls this again.
    if (turned.getAttribute("data-facing") !== facing) turned.setAttribute("data-facing", facing);
  }

  function leave(): void {
    aimed = undefined;
    turned?.removeAttribute("data-facing");
  }

  function update(next: Sky | null): void {
    const old = sky;
    sky = next;
    if (!enabled || next === null) {
      stop();
      layer.remove();
      play.hidden = true;
      note.textContent = "";
      if (!enabled) leave();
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
    if (aimed !== undefined && camera !== undefined && (Math.abs(camera.heading - aimed.heading) > 0.01 || Math.abs(camera.pitch - aimed.pitch) > 0.01)) leave();
    if (changedPlace || old.when !== when || old.limit !== limit) {
      const previous = total;
      const all = meteorRates(observer, when, limit);
      rates = all.filter((r) => r.perHour >= 1);
      faint = rates.length === 0 && all.some((r) => r.perHour > 0);
      if (aimed !== undefined && !rates.some((r) => r.shower.code === aimed!.rate.shower.code)) leave();
      total = rates.reduce((sum, r) => sum + r.perHour, 0);
      // Keep the elapsed part of the interval when the sky clock advances.
      if (timer !== 0 && total > 0) schedule(Math.max(0, due - performance.now()) * previous / total);
    }
    if (layer.parentElement !== host) host.append(layer);
    layer.setAttribute("viewBox", `0 0 ${view.width} ${view.height}`);
    radiants.replaceChildren(...markers(rates, view, next.taken ?? []));
    const counts = rates.map((rate) => {
      const { perHour } = rate;
      const about = perHour >= 20 ? Math.round(perHour / 10) * 10 : perHour >= 10 ? Math.round(perHour / 5) * 5 : Math.round(perHour);
      return (perHour < 2.5 ? words().meteor_few : words().meteor_about.replace("{n}", String(about))).replace("{name}", showerName(rate));
    });
    const caption = total === 0 ? (faint ? words().meteor_under : words().meteor_none) : `${words().meteor_note} · ${counts.join(" · ")}`;
    sayFacing();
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
    // Face the busiest shower that is up.
    const best = enabled ? rates.find((r) => r.altitude > 0) : undefined;
    if (turned === undefined || best === undefined) return;
    const view = { heading: (best.azimuth + 360) % 360, pitch: Math.min(70, Math.max(15, best.altitude)) };
    aimed = { rate: best, ...view };
    sayFacing();
    turned.setView(view);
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
