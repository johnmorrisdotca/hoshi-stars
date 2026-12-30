// The 3D space page shares one stage, camera and set of controls. The address keeps the mode and both choices.
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";
import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
import type { EmbedChangeDetail, EmbedPanelElement } from "@johnmorrisdotca/kazoku-ui/embed-panel/element";
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import "@johnmorrisdotca/kazoku-ui/wide-layout/define";
import type { ViewChangeDetail, ViewControlsElement } from "@johnmorrisdotca/kazoku-ui/view-controls/element";
import { constellation } from "../src/constellations.ts";
import { DISTANCE_QUALITIES, type Constellation3D, type DistanceQuality, type StarIn3D } from "../src/constellation-3d.ts";
import { DISTANCE_LIMITS, limitAtSlider, limitFromText, limitText, sliderOfLimit, stepLimit, type DistanceLayers } from "../src/distance.ts";
import { starDistance } from "../src/stars.ts";
import { layersFor, loadDistances, renderLegend } from "./distance-layers.ts";
import { FAMOUS, loadViewpoint, readyViewpointOf, viewpointName, viewpointText, type Viewpoint } from "./from.ts";
import { followDistanceAddress } from "./layers-address.ts";
import { layersFrameAddress, layersFrameCode, layersCode, layersSvg, type LayersChoice } from "./layers-code.ts";
import type { LayersLayout } from "./layers-layout.ts";
import { mountLayers } from "./layers-view.ts";
import { NEAR_VIEWPOINTS, nearViewpointOf } from "./near-viewpoints.ts";
import { mountPicker } from "./picker.ts";
import { frameCode, spaceCode, spaceFrameAddress, spaceSvg } from "./space-code.ts";
import type { Pose } from "./space-camera.ts";
import { mountSpace } from "./space-view.ts";
import { describe, lightYearsText, nameOf } from "./space-text.ts";
import { langNow, lookNow, nameIn, onLook, thumbSrc } from "./thumbs.ts";
import { say } from "./words.ts";

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const address = createAddressState({ defaults: { c: "Ori", from: "", dist: "100" } });
/** The turn's degrees a second: one turn in 30 seconds. */
const SPIN_SPEED = 12;
const stage = $("sp-stage");
const controls = $<ViewControlsElement>("sp-controls");
let byDistance = false;
let across = 0;
let abbreviation = "Ori";

const chosen = (): string => constellation(address.get("c") ?? "")?.abbreviation ?? "Ori";
/** The star the figure is seen from, when it is ready: a bright star at once, Proxima Centauri once `load` has read the nearby table. */
const fromStar = (): Viewpoint | undefined => readyViewpointOf(address.get("from"));

const figureView = mountSpace({
  host: $("sp-view"),
  labels: $("sp-labels"),
  lang: langNow,
  light: () => lookNow() === "light",
  say,
  // no name is put under the Wide button
  keepClear: () => {
    const box = stage.getBoundingClientRect();
    const wide = $("sp-wide").getBoundingClientRect();
    return wide.width === 0 ? [] : [{ x: wide.left - box.left - 4, y: wide.top - box.top - 4, w: wide.width + 8, h: wide.height + 8 }];
  },
  onShown(figure, live) {
    stage.dataset["state"] = live ? "live" : "fallback";
    $("sp-fallback").hidden = live;
    if (!live) $<HTMLImageElement>("sp-picture").src = thumbSrc(figure.constellation.abbreviation, 480, lookNow());
    describeFigure(figure);
    note();
  },
  onAcross(value) {
    const side = value >= 0.5;
    if (side !== (across >= 0.5)) {
      across = value;
      note();
    }
    across = value;
    stage.dataset["across"] = value.toFixed(2);
  },
});

function placeText(figure: Constellation3D | undefined): string {
  const star = fromStar();
  void figure;
  return star === undefined ? say("sp_placeEarth") : viewpointName(star, langNow());
}

