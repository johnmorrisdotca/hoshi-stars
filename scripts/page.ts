// The demo's page, made from demo/index.html and the family's shared head, header, footer and language chooser (family-template.mjs). The Pages build (site.ts) writes it into site/,
// and the dev server serves the same files, so the tests play the page that is published.
import { readFileSync } from "node:fs";
import { pageCreditsHtml, pageHeaderHtml, type PageTexts } from "@johnmorrisdotca/kazoku-ui/page-frame";
import { FAMILY_SCRIPT, familyFooter, familyHead, familyHeader, familyUnreviewed, withFamilyTabs } from "@johnmorrisdotca/kazoku-ui/family-template";
import { ALL_WORDS } from "./gallery-words.ts";
import { WORDS } from "./page-words.ts";

const id = "hoshi-stars";
/** Where every data credit is written in full. */
const NOTICE = "https://github.com/johnmorrisdotca/hoshi-stars/blob/main/NOTICE.md";

/** Where the family's picture cards are: with the site, because a page asks nothing of another address. */
const cards = "family/";
const footer = familyFooter({ id, credits: WORDS.en.credits, creditsJa: WORDS.ja.credits, creditsHref: NOTICE, cards });

/** The family's page frame, in place of `<!--frame:header-->` and `<!--frame:credits-->` (a page with the family's footer has its credits there). Japanese words are the page's own. */
function frame(html: string, title: string, description: string, jaTitle?: string, jaDescription?: string, embed = false, corner = false): string {
  const what = (value: string, name: string): string => (value.replace(new RegExp(`^(?:${name}|Hoshi Stars(?: 星)?)\\s*[:：]\\s*`), ""));
  const texts: PageTexts = { en: { name: "Hoshi Stars 星", what: what(title, "Hoshi Stars 星"), description } };
  if (jaTitle) texts.ja = { name: "星 Hoshi Stars", what: what(jaTitle, "星 Hoshi Stars"), description: jaDescription ?? description };
  // A page with the corner credit already links to every credit. In an embed the script writes that credit, so this line is for a page without scripts.
  const short = pageCreditsHtml({ en: "Stars: Yale Bright Star Catalogue and others.", ja: "星: イェール輝星カタログほか。" }, { embed });
  const credits = corner
    ? embed ? `<noscript>${short}</noscript>` : short
    : pageCreditsHtml({ en: WORDS.en.credits, ja: WORDS.ja.credits }, { href: NOTICE, embed });
  const header = embed ? "" : pageHeaderHtml(texts, { meta: true, sheets: "kids.html" });
  return html.replace("<!--frame:header-->", header).replace("<!--frame:credits-->", html.includes("<!--family:footer-->") ? "" : credits);
}

/** A page that is copied as it stands (a star, an embed): the frame uses the title it already has. */
export function frameFile(file: string, embed = false): string {
  const html = readFileSync(new URL(`../demo/${file}`, import.meta.url), "utf8");
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() || "Hoshi Stars 星";
  const description = html.match(/name="description" content="([^"]*)"/)?.[1] || title;
  const japanese: Record<string, string> = { "star.html": WORDS.ja.hr_show, "embed-flight.html": WORDS.ja.pageFlight, "embed-layers.html": (ALL_WORDS.ja as Record<string, string>)["pageDistance"]! };
  // These pages are always dark, and the frame's elements take their colours from `data-theme`. The header stays clear of the corner credit.
  const page = embed
    ? html
    : html
        .replace("<html", '<html data-theme="dark"')
        .replace("</head>", `  <style>kazoku-page-header, kazoku-page-credits { display: block; padding: 0 12px; } kazoku-page-header { padding-top: 30px; }</style>\n  </head>`)
        .replace("<!--frame:credits-->", `<script type="module" src="kazoku-parts.js"></script>\n    <!--frame:credits-->`);
  return frame(page, title, description, japanese[file], undefined, embed, true);
}
/** The front page's links, and those of every other page. */
const LINKS = [{ href: "docs/index.html", say: "pageDocs" }];
const BACK = [{ href: "./", say: "pageMap" }, { href: "./#explore", say: "pageExplore" }, ...LINKS];

