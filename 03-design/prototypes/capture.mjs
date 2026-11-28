import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const output = resolve("03-design/prototypes/evidence");
const entry = pathToFileURL(resolve("03-design/prototypes/index.html")).href;
const selectionEntry = pathToFileURL(resolve("03-design/owner-selection.html")).href;
const variants = ["precision"];
const comparisonVariants = ["precision", "midnight", "arctic"];
const screens = ["home", "architect", "workbench", "settings", "tasks"];
const sizes = [
  { id: "1920x1080", width: 1920, height: 1080 },
  { id: "1600x900", width: 1600, height: 900 },
  { id: "1280x800", width: 1280, height: 800 },
];
const browser = await chromium.launch({ headless: true });
const sourceCommit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const scopedGitStatus = execFileSync("git", ["status", "--porcelain", "--", "03-design"], { encoding: "utf8" }).trim();
const captureContext = {
  sourceCommit,
  workingTree: scopedGitStatus ? "dirty: uncommitted approved design contract/prototype edits" : "clean",
  profile: "static Precision Orbit prototype; no module/plugin runtime",
  theme: "KAIDEN Precision",
  density: "prototype fixed CSS; does not represent a saved runtime preference",
  fixture: "illustrative static content; no ORION API or user data",
  deviceScaleFactor: 1,
};
const report = [];
const selectionReport = [];
try {
  for (const size of sizes) {
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(entry, { waitUntil: "load" });
    for (const variant of variants) {
      for (const screen of screens) {
        await page.locator(`.rail [data-screen="${screen}"]`).click();
        await page.waitForTimeout(80);
        const metrics = await page.evaluate(() => ({
          title: document.querySelector(".page-title")?.textContent ?? document.querySelector(".welcome h2")?.textContent ?? "",
          bodyWidth: document.body.scrollWidth,
          viewportWidth: window.innerWidth,
          scrollHeight: document.querySelector("#screen")?.scrollHeight ?? 0,
          viewportHeight: window.innerHeight,
          activeVariant: document.querySelector("#app")?.dataset.concept,
          activeScreen: document.querySelector(".rail-btn.active")?.dataset.screen,
          graphConnections: (() => {
            const links = [...document.querySelectorAll(".graph-link")];
            if (!links.length) return null;
            return {
              count: links.length,
              connected: links.filter((link) => link.dataset.connected === "true" && link.getAttribute("d") && document.querySelector('[data-node-id="' + link.dataset.from + '"]') && document.querySelector('[data-node-id="' + link.dataset.to + '"]')).length,
            };
          })(),
          blockingInspectorOverlays: (() => {
            const inspector = document.querySelector(".inspector");
            if (!inspector) return 0;
            const box = inspector.getBoundingClientRect();
            return [...document.querySelectorAll('[role="alert"], [role="status"], .toast, [data-toast]')].filter((overlay) => {
              const rect = overlay.getBoundingClientRect();
              return rect.left < box.right && rect.right > box.left && rect.top < box.bottom && rect.bottom > box.top;
            }).length;
          })(),
          fontsLoaded: {
            onest: document.fonts.check('14px "Onest Variable"'),
            plex: document.fonts.check('11px "IBM Plex Mono"'),
          },
          overflowingRegions: [...document.querySelectorAll(".app,.workspace,.content,.home-grid,.home-columns,.task-layout,.workbench,.wb-main,.setting-layout,.graph-stage,.topbar")]
            .filter((element) => element.scrollWidth > element.clientWidth + 2)
            .map((element) => `${element.className || element.tagName}:${element.scrollWidth - element.clientWidth}px`),
        }));
        const dir = resolve(output, variant, size.id);
        await mkdir(dir, { recursive: true });
        const file = resolve(dir, `${screen}.png`);
        await page.screenshot({ path: file });
        report.push({ direction: "Precision Orbit", route: screen, viewport: size.id, file, ...captureContext, ...metrics, overflowX: metrics.bodyWidth > metrics.viewportWidth || metrics.overflowingRegions.length > 0, pageErrors: [...errors] });
      }
    }
    await page.close();

    const selectionPage = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
    const selectionErrors = [];
    selectionPage.on("pageerror", (error) => selectionErrors.push(error.message));
    await selectionPage.goto(selectionEntry, { waitUntil: "load" });
    for (const variant of comparisonVariants) {
      await selectionPage.locator(`[data-direction="${variant}"]`).click();
      await selectionPage.locator("#conceptImage").evaluate((image) => image.decode());
      const metrics = await selectionPage.evaluate(() => {
        const baseline = document.querySelector("#conceptImage") && document.querySelector(".shot-card img");
        const selected = document.querySelector("#conceptImage");
        const buttons = [...document.querySelectorAll("[data-direction]")];
        return {
          selectedDirection: buttons.find((button) => button.getAttribute("aria-pressed") === "true")?.dataset.direction,
          baselineImage: baseline?.currentSrc ?? "",
          conceptImage: selected?.currentSrc ?? "",
          baselineImageLoaded: Boolean(baseline?.naturalWidth),
          conceptImageLoaded: Boolean(selected?.naturalWidth),
          sameTaskFixture: Boolean(baseline?.alt.includes("пятью задачами") && selected?.alt.includes("экран задач")),
          bodyWidth: document.body.scrollWidth,
          viewportWidth: window.innerWidth,
        };
      });
      const dir = resolve(output, "selection", size.id);
      await mkdir(dir, { recursive: true });
      const file = resolve(dir, `${variant}.png`);
      await selectionPage.screenshot({ path: file });
      const expectedImage = `/prototypes/evidence/${variant}/1600x900/tasks.png`;
      selectionReport.push({ direction: variant, historicalDecisionPage: true, viewport: size.id, file, ...captureContext, ...metrics, correctConceptImage: metrics.conceptImage.replaceAll("\\", "/").endsWith(expectedImage), overflowX: metrics.bodyWidth > metrics.viewportWidth, pageErrors: [...selectionErrors] });
    }
    await selectionPage.close();
  }
} finally {
  await browser.close();
}
await writeFile(resolve(output, "capture-report.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
const failures = report.filter((entry) => entry.overflowX || entry.pageErrors.length || !entry.title || !entry.fontsLoaded.onest || !entry.fontsLoaded.plex || (entry.route === "architect" && (entry.graphConnections?.count !== 3 || entry.graphConnections?.connected !== 3 || entry.blockingInspectorOverlays > 0)));
await writeFile(resolve(output, "selection-report.json"), `${JSON.stringify(selectionReport, null, 2)}\n`, "utf8");
const selectionFailures = selectionReport.filter((entry) => entry.overflowX || entry.pageErrors.length || !entry.baselineImageLoaded || !entry.conceptImageLoaded || !entry.sameTaskFixture || !entry.correctConceptImage);
console.log(JSON.stringify({ prototypeCaptures: report.length, prototypeFailures: failures.length, selectionCaptures: selectionReport.length, selectionFailures: selectionFailures.length, report: resolve(output, "capture-report.json"), selectionReport: resolve(output, "selection-report.json"), failures: [...failures, ...selectionFailures] }, null, 2));
if (failures.length || selectionFailures.length) process.exitCode = 1;
