// <hoshi-chart>: the sky chart as an element a page drops in. The same drawing as `chartSvg` and the demo, with the family's hands (drag, pinch, the wheel, the keys, a double tap), a tap that
// picks a star, a deep-sky object, a black hole or a figure, and the culture loaded only when asked for. It draws only when something changes, so at rest it asks for nothing.
// The hands are the family's view controller, @johnmorrisdotca/kazoku-ui, this package's one dependency; only this entry and /chart/define load it.
import type { Culture } from "../culture.ts";
import type { Projection } from "../projection.ts";
import { western } from "../cultures/western.ts";
import { chart, constellationUnder, defaultZoom, figureById, figureUnder, labelOf, type Hit, type NearbyMark, type View } from "./chart.ts";
import { pickAccuracy } from "./uncertainty.ts";
import { starByHr } from "../index.ts";
import { attachHands, type Hands } from "./hands.ts";
import { normaliseMarkers, type MarkerRange, type MarkerWhen, type SkyMarker } from "./markers.ts";
import type { MarkerHit } from "./markers-draw.ts";
import { normaliseBodies, type SkyBody } from "./bodies.ts";
import { CHART_LAYERS, chartInput, DEFAULT_CHART_LAYERS, DEFAULT_CHART_MAGNITUDE, type ChartLayer } from "./svg.ts";
import { CHART_ZOOM_LIMIT, CHART_ZOOM_MAX, CHART_ZOOM_MIN, constellationOf, CULTURES, number, PROJECTIONS, TAB_STOPS } from "./element-config.ts";
import { STYLE } from "./element-style.ts";
import { nameRuby } from "./name-ruby.ts";
import { brightCount } from "../star-filter-bright.ts";
import { filterOf, FILTER_BAR_STYLE, mountFilterBar, setFilterOf, type FilterBar, type StarFilterDetail } from "../star-filter-bar.ts";
import { STAR_FILTER_ATTRIBUTES } from "../star-filter.ts";
import type { ChartMarkerDetail, ChartPick, ChartViewDetail } from "./element-types.ts";

/**
 * The tag, defined by `@johnmorrisdotca/hoshi-stars/chart/define`.
 *
 * @example
 * ```js no-run
 * import { CHART_TAG } from "@johnmorrisdotca/hoshi-stars/chart/element";
 *
 * const chart = document.createElement(CHART_TAG);
 * chart.setAttribute("constellation", "Cyg");
 * document.body.append(chart);
 * ```
 */
export const CHART_TAG = "hoshi-chart";

export type { NearbyMark, View };
export type { ChartMarkerDetail, ChartPick, ChartViewDetail, StarFilterDetail };


// On a server (a framework's render, or Node) there is no HTMLElement: the class still loads, as a stand-in nothing defines, so importing the chart never throws there.
const Base = (globalThis.HTMLElement ?? class {}) as typeof HTMLElement;

/**
 * The sky chart as an element: `<hoshi-chart constellation="Ori"></hoshi-chart>`. It fills its box (16 by 10 unless the page sizes it) and draws the bright stars with the layers asked for.
 *
 * Attributes: `projection`, `ra`, `dec`, `zoom`, `zoom-min` and `zoom-max`, `magnitude`, `layers` (`milky lines names grid` by default; also `boundaries`, `deep`, `holes`), `constellation`, `culture`
 * (`western`, `japanese` or `chinese`), `picked`, `lang` (its own, or the nearest ancestor's, and watched for changes), `theme` (`light` or `dark`, for the focus ring: the sky is night in both) and `controls="none"`
 * (no controls, a still picture). A drag moves the sky, two fingers or Ctrl and the wheel zoom, the arrow keys look around, + and - zoom. It sends `hoshi-view` as the view changes and `hoshi-pick` when a tap
 * lands on something (or on nothing); setting `picked` or `constellation` after a tap overrides it.
 * A selected figure shown by its Japanese name has a caption with its catalogue reading.
 *
 * Star filters: `distance-min` and `distance-max` (light-years; a star with no known distance is hidden while either is set) and `magnitude-limit` (hide stars fainter than it, however far you zoom in) limit which star dots and star names are
 * shown; the figures' lines and names always stay. `filter-bar` shows two bars for them (distance range, brightness) over the chart, with real range inputs in English and Japanese. A bar writes the attributes and sends
 * `hoshi-filter` (`StarFilterDetail`: the three limits and `final` once the slider is released). The properties `distanceMin`, `distanceMax` and `magnitudeLimit` set the attributes.
 *
 * The zoom is the chart's own, not the family's "1 is Fit": 1 fits the projection's whole sky (or hemisphere) in the smaller side, and more is closer. If omitted, `zoom` is the projection's opening
 * zoom for the element's size (about 90 degrees of sky across, 60 under 600 pixels wide: 3.86 for a 640 by 400 stereographic chart), which is where Home and 0 go. `zoom-min` and `zoom-max` bound it
 * in the same unit, 0.1 and 500 by default, `zoom-max` up to 8000.
 *
 * @example
 * ```html
 * <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/chart/define.js"></script>
 * <hoshi-chart constellation="Ori" layers="milky lines names boundaries"></hoshi-chart>
 * ```
 */
