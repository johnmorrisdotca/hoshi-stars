// What you can see tonight: the Sun against the Almanac's own worked values, the airmass against Kasten and Young's, and Sirius and Polaris from known places and hours.
import assert from "node:assert/strict";
import { test } from "vitest";
import { moonHorizontal, moonPhase } from "../src/my-sky/moon.ts";
import { horizontal } from "../src/sky.ts";
import { starByName, starPosition } from "../src/stars.ts";
import { airmass, brightestOfSeason, moonGlare, nightOf, SKY_LIMITS, starsBelowHorizon, sunAltitude, sunPosition, twilightOf, visibleStars } from "../src/tonight.ts";
import { nightDate } from "../src/when.ts";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const HOUR = 3_600_000;
const start = Date.UTC(2026, 10, 8, 0);
const names = (when: number, observer = vancouver, sky = {}): string[] => visibleStars({ observer, when, sky }).stars.map((s) => s.star.name ?? "");

test("the Sun: the solstice and the equinox, to a tenth of a degree", () => {
  assert.ok(Math.abs(sunPosition(Date.UTC(2026, 5, 21, 8, 24)).declination - 23.44) < 0.1);
  assert.ok(Math.abs(sunPosition(Date.UTC(2026, 11, 21, 15, 50)).declination + 23.44) < 0.1);
  assert.ok(Math.abs(sunPosition(Date.UTC(2026, 2, 20, 14, 46)).declination) < 0.1);
  // Almanac example: 2000 January 1 at 12 UT, the Sun's declination is -23.03 and its right ascension 281.3
  const noon2000 = sunPosition(Date.UTC(2000, 0, 1, 12));
  assert.ok(Math.abs(noon2000.declination + 23.03) < 0.05, String(noon2000.declination));
  assert.ok(Math.abs(noon2000.rightAscension - 281.3) < 0.2, String(noon2000.rightAscension));
});

test("the Sun is high at noon and far down at midnight, and the twilight names follow", () => {
  assert.ok(sunAltitude(vancouver, Date.UTC(2026, 5, 21, 20)) > 60);
  assert.ok(sunAltitude(vancouver, Date.UTC(2026, 10, 8, 8)) < -18);
  assert.deepEqual([twilightOf(30), twilightOf(-1), twilightOf(-3), twilightOf(-9), twilightOf(-15), twilightOf(-25)], ["day", "civil", "civil", "nautical", "astronomical", "night"]);
  assert.throws(() => twilightOf(Number.NaN), RangeError);
});

test("airmass: 1 at the zenith, 2 at 30 degrees, about 38 at the horizon", () => {
  assert.ok(Math.abs(airmass(90) - 1) < 0.001);
  assert.ok(Math.abs(airmass(30) - 2) < 0.01);
  assert.ok(Math.abs(airmass(0) - 38) < 0.5);
  assert.throws(() => airmass(-1), RangeError);
  assert.throws(() => airmass(91), RangeError);
});

test("Polaris: up every hour of the night from mid-northern latitudes, never from the far south", () => {
  for (const latitude of [30, 45, 60]) {
    for (let hour = 0; hour < 24; hour += 1) {
      const when = start + hour * HOUR;
      const sky = visibleStars({ observer: { latitude, longitude: 0 }, when });
      if (sky.twilight === "night") assert.ok(sky.stars.some((s) => s.star.name === "Polaris"), `Polaris at latitude ${latitude}, hour ${hour}`);
    }
  }
  for (let hour = 0; hour < 24; hour += 1) assert.ok(!names(start + hour * HOUR, { latitude: -60, longitude: 0 }).includes("Polaris"), `hour ${hour}`);
  // on the equator Polaris is at the horizon, where the air takes it
  assert.ok(!names(start, { latitude: 0, longitude: 0 }, {}).includes("Polaris"));
});

test("Polaris stands as high as the latitude, and the answer carries it", () => {
  const sky = visibleStars({ observer: vancouver, when: Date.UTC(2026, 10, 8, 8) });
  const polaris = sky.stars.find((s) => s.star.name === "Polaris")!;
  assert.ok(Math.abs(polaris.altitude - 49.28) < 1.1);
  assert.ok(polaris.azimuth < 3 || polaris.azimuth > 357);
  assert.ok(polaris.apparentMagnitude > polaris.star.magnitude);
  assert.equal(polaris.ease, "easy");
});

