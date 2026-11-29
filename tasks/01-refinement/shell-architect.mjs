// Этап 03: Architect + минимальный размер окна.
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
const require = createRequire(
  path.join(
    "C:/Users/Reno/Desktop/ORION-Rust/node_modules/.pnpm/playwright@1.64.0/node_modules/playwright",
    "index.js",
  ),
);
const { chromium } = require("playwright");

const BASE = process.env.SHELL_BASE_URL ?? "http://localhost:3011";
const OUT = "tasks/01-refinement/evidence/shell-matrix";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const page = await ctx.newPage();
page.setDefaultTimeout(20000);
// сессия из shell-matrix2 не сохранилась — логинимся заново
await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
if (await page.locator("text=Kimi Test").count()) {
  await page.click("text=Kimi Test");
  await page.waitForTimeout(1000);
  for (const d of ["1", "2", "3", "4"]) { await page.click(`button:has-text("${d}")`); await page.waitForTimeout(200); }
  await page.waitForTimeout(2500);
}
console.log("url:", page.url());
// открываем пространство, если попали на выбор
if (page.url().includes("/spaces")) {
  const open = page.locator("text=Открыть").first();
  if (await open.count()) { await open.click(); await page.waitForTimeout(3000); }
  console.log("after open:", page.url());
}

// Открываем Architect из сайдбара
const arch = page.locator("text=Architect").first();
if (await arch.count()) {
  await arch.click();
  await page.waitForTimeout(2500);
}
for (const [w, h] of [[1920, 1080], [1600, 900], [1280, 800]]) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(800);
  const dir = `${OUT}/${w}x${h}`;
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: `${dir}/architect-live.png` });
  console.log(`architect shot ${w}x${h} <- ${page.url()}`);
}

// Минимальный размер окна: сжимаем до 900x600 и ищем горизонтальный скролл/переполнение
await page.setViewportSize({ width: 900, height: 600 });
await page.waitForTimeout(1000);
const overflow = await page.evaluate(() => ({
  scrollW: document.documentElement.scrollWidth,
  clientW: document.documentElement.clientWidth,
  bodyScrollW: document.body.scrollWidth,
}));
console.log("min-size check:", JSON.stringify(overflow));
await page.screenshot({ path: `${OUT}/min-900x600.png` });

// переключение на Задачи
await page.setViewportSize({ width: 1600, height: 900 });
const tasks = page.locator("text=Задачи").first();
if (await tasks.count()) { await tasks.click(); await page.waitForTimeout(2000); }
await page.screenshot({ path: `${OUT}/1600x900/tasks-live.png` });
console.log("tasks url:", page.url());
await browser.close();
