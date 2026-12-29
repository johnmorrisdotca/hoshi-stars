// The catalogue dots stay still while the marker follows the illustrated stages.
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";
import { starGrade } from "../src/accuracy.ts";
import { blackHole } from "../src/black-holes.ts";
import { blackBodyColour } from "../src/colour.ts";
import { deepSkyObject } from "../src/deep-sky.ts";
import { starProfile, type ProfileInput } from "../src/profile.ts";
import { absoluteMagnitude, starByHr, starColour, starDistance, stars, type Star } from "../src/stars.ts";
import { WORDS } from "../scripts/page-words.ts";
import { hrName } from "./hr-name.ts";
import { AXES, hrPoints, place, scaleOf, SHOWS, SUN, type Axes, type HrPoint, type Show } from "./hr-points.ts";
import { examples } from "./life-examples.ts";
import { AVERAGE, MASSIVE, pathFor, planetaryShell, stageArt, surfaceScale, trackPoint, type Stage } from "./life-stages.ts";

type Lang = "en" | "ja";
const $ = <T extends HTMLElement = HTMLElement>(selector: string): T => document.querySelector<T>(selector)!;
const lang = (): Lang => (document.documentElement.lang === "ja" ? "ja" : "en");
const say = (key: string, values: Record<string, string | number> = {}): string => ((WORDS[lang()] as Record<string, string>)[key] ?? key).replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));
const address = createAddressState({ defaults: {} });

/** The Sun is picked as hr 0: it is not a catalogue star. */
const SUN_HR = 0;
const axesParam = address.get("axes");
const showParam = address.get("show");
const starParam = address.get("star");
const state: { axes: Axes; show: Show; pick: number | null } = {
  axes: (AXES as readonly string[]).includes(axesParam ?? "") ? (axesParam as Axes) : "colour",
  show: (SHOWS as readonly string[]).includes(showParam ?? "") ? (showParam as Show) : "graded",
  pick: starParam === "sun" ? SUN_HR : Number.isInteger(Number(starParam)) && Number(starParam) > 0 ? Number(starParam) : null,
};

