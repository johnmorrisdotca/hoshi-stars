import assert from "node:assert/strict";
import { test } from "vitest";
import { DEFAULT_VIEW, defaultZoom, dragged, fromScreen, onPicture, pictureZoomCap, toScreen, zoomedAbout, ZOOM_MAX, ZOOM_MIN, type View } from "../src/chart/chart.ts";
import { deepSkyPicturesOf } from "../src/deep-sky-pictures.ts";
import { offsetOnSky } from "../src/deep-sky-shape.ts";

test("zooming about a chart pixel keeps its sky point and never jumps past a cap", () => {
  const view = { ...DEFAULT_VIEW, zoom: 2 };
  const width = 800;
  const height = 500;
  const anchor = { x: 470, y: 250 };
  const under = fromScreen(view, width, height, anchor.x, anchor.y);
  assert.ok(under);

  const zoomed = zoomedAbout(view, width, height, 4, anchor.x, anchor.y, 3);
  assert.equal(zoomed.zoom, 3);
  const after = toScreen(zoomed, width, height, under);
  assert.ok(after);
  assert.ok(Math.hypot(after[0] - anchor.x, after[1] - anchor.y) < 1);
  assert.equal(view.zoom, 2, "changing the view leaves the original alone");
  assert.equal(zoomedAbout(zoomed, width, height, 2, anchor.x, anchor.y, 1).zoom, 3);
  assert.equal(zoomedAbout(zoomed, width, height, 0.0001, anchor.x, anchor.y).zoom, ZOOM_MIN);
});

test("there is no sky to grab past the orthographic rim", () => {
  const view: View = { ...DEFAULT_VIEW, projection: "orthographic" };
  assert.equal(fromScreen(view, 400, 400, 0, 0), undefined);
  assert.equal(dragged(view, 400, 400, 300, 300), view);
  const zoomed = zoomedAbout(view, 400, 400, 2, 0, 0);
  assert.deepEqual(zoomed, { ...view, zoom: 2 });
  assert.equal(pictureZoomCap(view, 400, 400, 0, 0), ZOOM_MAX);
});

test("the picture under the chart centre caps zoom at its own pixel size", () => {
  const picture = deepSkyPicturesOf("M42").find(({ id }) => id === "M42-heic0601a");
  assert.ok(picture);
  assert.equal(onPicture(picture, picture.centre), true);
  assert.equal(onPicture(picture, offsetOnSky(picture.centre, 600, 0)), false);

  const view = { ...DEFAULT_VIEW, ra: picture.centre.rightAscension, dec: picture.centre.declination };
  const cap = pictureZoomCap(view, 800, 600, 400, 300);
  assert.ok(cap > 1 && cap < ZOOM_MAX);
  const native = { ...view, zoom: cap };
  const east = toScreen(native, 800, 600, offsetOnSky(picture.centre, 1, 0));
  const north = toScreen(native, 800, 600, offsetOnSky(picture.centre, 0, 1));
  assert.ok(east && north);
  const pixelsPerArcminute = Math.sqrt(Math.hypot(east[0] - 400, east[1] - 300) * Math.hypot(north[0] - 400, north[1] - 300));
  assert.ok(Math.abs(pixelsPerArcminute - 60 / picture.arcsecPerPixel) < 1e-5);

  assert.equal(pictureZoomCap({ ...view, ra: 0, dec: 0 }, 800, 600, 400, 300), ZOOM_MAX);
});

test("the default Orion view fits a wider patch on desktop than on a phone", () => {
  for (const [width, height, half] of [[900, 650, 45], [390, 550, 30]] as const) {
    const zoom = defaultZoom("stereographic", width, height);
    const edge = toScreen({ ...DEFAULT_VIEW, zoom }, width, height, { rightAscension: DEFAULT_VIEW.ra + half, declination: DEFAULT_VIEW.dec });
    assert.ok(edge && Math.abs(edge[0]) < 2);
  }
});