function note(): void {
  const text = across >= 0.5 ? "sp_noteSide" : "sp_noteFront";
  $("sp-note").textContent = say(text, { place: placeText(figureView.figure) });
}

const qualityName = (q: DistanceQuality): string => say(`q_${q}`);

function describeFigure(figure: Constellation3D): void {
  const lang = langNow();
  const name = nameIn(figure.constellation, lang);
  $("sp-heading").textContent = say("sp_heading") + (lang === "ja" ? `: ${name}` : `: ${name}`);
  document.title = `${name} - ${say("sp_heading")} - Hoshi Stars`;
  $("sp-view").setAttribute("aria-label", say("sp_view", { name }));
  $("sp-key").replaceChildren(
    ...DISTANCE_QUALITIES.map((q) => {
      const item = document.createElement("li");
      item.className = `q-${q}`;
      item.title = say(`q_${q}_hint`);
      item.dataset["quality"] = q;
      const dot = Object.assign(document.createElement("span"), { className: `sp-dot q-${q}` });
      item.append(dot, `${qualityName(q)} ${figure.counts[q]}`);
      return item;
    }),
  );
  $("sp-summary").textContent = say("sp_summary", { n: figure.stars.length, ...figure.counts });
  $("sp-poor").hidden = figure.counts.good + figure.counts.fair >= figure.stars.length / 2;

  const rows = [...figure.stars].sort((a, b) => (a.lightYears ?? Number.POSITIVE_INFINITY) - (b.lightYears ?? Number.POSITIVE_INFINITY) || a.star.magnitude - b.star.magnitude);
  const head = document.createElement("tr");
  for (const key of ["sp_thStar", "sp_thDistance", "sp_thRange", "sp_thKnown"]) head.append(Object.assign(document.createElement("th"), { scope: "col", textContent: say(key) }));
  const body = rows.map((one) => row(one, lang));
  const table = $<HTMLTableElement>("sp-table");
  table.replaceChildren(Object.assign(document.createElement("thead"), {}), Object.assign(document.createElement("tbody"), {}));
  table.tHead!.append(head);
  table.tBodies[0]!.append(...body);
  const box = table.parentElement!;
  box.tabIndex = 0;
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", say("sp_tableHeading"));
}

function row(one: StarIn3D, lang: "en" | "ja"): HTMLTableRowElement {
  const words = describe(one, lang, say);
  const tr = document.createElement("tr");
  tr.dataset["star"] = one.id;
  tr.dataset["quality"] = one.quality;
  const star = document.createElement("td");
  const link = Object.assign(document.createElement("a"), {
    href: `./?pick=S:${one.star.hr}&ra=${one.star.rightAscension.toFixed(2)}&dec=${one.star.declination.toFixed(2)}&zoom=8`,
    textContent: nameOf(one, lang),
    title: say("sp_open"),
  });
  star.append(link);
  const distance = Object.assign(document.createElement("td"), { textContent: one.lightYears === undefined ? say("sp_unknown") : say("sp_ly", { n: lightYearsText(one.lightYears, lang) }) });
  const range = Object.assign(document.createElement("td"), { textContent: one.range === undefined ? (one.lightYears === undefined ? "" : say("sp_noError")) : words.range !== "" ? words.range : words.distance });
  const known = document.createElement("td");
  const chip = Object.assign(document.createElement("span"), { className: "sp-q" });
  chip.append(Object.assign(document.createElement("span"), { className: `sp-dot q-${one.quality}` }), qualityName(one.quality));
  known.append(chip);
  tr.append(star, distance, range, known);
  return tr;
}