test("Sirius: not in daylight, up on a winter night, and never from the far north", () => {
  assert.ok(!names(Date.UTC(2026, 10, 8, 20)).includes("Sirius"));
  assert.equal(visibleStars({ observer: vancouver, when: Date.UTC(2026, 10, 8, 20) }).twilight, "day");
  assert.equal(visibleStars({ observer: vancouver, when: Date.UTC(2026, 10, 8, 20) }).stars.length, 0);
  // Sirius culminates near 2 am in early November: well up, the brightest star of the sky
  const sky = visibleStars({ observer: vancouver, when: Date.UTC(2026, 10, 8, 10) });
  assert.equal(sky.stars[0]!.star.name, "Sirius");
  assert.ok(sky.stars[0]!.altitude > 15);
  // declination -16.7: it never rises north of latitude 73.3
  for (let hour = 0; hour < 24; hour += 1) assert.ok(!names(start + hour * HOUR, { latitude: 75, longitude: 0 }, { limit: "dark" }).includes("Sirius"));
  const at = (latitude: number) => horizontal(starPosition(starByName("Sirius")!), { latitude, longitude: 0 }, start).altitude;
  assert.ok(at(75) < 0);
  assert.ok(at(60) < 25);
});

test("twilight and the site's darkness lower the limit, and the Moon lowers it more", () => {
  const dusk = Date.UTC(2026, 10, 9, 1, 30);
  const evening = visibleStars({ observer: vancouver, when: dusk });
  assert.ok(evening.twilight === "civil" || evening.twilight === "nautical");
  assert.ok(evening.limitingMagnitude < 5);
  const dark = visibleStars({ observer: vancouver, when: Date.UTC(2026, 10, 8, 10) });
  const city = visibleStars({ observer: vancouver, when: Date.UTC(2026, 10, 8, 10), sky: { limit: "city" } });
  assert.equal(dark.limitingMagnitude, SKY_LIMITS.rural);
  assert.equal(city.limitingMagnitude, SKY_LIMITS.city);
  assert.ok(city.stars.length < dark.stars.length / 3);
  assert.ok(city.stars.every((s) => s.apparentMagnitude <= SKY_LIMITS.city));
  assert.equal(visibleStars({ observer: vancouver, when: Date.UTC(2026, 10, 8, 10), sky: { moonPenalty: 2 } }).limitingMagnitude, SKY_LIMITS.rural - 2);
  // a passed penalty wins; with none passed, the worked-out glare is what the limit falls by
  const night = Date.UTC(2026, 11, 24, 8);
  const glare = moonGlare(vancouver, night);
  assert.ok(moonHorizontal(vancouver, night).altitude > 0);
  assert.ok(Math.abs(glare - 2 * moonPhase(night).illuminated) < 1e-9);
  assert.equal(visibleStars({ observer: vancouver, when: night }).limitingMagnitude, SKY_LIMITS.rural - glare);
  assert.equal(visibleStars({ observer: vancouver, when: night, sky: { moonPenalty: 0 } }).limitingMagnitude, SKY_LIMITS.rural);
});

test("extinction dims a star low in the sky, and minAltitude and all behave", () => {
  const when = Date.UTC(2026, 10, 8, 10);
  const everything = visibleStars({ observer: vancouver, when, sky: { all: true } });
  assert.ok(everything.stars.some((s) => s.ease === "not tonight"));
  assert.ok(everything.stars.every((s) => s.altitude > 0));
  const low = everything.stars.filter((s) => s.altitude < 5);
  assert.ok(low.every((s) => s.apparentMagnitude > s.star.magnitude + 0.2));
  const high = visibleStars({ observer: vancouver, when, sky: { minAltitude: 30 } });
  assert.ok(high.stars.length > 0 && high.stars.every((s) => s.altitude >= 30));
  const sorted = [...high.stars].sort((a, b) => a.apparentMagnitude - b.apparentMagnitude);
  assert.deepEqual(high.stars.map((s) => s.star.hr), sorted.map((s) => s.star.hr));
  const easy = visibleStars({ observer: vancouver, when, sky: { extinction: 0 } });
  assert.ok(easy.stars.length >= visibleStars({ observer: vancouver, when }).stars.length);
});

