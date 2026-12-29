---
title: A flight through the stars in your page
section: how-to
order: 16
description: "Add the demo's flight view to your page with <hoshi-flight>: goTo, lookAt, status, the hoshi-flight event (moving, arrived and home), attributes, the embed page, three.js and frameworks."
---

[日本語](ja/flight.md)

`<hoshi-flight>` (`@johnmorrisdotca/hoshi-stars/flight/element`, registered by `/flight/define`) is the view used by the demo's [flight page](https://johnmorrisdotca.github.io/hoshi-stars/flight.html). It fills its container with the sky as seen from the camera. The bright and nearby stars are repositioned at each step from their measured distances (`skyFrom`). The Sun is a named star from afar and a ball up close, and a bright star becomes a ball when the flight stops next to it. The calculations are in `/flight` and the destinations in `/flight/places` (see [A flight through the stars](tour-space.md#a-flight-through-the-stars)).

It draws in 3D with three.js, an optional peer dependency. Install it with the package (`npm install three`), or let a CDN supply it.

## The element

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A flight through the stars from jsDelivr</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/flight/define/+esm"></script>
  </head>
  <body>
    <hoshi-flight at="sun" sun-stop="40" style="height: 60vh"></hoshi-flight>
    <button id="vega" type="button">Fly to Vega</button>
    <button id="home" type="button">Back to the Sun</button>
    <p id="where">At the Sun.</p>
    <script type="module">
      const flight = document.querySelector("hoshi-flight");
      flight.addEventListener("hoshi-flight", (event) => {
        const { change, at } = event.detail;
        if (change === "home") document.getElementById("where").textContent = "Home at the Sun.";
        else if (change === "arrived") document.getElementById("where").textContent = `At ${at}.`;
      });
      document.getElementById("vega").addEventListener("click", () => flight.goTo("hr-7001"));
      document.getElementById("home").addEventListener("click", () => flight.goTo("sun"));
    </script>
  </body>