// ----- the viewpoint -----
function fromChoices(): void {
  const select = $<HTMLSelectElement>("sp-from");
  const lang = langNow();
  const items: Array<[string, string]> = [["", say("viewFromEarth")], ...FAMOUS.map((one): [string, string] => [`HR${one.hr}`, one[lang]]), ...NEAR_VIEWPOINTS.map((one): [string, string] => [one.key, one[lang]])];
  select.replaceChildren(...items.map(([value, label]) => Object.assign(document.createElement("option"), { value, textContent: label })));
  const star = fromStar();
  select.value = star === undefined ? "" : viewpointText(star);
  const text = $("sp-from-note");
  const distance = star === undefined ? undefined : starDistance(star);
  text.hidden = distance === undefined;
  text.textContent = star === undefined || distance === undefined ? "" : say("sp_fromNote", { name: placeText(undefined), distance: lightYearsText(distance.lightYears, lang) });
}

// ----- choosing -----
let picker: ReturnType<typeof mountPicker> | undefined;

const pickerOptions = {
  strip: $("picker-strip"),
  search: $<HTMLInputElement>("picker-search"),
  go: (to: string) => {
    address.set("c", to === "Ori" ? null : to);
    address.flush();
    void load();
  },
  current: () => abbreviation,
  say,
};

let loading = 0;
/** Shows the chosen constellation from the chosen star. A nearby star's table is read first (a separate chunk, loaded only for it), and a newer choice made meanwhile wins. */
async function load(): Promise<void> {
  const mine = ++loading;
  abbreviation = chosen();
  const text = address.get("from");
  let from = readyViewpointOf(text);
  if (from === undefined && nearViewpointOf(text) !== undefined) {
    from = await loadViewpoint(text);
    if (mine !== loading) return;
    if (from === undefined) address.set("from", null);
  }
  void figureView.show(abbreviation, from);
  if (figureView.figure !== undefined) describeFigure(figureView.figure);
  note();
  fromChoices();
  if (picker === undefined) picker = mountPicker(pickerOptions);
  else picker.refresh();
  codes();
}

// ----- the sky by distance -----
let limit = 100;

const distanceView = mountLayers({
  host: $("sp-view"),
  labels: $("sp-labels"),
  lang: langNow,
  onShown(layers, layout, live) {
    stage.dataset["state"] = live ? "live" : "fallback";
    $("sp-fallback").hidden = live;
    describeLayers(layers, layout);
  },
});

const limitWords = (n: number): string => (n === Number.POSITIVE_INFINITY ? say("distAllWords") : say("distLimitText", { n: (n >= 100 ? Math.round(n) : Number(n.toPrecision(2))).toLocaleString(langNow()) }));

function describeLayers(layers: DistanceLayers, layout: LayersLayout): void {
  const lang = langNow();
  renderLegend($("dist-legend"), layers, lang);
  $("sp-view").setAttribute("aria-label", say("ly_view", { limit: limitWords(layers.limit) }));
  const things = layers.things.length;
  $("ly-summary").textContent = say("ly_summary", { n: things.toLocaleString(lang), uncertain: layers.uncertain.toLocaleString(lang), unknown: layers.unknown.toLocaleString(lang) });
  $("ly-scale").textContent = layout.scale === "linear" ? say("ly_scaleTrue", { edge: layout.edge.toLocaleString(lang) }) : say("ly_scaleLog");
  stage.dataset["scale"] = layout.scale;
  stage.dataset["things"] = String(things);
  stage.dataset["limit"] = limitText(layers.limit);
}

function pressed(): void {
  $("seg-dist").querySelectorAll("button").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset["value"] === "all" ? limit === Number.POSITIVE_INFINITY : Number(b.dataset["value"]) === limit)); });
  $<HTMLInputElement>("dist-slider").value = String(Math.round(sliderOfLimit(limit) * 1000));
  $("dist-out").textContent = limit === Number.POSITIVE_INFINITY ? say("distAll") : limitWords(limit);
  $<HTMLAnchorElement>("ly-open").href = `./?dist=${limitText(limit)}&proj=hammer&ra=180&dec=0&zoom=1`;
}

