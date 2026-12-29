import { WORDS } from "../scripts/page-words.ts";
import { figures } from "../src/lines.ts";
import { skyColours } from "../src/my-sky/background.ts";
import { planetPlaces } from "../src/my-sky/planets.ts";
import { mySkyWords } from "../src/my-sky/words.ts";
import { horizontal, type Horizontal, localSiderealTime } from "../src/sky.ts";
import { starColour } from "../src/stars.ts";
import { nightOf, SKY_LIMITS, sunPosition, visibleStars } from "../src/tonight.ts";

const lang = document.documentElement.lang === "ja" ? "ja" : "en";
const ja = lang === "ja";
const words = WORDS[lang];
const names = mySkyWords(lang);
const pairs = {
  australia: [
    { name: ja ? "シドニー" : "Sydney", latitude: -33.87, longitude: 151.21, timeZone: "Australia/Sydney" },
    { name: ja ? "パース" : "Perth", latitude: -31.95, longitude: 115.86, timeZone: "Australia/Perth" },
  ],
  america: [
    { name: ja ? "ニューヨーク" : "New York", latitude: 40.71, longitude: -74.01, timeZone: "America/New_York" },
    { name: ja ? "ワシントンD.C." : "Washington, DC", latitude: 38.91, longitude: -77.04, timeZone: "America/New_York" },
  ],
} as const;
type City = (typeof pairs)[keyof typeof pairs][number];

const panel = document.createElement("div");
panel.id = "sky-comparison";
panel.innerHTML = `
  <style>
    #sky-comparison { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; margin: 1rem 0; }
    #sky-comparison .controls, #sky-comparison .charts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem; }
    #sky-comparison label { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: .25rem; }
    #sky-comparison select, #sky-comparison input { width: 100%; min-width: 0; min-height: 44px; margin: 0; font: inherit; }
    #sky-comparison select { color: var(--ink); background: var(--control); border: 1px solid var(--control-line); border-radius: var(--control-radius); }
    #sky-comparison figure { margin: 0; min-width: 0; text-align: center; overflow-wrap: anywhere; }
    #sky-comparison canvas { display: block; width: 100%; height: auto; margin: .5rem auto; }
    #sky-comparison figcaption { font-size: .9rem; }
    #sky-comparison output { text-align: center; }
    @media (max-width: 540px) { #sky-comparison .controls { grid-template-columns: minmax(0, 1fr); } }
  </style>
  <div class="controls">
    <label>${ja ? "街" : "Cities"}
      <select id="cities">
        <option value="australia">${pairs.australia[0].name} / ${pairs.australia[1].name}</option>
        <option value="america">${pairs.america[0].name} / ${pairs.america[1].name}</option>
      </select>
    </label>
    <label>${ja ? "時刻の合わせ方" : "Compare"}
      <select id="comparison">
        <option value="local">${ja ? "同じ現地時刻" : "Same local time"}</option>
        <option value="moment">${ja ? "同じ瞬間" : "Same moment"}</option>
      </select>
    </label>
    <label><span>${ja ? "左の街の日付" : "Date on the left"} <b id="date-value"></b></span>
      <input id="date" type="range" min="0" max="364" value="181">
    </label>
    <label><span>${ja ? "左の街の時刻" : "Time on the left"} <b id="time-value"></b></span>
      <input id="hour" type="range" min="6" max="23" value="22">
    </label>
    <label>${ja ? "空の明るさ" : "Sky brightness"}
      <select id="brightness">
        <option value="city">${words.tn_city} · 4</option>
        <option value="suburb">${words.tn_suburb} · 5</option>
        <option value="rural" selected>${words.tn_rural} · 6</option>
        <option value="dark">${words.tn_dark_site} · 6.5</option>
      </select>
    </label>
  </div>
  <output id="turn"></output>
  <div class="charts">
    ${[0, 1].map(() => `
      <figure>
        <strong></strong>
        <div class="clock"></div>
        <canvas width="480" height="480" role="img"></canvas>
        <figcaption></figcaption>
      </figure>`).join("")}
  </div>`;
document.querySelector("#content h2")!.after(panel);

const cities = panel.querySelector<HTMLSelectElement>("#cities")!;
const comparison = panel.querySelector<HTMLSelectElement>("#comparison")!;
const date = panel.querySelector<HTMLInputElement>("#date")!;
const hour = panel.querySelector<HTMLInputElement>("#hour")!;
const brightness = panel.querySelector<HTMLSelectElement>("#brightness")!;
const charts = panel.querySelectorAll("figure");
const segments = figures().flatMap((figure) => figure.segments);

function clockTime(city: City, day: number, time: string): number {
  // A night starts at noon. For a morning, ask for the night that began the day before.
  const noon = Date.UTC(2026, 0, day + (time < "12:00" ? 0 : 1), 12);
  return nightOf(city, noon, { at: time, timeZone: city.timeZone }).when;
}

