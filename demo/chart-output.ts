import { buildSheet, printSheet } from "@johnmorrisdotca/kazoku-ui/print";
import "@johnmorrisdotca/kazoku-ui/save-image/define";
import type { SaveImageElement } from "@johnmorrisdotca/kazoku-ui/save-image/element";
import { chart, type ChartOptions } from "../src/chart/chart.ts";

const NS = "http://www.w3.org/2000/svg";

function paperChart(options: ChartOptions): SVGSVGElement {
  const layers = new Set(options.layers);
  layers.delete("milky");
  layers.delete("pictures");
  layers.add("grid");
  layers.add("names");
  const paper = document.createElementNS(NS, "svg");
  paper.setAttribute("viewBox", `0 0 ${options.width} ${options.height}`);
  paper.setAttribute("width", "100%");
  paper.setAttribute("height", "100%");
  paper.innerHTML = chart({ ...options, layers, keepClear: [] }).svg;
  for (const mark of Array.from(paper.querySelectorAll("[fill], [stroke]"))) {
    for (const paint of ["fill", "stroke"]) {
      const colour = mark.getAttribute(paint);
      if (colour && colour !== "none") mark.setAttribute(paint, colour === "#0b1020" ? "#fff" : "#000");
    }
    if (mark.matches('[data-shape="disc"] circle')) mark.setAttribute("fill", "#fff");
    if (mark.getAttribute("stroke") === "#000" && mark.getAttribute("stroke-width") === "1") {
      mark.setAttribute("stroke-width", "0.5");
    }
    if (mark.localName === "text") mark.removeAttribute("fill-opacity");
  }
  return paper;
}

// An SVG used as an image cannot read the page's blob URLs.
async function embedPicture(image: SVGImageElement): Promise<void> {
  const response = await fetch(image.getAttribute("href")!);
  if (!response.ok) throw new Error(String(response.status));
  const blob = await response.blob();
  const reader = new FileReader();
  await new Promise<void>((resolve, reject) => {
    reader.onload = () => resolve();
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  image.setAttribute("href", String(reader.result));
}

function addCredits(copy: SVGSVGElement, credits: string): void {
  const { width, height } = copy.viewBox.baseVal;
  const text = document.createElementNS(NS, "text");
  text.setAttribute("font-family", "system-ui, sans-serif");
  text.setAttribute("font-size", "12");
  text.setAttribute("fill", "#fff");
  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = "12px system-ui, sans-serif";
  const lines: string[] = [];
  let line = "";
  for (const letter of credits) {
    if (measure.measureText(line + letter).width > width - 16) {
      lines.push(line);
      line = "";
    }
    line += letter;
  }
  lines.push(line);
  lines.forEach((words, index) => {
    const row = document.createElementNS(NS, "tspan");
    row.setAttribute("x", "8");
    row.setAttribute("y", String(height + 16 * (index + 1)));
    row.textContent = words;
    text.append(row);
  });
  // Keep any picture that crosses the edge of the chart out of the credits.
  const view = document.createElementNS(NS, "svg");
  view.setAttribute("height", String(height));
  view.setAttribute("width", String(width));
  view.setAttribute("overflow", "hidden");
  view.append(...Array.from(copy.childNodes));
  const total = height + 16 * lines.length + 6;
  const ground = document.createElementNS(NS, "rect");
  ground.setAttribute("width", String(width));
  ground.setAttribute("height", String(total));
  ground.setAttribute("fill", "#0b1020");
  copy.setAttribute("viewBox", `0 0 ${width} ${total}`);
  copy.append(ground, view, text);
}

export function chartOutput(svg: SVGSVGElement, say: (key: string) => string): (options: ChartOptions) => void {
  const night = document.getElementById("red-night")!;
  const error = document.getElementById("save-error")!;
  const paper = document.getElementById("chart-paper") as HTMLSelectElement;
  let frame: ChartOptions | undefined;
  night.addEventListener("click", () => {
    const on = document.documentElement.toggleAttribute("data-red-night");
    night.setAttribute("aria-pressed", String(on));
  });
  document.getElementById("print-chart")!.addEventListener("click", () => {
    if (!frame) return;
    const page = paper.value === "letter" ? "letter" : "a4";
    const orientation = frame.width > frame.height ? "landscape" : "portrait";
    printSheet(buildSheet({
      page, orientation, language: frame.lang, type: "normal", nameBox: false,
      title: say("chartLabel"), credits: say("credit"), pages: [paperChart(frame)],
    }));
  });

  for (const save of Array.from(document.querySelectorAll<SaveImageElement>('kazoku-save-image[for="chart"]'))) {
    save.addEventListener("kazoku-save", () => { save.target = svg; });
    save.addEventListener("kazoku-saveerror", () => {
      save.target = svg;
      error.hidden = false;
    });
    // Take the frame before a pan or a later picture can change it during a save.
    save.addEventListener("click", async (event) => {
      if (!event.composedPath().some((node) => node instanceof HTMLButtonElement)) return;
      error.hidden = true;
      const copy = svg.cloneNode(true) as SVGSVGElement;
      const pictures = Array.from(copy.querySelectorAll<SVGImageElement>("image[data-pic]"));
      const red = night.getAttribute("aria-pressed") === "true";
      if (pictures.length > 0) {
        const source = document.getElementById("picture-credits")!;
        const links = Array.from(source.querySelectorAll("a"), (link) => link.href);
        const tint = red ? ` ${say("chartTint")}` : "";
        addCredits(copy, `${source.textContent}${tint} ${links.join(" ")}`);
      }
      if (red) {
        const group = document.createElementNS(NS, "g");
        group.setAttribute("filter", "url(#red-light)");
        group.append(...Array.from(copy.childNodes));
        copy.append(document.getElementById("red-light")!.cloneNode(true), group);
      }
      save.target = copy;
      if (pictures.length === 0) return;
      event.stopImmediatePropagation();
      save.inert = true;
      try {
        await Promise.all(pictures.map(embedPicture));
        await save.save();
      } catch {
        error.hidden = false;
      } finally {
        save.inert = false;
        save.target = svg;
      }
    }, { capture: true });
  }
  return (options) => { frame = options; };
}
