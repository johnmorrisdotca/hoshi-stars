# Agents: start here

<!--
Template: kazoku-ui templates/AGENTS.md. When adopting it, copy it to the repo root and fill in Facts. For updates, copy only the text above the marker from this source so package rules stay in sync.
-->

## Read first

- **Family rules.** Before work, fast-forward any spx-stats checkout with `git pull --ff-only` to get current policy. Read its `AGENTS.md` section on who may change what and [`docs/package-work.md`](https://github.com/spxis/spx-stats/blob/main/docs/package-work.md) for board, check, release and hand-off rules.
- **Repo rules.** Before work, read `CONTRIBUTING.md`, the README and Facts for this repo's commands, board, port block, checks, release path and hand-off project.

## Work

- **Board.** To keep work and counts on one board, use the board in Facts with title `<title prefix>: ...` and `--area <title prefix>`. In spx-stats `web/`, list with `pnpm task --board <board> list`, read the full ticket, then use `pnpm task --board <board> claim <id> <who>` with the full ID and the actor as one argument. Claim before work. File and report separate tickets for out-of-scope findings. Leave `done` to the coordinator.
- **Shared look and parts.** When building family pages, use kazoku-ui's header, single Menu, footer and styles so visitors find the same controls. File gaps in shared parts as `kazoku-ui:` tickets on the `kazoku-ui` board and fix them at the source to avoid local copies or workarounds. See kazoku-ui `docs/guides/family-look.md`.
- **Worktrees.** Start in a new worktree from `origin/main` with one agent per repo. Leave the main checkout and other agents' worktrees alone so parallel work stays isolated.
- **Ports.** Use only the block in Facts. Before binding a port, run `lsof -iTCP:<port> -sTCP:LISTEN`. Stop only your own process by PID. Do not use `pkill`, which can stop another session's server.
- **Commits.** Use the configured git identity and Conventional Commits with subjects up to 50 characters for consistent history. Keep AI attribution out and stage named paths only to keep each commit scoped.
- **Generated files.** When output needs changing, edit its source and rerun the generator so the next build keeps the change.
- **Demo and site choices.** Use rows (kind, family, model), tabs, a grid or search so the selection and its options fit on one screen. Do not stack or loop accordions or `<details>`. A single small options fold or a code fold beside its demo is fine.
- **Public work.** Keep private hosts, addresses, home paths, logins, tokens and keys out of files, commits and tickets because they can spread. Keep ticket work on its board and leave GitHub issues, pull requests, discussions and comments untouched.
- **Permission.** Use free operations only so spending stays with the owner. Get owner approval for a new package name, first publish, major version, deprecation or licence change because these affect users or publishing rights.
- **Marks.** Keep SPX, SPXN and SPXIS marks out of MIT packages so the licence cannot be mistaken for permission to use the marks.
- **Languages.** Write user-facing words in English and Japanese for both audiences. In reports and hand-offs put the English beside any Japanese. Use one language per docs page so each version reads on its own.

## Checks, release, hand-off

- **Tooling.** When creating or syncing a family repo, apply `templates/tooling/` from kazoku-ui. Use Biome for lint, `pnpm test:coverage` for Vitest and its four coverage thresholds, and `pnpm test:demo` for Playwright screenshots and axe checks. Coverage thresholds only rise. Keep the release-age and build-script settings in pnpm. See kazoku-ui `docs/agents-template.md` for the files and commands.
- **Package standard.** Before release, require the Pages demo, embed page, docs site in English and Japanese, family files and tested usage examples so people can try and use the package. Copy kazoku-ui's `templates/check-standard.mjs` unchanged to `scripts/` so `pnpm check` catches missing items. See kazoku-ui `docs/package-standard.md`.
- **WebGL.** For live WebGL, use `SOFTWARE_GL_ARGS` from `@johnmorrisdotca/kazoku-ui/testing` in every Chromium project in `playwright.config` to keep draws off the GPU. Run `e2e/freeze.demo.*` via `pnpm test:freeze` in CI and pass `freeze-command: pnpm test:freeze` in `release.yml` to catch excess drawing or leaks. Allow at most one pending frame, no draws at rest or out of sight, no growth in live contexts or GPU objects, and at most 6 million canvas pixels and 4096 per side.
- **Browser runs.** To avoid test contention, run one native browser job at a time and close it when finished. Jobs in `kazoku-ci-image` may run up to the machine's image slots (kazoku-ui `docs/guides/browser-lock.md`).
- **Push gate.** Run `git fetch` and rebase before pushing. To keep main green, pass all Facts checks and the full release gate locally (`pnpm check`, browser tests, `pnpm test:usage` and `pnpm test:freeze` for live WebGL), push fast-forward to `main` and confirm CI with `gh run watch`.
- **Main stays green.** Fix or revert a break you caused on `main` within an hour and report it with `coord.py log --kind note` so it won't hide other failures. File flaky tests at once and fix them before rerunning. For shared files, require green branch CI in each repo before landing in any. machine1 checks each `main` daily and lists failures with their owners.
- **Release.** Bump `package.json`, move the CHANGELOG's Unreleased block under the version, push and wait for CI on that commit. Do not tag and do not publish. To avoid duplicates, the coordinator starts Release from `main` in Actions. Call kazoku-ui's `reusable-release.yml` from the repo's `release.yml`, the file named on npm for trusted publishing (kazoku-ui `docs/release-workflow.md`).
- **Release workflow.** It validates `v<version>` against `package.json`, creates a missing tag and publishes only versions absent from npm. With `require-ci-workflow`, green CI on the same commit counts on any branch and skips repeat checks and the freeze. Failed or timed-out CI without a green run blocks release. With no CI gate or conclusive result, the workflow runs the check and any freeze itself.
- **Hand-off.** To pass finished work to the coordinator, write `<ticket-id>.json` with the full ID and run `python3 -I scripts/handoff/handoff.py` from spx-stats with `check <file>` then `write <file>`, each with `SPX_HANDOFF_PROJECT=<hand-off project>` on the same line. Read replies at the start and before finishing, then release the hold with `pnpm task --board <board> release <id> --by <who>` (actor as one argument).
- **Report.** So the coordinator can act, keep the report under 12 lines. Start with `<your name>, ticket <id> (<title>)` and identify subagents as `subagent of <name>`. Include changes, commit SHAs, CI, decisions and new tickets. End with `HAND-OFF WRITTEN: <path>`. Report any stop at once.

<!-- repo-specific: everything below this line belongs to this repo. A template update never touches it. -->

## Facts

| | |
|---|---|
| Package | `@johnmorrisdotca/hoshi-stars` |
| Repo | `johnmorrisdotca/hoshi-stars` |
| Board | `modules` |
| Title prefix and `--area` | `hoshi-stars` |
| Ports | 8250 to 8274 (the space packages share 8200 to 8299, 25 each: chikyu-earth 8200, wakusei-planets 8225, hoshi-stars 8250, uchusen-rockets 8275): 8250 the demo and dev, 8251 the tests, 8252 the picture scripts, 8253 to 8274 anything else |
| Checks before a push | `pnpm check`, `pnpm test:readme`, `pnpm docs:check`, `pnpm test:demo`, `pnpm test:usage` and `pnpm test:freeze` |
| Release | `release.yml` → `reusable-release.yml`; trusted publisher entry: `release.yml` |
| Hand-off project | `hoshi-stars` |

## This repo

The stars: the 5,080 of the Yale Bright Star Catalogue to visual magnitude 6.0 today; constellations, deep-sky objects, the Milky Way and a star-chart function next, each its own import so a page pays only for what it uses. The data is in tiers and each tier's licence is stated in `NOTICE.md`.

- **Data licences are the hard rule.** Only data with a clear licence that an MIT package can pass on goes in: Yale with credit (informal public domain), facts typed from published lists, our own figures. NOT in this package: ESA's Hipparcos, Tycho and Gaia (CC BY-NC 3.0 IGO, non-commercial), HYG, AT-HYG and OpenNGC (CC BY-SA), Stellarium's files (GPL), d3-celestial's data (licence unstated). Fainter-than-6.0 stars are a bring-your-own-data script until a clear-licence catalogue is found. Read a licence text before adding a source; write the sentence and the date in `NOTICE.md`.
- **Draw from numbers; copy no artwork, text or code.** Wikipedia text is CC BY-SA: do not copy it.
- **This package never imports wakusei-planets.** The dependency runs the other way: wakusei-planets' `/stars` will re-export this one. A planet on a star chart arrives through an optional peer, never a dependency.
- **The core is pure:** no DOM, no clock reads, no state beyond the parsed table. Every export has TSDoc with an `@example`.

## Development checks / 開発時の検査

- `pnpm lint` runs Biome with the shared Kazoku UI config. `pnpm typecheck` runs strict TypeScript. / `pnpm lint` は Kazoku UI 共通設定で Biome を実行し、`pnpm typecheck` は TypeScript の厳密な型検査を実行します。
- `pnpm test` runs Vitest. `pnpm test:coverage` uses V8 coverage for the package source and enforces the line, branch, function and statement floors. Coverage thresholds may only rise. / `pnpm test` は Vitest を実行し、`pnpm test:coverage` は V8 でパッケージのカバレッジを測定します。行・分岐・関数・文の下限は引き上げのみ可能です。
- `pnpm check` runs lint, type checking, the build, Vitest coverage and the packed-package check. `pnpm test:demo` runs Playwright in Chromium and WebKit, with screenshot baselines and axe checks in Chromium. / `pnpm check` はリント、型検査、ビルド、Vitest のカバレッジ、配布パッケージの検査を実行します。`pnpm test:demo` は Chromium と WebKit で Playwright を実行し、Chromium で画像比較と axe 検査を行います。
