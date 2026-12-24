// The shapes of the figure lines: a box, the settings, a figure on the screen, a figure's name and the lines object itself. Moved out of figure-lines.ts as they were; figure-lines.ts re-exports them.
import type { Culture } from "./culture.ts";
import type { LabelStyle } from "./label-style.ts";
import type { CoverMask, NameLanguage, SkyProjector, SkyView } from "./star-names.ts";

/**
 * A rectangle in the page's pixels, for the boxes a figure's name must stay clear of (`StarNames.labels` are such boxes). A box that also has the star's place (`x`, `y`) and the radius of its `ring` keeps the name off the ring too.
 *
 * @example
 * ```ts
 * import type { Box } from "@johnmorrisdotca/hoshi-stars/sky-labels";
 *
 * const panel: Box = { x0: 0, y0: 0, x1: 200, y1: 40 };
 * console.log(panel.x1 - panel.x0);
 * ```
 */
export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  x?: number;
  y?: number;
  ring?: number;
}

/**
 * What the lines are.
 *
 * @example
 * ```ts
 * import type { FigureLinesSettings } from "@johnmorrisdotca/hoshi-stars/sky-labels";
 *
 * const settings: FigureLinesSettings = { strength: 0.2, lang: "ja", reach: 16 };
 * console.log(settings.strength);
 * ```
 */
export interface FigureLinesSettings {
  /** The strength of the lines that are not under the pointer, 0 to 1. 0 draws nothing at all; if omitted, `DEFAULT_LINE_STRENGTH` (0.16). */
  strength?: number;
  /** How near a line the pointer must be to pick its figure, in pixels. 14 by default; a finger may want more. */
  reach?: number;
  /** The radius in pixels of a star's dot, which a figure's name must not cover: 3 by default. */
  dotRadius?: number;
  /** A line longer than this many pixels is left out: a page that draws the whole sky flat uses it to drop the lines that cross the seam. If omitted, no line is dropped for its length. */
  maxLength?: number;
  /**
   * The language of the figure's name when it is picked: `en` gives the Latin name (`Canis Major`), `ja` the Japanese (`おおいぬ座`). `en` by default. In a culture's sky a constellation is named the
   * same way, an asterism by its English name (`Subaru`, `Big Dipper`) or in Japanese by its reading in kana (`すばる`), and a figure with no name in the language by its own (`北斗`).
   */
  lang?: NameLanguage;
  /**
   * The sky culture whose figures are drawn (`japanese` or `chinese` from `@johnmorrisdotca/hoshi-stars/cultures/…`, or one made with `defineCulture`): its figures, in its order, each keyed by
   * its id. If omitted, the IAU's 88 constellations. Passing a new culture to `set` clears the selection.
   */
  culture?: Culture | undefined;
  /** The style of the selected figure's name (`labelStyle`); by default a plain, understated one. */
  style?: Partial<LabelStyle>;
}

/**
 * One figure on the screen: where its lines are in `FigureLines.segments`, and its name's spot. The objects are reused by the next `update`.
 *
 * @example
 * ```ts
 * import type { FigureOnScreen } from "@johnmorrisdotca/hoshi-stars/sky-labels";
 *
 * const lines = (figure: FigureOnScreen): number => figure.end - figure.start;
 * console.log(typeof lines);
 * ```
 */
export interface FigureOnScreen {
  /** The constellation's IAU abbreviation (`Ori`); in a culture's sky, the figure's id (`Ori` for a constellation, `subaru`, `bei3-dou3`). */
  abbreviation: string;
  /** The figure's lines are the segments from `start` up to (not including) `end`; if the two are equal, none are in view. */
  start: number;
  end: number;
  /** The box the figure's lines in view take: its left, top, right and bottom edges. */
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** The middle of that box across: where its name is centred. */
  x: number;
}

/**
 * The name of the selected figure and where to draw it, centred on `x`, with its baseline at `y`: clear above the figure, and never over a star's name.
 *
 * @example
 * ```ts
 * import type { FigureName } from "@johnmorrisdotca/hoshi-stars/sky-labels";
 *
 * const draw = (name: FigureName): string => `${name.text} at ${Math.round(name.x)},${Math.round(name.y)}`;
 * console.log(typeof draw);
 * ```
 */
