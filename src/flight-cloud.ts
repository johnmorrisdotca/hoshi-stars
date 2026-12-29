import type { FlightDeep } from "./flight-deep.ts";
import type { FlightPoint } from "./flight.ts";

export const SAMPLES = 1200;
export interface Cloud {
  item: FlightDeep;
  centre: FlightPoint;
  distance: number;
  magnitude: number;
  samples: Float32Array;
}

// A fixed seed keeps the same stars and wisps in place as the camera moves.
export function cloud(item: FlightDeep): Cloud {
  let seed = Number(item.object.id.slice(1));
  const random = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const samples = new Float32Array(SAMPLES * 4);
  const { form, major, minor, normal, radius } = item;
  for (let i = 0; i < SAMPLES; i += 1) {
    const u = random();
    let r = Math.sqrt(u);
    let a = random() * 2 * Math.PI;
    let z = (random() - 0.5) * 0.08;
    let light = 0.45 + 0.55 * random();
    if (form === "globular" || form === "open" || form === "elliptical") {
      r = u ** (form === "open" ? 1 / 3 : 1.6);
      z = r * (random() * 2 - 1);
      r = Math.sqrt(r * r - z * z);
      if (form === "elliptical") z *= 0.55;
    } else if (form === "cloud" || form === "shell") {
      r = form === "shell" ? 0.65 + 0.24 * u : r * (0.72 + 0.2 * Math.sin(3 * a) + 0.08 * Math.cos(5 * a));
      z = (random() - 0.5) * 0.6;
      light *= 0.35;
    } else if (u < (form === "lenticular" ? 0.48 : 0.22)) {
      r = u * 1.3;
      z *= 4;
      light = 1;
    } else if (form === "spiral" || form === "barred") {
      a = (i % 2) * Math.PI + r * 5 + (random() - 0.5) * 0.8;
      if (form === "barred" && r < 0.55) a = (i % 2) * Math.PI + (random() - 0.5) * 0.3;
    }
    const x = r * Math.cos(a);
    const y = r * Math.sin(a);
    samples[i * 4] = radius * (x * major.x + y * minor.x + z * normal.x);
    samples[i * 4 + 1] = radius * (x * major.y + y * minor.y + z * normal.y);
    samples[i * 4 + 2] = radius * (x * major.z + y * minor.z + z * normal.z);
    samples[i * 4 + 3] = light;
  }
  return { item, samples, centre: item.place.position, distance: 0, magnitude: 0 };
}

export function placeCloud(cloud: Cloud, eye: FlightPoint): void {
  const { position } = cloud.item.place;
  const centre = { x: position.x - eye.x, y: position.y - eye.y, z: position.z - eye.z };
  cloud.centre = centre;
  cloud.distance = Math.hypot(centre.x, centre.y, centre.z);
  cloud.magnitude = (cloud.item.object.magnitude ?? Infinity) + 5 * Math.log10(cloud.distance / Math.hypot(position.x, position.y, position.z));
}
