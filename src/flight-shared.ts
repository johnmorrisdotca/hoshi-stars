import { createAssetCache } from "@johnmorrisdotca/kazoku-ui/renderer";
import { type SceneCamera, type SceneLayer, SKY_RADIUS } from "@johnmorrisdotca/kazoku-ui/scene";
import type { HoshiFlightElement } from "./flight-element.ts";
import { FAINTEST, flightItem, type FlightFrame, type FlightThree, SKY } from "./flight-scene.ts";
import { bindTaps, select } from "./flight-tap.ts";
import { flightPointText, type FlightPoint } from "./flight.ts";
import { nearbyStars } from "./nearby.ts";
import { skyFrom } from "./sky-from.ts";
import { stars } from "./stars.ts";

const PC = 3.085677581491367e13;
const DEG = 180 / Math.PI;

// The host creates its camera after it receives the layers.
export function sharedFlightSky(three: FlightThree, stage: HTMLElement, camera: () => SceneCamera, leave: () => HoshiFlightElement): SceneLayer {
  const among = [...stars(), ...nearbyStars()];
  const origin = { x: 0, y: 0, z: 0 };
  const frame: FlightFrame = {
    stamp: 0, sky: skyFrom(origin, { among, magnitude: FAINTEST }), eye: origin, look: { x: 0, y: 1, z: 0 },
    fieldOfView: 60, marks: [], body: undefined,
  };
  const assets = createAssetCache().scope();
  const view = flightItem({
    capacity: among.length + 1, frame: () => frame, advance: () => false, onMarks: () => {},
  }).build({ three, assets, width: stage.clientWidth, height: stage.clientHeight });
  const sky = view.scene;
  sky.rotation.x = -Math.PI / 2;
  sky.scale.setScalar(SKY_RADIUS / SKY);
  const taps = bindTaps(stage, () => view, ({ id, direction, jump }) => {
    if (id === undefined && !jump) {
      camera().set({ yaw: Math.atan2(-direction.x, direction.y) * DEG, tilt: -Math.asin(direction.z) * DEG });
      return;
    }
    if (id !== undefined && !select(stage, id, frame.sky)) return;
    const eye = frame.eye!;
    const start: FlightPoint = jump ? { x: eye.x + direction.x, y: eye.y + direction.y, z: eye.z + direction.z } : eye;
    const flight = leave();
    flight.setAttribute("at", flightPointText(start));
    flight.setAttribute("ra", String(Math.atan2(direction.y, direction.x) * DEG));
    flight.setAttribute("dec", String(Math.asin(direction.z) * DEG));
    flight.setAttribute("fov", String(frame.fieldOfView));
    if (id !== undefined) flight.goTo(id);
  });
  return {
    id: "hoshi-stars", bodies: [], sky,
    update({ camera: eye, focusKm, sunKm }) {
      const [x, y, z] = eye.positionKm;
      const at = { x: (x - sunKm[0]) / PC, y: (sunKm[2] - z) / PC, z: (y - sunKm[1]) / PC };
      const dx = focusKm[0] - x;
      const dy = z - focusKm[2];
      const dz = focusKm[1] - y;
      const length = Math.hypot(dx, dy, dz);
      if (length === 0) return false;
      frame.look = { x: dx / length, y: dy / length, z: dz / length };
      frame.fieldOfView = eye.fovDeg;
      const previous = frame.eye!;
      if (previous.x !== at.x || previous.y !== at.y || previous.z !== at.z) {
        frame.eye = at;
        frame.sky = skyFrom(at, { among, magnitude: FAINTEST });
      }
      frame.stamp += 1;
      view.resize?.(stage.clientWidth, stage.clientHeight);
      return false;
    },
    credits: () => [{ text: "Yale Bright Star Catalogue, GCTP, Wikidata, RC3 and HEASARC", textJa: "イェール輝星表、GCTP、ウィキデータ、RC3、HEASARC" }],
    dispose() {
      taps.dispose();
      view.dispose?.();
      assets.release();
    },
  };
}