export interface FigureName {
  /** The name with the look's case applied. */
  text: string;
  /** The centre of the text and its baseline, in the page's pixels. It sits above the top of the figure; where the figure reaches the top of the view it goes below; and it moves to avoid any box passed to `update` as `avoid`. */
  x: number;
  y: number;
  anchor: "middle";
}

/**
 * The figures of one sky. `update` lays out the lines for the current screen; `point` selects the figure under the pointer.
 *
 * @example
 * ```ts
 * import type { FigureLines } from "@johnmorrisdotca/hoshi-stars/sky-labels";
 *
 * const total = (lines: FigureLines): number => lines.figures.reduce((sum, f) => sum + f.end - f.start, 0);
 * console.log(typeof total);
 * ```
 */
export interface FigureLines {
  /** The current settings, with the strength clamped to 0 to 1. */
  readonly settings: Readonly<FigureLinesSettings & { strength: number }>;
  /** The current style of the selected figure's name. */
  readonly style: Readonly<LabelStyle>;
  /** The line endpoints from the last `update`, four numbers per line: x and y of one end, then of the other. The array is reused until `set` receives a new culture; read only up to `4 * count`. */
  readonly segments: Float32Array;
  /** How many lines the last `update` laid out. */
  readonly count: number;
  /** The figures (the 88, in the order of the catalogue, or the culture's, in its order), each with the lines of `segments` that belong to it. */
  readonly figures: readonly FigureOnScreen[];
  /** The figure the pointer is on, or `undefined`. */
  readonly picked: FigureOnScreen | undefined;
  /** The selected figure's name and where to draw it, or `undefined` when none is selected. */
  readonly name: FigureName | undefined;
  /**
   * Change the settings; the next `update` uses them. Every setting is replaced, so `set({ strength })` on its own resets the rest (the 88 constellations, English, default style). To keep them, use
   * `lines.set({ ...lines.settings, strength })`. A new `culture` rebuilds the figures, so `segments` and `figures` are new objects afterwards.
   */
  set(settings: FigureLinesSettings): void;
  /** The opacity for a figure's lines: 1 for the selected figure, the strength for every other, and 0 for all when the strength is 0. */
  opacityOf(figure: FigureOnScreen): number;
  /**
   * Lays out the lines for the current screen. Call it when the view, size or settings change. A selected figure that is no longer in view is deselected.
   * A line with both ends behind `covered` is left out, and a line that crosses it is cut where it meets the body. A figure cannot be selected through the body, and no name is placed on the body.
   *
   * @param project - Returns where a star is on the screen.
   * @param view - The area of the screen the lines are drawn in.
   * @param avoid - Optional: boxes the selected figure's name must avoid, such as `StarNames.labels` (the array may be the live one; it is read when a name is placed).
   * @param covered - Optional: the same cover that star names use. It returns true where a body hides the sky.
   * @returns How many lines are in view.
   */
  update(project: SkyProjector, view: SkyView, avoid?: readonly Box[], covered?: CoverMask): number;
  /**
   * Reports where the pointer (or a finger) is, in page pixels; call it with no arguments when the pointer has left. It selects the figure with the line or star nearest that point, within `reach` pixels. Pointing at one of a figure's stars selects the whole figure, just like pointing at a line.
   *
   * @param x - The pointer's x.
   * @param y - The pointer's y.
   * @returns `true` when the selection changed and the page should redraw; `false` when nothing needs redrawing.
   */
  point(x?: number, y?: number): boolean;
  /**
   * Selects the next or previous figure in view (for keyboard use), in catalogue order, wrapping around and skipping figures with no line in view. With nothing selected, `1` starts at the first and `-1` at the last.
   *
   * @param direction - `1` for the next figure, `-1` for the one before.
   * @returns `true` when the selection changed; `false` when no figure is in view or the strength is 0.
   */
  step(direction: 1 | -1): boolean;
}