</html>
```

Drag to look around, and pinch or use Ctrl (Command) with the mouse wheel to narrow or widen the view. `goTo(id)` flies to a destination: it turns toward it, starts slowly, flies at a speed chosen so that the trip takes a few seconds and slows to a stop beside it. For a user who prefers reduced motion, it jumps there in one step. Nothing is drawn while it is at rest, off screen or in a hidden tab, and it never draws more than 30 frames a second. All the `<hoshi-flight>` elements on a page share one WebGL context.

| Attribute | Meaning |
|---|---|
| `at` | The camera's location: a place's id (`sun`, `hr-7001` for Vega, `gctp-3278` for Proxima Centauri, `M31`) or a point in parsecs from the Sun (`pc_1.5_-2_0.25`). Any spelling is accepted (`HR-7001`), and the element writes it back in its standard form at each stop, not during flight. Changing it later moves the camera there without flying. If omitted or not recognised, it is the Sun. |
| `lang` | `en` or `ja`, for the names of the Sun and stars and for screen reader text. If omitted, the nearest `lang` attribute above the element is used. |
| `ra`, `dec` | The direction it faces at first, in degrees of right ascension and declination (J2000). If omitted, it faces the place it is at, or the Sun from a point. |
| `fov` | The vertical field of view in degrees at Fit, 10 to 120 (default 60). Pinching narrows it up to eight times. |
| `sun-stop` | How far from the Sun's centre the flight stops, in astronomical units (the default is six solar radii, about 0.028, where the Sun looks like a ball). The camera starts there and flights home stop there. Changing it moves the camera if it is at the Sun. |
| `distance-min`, `distance-max`, `magnitude-limit` | Show only stars at least or at most this far away, in light-years from the current camera position, and no fainter than this apparent magnitude as seen from there. The sky is filtered once per position. See [Filter by distance and brightness](sky-chart.md#filter-by-distance-and-brightness). |
| `filter-bar` | Shows the distance and brightness sliders over the view. They start collapsed in a narrow container, and `filter-bar="open"` keeps them open. A slider sets the three attributes and fires `hoshi-filter`. |

| Property or method | Description |
|---|---|
| `goTo(id)` | Flies to a place by id. Returns `false` if the id is unknown. |
| `lookAt(id)` | Turns to face a place without moving. Returns `false` if the id is unknown. |
| `stepSpeed(1)`, `stepSpeed(-1)` | Changes the speed setting up or down, 1 c to 10 million million c in powers of ten. |
| `status` | A `FlightStatus`: `at`, `place` (where it is stopped), `target` (where it is flying), `moving`, `position` (parsecs from the Sun), `speed` and `dial` (multiples of the speed of light) and `remaining` (parsecs to the stop). |
| `sunStop` | The `sun-stop` value as a number, in astronomical units. |
| `live`, `stats` | `live` is `true` while it draws in 3D. `stats` has the number of stars drawn as points, the star drawn as a ball and the renderer's own counts. |

## Picking a destination

Click or tap a star, galaxy, cluster or nebula to fly there. The nearest centre within six CSS pixels wins, with the brighter object first at equal distances. You can also pick the visible surface of a star or the light spread across a larger object. The star filters apply to picking too.

A tap on empty sky turns the camera. Tap again within 350 milliseconds and 24 pixels to travel one parsec in the first direction. Drag to turn and pinch to zoom.

The element sends a bubbling `hoshi-pick` before it flies. The detail contains `id`, `kind` (`star`, `nearby` or `deep-sky`), `object` (the catalogue entry, or the Sun's place) and `place` (the destination). Call `event.preventDefault()` to show a card and stay where you are.

## What the flight draws

The flight draws 107 Messier objects using their positions, types, sizes and distances. The three entries marked “other” (M24, M40 and M73) are left out. Try `goTo("M31")`, `goTo("M42")` or `goTo("M13")`. For galaxies and the Pleiades, the gap between the camera and the centre is one fiftieth of the distance from the Sun to the object. The Pleiades use Alcyone's distance. At the extra stops, the camera stops three radii from the centre and the address records its position in parsecs.

- **Galaxies** use the diameters and position angle from `deepSkyShape`. A thin disc tilted by the arccosine of the minor-to-major ratio gives the observed outline. The nearer edge, thickness, arms and light are drawn. A missing angle gives a round view.
- **Nebulae** use the catalogue diameter. The wisps, depth and colour are drawn. Planetary nebulae have a hollow centre.
- **Clusters** use the catalogue diameter. The drawn stars have depth and a denser centre in globular clusters. The sky also shows measured stars at their own positions. The drawing assigns no membership to those stars.

## Events

The element fires `hoshi-flight` while it moves and when it stops. The event's `detail` is a `FlightChange`: the status plus `change`.

| `change` | When |
|---|---|
| `moving` | At each step of a flight or turn (at most 30 a second). |
| `arrived` | It stopped at a place. |
| `home` | It stopped at the Sun, at `sun-stop`. |
| `rest` | Any other stop: the end of a turn, a speed change or a point given in `at`. |

No event is fired when the element opens, so read `status`. A page that keeps the place in its address updates `at` on `arrived` and `home`, as the demo does.

If your site has its own view of the planets, you can open the flight where its camera was and switch back when the flight returns home. Set `sun-stop` to the outer limit of the planet view, and open the flight facing the same direction:

```js no-run
import "@johnmorrisdotca/hoshi-stars/flight/define";

const flight = document.createElement("hoshi-flight");
flight.setAttribute("sun-stop", "50");
flight.setAttribute("ra", "120");
flight.setAttribute("dec", "20");
flight.setAttribute("fov", "45");
flight.addEventListener("hoshi-flight", (event) => {
  if (event.detail.change === "home") flight.remove();
});
document.body.append(flight);
flight.goTo("hr-7001");
```

## Where three.js comes from

By default the element calls `import("three")` when it first goes live, so a bundler uses the `three` that your page installed and a CDN supplies its own. To supply a different module, call `setThreeLoader(load)` from `/flight/element` before then. A module that re-exports only the parts the flight uses (like the demo's `three-subset.ts`) ships a few hundred kilobytes of three.js instead of all of it.

```ts no-run
import { setThreeLoader } from "@johnmorrisdotca/hoshi-stars/flight/element";

setThreeLoader(() => import("three"));
```

## In an iframe

The demo's embed page, `embed-flight.html`, shows the element filling the frame, for pages that run no scripts of their own. Its address accepts the element's attributes (`at`, `ra`, `dec`, `fov`, `sun-stop`, `lang`) and `to`, a destination to fly to after opening.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A flight through the stars in an iframe</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/embed-flight.html?at=sun&to=hr-7001"
      title="A flight from the Sun to Vega"
      width="640"
      height="400"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

## With a bundler or framework

The element uses only the DOM. Import `/flight/define` once, then use `<hoshi-flight>` like any other element. `FLIGHT_TAG` is its tag name, `HoshiFlightElement` is its class and `defineFlight(registry)` registers it in another registry. Loading the definition twice does not throw.

Vite (or any bundler), with `<hoshi-flight>`, a button and a line of text in the page:

```ts no-run
import "@johnmorrisdotca/hoshi-stars/flight/define";
import type { FlightChange, HoshiFlightElement } from "@johnmorrisdotca/hoshi-stars/flight/element";