test("stars below the horizon stay below it and are no fainter than the cut", () => {
  const night = Date.UTC(2026, 10, 8, 10);
  const below = starsBelowHorizon({ observer: vancouver, when: night, magnitude: 3 });
  assert.ok(below.length > 0);
  for (const one of below) {
    assert.ok(one.altitude <= 0 && one.altitude >= -18);
    assert.ok(one.star.magnitude <= 3);
  }
  assert.equal(starsBelowHorizon({ observer: vancouver, when: night, magnitude: -5 }).length, 0);
  assert.throws(() => starsBelowHorizon({ observer: vancouver, when: night, magnitude: 3, floor: 1 }), /floor/);
});

test("a number for the limit and a given Sun altitude, and bad input says what it got", () => {
  const bright = visibleStars({ observer: vancouver, when: 0, sky: { limit: 1, sunAltitude: -30 } });
  assert.equal(bright.twilight, "night");
  assert.ok(bright.stars.every((s) => s.apparentMagnitude <= 1));
  assert.throws(() => visibleStars({ observer: vancouver, when: Number.NaN }), RangeError);
  assert.throws(() => visibleStars({ observer: { latitude: 95, longitude: 0 }, when: 0 }), RangeError);
  assert.throws(() => visibleStars({ observer: vancouver, when: 0, sky: { limit: "bright" as never } }), /sky\.limit/);
  assert.throws(() => visibleStars({ observer: vancouver, when: 0, sky: { extinction: -1 } }), /sky\.extinction/);
  assert.throws(() => visibleStars({ observer: vancouver, when: 0, sky: { moonPenalty: -1 } }), /sky\.moonPenalty/);
});

test("a season's evening names the stars that are up then: Orion in winter, Vega in summer", () => {
  const winter = brightestOfSeason("winter", vancouver).map((row) => row.star.name);
  const summer = brightestOfSeason("summer", vancouver).map((row) => row.star.name);
  assert.ok(winter.includes("Betelgeuse") && winter.includes("Rigel"), winter.join(", "));
  assert.equal(winter.includes("Vega"), false);
  assert.ok(summer.includes("Vega"), summer.join(", "));
  assert.equal(summer.includes("Betelgeuse"), false);
  assert.equal(brightestOfSeason("winter", vancouver, { count: 3 }).length, 3);
  assert.throws(() => brightestOfSeason("monsoon" as never, vancouver), /season/);
});

const pacific = { timeZone: "America/Vancouver" };
// Pacific standard time as a fixed offset: the zone rules of November are the tz database's to change
const standard = { timeZone: "Etc/GMT+8" };
const clockIn = (ms: number, timeZone: string): string => new Intl.DateTimeFormat("en-CA", { timeZone, hourCycle: "h23", hour: "2-digit", minute: "2-digit" }).format(ms);

test("nightOf: the darkest moment is solar midnight, found by the lowest Sun, not the clock's midnight (Vancouver, November)", () => {
  const night = nightOf(vancouver, Date.UTC(2026, 10, 8, 20), standard);
  // solar midnight is at 23:56 Pacific standard time that evening: the Sun is lowest there, and lower than at 00:00 by the clock
  assert.equal(clockIn(night.when, "Etc/GMT+8"), "23:56");
  assert.ok(night.sunAltitude < sunAltitude(vancouver, night.when + 60_000) && night.sunAltitude < sunAltitude(vancouver, night.when - 60_000));
  assert.ok(night.sunAltitude < sunAltitude(vancouver, Date.UTC(2026, 10, 9, 8)));
  assert.equal(night.twilight, "night");
  assert.equal(night.dark, true);
  // any moment on that local date gives the same night, and a Date is as good as milliseconds
  assert.equal(nightOf(vancouver, new Date(Date.UTC(2026, 10, 8, 18, 30)), standard).when, night.when);
  assert.equal(nightOf(vancouver, Date.UTC(2026, 10, 8, 9), standard).when, night.when);
});

