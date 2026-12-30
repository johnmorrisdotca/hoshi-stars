// The Tonight page: pick a place (kuni's countries and regions, hata's flag, or your location when you ask) and the stars above its horizon now, as `visibleStars` says: the Sun low enough, the star brighter than the sky's limit once
// the air has dimmed it. A round chart with the zenith at the centre, north up and east on the left (the sky seen looking up), and a list of the brightest. The place and the moment are in the address; your own location never is.
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";
import { countries, countryName } from "@johnmorrisdotca/kuni";
import { facts } from "@johnmorrisdotca/kuni/facts";
import { WORDS } from "../scripts/page-words.ts";
import { altitudeAzimuth } from "../src/my-sky/frame.ts";
import { starColour } from "../src/stars.ts";
import { nightOf, type SkyLimit, starsBelowHorizon, sunAltitude, type TonightSky, type Twilight, twilightOf, type VisibleStar, visibleStars } from "../src/tonight.ts";
import { nightDate } from "../src/when.ts";
import { hrName } from "./hr-name.ts";
import { direction } from "./meteor-track.ts";
import { attachMeteors } from "./meteors.ts";
import { REGION_COUNTRIES, regionFlag, regionPoints } from "./places.ts";
import { attachSkyPlay } from "./sky-play.ts";

type Lang = "en" | "ja";
const LIMITS = ["city", "suburb", "rural", "dark"] as const;
type Limit = (typeof LIMITS)[number];
const DAYLIGHTS = ["exact", "night", "stars"] as const;
type Daylight = (typeof DAYLIGHTS)[number];
const $ = <T extends HTMLElement = HTMLElement>(selector: string): T => document.querySelector<T>(selector)!;
const lang = (): Lang => (document.documentElement.lang === "ja" ? "ja" : "en");
const say = (key: string, values: Record<string, string | number> = {}): string => ((WORDS[lang()] as Record<string, string>)[key] ?? key).replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));
const address = createAddressState({ defaults: {} });

interface Point {
  lat: number;
  lon: number;
}
interface State {
  country: string;
  region: string;
  /** The reader's own location, when asked for: in memory only, never in the address. */
  here: Point | null;
  /** A fixed moment in milliseconds, or null for now. */
  t: number | null;
  limit: Limit;
  /** Which sky is drawn: the exact moment, that night, or the stars even when the Sun is up. */
  daylight: Daylight;
  /** When on, stars below the horizon are drawn dimmed for this place and moment. Off by default. */
  below: boolean;
}
const parsedTime = Date.parse(address.get("t") ?? "");
const limitParam = address.get("limit");
const daylightParam = address.get("daylight");
const state: State = {
  country: address.get("country") ?? "",
  region: address.get("region") ?? "",
  here: null,
  t: Number.isFinite(parsedTime) ? parsedTime : null,
  limit: (LIMITS as readonly string[]).includes(limitParam ?? "") ? (limitParam as Limit) : "rural",
  daylight: (DAYLIGHTS as readonly string[]).includes(daylightParam ?? "") ? (daylightParam as Daylight) : "exact",
  below: address.get("below") === "1",
};
let regions: { code: string; name: { en: string; ja: string }; lat: number; lon: number }[] = [];

// ----- the place -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const countrySelect = $<HTMLSelectElement>("#country");
const regionSelect = $<HTMLSelectElement>("#region");

function fillCountries(): void {
  const list = countries().map((c) => ({ code: c.alpha2, name: countryName(c.alpha2, lang()) ?? c.alpha2 })).sort((a, b) => a.name.localeCompare(b.name, lang()));
  countrySelect.replaceChildren(new Option("-", ""), ...list.map((c) => new Option(c.name, c.code)));
  countrySelect.value = state.country;
}
async function loadRegions(): Promise<void> {
  regions = REGION_COUNTRIES.has(state.country) ? await regionPoints(state.country) : [];
  $("#field-region").hidden = regions.length === 0;
  regionSelect.replaceChildren(new Option(say("tn_anyRegion"), ""), ...regions.map((r) => new Option(r.name[lang()], r.code)));
  regionSelect.value = regions.some((r) => r.code === state.region) ? state.region : "";
}
/** Where the sky is seen from: the reader's location, else the chosen region's point, else the country's. */
function place(): Point | null {
  if (state.here !== null) return state.here;
  const region = regions.find((r) => r.code === state.region);
  if (region !== undefined) return { lat: region.lat, lon: region.lon };
  const point = state.country === "" ? undefined : facts(state.country as never)?.point;
  return point === undefined || point === null ? null : { lat: point.lat, lon: point.lon };
}
function placeName(): string {
  if (state.here !== null) return say("tn_place");
  const region = regions.find((r) => r.code === state.region);
  if (region !== undefined) return region.name[lang()];
  return state.country === "" ? say("tn_place") : (countryName(state.country as never, lang()) ?? state.country);
}