const nameOf = (star: Star): string => (lang() === "ja" ? (star.nameJa ?? star.name) : star.name) ?? star.designation ?? hrName(star.hr);
const SVG = "http://www.w3.org/2000/svg";
function el(name: string, attributes: Record<string, string | number>, text?: string): SVGElement {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

// ----- the diagram ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const W = 700;
const H = 520;
const LEFT = 62;
const RIGHT = 14;
const TOP = 14;
const BOTTOM = 52;
let points: HrPoint[] = [];
let ordered: HrPoint[] = [];
let cursor = 0;
let ring: SVGElement | undefined;
let marker: SVGElement;
let frame: { sx: (x: number) => number; sy: (y: number) => number } | undefined;

const LABELLED = [5459, 1457, 2061, 2491];

const dotColour = (hr: number): string => {
  if (hr === SUN_HR) return "#fff4e0";
  const star = starByHr(hr)!;
  return starProfile(star).colour ?? starColour(star);
};

function drawChart(): void {
  points = hrPoints(state.axes, state.show);
  const sun = place(SUN, state.axes);
  const all = sun === undefined ? points : [...points, { hr: SUN_HR, ...sun }];
  const paths = [AVERAGE, MASSIVE].map((list) => list.flatMap((stage) => trackPoint(stage, state.axes) ?? []));
  const bounds = [...all, ...paths.flat()];
  const xs = scaleOf(state.axes, "x", bounds.map((p) => p.x));
  const ys = scaleOf(state.axes, "y", bounds.map((p) => p.y));
  // hot is on the left in both views; a brighter star is higher: absolute magnitude runs the other way up
  const sx = (x: number): number => LEFT + ((W - LEFT - RIGHT) * (state.axes === "colour" ? x - xs.min : xs.max - x)) / (xs.max - xs.min);
  const sy = (y: number): number => (state.axes === "colour" ? TOP + ((H - TOP - BOTTOM) * (y - ys.min)) / (ys.max - ys.min) : TOP + ((H - TOP - BOTTOM) * (ys.max - y)) / (ys.max - ys.min));
  frame = { sx, sy };
  const names = state.axes === "colour" ? { x: say("hr_xColour"), y: say("hr_yColour") } : { x: say("hr_xPhysical"), y: say("hr_yPhysical") };
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": say("hr_chartLabel", { n: points.length, x: names.x, y: names.y }) });
  svg.append(el("rect", { width: W, height: H, fill: "#070b17" }));
  const grid = el("g", { stroke: "#9fb4d8", "stroke-opacity": 0.2, "stroke-width": 1 });
  const labels = el("g", { fill: "#c9d6ee", "font-size": 12 });
  for (const tick of xs.ticks) {
    grid.append(el("line", { x1: sx(tick.value).toFixed(1), x2: sx(tick.value).toFixed(1), y1: TOP, y2: H - BOTTOM }));
    labels.append(el("text", { x: sx(tick.value).toFixed(1), y: H - BOTTOM + 16, "text-anchor": "middle" }, tick.label));
  }
  for (const tick of ys.ticks) {
    grid.append(el("line", { x1: LEFT, x2: W - RIGHT, y1: sy(tick.value).toFixed(1), y2: sy(tick.value).toFixed(1) }));
    labels.append(el("text", { x: LEFT - 6, y: (sy(tick.value) + 4).toFixed(1), "text-anchor": "end" }, tick.label));
  }
  svg.append(grid, labels);
  svg.append(el("text", { x: (LEFT + W - RIGHT) / 2, y: H - 8, "text-anchor": "middle", fill: "#e6edf9", "font-size": 13 }, names.x));
  svg.append(el("text", { transform: `translate(14 ${(TOP + H - BOTTOM) / 2}) rotate(-90)`, "text-anchor": "middle", fill: "#e6edf9", "font-size": 13 }, names.y));
  ordered = [...points].sort((a, b) => sx(a.x) - sx(b.x) || sy(a.y) - sy(b.y));
  cursor = Math.max(0, ordered.findIndex((p) => p.hr === state.pick));
  const group = el("g", { "data-testid": "hr-dots", role: "group", tabindex: 0, "aria-label": say("hr_chartLabel", { n: points.length, x: names.x, y: names.y }) });
  for (const point of ordered) {
    const star = starByHr(point.hr)!;
    const dot = el("circle", { cx: sx(point.x).toFixed(1), cy: sy(point.y).toFixed(1), r: 3.4, fill: dotColour(point.hr), "fill-opacity": 0.9, "data-hr": point.hr, tabindex: -1, role: "button", "aria-label": `${nameOf(star)}` });
    group.append(dot);
  }
  svg.append(group);
  const tracks = el("g", { "pointer-events": "none", "aria-hidden": "true" });
  for (const [index, path] of paths.entries()) {
    const colour = index === 0 ? "#ffd86b" : "#61e5f7";
    const line = path.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ");
    tracks.append(el("polyline", { "data-track": index === 0 ? "average" : "massive", points: line, fill: "none", stroke: colour, "stroke-width": 2.5, "stroke-dasharray": index === 0 ? "none" : "8 5" }));
    for (const point of path) tracks.append(el("circle", { cx: sx(point.x), cy: sy(point.y), r: 4, fill: colour, stroke: "#070b17" }));
  }
  marker = el("circle", { "data-testid": "hr-marker", r: 10, fill: "none", stroke: "#fff", "stroke-width": 2 });
  tracks.append(marker);
  svg.append(tracks);
  // the named examples: a ring and a label, and the Sun as a diamond
  const marks = el("g", { "pointer-events": "none", "font-size": 12, fill: "#fff", "paint-order": "stroke", stroke: "#070b17", "stroke-width": 3, "stroke-linejoin": "round" });
  const mark = (hr: number, text: string): void => {
    const at = hr === SUN_HR ? sun : points.find((p) => p.hr === hr);
    if (at === undefined) return;
    const left = sx(at.x) > W - 112;
    marks.append(el("text", { x: (sx(at.x) + (left ? -8 : 8)).toFixed(1), "text-anchor": left ? "end" : "start", y: (sy(at.y) - 6).toFixed(1) }, text));
  };
  mark(SUN_HR, say("hr_sun"));
  for (const hr of LABELLED) mark(hr, nameOf(starByHr(hr)!));
  svg.append(marks);
  if (sun !== undefined) {
    const x = sx(sun.x);
    const y = sy(sun.y);
    const diamond = el("path", { d: `M${x} ${y - 6} L${x + 6} ${y} L${x} ${y + 6} L${x - 6} ${y} Z`, fill: "#fff4e0", stroke: "#ffd86b", "stroke-width": 1.5, "data-hr": SUN_HR, "data-testid": "hr-sun", tabindex: -1, role: "button", "aria-label": say("hr_sun") });
    svg.append(diamond);
    diamond.addEventListener("click", (event) => {
      event.stopPropagation();
      choose(SUN_HR);
    });
  }
  ring = el("circle", { r: 9, fill: "none", stroke: "#ffd86b", "stroke-width": 2.5, "pointer-events": "none", "data-testid": "hr-ring", display: "none" });
  svg.append(ring);
  // A dot is a few pixels across on a phone, so a tap picks the nearest dot within a fingertip's reach (about 10 pixels), not only the one exactly under it.
  svg.addEventListener("click", (event) => {
    const direct = Number((event.target as Element).getAttribute("data-hr"));
    if (Number.isInteger(direct) && direct > 0) {
      choose(direct);
      return;
    }
    const box = svg.getBoundingClientRect();
    if (box.width === 0 || (event.target as Element).closest("a, button") !== null) return;
    const scale = W / box.width;
    const px = (event.clientX - box.left) * scale;
    const py = (event.clientY - box.top) * scale;
    const reach = 10 * scale;
    let best: HrPoint | undefined;
    let bestDistance = reach;
    for (const point of ordered) {
      const distance = Math.hypot(sx(point.x) - px, sy(point.y) - py);
      if (distance < bestDistance) {
        best = point;
        bestDistance = distance;
      }
    }
    if (best !== undefined) choose(best.hr);
  });
  group.addEventListener("keydown", (event) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (step !== 0) {
      event.preventDefault();
      cursor = Math.max(0, Math.min(ordered.length - 1, (event.target === group ? cursor - step : cursor) + step));
      group.querySelector<SVGElement>(`circle[data-hr="${ordered[cursor]!.hr}"]`)?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      cursor = event.key === "Home" ? 0 : ordered.length - 1;
      group.querySelector<SVGElement>(`circle[data-hr="${ordered[cursor]!.hr}"]`)?.focus();
    } else if ((event.key === "Enter" || event.key === " ") && event.target !== group) {
      event.preventDefault();
      choose(Number((event.target as Element).getAttribute("data-hr")));
    }
  });
  $("#hr-chart").replaceChildren(svg);
  const count = stars().length;
  const basis = say(state.axes === "colour" ? "hr_basisColour" : "hr_basisPhysical");
  $("#hr-count").textContent = state.show === "all" ? say("hr_allCount", { n: points.length, total: count, missing: count - points.length, basis }) : say("hr_count", { n: points.length, basis });
  $("#hr-count").dataset["n"] = String(points.length);
  moveRing();
}

