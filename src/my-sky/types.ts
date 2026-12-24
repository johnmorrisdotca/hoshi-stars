// The types of <hoshi-my-sky>'s event details (view, pick, target and mark) and of its report. element.ts re-exports them.
import type { ResolvedTarget } from "./target-stars.ts";
import type { SkyView } from "./hands.ts";
import type { SkyReport } from "./report.ts";
import type { SkyTarget, TargetInSky } from "./target.ts";

/**
 * The detail of `hoshi-sky-view`: which way the view faces now, with `final` once the movement has ended.
 *
 * @example
 * ```ts no-run
 * import type { MySkyViewDetail } from "@johnmorrisdotca/hoshi-stars/my-sky/element";
 *
 * document.querySelector("hoshi-my-sky")!.addEventListener("hoshi-sky-view", (event) => {
 *   const { heading, pitch, fov, final } = (event as CustomEvent<MySkyViewDetail>).detail;
 *   if (final) console.log(`facing ${Math.round(heading)}, looking ${Math.round(pitch)} up, ${Math.round(fov)} across`);
 * });
 * ```
 */
export interface MySkyViewDetail extends SkyView {
  final: boolean;
}

/**
 * The detail of `hoshi-sky-pick`: a tap hit the Sun (`kind` `sun`), the Moon (`moon`), a planet (`planet`, `id` its name in lower case), a constellation (`figure`, `id` its three-letter abbreviation) or nothing (`none`).
 *
 * @example
 * ```ts no-run
 * import type { MySkyPick } from "@johnmorrisdotca/hoshi-stars/my-sky/element";
 *
 * document.querySelector("hoshi-my-sky")!.addEventListener("hoshi-sky-pick", (event) => {
 *   const { kind, id } = (event as CustomEvent<MySkyPick>).detail;
 *   console.log(kind, id);
 * });
 * ```
 */
export interface MySkyPick {
  kind: "sun" | "moon" | "planet" | "figure" | "none";
  id: string | null;
}

/**
 * The detail of `hoshi-sky-target`, sent when the view reaches the target (`reached` true), or when the reader or page turns it away first (`reached` false): the target as set, its name in the displayed language, its position and whether it is up.
 *
 * @example
 * ```ts no-run
 * import type { MySkyTargetDetail } from "@johnmorrisdotca/hoshi-stars/my-sky/element";
 *
 * document.querySelector("hoshi-my-sky")!.addEventListener("hoshi-sky-target", (event) => {
 *   const { label, up, reached } = (event as CustomEvent<MySkyTargetDetail>).detail;
 *   if (reached) console.log(up ? `${label} is up` : `${label} is below the horizon`);
 * });
 * ```
 */
export interface MySkyTargetDetail {
  /** The target as set: the string or the point. */
  target: SkyTarget;
  /** What it is: `star`, `constellation`, `planet`, `moon`, `sun` or `point`. */
  kind: ResolvedTarget["kind"];
  /** Its name in the displayed language. */
  label: string;
  /** Whether the view reached it. */
  reached: boolean;
  /** Its current position, and whether it is up. */
  altitude: number;
  azimuth: number;
  up: boolean;
}

/**
 * The detail of `hoshi-sky-mark`, sent when one of the page's marks is pressed (by tap, or with Enter or Space on its button): the mark's data.
 *
 * @example
 * ```ts no-run
 * import type { MySkyMarkDetail } from "@johnmorrisdotca/hoshi-stars/my-sky/element";
 *
 * document.querySelector("hoshi-my-sky")!.addEventListener("hoshi-sky-mark", (event) => {
 *   console.log((event as CustomEvent<MySkyMarkDetail>).detail.id);
 * });
 * ```
 */
export interface MySkyMarkDetail {
  id: string;
  label: string;
  kind: string | undefined;
  azimuth: number;
  altitude: number;
}

/**
 * The target in `sky`: its position, whether it is up (`up`), its next `rise` and `set`, whether it is `always` or `never` up there, its kind and its name in each language.
 *
 * @example
 * ```ts no-run
 * import type { MySkyTargetReport } from "@johnmorrisdotca/hoshi-stars/my-sky/element";
 *
 * const say = (t: MySkyTargetReport): string => `${t.label.en} is ${t.up ? "up" : "down"}`;
 * console.log(typeof say);
 * ```
 */
export interface MySkyTargetReport extends TargetInSky {
  kind: ResolvedTarget["kind"];
  label: { en: string; ja: string };
}

/**
 * What the element's `sky` property gives: the Sun, the Moon and the planets (`SkyReport`) and the target, or `null` when there is no target (or it matches nothing).
 *
 * @example
 * ```ts no-run
 * import type { MySkyReport } from "@johnmorrisdotca/hoshi-stars/my-sky/element";
 *
 * const up = (report: MySkyReport): boolean => report.target?.up === true;
 * console.log(typeof up);
 * ```
 */
export interface MySkyReport extends SkyReport {
  target: MySkyTargetReport | null;
}
