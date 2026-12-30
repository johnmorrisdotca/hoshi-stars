import { skyLook } from "../src/sky-looks.ts";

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
  const sun = document.querySelector<HTMLInputElement>("#sun-altitude");
  const on = () => twilight.getAttribute("aria-pressed") === "true";
  const look = () => skyLook(site.valueAsNumber, on() ? sun?.valueAsNumber : undefined);
  function readout(): void {
    const n = site.valueAsNumber;
    const place = n === 1 ? say("skyDark") : n === 9 ? say("skyCity") : "";
    const mag = say("skyLimit").replace("{mag}", String(skyLook(n).limit));
    reading.value = n === 0 ? say("olOff") : [n, place, mag].filter(Boolean).join(" · ");
    site.setAttribute("aria-valuetext", reading.value);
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
  twilight.addEventListener("click", () => {
    twilight.setAttribute("aria-pressed", String(!on()));
    update();
  });
  site.addEventListener("input", update);
  sun?.addEventListener("input", update);
  document.addEventListener("hoshi-language", readout);
  readout();
  return { look, on, site };
}