/** The ring round the picked dot, moved without drawing the chart again. */
function moveRing(): void {
  if (ring === undefined || frame === undefined) return;
  const at = state.pick === null ? undefined : state.pick === SUN_HR ? place(SUN, state.axes) : points.find((p) => p.hr === state.pick);
  if (at === undefined) {
    ring.setAttribute("display", "none");
    return;
  }
  ring.setAttribute("cx", frame.sx(at.x).toFixed(1));
  ring.setAttribute("cy", frame.sy(at.y).toFixed(1));
  ring.removeAttribute("display");
}

// ----- the card ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const mapAddress = (key: string, ra: number, dec: number, zoom: number): string => `index.html?pick=${key}&ra=${ra.toFixed(2)}&dec=${dec.toFixed(2)}&zoom=${zoom}&lang=${lang()}`;

function fact(list: HTMLElement, label: string, value: string): void {
  const dt = document.createElement("dt");
  dt.textContent = say(label);
  const dd = document.createElement("dd");
  dd.textContent = value;
  list.append(dt, dd);
}
const kelvin = (value: number): string => `${Math.round(value / 10) * 10} K`;
const solar = (value: number): string => (value >= 100 ? Math.round(value).toLocaleString("en") : value >= 1 ? value.toFixed(1) : value.toPrecision(2));

