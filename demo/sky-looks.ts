import type { View } from "../src/chart/types.ts";
import { fromScreen } from "../src/chart/view-math.ts";
import { localFrame } from "../src/my-sky/frame.ts";
import { sunPlace } from "../src/my-sky/sun.ts";
import { eclipticPole, ridgeHeight, skyLook, zodiacalGlow } from "../src/sky-looks.ts";
import { SAMPLE_BODIES_MOMENT } from "./bodies-sample.ts";

/**
 * Shade the chart's sample sky in the current projection. The glow goes
 * behind the stars and the silhouette in front of them. Return the ridge
 * test for this frame so picking uses the same sky as the drawing.
 *
 * @example
 * ```ts no-run
 * shadeSample(svg, view, 800, 600, 1, true);
 * ```
 */
export function shadeSample(svg: SVGSVGElement, view: View, width: number, height: number, light: number, horizon: boolean): ((x: number, y: number) => boolean) | undefined {
  if (!horizon && light === 0) return;
  const ms = Date.parse(SAMPLE_BODIES_MOMENT);
  const frame = localFrame({ latitude: 0, longitude: 0 }, ms);
  const sun = sunPlace(ms);
  const direction = frame.fromDate(sun.rightAscension, sun.declination, { east: 0, north: 0, up: 0 });
  const glow = zodiacalGlow(direction, eclipticPole(frame, ms));
  const canvas = document.createElement("canvas");
  const cell = Math.max(4, Math.ceil(Math.max(width, height) / 512));
  canvas.width = Math.ceil(width / cell);
  canvas.height = Math.ceil(height / cell);
  const ctx = canvas.getContext("2d")!;
  const sky = ctx.createImageData(canvas.width, canvas.height);
  const ground = ctx.createImageData(canvas.width, canvas.height);
  const ray = { east: 0, north: 0, up: 0 };
  function directionAt(x: number, y: number) {
    const point = fromScreen(view, width, height, x, y);
    return point === undefined ? undefined : frame.fromJ2000(point.rightAscension, point.declination, ray);
  }
  const below = (east: number, north: number, up: number) => up < Math.sin(ridgeHeight(Math.atan2(east, north) * 180 / Math.PI) * Math.PI / 180);
  for (let row = 0; row < canvas.height; row++) {
    for (let col = 0; col < canvas.width; col++) {
      const at = directionAt((col + 0.5) * width / canvas.width, (row + 0.5) * height / canvas.height);
      if (at === undefined) continue;
      const { east, north, up } = at;
      const i = (row * canvas.width + col) * 4;
      if (horizon && below(east, north, up)) {
        ground.data[i] = 3;
        ground.data[i + 1] = 5;
        ground.data[i + 2] = 9;
        ground.data[i + 3] = 255;
      } else if (light > 0) {
        sky.data[i] = 255;
        sky.data[i + 1] = 225;
        sky.data[i + 2] = 170;
        sky.data[i + 3] = glow(east, north, up) * light * 84;
      }
    }
  }
  const layer = (name: string, pixels: ImageData): string => {
    ctx.putImageData(pixels, 0, 0);
    return `<image data-layer="${name}" pointer-events="none" width="${width}" height="${height}" preserveAspectRatio="none" href="${canvas.toDataURL()}"/>`;
  };
  if (light > 0) svg.querySelector("rect")!.insertAdjacentHTML("afterend", layer("zodiacal", sky));
  if (!horizon) return;
  svg.insertAdjacentHTML("beforeend", layer("horizon", ground));
  return (x, y) => {
    const at = directionAt(x, y);
    return at !== undefined && below(at.east, at.north, at.up);
  };
}

/** The controls stay on this page, outside the chart and place settings.
 *
 * @example
 * ```ts
 * const controls = skyControls(say, schedule);
 * console.log(controls.look().limit);
 * ```
 */
export function skyControls(say: (key: string) => string, changed: () => void) {
  const site = document.querySelector<HTMLInputElement>("#bortle")!;
  const reading = document.querySelector<HTMLOutputElement>("#bortle-out")!;
  const twilight = document.querySelector<HTMLButtonElement>("#twilight")!;
  const zodiacal = document.querySelector<HTMLButtonElement>("#zodiacal")!;
  const horizon = document.querySelector<HTMLButtonElement>("#horizon")!;
  const milky = document.querySelector<HTMLInputElement>("#milky-strength")!;
  const sample = document.getElementById("sky-sample");
  const sun = document.querySelector<HTMLInputElement>("#sun-altitude");
  const on = () => twilight.getAttribute("aria-pressed") === "true";
  const dust = () => zodiacal.getAttribute("aria-pressed") === "true";
  const ridge = () => horizon.getAttribute("aria-pressed") === "true";
  let adjusted = false;
  const look = () => skyLook(site.valueAsNumber, on() ? sun?.valueAsNumber : undefined);
  function readout(): void {
    const n = site.valueAsNumber;
    const place = n === 1 ? say("skyDark") : n === 9 ? say("skyCity") : "";
    const mag = say("skyLimit").replace("{mag}", String(skyLook(n).limit));
    reading.value = n === 0 ? say("olOff") : [n, place, mag].filter(Boolean).join(" · ");
    site.setAttribute("aria-valuetext", reading.value);
    if (sample !== null) sample.hidden = !dust() && !ridge();
    if (sun === null && !adjusted) milky.value = n === 0 ? "0" : "100";
    document.getElementById("milky-out")!.textContent = `${milky.value}%`;
    milky.setAttribute("aria-valuetext", `${milky.value}%`);
    if (sun !== null) {
      document.getElementById("sun-row")!.hidden = !on();
      document.getElementById("sun-out")!.textContent = `${sun.value}°`;
      sun.setAttribute("aria-valuetext", `${sun.value}°`);
    }
  }
  function update(): void {
    readout();
    changed();
  }
  for (const button of [twilight, zodiacal, horizon]) {
    button.addEventListener("click", () => {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
      update();
    });
  }
  milky.addEventListener("input", () => {
    adjusted = true;
    update();
  });
  site.addEventListener("input", update);
  sun?.addEventListener("input", update);
  document.addEventListener("hoshi-language", readout);
  readout();
  return { look, on, site, dust, ridge, milky };
}