/** The Explore tab: every page of the site, by kind, with a constellation's picture on its card. A page's name is its `page…` word, and its line the `ex_…` word of the same end. */
const EXPLORE: readonly { say: string; pages: readonly (readonly [file: string, word: string, picture: string])[] }[] = [
  { say: "ex_look", pages: [["whole-sky", "WholeSky", "Cyg"], ["constellations", "Gallery", "Ori"], ["constellation-list", "List", "Cas"], ["tonight", "Tonight", "Peg"], ["my-sky", "MySky", "UMa"], ["milky-way", "Milky", "Sgr"], ["markers", "Markers", "Gem"]] },
  { say: "ex_space", pages: [["constellation-3d", "Space", "Leo"], ["layers-3d", "Distance", "Tau"], ["flight", "Flight", "Lyr"]] },
  { say: "ex_learn", pages: [["life", "Life", "Sco"], ["birthday", "Birthday", "Sgr"], ["quiz", "Quiz", "Aql"], ["planisphere", "Wheel", "UMi"], ["tap-dots", "Tap", "Del"], ["kids", "Kids", "Cru"]] },
];

const header = (current: string): string => familyHeader({ id, links: current === "index.html" ? LINKS : BACK, current });

const said = ALL_WORDS as { en: Record<string, string>; ja: Record<string, string> };
const say = (key: string): string => ` data-say="${key}">${said.en[key]}`;

/** Every page of the site as a card. */
const explore = (): string =>
  EXPLORE.map((group) => {
    const pages = group.pages.map(([file, word, picture]) => `<li><a href="${file}.html"><img src="thumbnails/svg/dark/${picture}.svg" alt="" width="72" height="72" loading="lazy" /><b${say(`page${word}`)}</b><span${say(`ex_${word}`)}</span></a></li>`);
    return `<section class="site-pages"><h2${say(group.say)}</h2><ul>${pages.join("")}</ul></section>`;
  }).join("\n");