function distanceControls(): void {
  $("sp-heading").textContent = say("ly_heading");
  document.title = `${say("ly_heading")} - Hoshi Stars`;
  const seg = $("seg-dist");
  seg.replaceChildren(
    ...[...DISTANCE_LIMITS, Number.POSITIVE_INFINITY].map((n) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset["value"] = n === Number.POSITIVE_INFINITY ? "all" : String(n);
      button.textContent = n === Number.POSITIVE_INFINITY ? say("distAll") : n.toLocaleString(langNow());
      button.addEventListener("click", () => setLimit(n));
      return button;
    }),
  );
  pressed();
}

function showLayers(): void {
  if (!byDistance) return;
  const layers = layersFor(limit);
  if (layers === undefined) {
    renderLegend($("dist-legend"), undefined, langNow());
    return;
  }
  void distanceView.show(layers);
}

function setLimit(next: number): void {
  limit = next;
  address.set("dist", limit === 100 ? null : limitText(limit));
  pressed();
  showLayers();
  codes();
}

$("dist-nearer").addEventListener("click", () => setLimit(stepLimit(limit, -1)));
$("dist-farther").addEventListener("click", () => setLimit(stepLimit(limit, 1)));
$<HTMLInputElement>("dist-slider").addEventListener("input", () => setLimit(limitAtSlider(Number($<HTMLInputElement>("dist-slider").value) / 1000)));

// ----- the shared view -----
function showMode(): void {
  byDistance = address.get("mode") === "distance";
  $("space").dataset["mode"] = byDistance ? "distance" : "constellation";
  $("sp-side").setAttribute("aria-labelledby", byDistance ? "ly-key-heading" : "sp-key-heading");
  $("sp-distance").setAttribute("aria-pressed", String(byDistance));
  $("sp-constellation").setAttribute("aria-pressed", String(!byDistance));
  stage.dataset["state"] = "loading";
  $("sp-fallback").hidden = true;
  $("sp-view").removeAttribute("aria-label");
  const pose = poseOf(controls.state);
  if (byDistance) {
    loading += 1;
    figureView.dispose();
    delete stage.dataset["across"];
    across = 0;
    stage.dataset["look"] = "night";
    distanceView.pose(pose, true);
    limit = limitFromText(address.get("dist")) ?? 100;
    distanceControls();
    loadDistances(showLayers);
    showLayers();
    codes();
  } else {
    distanceView.dispose();
    $("sp-heading").textContent = say("sp_heading");
    delete stage.dataset["scale"];
    delete stage.dataset["things"];
    delete stage.dataset["limit"];
    stage.dataset["look"] = lookNow();
    figureView.pose(pose, true);
    void load();
  }
}

$("sp-distance").addEventListener("click", () => {
  if (byDistance) return;
  address.set("mode", "distance");
  address.flush();
});
$("sp-constellation").addEventListener("click", () => {
  if (!byDistance) return;
  address.set("mode", null);
  address.flush();
});