// ----- the chart -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const SIZE = 400;
const MIDDLE = SIZE / 2;
const RADIUS = 176;
const showers = attachMeteors($("#tn-chart"));
const BACKGROUND: Record<Twilight, string> = { day: "#7aa6d8", civil: "#3f5f92", nautical: "#223a66", astronomical: "#142241", night: "#0a1226" };
const SVG = "http://www.w3.org/2000/svg";

function el(name: string, attributes: Record<string, string | number>, text?: string): SVGElement {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}
/** The place on the chart of an altitude and azimuth: the zenith at the centre, the horizon at the edge, north up, east on the left (the sky seen looking up). */
function at(altitude: number, azimuth: number): { x: number; y: number } {
  const r = (RADIUS * (90 - altitude)) / 90;
  const a = (azimuth * Math.PI) / 180;
  return { x: MIDDLE - r * Math.sin(a), y: MIDDLE - r * Math.cos(a) };
}
/** A star below the horizon, in the band outside the circle, down to 18 degrees below. */
function atBelow(altitude: number, azimuth: number): { x: number; y: number } {
  const r = RADIUS + ((SIZE / 2 - 8 - RADIUS) * Math.min(1, -altitude / 18));
  const a = (azimuth * Math.PI) / 180;
  return { x: MIDDLE - r * Math.sin(a), y: MIDDLE - r * Math.cos(a) };
}
const radiusOf = (magnitude: number): number => Math.max(1.2, Math.min(6.5, 4.6 - 1.1 * magnitude));
const nameOf = (one: VisibleStar): string => (lang() === "ja" ? (one.star.nameJa ?? one.star.name) : one.star.name) ?? one.star.designation ?? hrName(one.star.hr);
const compass = (azimuth: number): string => say("tn_compass").split(",")[Math.round(azimuth / 45) % 8]!;

function drawChart(sky: TonightSky, visible: VisibleStar[], where: string, dimmed: { altitude: number; azimuth: number; hr: number; colour: string }[]): SVGElement {
  const svg = el("svg", { viewBox: `0 0 ${SIZE} ${SIZE}`, role: "img", "aria-label": say("tn_chartLabel", { place: where }) });
  svg.append(el("rect", { width: SIZE, height: SIZE, fill: "#05080f" }));
  svg.append(el("circle", { cx: MIDDLE, cy: MIDDLE, r: RADIUS, fill: BACKGROUND[sky.twilight], stroke: "#9fb4d8", "stroke-width": 1.5 }));
  for (const altitude of [30, 60]) svg.append(el("circle", { cx: MIDDLE, cy: MIDDLE, r: (RADIUS * (90 - altitude)) / 90, fill: "none", stroke: "#9fb4d8", "stroke-opacity": 0.25, "stroke-dasharray": "3 4" }));
  const names = say("tn_compass").split(",");
  [0, 2, 4, 6].forEach((index) => {
    const spot = at(-6, index * 45);
    svg.append(el("text", { x: spot.x, y: spot.y + 4, "text-anchor": "middle", fill: "#c9d6ee", "font-size": 13, "font-weight": 600 }, names[index]!));
  });
  if (dimmed.length > 0) {
    const under = el("g", { "data-testid": "tn-below" });
    for (const one of dimmed) {
      const spot = atBelow(one.altitude, one.azimuth);
      under.append(el("circle", { cx: spot.x.toFixed(1), cy: spot.y.toFixed(1), r: 2.2, fill: one.colour, "fill-opacity": 0.32, "data-hr": one.hr }));
    }
    svg.append(under);
  }
  const stars = el("g", { "data-testid": "tn-stars" });
  for (const one of sky.stars) {
    const spot = at(one.altitude, one.azimuth);
    const opacity = one.ease === "not tonight" ? 0.25 : one.ease === "easy" ? 1 : 0.6;
    stars.append(el("circle", { cx: spot.x.toFixed(1), cy: spot.y.toFixed(1), r: radiusOf(one.apparentMagnitude).toFixed(1), fill: starColour(one.star), "fill-opacity": opacity, "data-hr": one.star.hr }));
  }
  svg.append(stars);
  for (const one of visible.slice(0, 14)) {
    const spot = at(one.altitude, one.azimuth);
    svg.append(el("text", { x: (spot.x + radiusOf(one.apparentMagnitude) + 3).toFixed(1), y: (spot.y + 3).toFixed(1), fill: "#e6edf9", "font-size": 10, "paint-order": "stroke", stroke: "#05080f", "stroke-width": 2.5, "stroke-linejoin": "round" }, nameOf(one)));
  }
  return svg;
}

