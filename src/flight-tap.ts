import { deepStop } from "./flight-deep.ts";
import { flightPlaceById, type FlightPlace } from "./flight-places.ts";
import type { FlightScene } from "./flight-scene.ts";
import type { FlightPoint } from "./flight.ts";
import type { SeenSky } from "./sky-from.ts";

export function destination(id: string): FlightPlace | undefined {
  const place = deepStop(id.trim().toUpperCase())?.place;
  return place === undefined ? flightPlaceById(id) : { ...place, position: { ...place.position } };
}

export function select(host: HTMLElement, id: string, sky: SeenSky): boolean {
  const place = destination(id);
  if (place === undefined) return false;
  const object = deepStop(id)?.object ?? sky.find((star) => star.id === id)?.star ?? place;
  const detail = { id, kind: place.kind, object, place };
  return host.dispatchEvent(new CustomEvent("hoshi-pick", { detail, bubbles: true, composed: true, cancelable: true }));
}

export interface Tap {
  id: string | undefined;
  direction: FlightPoint;
  jump: boolean;
}

export function bindTaps(stage: HTMLElement, scene: () => FlightScene | undefined, tap: (hit: Tap) => void, foreground?: (x: number, y: number) => boolean) {
  const controller = new AbortController();
  const { signal } = controller;
  let press: PointerEvent | undefined;
  let empty: { x: number; y: number; time: number; direction: FlightPoint } | undefined;
  const cancel = (): void => {
    press = undefined;
    empty = undefined;
  };
  const moved = (event: PointerEvent): boolean => press === undefined || event.pointerId !== press.pointerId || Math.abs(event.clientX - press.clientX) + Math.abs(event.clientY - press.clientY) > 3;
  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || press) cancel();
    else press = event;
  }, { signal });
  stage.addEventListener("pointermove", (event) => {
    if (press && moved(event)) cancel();
  }, { signal });
  stage.addEventListener("pointerup", (event) => {
    const view = scene();
    if (moved(event) || !view) return cancel();
    press = undefined;
    const box = stage.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (x < 0 || y < 0 || x > box.width || y > box.height) return cancel();
    if (foreground?.(x, y)) return cancel();
    const hit = view.pick(x, y);
    const previous = empty;
    empty = undefined;
    if (hit.id === undefined) {
      if (previous && event.timeStamp - previous.time < 350 && Math.hypot(x - previous.x, y - previous.y) < 24) {
        tap({ id: undefined, direction: previous.direction, jump: true });
        return;
      }
      empty = { x, y, time: event.timeStamp, direction: hit.direction };
    }
    tap({ ...hit, jump: false });
  }, { signal });
  stage.addEventListener("pointercancel", cancel, { signal });
  stage.addEventListener("lostpointercapture", (event) => {
    if (press?.pointerId === event.pointerId) cancel();
  }, { signal });
  return { cancel, dispose: () => controller.abort() };
}