export class HoshiChartElement extends Base {
  static observedAttributes = ["projection", "ra", "dec", "zoom", "zoom-min", "zoom-max", "magnitude", "layers", "constellation", "culture", "picked", "lang", "controls", "markers", "bodies", "time-from", "time-to", "time-fade", "tracks", "show-uncertainty", "distance-min", "distance-max", "magnitude-limit", "filter-bar"];

  #svg: SVGSVGElement | undefined;
  #hands: Hands | undefined;
  #view: View | undefined;
  #culture: Culture = western;
  #cultureAsked = "western";
  #hits: Hit[] = [];
  #size = { width: 0, height: 0 };
  #frame = 0;
  #draws = 0;
  #resize: ResizeObserver | undefined;
  #touch: { x: number; y: number; moved: number; id: number } | undefined;
  #picked: string | undefined;
  #highlight: string | undefined;
  #langWatch: MutationObserver | undefined;
  #langNow: "en" | "ja" | undefined;
  #attributesRead = false;
  #markers: readonly SkyMarker[] = [];
  #markerHits: MarkerHit[] = [];
  #bodies: readonly SkyBody[] = [];
  #range: MarkerRange | undefined;
  #tracks: boolean | readonly string[] = false;
  #bar: FilterBar | undefined;

  connectedCallback(): void {
    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    if (this.#svg === undefined) {
      root.innerHTML = `<style>${STYLE}${FILTER_BAR_STYLE}</style><svg xmlns="http://www.w3.org/2000/svg" part="chart" role="img"></svg><span class="caption" part="caption" lang="ja" hidden></span>`;
      this.#svg = root.querySelector("svg")!;
    }
    if (!this.hasAttribute("tabindex") && this.getAttribute("controls") !== "none") this.tabIndex = 0;
    this.#resize = new ResizeObserver(() => this.#measure());
    this.#resize.observe(this);
    this.addEventListener("pointerdown", this.#down);
    this.addEventListener("pointermove", this.#move);
    this.addEventListener("pointerup", this.#up);
    this.addEventListener("pointercancel", this.#cancel);
    this.addEventListener("keydown", this.#key);
    // markers and their time range given as attributes before the element was connected, and properties set before it was defined (they hide the accessors: take them back)
    if (!this.#attributesRead) {
      this.#attributesRead = true;
      this.#readMarkerAttributes();
      if (this.hasAttribute("bodies")) this.#readBodiesAttribute();
    }
    for (const name of ["markers", "bodies", "timeRange", "tracks", "showUncertainty"] as const) {
      if (Object.hasOwn(this, name)) {
        const value = Reflect.get(this, name);
        Reflect.deleteProperty(this, name);
        Reflect.set(this, name, value);
      }
    }
    // a lang set or changed above the element (the page's <html lang>, a section's) is watched: the names follow it
    this.#langWatch = new MutationObserver(() => {
      if (this.#lang() !== this.#langNow) {
        this.#schedule();
        this.#bar?.sync();
      }
    });
    this.#langWatch.observe(this.ownerDocument.documentElement, { attributes: true, attributeFilter: ["lang"], subtree: true });
    void this.#loadCulture();
    this.#syncBar();
    this.#measure();
    // back on a page after being moved: the hands were let go on leaving, and the drawing may be behind
    if (this.#hands === undefined) this.#bindHands();
    this.#schedule();
  }

  disconnectedCallback(): void {
    this.#resize?.disconnect();
    this.#resize = undefined;
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.removeEventListener("pointerdown", this.#down);
    this.removeEventListener("pointermove", this.#move);
    this.removeEventListener("pointerup", this.#up);
    this.removeEventListener("pointercancel", this.#cancel);
    this.removeEventListener("keydown", this.#key);
    this.#langWatch?.disconnect();
    this.#langWatch = undefined;
    this.#hands?.destroy();
    this.#hands = undefined;
    this.#bar?.destroy();
    this.#bar = undefined;
  }

  attributeChangedCallback(name: string): void {
    if (name === "bodies") this.#readBodiesAttribute();
    if (name === "markers" || name === "time-from" || name === "time-to" || name === "time-fade" || name === "tracks") this.#readMarkerAttributes(name);
    if (this.#svg === undefined) return;
    if (name === "filter-bar" || name === "lang" || name === STAR_FILTER_ATTRIBUTES.distanceMin || name === STAR_FILTER_ATTRIBUTES.distanceMax || name === STAR_FILTER_ATTRIBUTES.magnitudeLimit) this.#syncBar();
    if (name === "culture") {
      void this.#loadCulture();
      return;
    }
    if (name === "controls") {
      this.#bindHands();
      return;
    }
    // the page's own choice wins again over what a tap picked
    if (name === "picked") this.#picked = undefined;
    if (name === "constellation") this.#highlight = undefined;
    if (name === "projection" || name === "ra" || name === "dec" || name === "zoom" || name === "zoom-min" || name === "zoom-max") {
      this.#view = this.#viewFromAttributes(name === "projection" && !this.hasAttribute("zoom"));
      this.#hands?.sync();
    }
    this.#schedule();
  }

  /** The nearest star drawn, in light-years; 0 for no limit. Setting it sets the attribute `distance-min`. A star with no known distance is hidden while the distance is limited. */
  get distanceMin(): number {
    return filterOf(this).distanceMin ?? 0;
  }

  set distanceMin(value: number | null | undefined) {
    setFilterOf(this, { ...filterOf(this), distanceMin: value ?? undefined });
  }

  /** The farthest star drawn, in light-years; `Infinity` for no limit. Setting it sets the attribute `distance-max`. */
  get distanceMax(): number {
    return filterOf(this).distanceMax ?? Number.POSITIVE_INFINITY;
  }

  set distanceMax(value: number | null | undefined) {
    setFilterOf(this, { ...filterOf(this), distanceMax: value ?? undefined });
  }

  /** The faintest star drawn, an apparent magnitude; `Infinity` for no limit. Setting it sets the attribute `magnitude-limit`. Only the star dots and star names are filtered; the lines and names of the figures stay. */
  get magnitudeLimit(): number {
    return filterOf(this).magnitudeLimit ?? Number.POSITIVE_INFINITY;
  }

  set magnitudeLimit(value: number | null | undefined) {
    setFilterOf(this, { ...filterOf(this), magnitudeLimit: value ?? undefined });
  }

  #syncBar(): void {
    const root = this.shadowRoot;
    if (root === null) return;
    if (!this.hasAttribute(STAR_FILTER_ATTRIBUTES.bar) || this.getAttribute(STAR_FILTER_ATTRIBUTES.bar) === "false") {
      this.#bar?.destroy();
      this.#bar = undefined;
      return;
    }
    this.#bar ??= mountFilterBar(this, root, { lang: () => this.#lang(), count: () => brightCount(filterOf(this)) });
    this.#bar.sync();
  }

  /**
   * Draw the stars of grade C (a rough or missing distance, from `/accuracy`) dimmer, so that well-measured stars stand out. Off by default. The `show-uncertainty` attribute sets it (present, or any value but `false`); setting the property sets or removes the attribute.
   * It changes only how stars are drawn; nothing is redrawn while idle.
   */
  get showUncertainty(): boolean {
    const value = this.getAttribute("show-uncertainty");
    return value !== null && value !== "false";
  }

  set showUncertainty(value: boolean) {
    if (value) this.setAttribute("show-uncertainty", "");
    else this.removeAttribute("show-uncertainty");
  }

  /**
   * Your own points on the chart (`SkyMarker`: `ra`, `dec`, and optionally `date`, `label`, `color`, `size`, `group`, `id`). Set as a property (any array) or as the `markers` attribute (JSON text); the last one set wins.
   * A marker whose `ra` or `dec` is not a finite number is not drawn. Their names are placed clear of the stars and of each other, and the chart redraws only when the markers, range or view change.
   */
  get markers(): readonly SkyMarker[] {
    return this.#markers;
  }

  set markers(value: readonly SkyMarker[] | null | undefined) {
    this.#markers = Array.isArray(value) ? value : [];
    this.#schedule();
  }

  /**
   * Planets, the Moon and other bodies the page has calculated (`SkyBody`: `id`, `names` { en, ja }, `ra`, `dec`, `magnitude`, `phase` and, optionally, `brightLimb` and `size`). Set as a property (any array) or as the `bodies` attribute (JSON text); the last one set wins.
   * Each is drawn by its magnitude, the Moon (`id` `moon`) as a disc with its phase, and named in the chart's language. A tap on one sends `hoshi-pick` with `kind` `body`, its `id` and its `names`. The chart does not redraw while idle. It calculates no
   * positions and imports no package that does: your page calculates the positions and passes in the list.
   */
  get bodies(): readonly SkyBody[] {
    return this.#bodies;
  }

  set bodies(value: readonly SkyBody[] | null | undefined) {
    this.#bodies = normaliseBodies(value);
    this.#schedule();
  }

  #readBodiesAttribute(): void {
    const text = this.getAttribute("bodies");
    if (text === null) {
      this.#bodies = [];
      return;
    }
    try {
      this.#bodies = normaliseBodies(JSON.parse(text));
    } catch {
      this.#bodies = [];
    }
  }

  /**
   * The moments to show: `{ from, to, fade? }` with ISO texts, milliseconds or `Date`s. A marker dated outside it is not drawn; one with no date always is. `fade` is the number of days over which a marker fades in from each end
   * of the range. `undefined` shows every marker. The attributes `time-from`, `time-to` and `time-fade` set the same; the last one set wins.
   */
  get timeRange(): MarkerRange | undefined {
    return this.#range === undefined ? undefined : { ...this.#range };
  }

  set timeRange(value: MarkerRange | null | undefined) {
    this.#range = value === null || value === undefined ? undefined : { ...value };
    this.#schedule();
  }

  /** Join a group of markers with a line in date order: `true` for every group or the groups' names. The `tracks` attribute sets it (empty or `all` for every group, else names separated by commas). */
  get tracks(): boolean | readonly string[] {
    return this.#tracks;
  }

  set tracks(value: boolean | readonly string[] | null | undefined) {
    this.#tracks = value === undefined || value === null ? false : value;
    this.#schedule();
  }

  #readMarkerAttributes(only?: string): void {
    if (only === undefined || only === "markers") {
      const text = this.getAttribute("markers");
      if (text !== null) {
        try {
          this.#markers = normaliseMarkers(JSON.parse(text));
        } catch {
          this.#markers = [];
        }
      } else if (only === "markers") this.#markers = [];
    }
    if (only === undefined || only === "time-from" || only === "time-to" || only === "time-fade") {
      const from = this.getAttribute("time-from");
      const to = this.getAttribute("time-to");
      const fade = this.getAttribute("time-fade");
      if (from !== null || to !== null || fade !== null) {
        const when = (text: string | null): MarkerWhen | undefined => (text === null || text.trim() === "" ? undefined : /^\s*-?\d+(\.\d+)?\s*$/.test(text) ? Number(text) : text);
        this.#range = { from: when(from), to: when(to), fade: fade === null ? undefined : number(fade, 0) };
      } else if (only !== undefined) this.#range = undefined;
    }
    if (only === undefined || only === "tracks") {
      const text = this.getAttribute("tracks");
      if (text !== null) this.#tracks = text.trim() === "" || text.trim().toLowerCase() === "all" || text.trim().toLowerCase() === "true" ? true : text.split(",").map((name) => name.trim()).filter((name) => name !== "");
      else if (only === "tracks") this.#tracks = false;
    }
  }

  /** Where the chart looks now. */
  get view(): View | undefined {
    return this.#view === undefined ? undefined : { ...this.#view };
  }

  /** Move the chart: any of `ra`, `dec`, `zoom` and `projection` (the zoom is kept within `zoom-min` and `zoom-max`). Sends `hoshi-view` with `final` set. */
  setView(change: Partial<View>): void {
    if (this.#view === undefined) return;
    this.#moved({ ...this.#view, ...change }, true);
    this.#hands?.sync();
  }

  /** @internal How many times the chart has drawn, for the tests that check nothing redraws while idle. */
  get _stats(): { draws: number } {
    return { draws: this.#draws };
  }

  #limits(): { min: number; max: number } {
    const min = Math.max(0.01, number(this.getAttribute("zoom-min"), CHART_ZOOM_MIN));
    const max = Math.min(CHART_ZOOM_LIMIT, Math.max(min, number(this.getAttribute("zoom-max"), CHART_ZOOM_MAX)));
    return { min, max };
  }

  #viewFromAttributes(openingZoom = false): View | undefined {
    const { width, height } = this.#size;
    if (width === 0 || height === 0) return undefined;
    const asked = this.getAttribute("projection") as Projection | null;
    const projection = asked !== null && PROJECTIONS.includes(asked) ? asked : "stereographic";
    const { min, max } = this.#limits();
    const zoom = openingZoom || !this.hasAttribute("zoom") ? defaultZoom(projection, width, height) : number(this.getAttribute("zoom"), defaultZoom(projection, width, height));
    return { projection, ra: ((number(this.getAttribute("ra"), 84) % 360) + 360) % 360, dec: Math.max(-90, Math.min(90, number(this.getAttribute("dec"), 0))), zoom: Math.max(min, Math.min(max, zoom)) };
  }

  #measure(): void {
    const box = this.getBoundingClientRect();
    const width = Math.round(box.width);
    const height = Math.round(box.height);
    if (width === this.#size.width && height === this.#size.height) return;
    this.#size = { width, height };
    if (width === 0 || height === 0) return;
    this.#view ??= this.#viewFromAttributes();
    // the hands are bound once; a new size only tells them the new fit
    if (this.#hands === undefined) this.#bindHands();
    else this.#hands.sync();
    this.#schedule();
  }

  #bindHands(): void {
    this.#hands?.destroy();
    this.#hands = undefined;
    if (!this.isConnected || this.getAttribute("controls") === "none" || this.#view === undefined) return;
    this.#hands = attachHands(this, {
      view: () => this.#view!,
      size: () => this.#size,
      opening: () => defaultZoom(this.#view!.projection, this.#size.width, this.#size.height),
      moved: (view, final) => this.#moved(view, final),
      zoomCap: () => this.#limits().max,
      // Home and 0 go back to where the page opened the chart, not to the demo's Orion
      home: () => this.#viewFromAttributes() ?? this.#view!,
    });
  }

  #moved(view: View, final: boolean): void {
    const { min, max } = this.#limits();
    this.#view = { ...view, zoom: Math.max(min, Math.min(max, view.zoom)) };
    this.dispatchEvent(new CustomEvent<ChartViewDetail>("hoshi-view", { detail: { ...this.#view, final } }));
    this.#schedule();
  }

  async #loadCulture(): Promise<void> {
    const asked = (this.getAttribute("culture") ?? "western").trim().toLowerCase();
    const id = asked in CULTURES ? asked : "western";
    this.#cultureAsked = id;
    const culture = await CULTURES[id]!();
    if (this.#cultureAsked !== id) return;
    this.#culture = culture;
    this.#schedule();
  }

  #lang(): "en" | "ja" {
    const lang = (this.closest("[lang]")?.getAttribute("lang") ?? "").toLowerCase();
    return lang.startsWith("ja") ? "ja" : "en";
  }

  #layers(): ChartLayer[] {
    const text = this.getAttribute("layers");
    if (text === null) return [...DEFAULT_CHART_LAYERS];
    return text.split(/[\s,]+/).filter((word): word is ChartLayer => (CHART_LAYERS as readonly string[]).includes(word));
  }

  #schedule(): void {
    if (this.#frame !== 0 || !this.isConnected) return;
    this.#frame = requestAnimationFrame(() => {
      this.#frame = 0;
      this.#draw();
    });
  }

  #draw(): void {
    const svg = this.#svg;
    const view = this.#view;
    const { width, height } = this.#size;
    if (svg === undefined || view === undefined || width === 0 || height === 0) return;
    const lang = this.#lang();
    this.#langNow = lang;
    const input = chartInput({ ...view, width, height, magnitude: number(this.getAttribute("magnitude"), DEFAULT_CHART_MAGNITUDE), layers: this.#layers(), lang, culture: this.#culture, constellation: this.#highlight ?? this.getAttribute("constellation") ?? undefined, picked: this.#picked ?? this.getAttribute("picked") ?? undefined, showUncertainty: this.showUncertainty, ...filterOf(this), markers: this.#markers, bodies: this.#bodies, timeRange: this.#range, tracks: this.#tracks });
    const out = chart(input);
    this.#hits = out.hits;
    this.#markerHits = out.markerHits;
    // a marker that has the focus keeps it through the redraw
    const focused = (this.shadowRoot?.activeElement as Element | null | undefined)?.getAttribute?.("data-marker") ?? undefined;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("aria-label", this.getAttribute("aria-label") ?? (lang === "ja" ? "星図" : "Star chart"));
    svg.innerHTML = out.svg;
    this.#decorateMarkers(svg, focused);
    const caption = this.shadowRoot!.querySelector<HTMLElement>(".caption")!;
    const figure = input.highlight === undefined ? undefined : figureById(input.highlight, this.#culture);
    const name = figure === undefined ? "" : labelOf(figure, this.#culture, lang);
    const japanese = this.#culture.id !== "chinese" && figure?.asterism.names.ja === name ? figure.asterism.readings.ja : undefined;
    const label = japanese && /\p{Script=Han}/u.test(name) ? nameRuby(name, japanese) : "";
    if (caption.innerHTML !== label) caption.innerHTML = label;
    caption.hidden = label === "";
    this.#draws += 1;
  }

  /** Each marker drawn is a button for keyboard and screen reader users: named, reachable with Tab (the first `TAB_STOPS`) and chosen with Enter or Space. */
  #decorateMarkers(svg: SVGSVGElement, focused: string | undefined): void {
    let stops = 0;
    let again: SVGGElement | undefined;
    const hits = new Map(this.#markerHits.map((h) => [h.id, h]));
    for (const g of Array.from(svg.querySelectorAll<SVGGElement>("g[data-marker]"))) {
      const id = g.getAttribute("data-marker")!;
      const hit = hits.get(id);
      const marker = hit === undefined ? undefined : this.#markers[hit.index];
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", marker?.label ?? id);
      g.setAttribute("tabindex", stops < TAB_STOPS ? "0" : "-1");
      stops += 1;
      if (id === focused) again = g;
    }
    again?.focus({ preventScroll: true });
  }

  #key = (event: KeyboardEvent): void => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const g = (event.composedPath()[0] as Element | undefined)?.closest?.("g[data-marker]");
    if (g === null || g === undefined) return;
    const id = g.getAttribute("data-marker")!;
    const hit = this.#markerHits.find((h) => h.id === id);
    if (hit === undefined) return;
    event.preventDefault();
    this.#markerSays(hit, "key");
  };

  #markerSays(hit: MarkerHit, source: "pointer" | "key"): void {
    const marker = this.#markers[hit.index];
    if (marker === undefined) return;
    this.dispatchEvent(new CustomEvent<ChartMarkerDetail>("hoshi-marker", { detail: { marker, id: hit.id, index: hit.index, source } }));
  }

  #local(event: PointerEvent): { x: number; y: number } {
    const box = this.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  #down = (event: PointerEvent): void => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    this.#touch = this.#touch === undefined ? { ...this.#local(event), moved: 0, id: event.pointerId } : { ...this.#touch, moved: 99 };
  };

  #move = (event: PointerEvent): void => {
    if (this.#touch === undefined || event.pointerId !== this.#touch.id) return;
    const here = this.#local(event);
    this.#touch.moved += Math.abs(here.x - this.#touch.x) + Math.abs(here.y - this.#touch.y);
    this.#touch.x = here.x;
    this.#touch.y = here.y;
  };

  #cancel = (): void => {
    this.#touch = undefined;
  };

  #up = (event: PointerEvent): void => {
    const touch = this.#touch;
    this.#touch = undefined;
    if (touch === undefined || event.pointerId !== touch.id || touch.moved > 6) return;
    this.#tap(touch.x, touch.y);
  };

  /** A tap: the nearest star, deep-sky object or black hole drawn within 22 pixels (anywhere in a large object's bright middle), else the figure under it, else nothing. */
  #tap(x: number, y: number): void {
    // a marker is the page's own point and comes first: the nearest one within its dot and a finger's reach
    let marker: MarkerHit | undefined;
    let closest = Infinity;
    for (const hit of this.#markerHits) {
      const away = Math.hypot(hit.x - x, hit.y - y);
      if (away <= Math.max(14, hit.r + 8) && away < closest) {
        closest = away;
        marker = hit;
      }
    }
    if (marker !== undefined) {
      this.#markerSays(marker, "pointer");
      return;
    }
    let best: Hit | undefined;
    let near = 22 * 22;
    for (const hit of this.#hits) {
      const away = Math.max(0, Math.hypot(hit.x - x, hit.y - y) - ((hit.reach ?? 22) - 22));
      if (away ** 2 < near) {
        near = away ** 2;
        best = hit;
      }
    }
    let detail: ChartPick;
    if (best !== undefined) {
      const star = best.kind === "star" ? starByHr(Number(best.key)) : undefined;
      const found = best.kind === "body" ? this.#bodies.find((one) => one.id === best.key) : undefined;
      detail = { kind: best.kind, id: best.key, ...(star === undefined ? {} : { accuracy: pickAccuracy(star) }), ...(found === undefined ? {} : { names: { ...found.names } }) };
      this.#picked = best.kind === "hole" || best.kind === "body" ? undefined : best.key;
      this.#highlight = undefined;
    } else {
      const figure = this.#figureAt(x, y);
      detail = figure === undefined ? { kind: "none", id: null } : { kind: "figure", id: figure.id, ...(figure.abbreviation === undefined ? {} : { abbreviation: figure.abbreviation }) };
      this.#picked = undefined;
      this.#highlight = figure?.id;
    }
    this.dispatchEvent(new CustomEvent<ChartPick>("hoshi-pick", { detail }));
    this.#schedule();
  }

  #figureAt(x: number, y: number): { id: string; abbreviation?: string } | undefined {
    const view = this.#view;
    if (view === undefined) return undefined;
    const { width, height } = this.#size;
    const near = figureUnder(view, width, height, x, y, this.#culture);
    if (near !== undefined) return { id: near.asterism.id, ...(this.#culture.id === "chinese" ? {} : constellationOf(near.asterism.id)) };
    if (this.#culture.id === "chinese") return undefined;
    const found = constellationUnder(view, width, height, x, y);
    if (found === undefined) return undefined;
    const figure = figureById(found.abbreviation, this.#culture);
    return figure === undefined ? undefined : { id: figure.asterism.id, abbreviation: found.abbreviation };
  }
}
