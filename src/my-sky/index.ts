// "My sky": the sky as someone outdoors sees it at a given place and moment. This entry has the maths: the rotation from star coordinates to your horizon; the Sun; the Moon's position, phase, rise and set; the five bright planets; and the camera of a view that
// looks around and up. Pure: no DOM and no clock. The element that draws it is `@johnmorrisdotca/hoshi-stars/my-sky/element` (`<hoshi-my-sky>`, defined by `/my-sky/define`).
export { paintBackground, skyColours } from "./background.ts";
export { altitudeAzimuth, localFrame, type Direction, type LocalFrame } from "./frame.ts";
export { moonHorizontal, moonPhase, moonPosition, moonRiseSet, type MoonPhase, type MoonPhaseName, type MoonPosition } from "./moon.ts";
export { limitingMagnitude, skyReport, type MoonInSky, type PlanetInSky, type SkyReport } from "./report.ts";
export { NAKED_EYE_PLANETS, planetPlaces, type NakedEyePlanet, type PlanetPlace } from "./planets.ts";
export { cleanMarks, MARKS_MAX, sameMarks, type SkyMark } from "./marks.ts";
export { sunPlace } from "./sun.ts";
export { resolveStarId, resolveTarget, type ResolvedTarget } from "./target-stars.ts";
export { glideView, locate, parseTarget, riseAndSet, targetInSky, viewOfGroup, viewOfObject, type ParsedTarget, type RiseAndSet, type SkyLocator, type SkyPoint, type SkyTarget, type TargetInSky } from "./target.ts";
export { cameraAxes, clampView, degreesPerPixel, directionAt, FOV_MAX, FOV_MIN, openingHeading, PITCH_MAX, PITCH_MIN, projectDirection, viewScale, type CameraAxes, type ScreenSpot, type SkyCamera } from "./view.ts";
export { COMPASS, compassPoint, mySkyWords, say, type CompassPoint, type MySkyLanguage, type MySkyWords } from "./words.ts";