// ----- the page ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const pad = (n: number): string => String(n).padStart(2, "0");
const localInput = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const LIMIT_WORDS: Record<Limit, string> = { city: "tn_city", suburb: "tn_suburb", rural: "tn_rural", dark: "tn_dark_site" };
const DAYLIGHT_WORDS: Record<Daylight, string> = { exact: "tn_showExact", night: "tn_showNight", stars: "tn_showStars" };
let flagToken = 0;

/** The line that says which moment is drawn, in the device's own time with its zone named. */
function drawnLine(ms: number, anyway: boolean, noDark: boolean): string {
  const place = lang() === "ja" ? "ja-JP" : "en-CA";
  const time = new Intl.DateTimeFormat(place, { hourCycle: "h23", hour: "2-digit", minute: "2-digit" }).format(ms);
  const date = new Intl.DateTimeFormat(place, { month: "short", day: "numeric" }).format(ms);
  const zone = new Intl.DateTimeFormat(place, { timeZoneName: "short" }).formatToParts(ms).find((part) => part.type === "timeZoneName")?.value ?? "";
  return [say("tn_drawn", { time, date, zone }), anyway ? say("tn_anyway") : "", noDark ? say("tn_noDark") : ""].filter((part) => part !== "").join(" ");
}

async function render(): Promise<void> {
  const ms = state.t ?? Date.now();
  const spot = place();
  $<HTMLInputElement>("#moment").value = localInput(ms);
  const below = $<HTMLButtonElement>("#below");
  below.setAttribute("aria-pressed", String(state.below));
  $("#limits").replaceChildren(...LIMITS.map((value) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = say(LIMIT_WORDS[value]);
    button.dataset["value"] = value;
    button.setAttribute("aria-pressed", String(value === state.limit));
    button.addEventListener("click", () => choose({ limit: value }));
    return button;
  }));
  $("#daylights").replaceChildren(...DAYLIGHTS.map((value) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = say(DAYLIGHT_WORDS[value]);
    button.dataset["value"] = value;
    button.setAttribute("aria-pressed", String(value === state.daylight));
    button.addEventListener("click", () => choose({ daylight: value }));
    return button;
  }));
  flagToken += 1;
  const token = flagToken;
  const flag = $<HTMLImageElement>("#flag");
  const url = state.country === "" || state.here !== null ? null : await regionFlag(state.country, state.region);
  if (token !== flagToken) return;
  flag.hidden = url === null;
  if (url !== null) {
    flag.src = url;
    flag.alt = placeName();
  }
  if (spot === null) {
    $("#tn-summary").textContent = say("tn_pick");
    $("#tn-chart").replaceChildren();
    showers(null);
    $("#tn-rows").replaceChildren();
    $(".tn-list-box").hidden = true;
    $("#tn-drawn").textContent = "";
    return;
  }
  const limit: SkyLimit = state.limit;
  const observer = { latitude: spot.lat, longitude: spot.lon };
  const requested = twilightOf(sunAltitude(observer, ms));
  const night = state.daylight === "night" && requested !== "night" ? nightOf(observer, requested === "day" ? ms : nightDate(ms)) : null;
  const useNight = night !== null && (requested === "day" || !night.dark);
  const drawn = useNight ? night.when : ms;
  const real = useNight ? night.twilight : requested;
  const sky = visibleStars({ observer, when: drawn, sky: state.daylight === "stars" ? { limit, sunAltitude: -90 } : { limit, all: real === "day" } });
  const visible = sky.stars.filter((one) => one.ease !== "not tonight");
  const dimmed = state.below
    ? starsBelowHorizon({ observer, when: drawn, magnitude: sky.limitingMagnitude }).map((one) => ({ altitude: one.altitude, azimuth: one.azimuth, hr: one.star.hr, colour: starColour(one.star) }))
    : [];
  const where = placeName();
  const twilight = say(`tn_${real}`);
  $("#tn-drawn").textContent = drawnLine(drawn, state.daylight === "stars" && real === "day", night !== null && !night.dark);
  const empty = real === "day" ? "tn_dayDots" : "tn_none";
  const summary = state.daylight === "stars" ? "tn_shown" : "tn_summary";
  $("#tn-summary").textContent = visible.length === 0 ? say(empty, { twilight, place: where }) : say(summary, { twilight, place: where, n: visible.length, name: nameOf(visible[0]!) });
  $("#tn-summary").dataset["twilight"] = real;
  // Keep the meteor layer attached while the clock redraws the stars.
  const chart = $("#tn-chart");
  const image = drawChart(sky, visible, where, dimmed);
  if (chart.firstElementChild === null) chart.append(image);
  else chart.firstElementChild.replaceWith(image);
  showers({
    observer,
    when: drawn,
    limit,
    view: {
      width: SIZE,
      height: SIZE,
      project: (dir) => {
        const { altitude, azimuth } = altitudeAzimuth(dir);
        return at(altitude, azimuth);
      },
      directionAt: (x, y) => direction({
        altitude: 90 - (90 * Math.hypot(x - MIDDLE, y - MIDDLE)) / RADIUS,
        azimuth: (Math.atan2(MIDDLE - x, MIDDLE - y) * 180) / Math.PI,
      }),
    },
  });
  // by day nothing can be seen: a heading over an empty table says nothing the summary has not
  $(".tn-list-box").hidden = visible.length === 0;
  $("#tn-rows").replaceChildren(...visible.slice(0, 12).map((one) => {
    const row = document.createElement("tr");
    row.dataset["hr"] = String(one.star.hr);
    for (const [text, className] of [[nameOf(one), ""], [`${Math.round(one.altitude)}°`, "tn-num"], [compass(one.azimuth), ""], [one.ease === "easy" ? say("tn_easy") : say("tn_adapt"), ""]] as const) {
      const cell = document.createElement("td");
      cell.textContent = text;
      if (className !== "") cell.className = className;
      row.append(cell);
    }
    return row;
  }));
}

