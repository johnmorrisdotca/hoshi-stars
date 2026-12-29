import { messier, type DeepSkyObject } from "./deep-sky.ts";
import { deepSkyShape } from "./deep-sky-shape.ts";
import { flightPlace, flightPlaceById, type FlightPlace } from "./flight-places.ts";
import { flightPoint, type FlightPoint } from "./flight.ts";

// The saved distance query includes clusters and nebulae. Keep these stops local to the view so the galaxy table and its addresses keep their meaning.
const parsecs: Partial<Record<number, number>> = {
  1: 1930, 2: 12000, 3: 10000, 4: 2000, 5: 8000, 6: 400, 7: 300, 8: 4100 / 3.261563777, 9: 25800 / 3.261563777,
  10: 4000, 11: 1877, 12: 5000, 13: 8000, 14: 30300 / 3.261563777, 15: 33300 / 3.261563777,
  16: 1719, 17: 1814, 18: 1296, 19: 28700 / 3.261563777, 20: 1260, 21: 1205, 22: 3000,
  23: 628, 25: 620, 26: 1582, 27: 376.2935, 28: 6000, 29: 1148, 30: 7000, 34: 499,
  35: 1185.769, 36: 1318, 37: 1383, 38: 1066, 39: 311, 41: 693, 42: 500, 43: 1600 / 3.261563777, 44: 187,
  46: 1713.957, 47: 542.001, 48: 769, 50: 881, 52: 3580.964, 53: 58400 / 3.261563777,
  54: 30000, 55: 5000, 56: 10000, 57: 786.968, 62: 7000, 67: 986.279, 68: 10000,
  69: 28700 / 3.261563777, 70: 9000, 71: 4000, 72: 55500 / 3.261563777, 75: 21000,
  76: 746, 78: 1600 / 3.261563777, 79: 13000, 80: 10000, 92: 8000, 93: 1037, 97: 879.4301, 103: 2194, 107: 6000,
};

// P31 classes in the saved Messier records. A galaxy without a more specific class gets a plain disc.
const spiral = new Set([31, 58, 61, 63, 64, 65, 66, 83, 88, 90, 91, 94, 96, 98, 100, 106]);
const barred = new Set([77, 95, 109]);
const elliptical = new Set([32, 49, 59, 60, 84, 86, 87, 89, 105, 110]);
const lenticular = new Set([85, 102]);

export interface FlightDeep {
  object: DeepSkyObject;
  place: FlightPlace;
  radius: number;
  major: FlightPoint;
  minor: FlightPoint;
  normal: FlightPoint;
  form: "spiral" | "barred" | "elliptical" | "lenticular" | "disc" | "open" | "globular" | "cloud" | "shell";
  local: boolean;
}

function model(object: DeepSkyObject): FlightDeep | undefined {
  const n = Number(object.id.slice(1));
  const known = n === 45 ? flightPlaceById(object.id) : object.type === "galaxy" ? flightPlace(object) : undefined;
  const distance = parsecs[n];
  const shape = deepSkyShape(object);
  const diameter = shape.majorArcmin;
  if (diameter === undefined || (known === undefined && distance === undefined)) return undefined;
  const lightYears = known?.lightYears ?? distance! * 3.261563777;
  const place: FlightPlace = known ?? {
    id: object.id, name: object.name, kind: "deep-sky", lightYears, lightYearsError: undefined,
    certainty: "rough", position: flightPoint(object.rightAscension, object.declination, lightYears),
  };
  const radius = Math.hypot(place.position.x, place.position.y, place.position.z) * Math.tan(diameter * Math.PI / 21600);
  const ra = object.rightAscension * Math.PI / 180;
  const dec = object.declination * Math.PI / 180;
  const angle = (shape.positionAngle ?? 0) * Math.PI / 180;
  const east = { x: -Math.sin(ra), y: Math.cos(ra), z: 0 };
  const north = { x: -Math.cos(ra) * Math.sin(dec), y: -Math.sin(ra) * Math.sin(dec), z: Math.cos(dec) };
  const away = { x: Math.cos(ra) * Math.cos(dec), y: Math.sin(ra) * Math.cos(dec), z: Math.sin(dec) };
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const major = { x: north.x * c + east.x * s, y: north.y * c + east.y * s, z: north.z * c };
  const across = { x: east.x * c - north.x * s, y: east.y * c - north.y * s, z: -north.z * s };
  // The apparent axis ratio gives the cosine of a thin disc's tilt. The nearer edge is a drawing choice.
  const ratio = shape.positionAngle === undefined ? 1 : Math.min(1, (shape.minorArcmin ?? diameter) / diameter);
  const tilt = Math.sqrt(1 - ratio * ratio);
  const minor = { x: across.x * ratio + away.x * tilt, y: across.y * ratio + away.y * tilt, z: across.z * ratio + away.z * tilt };
  const normal = { x: away.x * ratio - across.x * tilt, y: away.y * ratio - across.y * tilt, z: away.z * ratio - across.z * tilt };
  let form: FlightDeep["form"] = "cloud";
  if (object.type === "galaxy") {
    form = spiral.has(n) ? "spiral" : barred.has(n) ? "barred" : elliptical.has(n) ? "elliptical" : lenticular.has(n) ? "lenticular" : "disc";
  } else if (object.type === "globular cluster") form = "globular";
  else if (object.type === "open cluster") form = "open";
  else if (object.type === "planetary nebula") form = "shell";
  return { object, place, radius, major, minor, normal, form, local: known === undefined };
}

export const flightDeep = messier().map(model).filter((item) => item !== undefined);
export function deepStop(id: string): FlightDeep | undefined {
  return flightDeep.find((item) => item.object.id === id);
}
