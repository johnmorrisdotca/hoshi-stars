import { nearbyStarByName } from "../src/nearby.ts";
import { nearStarByName } from "../src/near-stars.ts";

const tauri = nearbyStarByName("T Tauri")!;
const sirius = nearStarByName("Sirius B")!;
const companion = sirius.members.find((member) => member.name === "Sirius B")!;

// The companion has a type but only the system has a position.
export const examples = new Map([
  [`N:${tauri.id}`, { rightAscension: tauri.rightAscension, declination: tauri.declination, name: "T Tauri", nameJa: "おうし座T星", spectralType: tauri.spectralType, note: "" }],
  ["N:sirius-b", { rightAscension: sirius.rightAscension, declination: sirius.declination, name: companion.name, nameJa: companion.nameJa!, spectralType: companion.spectralType!, note: "hr_system" }],
]);