function choose(change: Partial<State>): void {
  Object.assign(state, change);
  countrySelect.value = state.country;
  address.set("country", state.country === "" ? null : state.country);
  address.set("region", state.region === "" ? null : state.region);
  address.set("t", state.t === null ? null : new Date(state.t).toISOString().slice(0, 16) + "Z");
  address.set("limit", state.limit === "rural" ? null : state.limit);
  address.set("daylight", state.daylight === "exact" ? null : state.daylight);
  address.set("below", state.below ? "1" : null);
  void (change.country !== undefined ? loadRegions() : Promise.resolve()).then(render);
}

const play = attachSkyPlay({
  address,
  time: () => state.t,
  show: (ms) => {
    state.t = ms;
    void render();
  },
  settle: () => address.set("t", state.t === null ? null : new Date(state.t).toISOString().slice(0, 16) + "Z"),
  label: () => say("play_back"),
  lang,
});

countrySelect.addEventListener("change", () => choose({ country: countrySelect.value, region: "", here: null }));
regionSelect.addEventListener("change", () => choose({ region: regionSelect.value, here: null }));
$("#below").addEventListener("click", () => choose({ below: !state.below }));
$("#now").addEventListener("click", () => {
  play.stopped();
  choose({ t: null });
});
$<HTMLInputElement>("#moment").addEventListener("change", (event) => {
  const value = Date.parse((event.target as HTMLInputElement).value);
  if (Number.isFinite(value)) {
    choose({ t: value });
    play.chose(value);
  }
});
$("#here").addEventListener("click", () => {
  $("#where-note").textContent = say("tn_hereNote");
  navigator.geolocation?.getCurrentPosition(
    (p) => choose({ here: { lat: p.coords.latitude, lon: p.coords.longitude }, country: "", region: "" }),
    () => {
      $("#where-note").textContent = say("tn_hereFail");
    },
    { maximumAge: 60_000, timeout: 10_000 },
  );
});
document.addEventListener("hoshi-language", () => {
  fillCountries();
  void loadRegions().then(render);
});
// With "now" showing, bring it up to date when the reader comes back to the tab: nothing runs on a timer, and the sky turns only a degree in four minutes.
document.addEventListener("visibilitychange", () => {
  if (state.t === null && !document.hidden) void render();
});
fillCountries();
void loadRegions().then(render);
