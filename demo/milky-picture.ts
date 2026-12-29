import { milkyWayBands } from "../src/milky-way.ts";
import { skyColours } from "../src/my-sky/background.ts";
import { altitudeAzimuth } from "../src/my-sky/frame.ts";
import type { SkyPoint } from "../src/sky.ts";
import { starColour, stars } from "../src/stars.ts";
import { inView, type Sky } from "./milky-night.ts";

const field = stars().map((star) => ({ star, colour: starColour(star) }));
function projection(sky: Sky) {
  const direction = { east: 0, north: 0, up: 0 };
  return (point: SkyPoint) => inView(sky.heading, altitudeAzimuth(sky.frame.fromJ2000(point.rightAscension, point.declination, direction)));
}
const xy = (p: { x: number; y: number }) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;

export function lights(sky: Sky): string {
  const exposure = Math.max(0, Math.min(1, (-sky.sun - 4) / 14));
  const dots: string[] = [];
  if (exposure > 0) {
    const project = projection(sky);
    for (const { star, colour } of field) {
      const { x, y } = project(star);
      if (x < 0 || x > 180 || y > 90) continue;
      const r = 0.085 + 0.32 * 10 ** (-0.16 * star.magnitude);
      const opacity = Math.min(1, 1.45 - star.magnitude * 0.17) * Math.min(1, (90 - y) / 8);
      const centre = `cx="${x.toFixed(2)}" cy="${y.toFixed(2)}"`;
      if (star.magnitude < 2.5) dots.push(`<circle ${centre} r="${(r * 4).toFixed(2)}" fill="url(#star-glow)" />`);
      dots.push(`<circle ${centre} r="${r.toFixed(2)}" fill="${colour}" opacity="${opacity.toFixed(2)}" />`);
    }
  }
  const moon = inView(sky.heading, sky.moon);
  const halo = sky.glare > 0 ? `<circle cx="${moon.x}" cy="${moon.y}" r="42" fill="url(#moon-glow)" opacity="${sky.glare}" />` : "";
  return `<defs>
    <radialGradient id="star-glow"><stop stop-color="#fff" stop-opacity=".68"/><stop offset="1" stop-color="#c5dcff" stop-opacity="0"/></radialGradient>
    <radialGradient id="moon-glow"><stop stop-color="#fff"/><stop offset=".06" stop-color="#fff8dc" stop-opacity=".72"/><stop offset=".3" stop-color="#c2dfff" stop-opacity=".32"/><stop offset="1" stop-color="#9ecaff" stop-opacity="0"/></radialGradient>
  </defs>
  <g opacity="${exposure * (1 - 0.5 * sky.glare)}">${dots.join("")}</g>${halo}`;
}

let bands: ReturnType<typeof milkyWayBands> | undefined;

export function flatSky(sky: Sky): string {
  const { zenith, horizon } = skyColours(sky.sun);
  const paths: string[] = [];
  if (sky.exposure > 0) {
    const project = projection(sky);
    bands ??= milkyWayBands([0.06, 0.15, 0.3, 0.45, 0.6, 0.78]);
    for (const { level, strips } of bands) {
      const parts: string[] = [];
      for (const { upper, lower } of strips) {
        let a = project(upper[0]!);
        let b = project(lower[0]!);
        for (let i = 1; i < upper.length; i++) {
          const c = project(upper[i]!);
          const d = project(lower[i]!);
          const xs = [a.x, b.x, c.x, d.x];
          if (Math.max(...xs) >= 0 && Math.min(...xs) <= 180 && Math.max(...xs) - Math.min(...xs) < 180) {
            parts.push(`M${xy(a)}L${xy(b)}L${xy(d)}L${xy(c)}Z`);
          }
          a = c;
          b = d;
        }
      }
      const colour = level < 0.3 ? "#96b3ff" : level < 0.6 ? "#dcdcff" : "#fff1cd";
      paths.push(`<path d="${parts.join("")}" fill="${colour}" opacity="${0.1 + level * 0.56}" />`);
    }
  }
  return `<defs>
    <linearGradient id="sky-colour" x2="0" y2="1"><stop stop-color="rgb(${zenith})"/><stop offset="1" stop-color="rgb(${horizon})"/></linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="1.3"/></filter>
  </defs>
  <rect width="180" height="90" fill="url(#sky-colour)" />
  <rect width="180" height="90" fill="#7eaaff" opacity="${sky.glare * 0.18}" />
  <g opacity="${sky.exposure * (1 - 0.78 * sky.glare)}">
    <g filter="url(#soft)" opacity=".45">${paths.join("")}</g>${paths.join("")}
  </g>`;
}