function drawCard(): void {
  const host = $("#hr-card");
  if (state.pick === null) {
    host.replaceChildren(Object.assign(document.createElement("p"), { className: "fam-fine", textContent: say("hr_pick") }));
    return;
  }
  const star = state.pick === SUN_HR ? undefined : starByHr(state.pick);
  if (state.pick !== SUN_HR && star === undefined) {
    host.replaceChildren();
    return;
  }
  const input: ProfileInput = star ?? SUN;
  const title = document.createElement("h2");
  title.textContent = star === undefined ? say("hr_sun") : nameOf(star);
  title.dataset["hr"] = String(state.pick);
  const list = document.createElement("dl");
  const profile = starProfile(input);
  fact(list, "hr_type", input.spectralType);
  if (input.colourIndex !== undefined) fact(list, "hr_bv", input.colourIndex.toFixed(2));
  const magnitude = absoluteMagnitude(input);
  if (magnitude !== undefined) fact(list, "hr_abs", magnitude.toFixed(1));
  if (profile.temperature !== undefined) fact(list, "hr_temp", kelvin(profile.temperature.value));
  if (profile.luminosity !== undefined) fact(list, "hr_lum", `${solar(profile.luminosity.value)} ×☉`);
  if (star !== undefined) {
    fact(list, "hr_grade", starGrade(star));
    const distance = starDistance(star);
    if (distance !== undefined) fact(list, "hr_distance", say("hr_ly", { n: Math.round(distance.lightYears * 10) / 10 }));
  }
  const parts: HTMLElement[] = [title, list];
  if (star === undefined) parts.push(Object.assign(document.createElement("p"), { className: "fam-fine", textContent: say("hr_reference") }));
  else if (place(star, state.axes) === undefined) parts.push(Object.assign(document.createElement("p"), { className: "fam-fine", textContent: say("hr_noPlace", { name: nameOf(star), missing: say(state.axes === "colour" ? "hr_missingColour" : "hr_missingPhysical") }) }));
  else if (!points.some((p) => p.hr === star.hr)) parts.push(Object.assign(document.createElement("p"), { className: "fam-fine", textContent: say("hr_notDrawn", { name: nameOf(star) }) }));
  const link = document.createElement("a");
  link.className = "fam-button";
  link.dataset["testid"] = "hr-map";
  link.textContent = say("hr_map");
  link.href = star === undefined ? `index.html?pick=S:sun&lang=${lang()}` : mapAddress(`S:${star.hr}`, star.rightAscension, star.declination, 6);
  parts.push(link);
  host.replaceChildren(...parts);
}

// ----- the two lives -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const path = $<HTMLSelectElement>("#hr-path");
const play = $<HTMLButtonElement>("#hr-play");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let step = 0;
let timer: number | undefined;

function stop(): void {
  window.clearInterval(timer);
  timer = undefined;
  play.textContent = say("hr_play");
  play.hidden = motion.matches;
  $(".hr-player").classList.remove("playing");
  marker.classList.remove("playing");
}