test("nightOf follows daylight saving time: the clock time of solar midnight jumps an hour when the clocks go forward", () => {
  const before = nightOf(vancouver, Date.UTC(2026, 2, 7, 20), pacific);
  const after = nightOf(vancouver, Date.UTC(2026, 2, 8, 20), pacific);
  assert.equal(clockIn(before.when, "America/Vancouver"), "00:23");
  assert.equal(clockIn(after.when, "America/Vancouver"), "01:23");
  assert.ok(Math.abs(after.when - before.when - 24 * HOUR) < 3 * 60_000);
  // the evening time is the clock's: 22:00 is 06:00 UTC the next day on standard time and 05:00 on daylight saving time
  assert.equal(nightOf(vancouver, Date.UTC(2026, 10, 8, 20), { ...standard, at: "22:00" }).when, Date.UTC(2026, 10, 9, 6));
  assert.equal(nightOf(vancouver, Date.UTC(2026, 6, 8, 20), { ...pacific, at: "22:00" }).when, Date.UTC(2026, 6, 9, 5));
  // the small hours after the evening: 01:30 belongs to the same night
  assert.equal(nightOf(vancouver, Date.UTC(2026, 10, 8, 20), { ...standard, at: "01:30" }).when, Date.UTC(2026, 10, 9, 9, 30));
});

test("nightOf: Vancouver at midsummer has no astronomical night, so the darkest moment comes with dark false", () => {
  const june = nightOf(vancouver, Date.UTC(2026, 5, 21, 20), pacific);
  assert.equal(june.dark, false);
  assert.equal(june.twilight, "astronomical");
  assert.ok(june.sunAltitude < -17 && june.sunAltitude > -18);
  assert.equal(clockIn(june.when, "America/Vancouver"), "01:14");
  assert.equal(nightOf(vancouver, Date.UTC(2026, 5, 21, 20), { ...pacific, at: "22:00" }).dark, false);
});

test("nightDate uses the previous evening for morning twilight in the chosen zone", () => {
  const morning = Date.UTC(2026, 5, 22, 9);
  const evening = Date.UTC(2026, 5, 22, 6);
  const timeZone = "Etc/GMT+7";
  assert.equal(nightDate(evening, timeZone), evening);
  assert.equal(nightOf(vancouver, nightDate(morning, timeZone), { timeZone }).when, nightOf(vancouver, evening, { timeZone }).when);
});

test("nightOf: Tokyo", () => {
  const tokyo = { latitude: 35.68, longitude: 139.69 };
  const night = nightOf(tokyo, Date.UTC(2026, 11, 12, 3), { timeZone: "Asia/Tokyo" });
  assert.equal(clockIn(night.when, "Asia/Tokyo"), "23:35");
  assert.equal(night.dark, true);
  assert.equal(nightOf(tokyo, Date.UTC(2026, 11, 12, 3), { timeZone: "Asia/Tokyo", at: "22:00" }).when, Date.UTC(2026, 11, 12, 13));
  // the evening of 12 December is the 12th's night, whichever clock hour of the 12th is asked
  assert.equal(nightOf(tokyo, Date.UTC(2026, 11, 11, 15, 30), { timeZone: "Asia/Tokyo" }).when, night.when);
});

test("nightOf: Tromso has no darkness at midsummer and only twilight in August, and a polar night in December", () => {
  const tromso = { latitude: 69.65, longitude: 18.96 };
  const oslo = { timeZone: "Europe/Oslo" };
  const june = nightOf(tromso, Date.UTC(2026, 5, 21, 12), oslo);
  assert.equal(june.dark, false);
  assert.equal(june.twilight, "day");
  assert.ok(june.sunAltitude > 0 && june.sunAltitude < 5);
  const august = nightOf(tromso, Date.UTC(2026, 7, 15, 12), oslo);
  assert.equal(august.dark, false);
  assert.equal(august.twilight, "nautical");
  assert.equal(nightOf(tromso, Date.UTC(2026, 11, 15, 12), oslo).dark, true);
});

test("nightOf names a bad argument", () => {
  assert.throws(() => nightOf(vancouver, Date.UTC(2026, 10, 8), { at: "10pm" }), RangeError);
  assert.throws(() => nightOf(vancouver, Date.UTC(2026, 10, 8), { at: "24:00" }), RangeError);
  assert.throws(() => nightOf(vancouver, Date.UTC(2026, 10, 8), { timeZone: "Mars/Olympus" }), RangeError);
  assert.throws(() => nightOf(vancouver, Number.NaN), RangeError);
  assert.throws(() => nightOf({ latitude: 95, longitude: 0 }, 0), RangeError);
});
