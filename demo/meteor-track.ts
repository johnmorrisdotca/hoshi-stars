import type { Direction } from "../src/my-sky/frame.ts";
import type { ScreenSpot } from "../src/my-sky/view.ts";
import type { Horizontal } from "../src/sky.ts";

const RAD = Math.PI / 180;

export interface MeteorView {
  width: number;
  height: number;
  project: (direction: Direction) => ScreenSpot | null;
  directionAt: (x: number, y: number) => Direction;
}

export function direction({ altitude, azimuth }: Horizontal): Direction {
  const h = altitude * RAD;
  const a = azimuth * RAD;
  return { east: Math.cos(h) * Math.sin(a), north: Math.cos(h) * Math.cos(a), up: Math.sin(h) };
}

// Continue the great circle through the radiant and the start, away from the radiant.
export function trailEnd(radiant: Direction, start: Direction, degrees: number): Direction | null {
  const dot = radiant.east * start.east + radiant.north * start.north + radiant.up * start.up;
  const sine = Math.sqrt(1 - dot * dot);
  if (!(sine > 0.01) || start.up <= 0) return null;
  const along = Math.sin(degrees * RAD) / sine;
  const forward = Math.cos(degrees * RAD) + dot * along;
  const end = {
    east: forward * start.east - along * radiant.east,
    north: forward * start.north - along * radiant.north,
    up: forward * start.up - along * radiant.up,
  };
  return end.up > 0 ? end : null;
}

export function track(view: MeteorView, radiant: Direction): [ScreenSpot, ScreenSpot] | null {
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const start = { x: view.width * (0.15 + 0.7 * Math.random()), y: view.height * (0.15 + 0.7 * Math.random()) };
    const end = trailEnd(radiant, view.directionAt(start.x, start.y), 20 + 12 * Math.random());
    if (end === null) continue;
    const finish = view.project(end);
    if (finish !== null && finish.x >= 0 && finish.x <= view.width && finish.y >= 0 && finish.y <= view.height) {
      return [start, finish];
    }
  }
  return null;
}