function showStage(): void {
  const list = pathFor(path.value);
  const stage = list[step]!;
  $<HTMLButtonElement>("#hr-prev").disabled = step === 0;
  $<HTMLButtonElement>("#hr-next").disabled = step === list.length - 1;
  $("#hr-now").textContent = `${say(`hr_stage_${stage.key}`)} · ${say(`hr_time_${stage.key}`)}`;
  $("#hr-note").textContent = say(`hr_note_${stage.key}`);
  const point = trackPoint(stage, state.axes);
  marker.setAttribute("display", point ? "inline" : "none");
  if (point && frame) marker.style.transform = `translate(${frame.sx(point.x)}px, ${frame.sy(point.y)}px)`;
  const star = document.getElementById("hr-star")!;
  const event = document.getElementById("hr-event")!;
  star.setAttribute("display", stage.surface ? "inline" : "none");
  event.innerHTML = stage.key === "planetary" ? planetaryShell : stage.surface ? "" : stageArt(stage);
  document.getElementById("hr-cutaway")!.setAttribute("display", stage.layers ? "inline" : "none");
  if (stage.surface) {
    const { radius, kelvin } = stage.surface;
    star.style.transform = `scale(${surfaceScale(radius)})`;
    document.getElementById("hr-surface")!.style.fill = blackBodyColour(kelvin);
  }
  let legend = "";
  if (stage.layers) {
    const [core, radiation] = stage.layers;
    document.getElementById("hr-core")!.style.transform = `scale(${core})`;
    document.getElementById("hr-radiation")!.style.transform = `scale(${radiation})`;
    legend = say(radiation === 0 ? "hr_cutawayRed" : radiation === 1 ? "hr_cutawayGold" : "hr_cutaway");
  }
  const size = stage.surface ? say("hr_size", { radius: stage.surface.radius, temp: stage.surface.kelvin }) : "";
  $("#hr-layers").textContent = `${size} ${legend}`.trim();
  document.querySelectorAll<HTMLElement>("[data-stage]").forEach((item) => {
    item.classList.toggle("current", item.dataset["stage"] === stage.key);
  });
}

function moveTo(index: number): void {
  stop();
  step = index;
  showStage();
}

path.addEventListener("change", () => moveTo(0));
$("#hr-prev").addEventListener("click", () => moveTo(step - 1));
$("#hr-next").addEventListener("click", () => moveTo(step + 1));
play.addEventListener("click", () => {
  if (timer !== undefined || motion.matches) {
    stop();
    return;
  }
  const last = pathFor(path.value).length - 1;
  if (step === last) moveTo(0);
  play.textContent = say("hr_pause");
  $(".hr-player").classList.add("playing");
  marker.classList.add("playing");
  timer = window.setInterval(() => {
    step += 1;
    showStage();
    if (step === last) stop();
  }, 2400);
});
motion.addEventListener("change", stop);
document.addEventListener("visibilitychange", stop);
window.addEventListener("pagehide", stop);