function draw(chart: HTMLElement, city: City, when: number): void {
  const clock = new Intl.DateTimeFormat(lang, {
    timeZone: city.timeZone, year: "numeric", month: "short", day: "numeric",
    hourCycle: "h23", hour: "2-digit", minute: "2-digit", timeZoneName: "shortOffset",
  }).format(when);
  chart.querySelector("strong")!.textContent = city.name;
  chart.querySelector(".clock")!.textContent = clock;
  const canvas = chart.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const limit = SKY_LIMITS[brightness.value as keyof typeof SKY_LIMITS];
  const sky = visibleStars({ observer: city, when, sky: { limit } });
  const sun = horizontal(sunPosition(when), city, when, { equinox: "date" });
  const planets = planetPlaces(when).map((planet) => ({
    name: names.planet[planet.id], ...horizontal(planet, city, when),
  })).filter((planet) => planet.altitude > 0);
  const light = words[`tn_${sky.twilight}`];
  const count = sky.stars.length;
  const brightest = sky.stars[0];
  const starName = ja ? brightest?.star.nameJa : brightest?.star.name;
  const bodyNames = planets.map((planet) => planet.name).join(ja ? "、" : ", ");
  const summary = ja
    ? `${light} · 太陽の高度 ${sun.altitude.toFixed(1)}° · 星 ${count}個`
    : `${light} · Sun ${sun.altitude.toFixed(1)}° · ${count} stars`;
  const caption = [summary];
  if (brightest && starName) caption.push(`${starName} ${brightest.altitude.toFixed(1)}°`);
  if (bodyNames) caption.push(bodyNames);
  chart.querySelector("figcaption")!.textContent = caption.join(" · ");
  canvas.setAttribute("aria-label", `${city.name} · ${clock} · ${caption.join(" · ")}`);

  const middle = 240;
  const radius = 210;
  function point({ altitude, azimuth }: Horizontal): [number, number] {
    const r = radius * (90 - altitude) / 90;
    const angle = azimuth * Math.PI / 180;
    return [middle - r * Math.sin(angle), middle - r * Math.cos(angle)];
  }
  const colours = skyColours(sun.altitude);
  const gradient = ctx.createRadialGradient(middle, middle, 0, middle, middle, radius);
  gradient.addColorStop(0, `rgb(${colours.zenith.join(",")})`);
  gradient.addColorStop(1, `rgb(${colours.horizon.join(",")})`);
  ctx.clearRect(0, 0, 480, 480);
  ctx.beginPath();
  ctx.arc(middle, middle, radius, 0, 2 * Math.PI);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = "#8296b6";
  ctx.stroke();
  ctx.fillStyle = getComputedStyle(chart).color;
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(names.compass.N, middle, 15);
  ctx.fillText(names.compass.E, 15, middle);
  ctx.fillText(names.compass.S, middle, 465);
  ctx.fillText(names.compass.W, 465, middle);

  const points = new Map(sky.stars.map((star) => [star.star.hr, point(star)]));
  ctx.beginPath();
  for (const [a, b] of segments) {
    const start = points.get(a.hr);
    const end = points.get(b.hr);
    if (start && end) {
      ctx.moveTo(...start);
      ctx.lineTo(...end);
    }
  }
  ctx.strokeStyle = "#7b9ac980";
  ctx.stroke();
  for (const star of sky.stars) {
    ctx.beginPath();
    ctx.arc(...points.get(star.star.hr)!, Math.max(0.8, 4.5 - star.apparentMagnitude * 0.75), 0, 2 * Math.PI);
    ctx.fillStyle = starColour(star.star);
    ctx.fill();
  }
  ctx.font = "bold 17px sans-serif";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#091428";
  const bodies = [...planets];
  if (sky.twilight === "day") bodies.push({ ...sun, altitude: Math.max(0, sun.altitude), name: names.sun });
  for (const body of bodies) {
    const [x, y] = point(body);
    ctx.beginPath();
    ctx.arc(x, y, body.name === names.sun ? 12 : 5, 0, 2 * Math.PI);
    ctx.fillStyle = body.name === names.sun ? "#ffdc70" : "#84f5dc";
    ctx.fill();
    const labelY = y < middle ? y + 24 : y - 24;
    const labelX = Math.max(48, Math.min(432, x));
    ctx.strokeText(body.name, labelX, labelY);
    ctx.fillText(body.name, labelX, labelY);
  }
  ctx.lineWidth = 1;
}

function render(): void {
  const [left, right] = pairs[cities.value as keyof typeof pairs];
  const day = date.valueAsNumber;
  const time = `${hour.value.padStart(2, "0")}:00`;
  const dateText = new Intl.DateTimeFormat(lang, { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" }).format(Date.UTC(2026, 0, day + 1));
  panel.querySelector("#date-value")!.textContent = dateText;
  panel.querySelector("#time-value")!.textContent = time;
  date.setAttribute("aria-valuetext", dateText);
  hour.setAttribute("aria-valuetext", time);
  const first = clockTime(left, day, time);
  const local = clockTime(right, day, time);
  const second = comparison.value === "moment" ? first : local;
  const gap = localSiderealTime(first, left.longitude) - localSiderealTime(second, right.longitude);
  const wrapped = Math.abs(((gap + 540) % 360) - 180);
  const angle = Number(wrapped.toFixed(6)).toFixed(1);
  const shift = Math.abs(localSiderealTime(first, 0) - localSiderealTime(local, 0));
  const turn = Math.min(shift, 360 - shift).toFixed(1);
  panel.querySelector("#turn")!.textContent = ja
    ? `星空の回転の差 ${angle}° · 切り替えると右の空が ${turn}° 回転`
    : `Difference in sky rotation ${angle}° · Switching turns the right sky by ${turn}°`;
  draw(charts[0]!, left, first);
  draw(charts[1]!, right, second);
}

let frame = 0;
panel.addEventListener("input", () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(render);
});
render();