$("sp-turn").addEventListener("click", () => {
  const controller = controls.controller;
  const yaw = ((((controller.state.yaw - 90 + 180) % 360) + 360) % 360) - 180;
  controller.set({ yaw }, true, "turn");
});
$("sp-front").addEventListener("click", () => controls.controller.front());
$("sp-from").addEventListener("change", () => {
  address.set("from", $<HTMLSelectElement>("sp-from").value || null);
  address.flush();
  void load();
});
const poseOf = (s: ViewChangeDetail | ViewControlsElement["state"]): Pose => ({ yaw: s.yaw, tilt: s.tilt, roll: s.roll ?? 0, zoom: s.zoom, panX: s.panX, panY: s.panY });
controls.addEventListener("kazoku-viewchange", (event) => {
  const view = byDistance ? distanceView : figureView;
  view.pose(poseOf((event as CustomEvent<ViewChangeDetail>).detail));
});
// It opens turning, as every view that can move does (MODULES-817), at one turn in 30 seconds: the family's gentle speed, and the first at which the turn is plain to see. A reader
// who prefers reduced motion gets it still with Auto-turn ready, and a reader's Pause is kept in the address (spin=off) so a shared or reloaded link stays held.
controls.setAttribute("speed", String(SPIN_SPEED));
controls.addEventListener("kazoku-viewchange", (event) => {
  const reason = (event as CustomEvent<ViewChangeDetail>).detail.reason;
  if (reason === "pause") address.set("spin", "off");
  else if (reason === "play") address.set("spin", null);
});
if (address.get("spin") !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches) controls.controller.play();
document.addEventListener("hoshi-language", () => {
  controls.setAttribute("lang", langNow());
  $("sp-wide").setAttribute("lang", langNow());
  if (byDistance) {
    distanceControls();
    distanceView.refresh();
    const layers = layersFor(limit);
    if (layers !== undefined && distanceView.layout !== undefined) describeLayers(layers, distanceView.layout);
  } else {
    fromChoices();
    figureView.refresh();
    if (figureView.figure !== undefined) describeFigure(figureView.figure);
    note();
    picker?.refresh();
  }
  codes();
});
onLook(() => {
  if (byDistance) return;
  stage.dataset["look"] = lookNow();
  figureView.refresh();
  picker?.refresh();
});
address.subscribe(({ key, source }) => {
  if (key === "mode" && byDistance !== (address.get("mode") === "distance")) showMode();
  else if (byDistance && key === "dist") {
    followDistanceAddress(source, () => {
      limit = limitFromText(address.get("dist")) ?? 100;
      pressed();
      showLayers();
    }, codes);
  } else if (source === "navigation" && !byDistance && (key === "c" || key === "from")) void load();
});

// ----- the code to copy -----
const panel = $<EmbedPanelElement>("embed-panel");
const fromChoice = (): number | string | undefined => {
  const star = fromStar();
  return star === undefined ? undefined : "hr" in star ? star.hr : viewpointText(star);
};
const choice = (): { c: string; from: number | string | undefined; yaw: number; tilt: number; lang: "en" | "ja" } => ({ c: abbreviation, from: fromChoice(), yaw: Math.round(controls.state.yaw), tilt: Math.round(controls.state.tilt), lang: langNow() });
const layersChoice = (): LayersChoice => ({ limit, yaw: Math.round(controls.state.yaw), tilt: Math.round(controls.state.tilt), lang: langNow() });
panel.kinds = ["module", "html", "react", "vue", "angular", "svelte", "iframe"];
panel.generate = ({ kind, size, preview }) => {
  if (byDistance) return kind === "iframe" ? layersFrameCode(layersChoice(), say("ly_embedLabel"), size, preview) : (layersCode(kind, layersChoice(), size) ?? "");
  return kind === "iframe" ? frameCode(choice(), say("sp_embedLabel"), size, preview) : (spaceCode(kind, choice(), size) ?? "");
};
panel.preview = ({ kind, size }) => {
  if (kind === "iframe") return undefined;
  const holder = document.createElement("div");
  holder.style.cssText = `width: ${size}px; max-width: 100%; line-height: 0`;
  holder.innerHTML = byDistance ? layersSvg(layersChoice(), size) : spaceSvg(choice(), size, fromStar());
  // The panel sizes every svg it holds as an icon, so the picture states its own.
  holder.querySelector("svg")?.setAttribute("style", "display:block;width:100%;height:auto");
  return holder;
};
panel.credits = say("credit");
panel.docsHref = "docs/index.html";
const keptKind = address.get("embed") ?? "";
panel.kind = panel.kinds.includes(keptKind) ? keptKind : "module";
panel.addEventListener("kazoku-embedchange", (event) => {
  const { kind, reason } = (event as CustomEvent<EmbedChangeDetail>).detail;
  if (reason === "init") return;
  address.set("embed", kind === "module" ? null : kind);
});
function codes(): void {
  panel.openHref = byDistance ? layersFrameAddress("", layersChoice()) : spaceFrameAddress("", choice());
  panel.credits = say("credit");
  panel.update();
}

controls.setAttribute("lang", langNow());
$("sp-wide").setAttribute("lang", langNow());
showMode();
