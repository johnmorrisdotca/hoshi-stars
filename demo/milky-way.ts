import { WORDS } from "../scripts/page-words.ts";
import type { Observer } from "../src/sky.ts";
import { clock, noon, planNight, type Sky, skyAt, zoneOffset } from "./milky-night.ts";
import { flatSky, lights } from "./milky-picture.ts";
import { milkyScene } from "./milky-scene.ts";
import { pageRenderer } from "./page-renderer.ts";

const places: Record<string, [number, number, string]> = {
  tokyo: [35.68, 139.69, "Asia/Tokyo"],
  vancouver: [49.28, -123.12, "America/Vancouver"],
  sydney: [-33.87, 151.21, "Australia/Sydney"],
  capetown: [-33.92, 18.42, "Africa/Johannesburg"],
  reykjavik: [64.15, -21.94, "Atlantic/Reykjavik"],
};
const words = () => WORDS[document.documentElement.lang === "ja" ? "ja" : "en"];
const $ = <T extends Element = HTMLElement>(id: string) => document.querySelector<T>(`#mw-${id}`)!;
const place = $<HTMLSelectElement>("place");
const date = $<HTMLInputElement>("date");
const latitude = $<HTMLInputElement>("lat");
const longitude = $<HTMLInputElement>("lon");
const offset = $<HTMLInputElement>("offset");
const slider = $<HTMLInputElement>("minute");
const stage = $("view");
const flat = $<SVGElement>("flat");
const stars = $<SVGElement>("lights");
const best = $<HTMLButtonElement>("best");
const renderer = pageRenderer();
let observer: Observer;
let start: number;
let plan: ReturnType<typeof planNight>;
let sky: Sky;
let fallback = false;
const view = renderer.view(stage, milkyScene(() => sky), { still: null });

function bearing(degrees: number): string {
  const compass = words().tn_compass.split(",");
  return `${compass[Math.round(degrees / 45) % 8]} ${Math.round(degrees) % 360}°`;
}

function describe(): void {
  if ($("plan").hidden || !Number.isFinite(offset.valueAsNumber)) return;
  const text = words();
  const time = new Date(start + (slider.valueAsNumber + 60 * offset.valueAsNumber) * 60_000);
  const label = `${time.toISOString().split("T")[0]} ${clock(720 + slider.valueAsNumber)}`;
  $("clock").textContent = label;
  slider.setAttribute("aria-valuetext", label);
  const { centre, moon, lit, sun, heading } = sky;
  const altitude = (height: number) => `${height.toFixed(1)}°`;
  $("core").textContent = `${bearing(centre.azimuth)} · ${altitude(centre.altitude)}`;
  const moonPosition = moon.altitude > 0 ? `${bearing(moon.azimuth)} · ${altitude(moon.altitude)}` : text.mw_below;
  $("moon-now").textContent = `${text.mw_lit.replace("{n}", String(Math.round(lit * 100)))} · ${moonPosition}`;
  $("sun").textContent = altitude(sun);
  document.querySelector(".mw-compass")!.innerHTML = [-90, -45, 0, 45, 90].map((d) => `<span>${bearing((heading + d + 360) % 360)}</span>`).join("");
  $("note").textContent = plan.visible ? text.mw_choice : !plan.up.length ? text.mw_noCore : !plan.dark.length ? text.mw_noDark : text.mw_noOverlap;
}

function show(): void {
  sky = skyAt(observer, start, slider.valueAsNumber);
  describe();
  stars.innerHTML = lights(sky);
  if (fallback) flat.innerHTML = flatSky(sky);
  else view.invalidate();
  document.querySelectorAll<HTMLElement>(".mw-track").forEach((track) => {
    track.style.setProperty("--cursor", `${slider.valueAsNumber / 14.4}%`);
  });
}

function chooseBest(): void {
  slider.value = String(plan.best);
  show();
}

function update(): void {
  const zone = places[place.value]?.[2];
  const hours = zone ? zoneOffset(zone, date.value) : undefined;
  if (hours !== undefined) offset.value = String(hours);
  const time = noon(date.value, offset.valueAsNumber);
  const invalid = time === undefined || [date, latitude, longitude, offset].some((field) => !field.validity.valid);
  $("error").hidden = !invalid;
  $("plan").hidden = invalid;
  if (time === undefined || invalid) return;
  observer = { latitude: latitude.valueAsNumber, longitude: longitude.valueAsNumber };
  start = time;
  plan = planNight(observer, start);
  for (const key of ["up", "dark", "moon"] as const) {
    const spans = plan[key];
    $(key).innerHTML = spans.map((s) => `<i style="left:${s.start / 14.4}%;width:${(s.end - s.start) / 14.4}%"></i>`).join("");
    $(`${key}-times`).textContent = spans.map((s) => `${clock(720 + s.start)}–${clock(720 + s.end)}`).join(", ") || "—";
  }
  best.hidden = !plan.visible;
  chooseBest();
}

function pick(): void {
  const preset = places[place.value];
  if (preset) [latitude.value, longitude.value] = preset.map(String);
  update();
}

place.addEventListener("change", pick);
date.addEventListener("change", update);
for (const field of [latitude, longitude, offset]) {
  field.addEventListener("change", () => {
    place.value = "own";
    update();
  });
}
slider.addEventListener("input", show);
best.addEventListener("click", chooseBest);
document.addEventListener("hoshi-language", describe);
pick();
void view.focus().then((live) => {
  if (!live) {
    view.dispose();
    fallback = true;
    flat.innerHTML = flatSky(sky);
  }
  stage.dataset.live = String(live);
});
window.addEventListener("pagehide", (event) => {
  if (!event.persisted) renderer.dispose();
});
