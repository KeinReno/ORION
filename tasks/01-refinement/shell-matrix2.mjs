// Этап 03 (retry): логин по PIN + создание пространства + матрица скриншотов.
import fs from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.SHELL_BASE_URL ?? "http://localhost:3011";
const TEST_PROFILE = process.env.ORION_TEST_PROFILE_NAME;
const TEST_PIN = process.env.ORION_TEST_PIN;
const OUT = "tasks/01-refinement/evidence/shell-matrix";
fs.mkdirSync(OUT, { recursive: true });
const VIEWPORTS = [[1920, 1080], [1600, 900], [1280, 800]];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const page = await ctx.newPage();
page.setDefaultTimeout(20000);

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

if (TEST_PROFILE && (await page.getByText(TEST_PROFILE, { exact: true }).count())) {
  if (!TEST_PIN) throw new Error("Set ORION_TEST_PIN for the isolated test account");
  await page.getByText(TEST_PROFILE, { exact: true }).click();
  await page.waitForTimeout(1000);
  for (const d of TEST_PIN.split("")) {
    await page.click(`button:has-text("${d}")`);
    await page.waitForTimeout(200);
  }
}
// ждём либо входа в пространство, либо экран создания первого
try {
  await page.waitForSelector("text=Первое пространство", { timeout: 12000 });
} catch {
  console.log("no workspace-creation screen; url=", page.url());
}
if (await page.locator("text=Первое пространство").count()) {
  await page.fill("input[placeholder*='Название']", "Основное");
  await page.click("button:has-text('Создать и открыть')");
  await page.waitForTimeout(4000);
}
console.log("after setup:", page.url());

const routes = { home: "/", tasks: "/tasks", architect: "/architect", workbench: "/workbench", settings: "/settings" };
for (const [name, route] of Object.entries(routes)) {
  for (const [w, h] of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const dir = `${OUT}/${w}x${h}`;
    fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: `${dir}/${name}.png` });
    console.log(`shot ${name} ${w}x${h} <- ${page.url()}`);
  }
}
await browser.close();
