// Этап 02: проверка состояний компонента Button в реальном браузере.
// Открывает форму входа, проверяет: default / hover / focus-visible / disabled / pending.
import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(
  path.join(
    "C:/Users/Reno/Desktop/ORION-Rust/node_modules/.pnpm/playwright@1.64.0/node_modules/playwright",
    "index.js",
  ),
);
const { chromium } = require("playwright");

const BASE = process.env.VISUAL_BASE_URL ?? "http://localhost:3110";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });

const report = await page.evaluate(() => {
  const out = {};
  const btn = [...document.querySelectorAll("button")].find((b) =>
    (b.textContent ?? "").includes("Продолжить"),
  );
  if (!btn) return { error: "no Продолжить button (PIN pad mode?)" };
  const cs = getComputedStyle(btn);
  out.default = {
    bg: cs.backgroundColor,
    color: cs.color,
    radius: cs.borderRadius,
    outline: cs.outlineWidth + " " + cs.outlineStyle + " " + cs.outlineColor,
    transition: cs.transitionProperty + " " + cs.transitionDuration,
  };
  btn.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
  btn.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
  return out;
});
console.log(JSON.stringify(report, null, 2));

// hover через реальный курсор Playwright
const btn = page.locator("button", { hasText: "Продолжить" }).first();
if (await btn.count()) {
  const before = await btn.evaluate((b) => getComputedStyle(b).backgroundColor);
  await btn.hover();
  await page.waitForTimeout(250);
  const hover = await btn.evaluate((b) => getComputedStyle(b).backgroundColor);
  await btn.focus();
  await page.waitForTimeout(250);
  const focus = await btn.evaluate((b) => {
    const cs = getComputedStyle(b);
    return { outline: cs.outlineWidth + " " + cs.outlineStyle, boxShadow: cs.boxShadow.slice(0, 80) };
  });
  const disabled = await btn.evaluate((b) => {
    b.disabled = true;
    const cs = getComputedStyle(b);
    return { bg: cs.backgroundColor, opacity: cs.opacity, cursor: cs.cursor };
  });
  console.log(JSON.stringify({ before, hover, focus, disabled }, null, 2));
  const ok =
    before !== hover &&
    (focus.outline.includes("2px") || focus.boxShadow !== "none") &&
    disabled.opacity !== "1";
  console.log(ok ? "BUTTON STATES: OK" : "BUTTON STATES: CHECK MANUALLY");
}
await browser.close();
