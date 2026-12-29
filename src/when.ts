// A moment, as accepted by the star functions: a `Date` or milliseconds since 1970 (UTC as JavaScript counts it). Pure: no DOM.

/** The J2000.0 epoch (2000 January 1, 12:00 UTC, which is TT to within the 64 seconds this package ignores) in milliseconds since 1970. */
export const J2000_MS = 946_728_000_000;

/**
 * A moment: a `Date` or a number of milliseconds since 1970 (UTC, as JavaScript counts).
 *
 * @example
 * ```ts
 * import { starPosition, starByName, type When } from "@johnmorrisdotca/hoshi-stars";
 *
 * const when: When = new Date(Date.UTC(2026, 10, 7));
 * console.log(starPosition(starByName("Sirius")!, when).declination.toFixed(4));
 * ```
 */
export type When = Date | number;

/** Converts a moment to milliseconds since 1970 without modifying a `Date`. Throws for an invalid `Date`, a non-finite number or anything else, naming the argument and the value. */
export function moment(when: When, name = "when"): number {
  if (typeof when === "number") {
    if (Number.isFinite(when)) return when;
  } else if (typeof (when as Date | undefined)?.getTime === "function") {
    const ms = when.getTime();
    if (Number.isFinite(ms)) return ms;
  } else throw new TypeError(`${name} must be a Date or a number of milliseconds since 1970, got ${typeof when}`);
  throw new RangeError(`${name} must be a valid Date or a finite number of milliseconds since 1970, got ${String(when)}`);
}

/**
 * A moment on the date to pass to `nightOf`. In twilight before local noon,
 * use the previous evening. Eighteen hours back leaves room for a clock change.
 *
 * @example
 * ```ts
 * nightDate(Date.UTC(2026, 5, 22, 9), "Etc/GMT+7"); // June 21 in Vancouver
 * ```
 */
export function nightDate(ms: number, timeZone?: string): number {
  const hour = new Intl.DateTimeFormat("en-CA", { timeZone, hourCycle: "h23", hour: "numeric" }).format(ms);
  return Number(hour) < 12 ? ms - 18 * 3_600_000 : ms;
}
