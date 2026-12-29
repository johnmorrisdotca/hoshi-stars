// The paths are sketches. A stage's example is a real object, not a measurement of the evolving star.
import { blackBodyColour } from "../src/colour.ts";
import { starPortrait } from "../src/portrait.ts";
import { starProfile } from "../src/profile.ts";
import { starByHr } from "../src/stars.ts";
import { SUN } from "./hr-points.ts";

export interface Stage {
  key: string;
  hr?: number[];
  object?: string;
  // Surface temperature in kelvin and radius in Suns. For the planetary nebula these describe its hot core.
  surface?: { kelvin: number; radius: number; bv: number; magnitude: number };
  // Core and radiative zone as fractions of the radius, for the cutaway.
  layers?: [number, number];
}

export const AVERAGE: Stage[] = [
  { key: "nebula", object: "D:M42" },
  { key: "ttauri", object: "N:gctp-961.01", surface: { kelvin: 4200, radius: 3, bv: 1.2, magnitude: 4.3 }, layers: [0, 0] },
  { key: "main", hr: [5459, 0], surface: { kelvin: 5772, radius: 1, bv: 0.65, magnitude: 4.83 }, layers: [0.24, 0.71] },
  { key: "subgiant", hr: [544], surface: { kelvin: 5100, radius: 2.6, bv: 0.86, magnitude: 3.4 }, layers: [0.13, 0.55] },
  { key: "giant", hr: [1457], surface: { kelvin: 3900, radius: 44, bv: 1.54, magnitude: -0.7 }, layers: [0.05, 0.24] },
  { key: "planetary", object: "D:M57", surface: { kelvin: 30_000, radius: 0.9, bv: -0.3, magnitude: 0.7 } },
  { key: "dwarf", object: "N:sirius-b", surface: { kelvin: 25_000, radius: 0.012, bv: -0.1, magnitude: 8.6 } },
];
export const MASSIVE: Stage[] = [
  { key: "hot", hr: [1641], surface: { kelvin: 25_000, radius: 7, bv: -0.25, magnitude: -3.8 }, layers: [0.32, 1] },
  { key: "supergiant", hr: [2061], surface: { kelvin: 3700, radius: 550, bv: 1.85, magnitude: -5.6 }, layers: [0.08, 0.28] },
  { key: "supernova", object: "D:M1" },
  { key: "neutron", object: "D:M1" },
  { key: "hole", object: "B:cygnus-x-1" },
];

export function trackPoint(stage: Stage, axes: "physical" | "colour"): { x: number; y: number } | undefined {
  if (stage.surface === undefined) return undefined;
  if (axes === "colour") return { x: stage.surface.bv, y: stage.surface.magnitude };
  const { kelvin, radius } = stage.surface;
  return { x: Math.log10(kelvin), y: Math.log10(radius ** 2 * (kelvin / 5772) ** 4) };
}

export function pathFor(path: string): Stage[] {
  if (path === "average") return AVERAGE;
  return [...MASSIVE.slice(0, 3), MASSIVE[path === "hole" ? 4 : 3]!];
}

// Keep the smallest core visible and the supergiant inside the frame.
export function surfaceScale(radius: number): number {
  return Math.max(0.05, 0.32 + 0.24 * Math.log10(radius));
}

export const planetaryShell = '<ellipse cx="50" cy="50" rx="38" ry="31" stroke="#e56b54" stroke-width="10" fill="none"/><ellipse cx="50" cy="50" rx="30" ry="23" stroke="#4cd8ce" stroke-width="9" fill="none"/>';

const art: Record<string, string> = {
  nebula: '<path d="M5 62 Q22 3 52 28 T95 23 Q82 90 55 68 T5 62" fill="#c65d88"/><path d="M9 74 Q29 17 45 47 T90 36 Q77 98 48 73 T9 74" fill="#48b7c5"/><circle cx="45" cy="47" r="6" fill="#fff7dd"/>',
  supernova: '<path d="M50 2 L58 31 86 11 70 39 98 44 69 55 90 82 61 68 51 98 42 69 12 90 31 59 2 50 30 42 9 17 40 32Z" fill="#ff954d"/><circle cx="50" cy="50" r="19" fill="#fffada"/>',
  neutron: '<path d="M10 7 L46 54 90 93 54 46Z" fill="#83d9fc"/><ellipse cx="50" cy="50" rx="35" ry="10" stroke="#96adff" fill="none"/><circle cx="50" cy="50" r="10" fill="#eef8ff"/>',
  hole: '<g transform="rotate(-20 50 50)"><ellipse cx="50" cy="50" rx="43" ry="14" fill="#f88b39"/><circle cx="50" cy="50" r="23" fill="#020309" stroke="#ffd76b" stroke-width="3"/><path d="M9 50 Q50 80 91 50" fill="none" stroke="#fff1aa" stroke-width="4"/></g>',
};

export function stageArt(stage: Stage): string {
  if (art[stage.key]) return art[stage.key]!;
  if (stage.surface && !stage.layers) {
    const { radius, kelvin } = stage.surface;
    const shell = stage.key === "planetary" ? planetaryShell : "";
    return `${shell}<circle cx="50" cy="50" r="${44 * surfaceScale(radius)}" fill="${blackBodyColour(kelvin)}"/>`;
  }
  const profile = starProfile(stage.hr ? starByHr(stage.hr[0]!)! : SUN);
  const { kelvin } = stage.surface!;
  const portrait = starPortrait({
    ...profile,
    temperature: { value: kelvin, error: 0, range: [kelvin, kelvin], basis: "spectral type" },
    colour: blackBodyColour(kelvin),
  }, { background: "none", captions: false });
  const image = portrait ? `<image href="data:image/svg+xml,${encodeURIComponent(portrait)}" width="100" height="100"/>` : "";
  if (stage.key !== "giant") return image;
  // The portrait's disc spans 68 units. The adjacent Sun uses exactly the same scale.
  return `${image}<circle cx="90" cy="50" r="${34 / stage.surface!.radius}" fill="#fff4e0"/>`;
}