const flight = document.querySelector<HoshiFlightElement>("hoshi-flight")!;
flight.addEventListener("hoshi-flight", (event) => {
  const { change, at } = (event as CustomEvent<FlightChange>).detail;
  if (change !== "moving") document.getElementById("where")!.textContent = at;
});
document.getElementById("go")!.addEventListener("click", () => flight.goTo("hr-7001"));
```

React:

```tsx
import "@johnmorrisdotca/hoshi-stars/flight/define";
import type { FlightChange, HoshiFlightElement } from "@johnmorrisdotca/hoshi-stars/flight/element";
import { createElement, useEffect, useRef, useState } from "react";

export function Flight() {
  const flight = useRef<HoshiFlightElement>(null);
  const [where, setWhere] = useState("sun");
  useEffect(() => {
    const element = flight.current!;
    const onChange = (event: Event) => {
      const { change, at } = (event as CustomEvent<FlightChange>).detail;
      if (change !== "moving") setWhere(at);
    };
    element.addEventListener("hoshi-flight", onChange);
    return () => element.removeEventListener("hoshi-flight", onChange);
  }, []);
  return (
    <>
      {createElement("hoshi-flight", { ref: flight, at: "sun", style: { height: "60vh" } })}
      <button type="button" onClick={() => flight.current!.goTo("hr-7001")}>
        Fly to Vega
      </button>
      <p>{where}</p>
    </>
  );
}
```

Vue: set `isCustomElement` in the plugin options so that Vue leaves the tag to the browser (`vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("hoshi-") } } })`):

```vue
<script setup lang="ts">
import "@johnmorrisdotca/hoshi-stars/flight/define";
import type { FlightChange, HoshiFlightElement } from "@johnmorrisdotca/hoshi-stars/flight/element";
import { ref } from "vue";

const flight = ref<HoshiFlightElement>();
const where = ref("sun");
const onChange = (event: Event) => {
  const { change, at } = (event as CustomEvent<FlightChange>).detail;
  if (change !== "moving") where.value = at;
};
const fly = () => flight.value?.goTo("hr-7001");
</script>

<template>
  <hoshi-flight ref="flight" at="sun" style="height: 60vh" @hoshi-flight="onChange"></hoshi-flight>
  <button type="button" @click="fly">Fly to Vega</button>
  <p>{{ where }}</p>
</template>
```

Svelte:

```svelte
<script lang="ts">
  import "@johnmorrisdotca/hoshi-stars/flight/define";
  import type { FlightChange, HoshiFlightElement } from "@johnmorrisdotca/hoshi-stars/flight/element";

  let flight: HoshiFlightElement;
  let where = $state("sun");
  const onChange = (event: Event) => {
    const { change, at } = (event as CustomEvent<FlightChange>).detail;
    if (change !== "moving") where = at;
  };
</script>

<hoshi-flight bind:this={flight} at="sun" style="height: 60vh" onhoshi-flight={onChange}></hoshi-flight>
<button type="button" onclick={() => flight.goTo("hr-7001")}>Fly to Vega</button>
<p>{where}</p>
```

Angular, with `CUSTOM_ELEMENTS_SCHEMA`:

```ts no-run
import "@johnmorrisdotca/hoshi-stars/flight/define";
import type { FlightChange } from "@johnmorrisdotca/hoshi-stars/flight/element";
import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from "@angular/core";

@Component({
  selector: "app-flight",
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<hoshi-flight #flight at="sun" style="height: 60vh" (hoshi-flight)="onChange($event)"></hoshi-flight><button type="button" (click)="flight.goTo('hr-7001')">Fly to Vega</button><p>{{ where() }}</p>`,
})
export class FlightComponent {
  readonly where = signal("sun");
  onChange(event: Event): void {
    const { change, at } = (event as CustomEvent<FlightChange>).detail;
    if (change !== "moving") this.where.set(at);
  }
}
```

## Current limitations

A nearby star with no radius in the tables stays a point when the flight stops next to it. Stars with no measured distance are left out of the sky. The element loads the bright star catalogue and the nearby stars, which make up most of its size.