function drawLives(): void {
  const column = (title: string, list: Stage[]): HTMLElement => {
    const holder = document.createElement("div");
    const heading = document.createElement("h3");
    heading.textContent = title;
    const ol = document.createElement("ol");
    for (const stage of list) {
      const item = document.createElement("li");
      item.className = "hr-stage";
      item.dataset["stage"] = stage.key;
      const picture = el("svg", { viewBox: "0 0 100 100", "aria-hidden": "true" });
      picture.innerHTML = stageArt(stage);
      const name = document.createElement("strong");
      name.textContent = say(`hr_stage_${stage.key}`);
      const time = document.createElement("span");
      time.textContent = say(`hr_time_${stage.key}`);
      const note = document.createElement("span");
      note.className = "fam-fine";
      note.textContent = say(`hr_note_${stage.key}`);
      item.append(picture, name, time, note);
      for (const hr of stage.hr ?? []) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "fam-button";
        button.dataset["pick"] = String(hr);
        button.textContent = hr === SUN_HR ? say("hr_sun") : hr === 5459 ? say("hr_ex_main") : nameOf(starByHr(hr)!);
        button.addEventListener("click", () => {
          choose(hr);
          $("#hr-card").scrollIntoView({ block: "nearest" });
        });
        item.append(button);
      }
      if (stage.object) {
        const key = stage.object;
        const object = key.startsWith("D:") ? deepSkyObject(key.slice(2))! : key.startsWith("B:") ? blackHole(key.slice(2))! : examples.get(key)!;
        const link = document.createElement("a");
        link.className = "fam-button";
        link.textContent = say(`hr_ex_${stage.key}`);
        link.href = mapAddress(key, object.rightAscension, object.declination, 8);
        if (key.startsWith("D:")) {
          link.dataset["deep"] = key.slice(2);
          link.href += "&layers=milky,lines,names,deep";
        }
        if (key.startsWith("B:")) link.href += "&layers=milky,lines,names,holes";
        if (key.startsWith("N:")) link.href += "&layers=milky,lines,names,nearby";
        item.append(link);
      }
      ol.append(item);
    }
    holder.append(heading, ol);
    return holder;
  };
  $("#hr-lives").replaceChildren(column(say("hr_average"), AVERAGE), column(say("hr_massive"), MASSIVE));
}

// ----- the page ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
function drawControls(): void {
  const segment = <T extends string>(host: string, values: readonly T[], current: T, word: (value: T) => string, change: (value: T) => void): void => {
    $(host).replaceChildren(...values.map((value) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = say(word(value));
      button.dataset["value"] = value;
      button.setAttribute("aria-pressed", String(value === current));
      button.addEventListener("click", () => change(value));
      return button;
    }));
  };
  segment("#axes", AXES, state.axes, (v) => (v === "colour" ? "hr_axColour" : "hr_axPhysical"), (axes) => {
    state.axes = axes;
    address.set("axes", axes === "colour" ? null : axes);
    redraw();
  });
  segment("#shows", SHOWS, state.show, (v) => (v === "graded" ? "hr_showGraded" : v === "a" ? "hr_showA" : v === "all" ? "hr_showAll" : "hr_showNamed"), (show) => {
    state.show = show;
    address.set("show", show === "graded" ? null : show);
    redraw();
  });
  const names = (state.show === "all" ? stars() : stars({ minGrade: "B" })).filter((star) => star.name !== undefined).flatMap((star) => [star.name!, ...(star.nameJa === undefined ? [] : [star.nameJa])]);
  $("#hr-names").replaceChildren(...names.map((name) => Object.assign(document.createElement("option"), { value: name })));
}

function choose(hr: number | null): void {
  state.pick = hr;
  address.set("star", hr === null ? null : hr === SUN_HR ? "sun" : String(hr));
  moveRing();
  drawCard();
}

function redraw(): void {
  drawControls();
  drawChart();
  drawCard();
  drawLives();
  stop();
  showStage();
}

/** Finds the star named in the box; says so when there is none. */
function findByName(input: HTMLInputElement): void {
  const text = input.value.trim().toLowerCase();
  if (text === "") return;
  const found = (state.show === "all" ? stars() : stars({ minGrade: "B" })).find((star) => [star.name, star.nameJa, star.designation].some((n) => n?.toLowerCase() === text));
  $("#hr-found").textContent = found === undefined ? say("hr_findNone") : "";
  if (found !== undefined) choose(found.hr);
}
const findBox = $<HTMLInputElement>("#hr-find");
findBox.addEventListener("change", () => findByName(findBox));
// Safari does not fire `change` when Enter is pressed in a box that is not in a form, so Enter finds the star itself.
findBox.addEventListener("keydown", (event) => {
  if (event.key === "Enter") findByName(findBox);
});
document.addEventListener("hoshi-language", redraw);
redraw();
