# Contributing

Thank you for helping. Bug reports and ideas go in the [issues](https://github.com/johnmorrisdotca/hoshi-stars/issues).

## The rules

- **No runtime dependencies except kazoku-ui, for the element.** The package is plain TypeScript. `@johnmorrisdotca/kazoku-ui` (the family's view controls) is its one dependency, and only `/chart/element`, `/chart/define`, `/my-sky/element`, `/my-sky/define`, `/flight/element` and `/flight/define` import it: `chartSvg` and every other entry load nothing of it. three.js is an optional peer that only `/flight/element` loads, when its view first goes live.
- **The core is pure.** Every function returns a new value; nothing reads the clock, uses randomness or does I/O. A moment is an explicit argument.
- **Data licences.** Only data a MIT package can pass on goes in. `NOTICE.md` names every source with the sentence relied on and the date read. ESA's catalogues (CC BY-NC) and CC BY-SA or GPL sets are not used.
- **Every export has TSDoc with an `@example`**, and a test that names it.
- **Needs Node 22 or later** to use the package and **22.18 or later** to work on it: the tests and scripts run TypeScript directly.
- **Ports.** 8250 to 8274 (the space packages share 8200 to 8299, 25 each); 8250 is the demo, 8251 the tests, 8252 the pictures; check with `lsof -iTCP:<port> -sTCP:LISTEN` first and stop a server by its process id, never by name.

## Commands

```sh
pnpm check         # Biome, strict types, build, Vitest coverage and the packed package
pnpm lint          # Biome
pnpm typecheck     # strict TypeScript
pnpm test          # Vitest unit tests
pnpm test:coverage # enforce coverage floors and write coverage/index.html
pnpm dev        # build the demo and serve it at http://127.0.0.1:8250/hoshi-stars/
pnpm test:readme # run every example of the README and the guides against the built package
pnpm test:usage --no-browser # check the packed examples without opening a browser
pnpm images     # retake the thumbnail, dark thumbnail and icon (docs/images)
pnpm revisions  # counts each constellation's revision from its pictures, and keeps scripts/revisions.json and src/data/revisions.ts
pnpm revisions --release  # at a release only: as pnpm revisions, and stamps the revisions marked next with package.json's new version
pnpm test:demo  # Chromium and WebKit on a phone and a desk, with screenshots and axe in Chromium
pnpm test:usage # build and check the packed examples, including the browser
pnpm docs:check # build and check the documentation site
pnpm test:freeze # check that WebGL rests and stays within its drawing budgets
```

Add a line to `CHANGELOG.md` under **Unreleased** for every change.

The Playwright server uses port 8251 by default. Set `TEST_PORT` to use another free port in the package’s block. Refresh screenshots in the same Linux x64 Playwright image as CI, with `pnpm test:demo:one e2e/visual.demo.ts --project=chromium-desk --update-snapshots`.

Playwright の既定ポートは 8251 です。このパッケージの範囲内で空いている別のポートを指定するには `TEST_PORT` を設定します。基準画像の更新には CI と同じ Linux x64 の Playwright イメージで `pnpm test:demo:one e2e/visual.demo.ts --project=chromium-desk --update-snapshots` を実行します。

`pnpm test:usage --no-browser` は、ブラウザーを開かずにパッケージの使用例を検査します。

## Releasing

Make a release commit (bump `package.json`, move the changelog's Unreleased block under the version) and push it. The Release workflow (Actions, Release, Run workflow, from `main`) checks the tag, runs `pnpm check` and publishes by npm trusted publishing, which names `release.yml`. Nobody publishes from a laptop.

## Versions, revisions and ids

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

- **Patch**: fixes that do not change any drawing.
- **Minor**: new stars, constellations and objects, pictures redrawn (always listed in `CHANGELOG.md` and in `revisions.json`), and new options.
- **Major**: removing an id or an export, or a breaking change to the API.

Anyone who needs a frozen look pins an exact version. Old versions stay on npm and on the CDN, and old drawings are not kept inside the package.

- **An id is permanent.** Never remove one or rename one away. To rename a constellation, change its id and add the old id and the new one to `RENAMED_IDS` in `src/revisions.ts`. `constellation()`, `starsIn()` and `constellationThumbnail()` then find the new constellation by the old id, the picture files are written under both, and `pnpm revisions` moves its ledger entry to the new id and refuses a released id that is neither a constellation nor in that map.
- **Revisions are counted, not typed.** `scripts/revisions.json` is the ledger: for each constellation, a list of `{ revision, version, hash }`, where the hash is a fingerprint of its light and dark pictures at 480 units. `pnpm revisions` adds a revision when the hash changes, marked `next`, and pictures changed again before the release are still the one revision. Commit the ledger and `src/data/revisions.ts` with the redraw, never edit them by hand, and list the redrawn constellation in the changelog. A change that leaves the pictures as they were (a doc, a word, a star portrait) changes no revision.
- **At a release**, after the version is bumped and *Unreleased* is moved in `CHANGELOG.md`, run `pnpm revisions --release`: it stamps each revision marked `next` with the new version, and a test fails until it is done. `pnpm build` writes the ledger into the package as `revisions.json`, with each constellation's current revision, the version it first shipped in, and its history.