/** The page's text with the family's blocks put in where its comments say, in English: the language chooser changes the words in the browser. */
export function renderIndex(): string {
  const html = readFileSync(new URL("../demo/index.html", import.meta.url), "utf8");
  const page = frame(html, WORDS.en.title, WORDS.en.description, WORDS.ja.title, WORDS.ja.description)
    .replace("<!--explore-->", explore)
    .replace("<!--family:head-->", familyHead({ id, title: WORDS.en.title, description: WORDS.en.description }))
    .replace("<!--family:header-->", header("index.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/demo.js"></script>`);
  return withFamilyTabs(page, { id, own: [{ id: "sky", en: said.en.tabSky!, ja: said.ja.tabSky! }, { id: "explore", en: said.en.pageExplore!, ja: said.ja.pageExplore! }], cards });
}

/** The printable sheets' page. */
export function renderKids(): string {
  const html = readFileSync(new URL("../demo/kids.html", import.meta.url), "utf8");
  return frame(html, WORDS.en.kd_title, WORDS.en.kd_description, WORDS.ja.kd_title, WORDS.ja.kd_description)
    .replace("<!--family:head-->", familyHead({ id, title: WORDS.en.kd_title, description: WORDS.en.kd_description }))
    .replace("<!--family:header-->", header("kids.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/kids.js"></script>`);
}

/** The tonight page: the stars you can see from a place now. */
export function renderTonight(): string {
  const html = readFileSync(new URL("../demo/tonight.html", import.meta.url), "utf8");
  return frame(html, WORDS.en.tn_title, WORDS.en.tn_description, WORDS.ja.tn_title, WORDS.ja.tn_description)
    .replace("<!--family:head-->", familyHead({ id, title: WORDS.en.tn_title, description: WORDS.en.tn_description }))
    .replace("<!--family:header-->", header("tonight.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/tonight.js"></script>`);
}

export function renderMilkyWay(): string {
  const html = readFileSync(new URL("../demo/milky-way.html", import.meta.url), "utf8");
  return frame(html, WORDS.en.pageMilky, WORDS.en.mw_description, WORDS.ja.pageMilky, WORDS.ja.mw_description)
    .replace("<!--family:head-->", familyHead({ id, title: WORDS.en.pageMilky, description: WORDS.en.mw_description }))
    .replace("<!--family:header-->", header("milky-way.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/milky-way.js"></script>`);
}

/** The my sky page: the sky as someone standing outside sees it, in the `<hoshi-my-sky>` element. */
export function renderMySky(): string {
  const html = readFileSync(new URL("../demo/my-sky.html", import.meta.url), "utf8");
  return frame(html, WORDS.en.ms_title, WORDS.en.ms_description, WORDS.ja.ms_title, WORDS.ja.ms_description)
    .replace("<!--family:head-->", familyHead({ id, title: WORDS.en.ms_title, description: WORDS.en.ms_description }))
    .replace("<!--family:header-->", header("my-sky.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/my-sky.js"></script>`);
}

/** The life of a star page: the Hertzsprung-Russell diagram of the graded stars. */
export function renderLife(): string {
  const html = readFileSync(new URL("../demo/life.html", import.meta.url), "utf8");
  return frame(html, WORDS.en.hr_title, WORDS.en.hr_description, WORDS.ja.hr_title, WORDS.ja.hr_description)
    .replace("<!--family:head-->", familyHead({ id, title: WORDS.en.hr_title, description: WORDS.en.hr_description }))
    .replace("<!--family:header-->", header("life.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/life.js"></script>`);
}

/** The planisphere page: a star wheel with a horizon window to turn. */
export function renderPlanisphere(): string {
  const html = readFileSync(new URL("../demo/planisphere.html", import.meta.url), "utf8");
  return frame(html, WORDS.en.pl_title, WORDS.en.pl_description, WORDS.ja.pl_title, WORDS.ja.pl_description)
    .replace("<!--family:head-->", familyHead({ id, title: WORDS.en.pl_title, description: WORDS.en.pl_description }))
    .replace("<!--family:header-->", header("planisphere.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/planisphere.js"></script>`);
}

/** The tap the dots page: the connect-the-dots figures to tap in order. */
export function renderTap(): string {
  const html = readFileSync(new URL("../demo/tap-dots.html", import.meta.url), "utf8");
  return frame(html, WORDS.en.td_title, WORDS.en.td_description, WORDS.ja.td_title, WORDS.ja.td_description)
    .replace("<!--family:head-->", familyHead({ id, title: WORDS.en.td_title, description: WORDS.en.td_description }))
    .replace("<!--family:header-->", header("tap-dots.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/tap-dots.js"></script>`);
}

/** One of the constellation pages (gallery.html, constellation.html), made as the others are. `title` and `description` are the English words' keys. */
export function renderConstellationPage(file: string, title: string, description: string, script: string): string {
  const html = readFileSync(new URL(`../demo/${file}`, import.meta.url), "utf8");
  const words = ALL_WORDS.en as Record<string, string>;
  const japanese = ALL_WORDS.ja as Record<string, string>;
  const pageTitle = words[title]!.replace("{name}", "Constellation");
  const pageDescription = words[description]!.replace("{name}", "A constellation").replace("({abbreviation})", "");
  const jaTitle = japanese[title]?.replace("{name}", "星座");
  const jaDescription = japanese[description]?.replace("{name}", "星座").replace("({abbreviation})", "");
  const published = file === "gallery.html" ? "constellations.html" : file;
  return frame(html, pageTitle, pageDescription, jaTitle, jaDescription)
    .replace("<!--family:head-->", familyHead({ id, title: pageTitle, description: pageDescription }))
    .replace("<!--family:header-->", header(published))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/${script}.js"></script>`);
}

/** The constellation in 3D page. */
export function renderSpace(): string {
  const html = readFileSync(new URL("../demo/constellation-3d.html", import.meta.url), "utf8");
  const words = ALL_WORDS.en as Record<string, string>;
  const japanese = ALL_WORDS.ja as Record<string, string>;
  return frame(html, words["sp_title"]!, words["sp_description"]!, japanese["sp_title"], japanese["sp_description"])
    .replace("<!--family:head-->", familyHead({ id, title: words["sp_title"]!, description: words["sp_description"]! }))
    .replace("<!--family:header-->", header("constellation-3d.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/constellation-3d.js"></script>`);
}

/** The sky by distance in 3D page. */
export function renderLayers(): string {
  const html = readFileSync(new URL("../demo/layers-3d.html", import.meta.url), "utf8");
  const words = ALL_WORDS.en as Record<string, string>;
  const japanese = ALL_WORDS.ja as Record<string, string>;
  return frame(html, words["ly_title"]!, words["ly_description"]!, japanese["ly_title"], japanese["ly_description"])
    .replace("<!--family:head-->", familyHead({ id, title: words["ly_title"]!, description: words["ly_description"]! }))
    .replace("<!--family:header-->", header("layers-3d.html"))
    .replace("<!--family:unreviewed-->", familyUnreviewed({ id }))
    .replace("<!--family:footer-->", () => footer)
    .replace("<!--family:scripts-->", `<script src="family-boot.js"></script>\n    <script type="module" src="kazoku-parts.js"></script>\n    <script type="module" src="js/layers-3d.js"></script>`);
}

/** The classic script that defines familyLanguage and fills the header. An external file, so the page's script policy stays 'self'. It tells the page's own script when the language changes. */
export function familyBoot(): string {
  return `${FAMILY_SCRIPT}\nfamilyLanguage({ id: ${JSON.stringify(id)}, words: ${JSON.stringify(ALL_WORDS)}, onChange: function (lang) { document.dispatchEvent(new CustomEvent("hoshi-language", { detail: { lang: lang } })); } });\n`;
}
