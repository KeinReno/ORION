// Этап 03: скриншотная матрица Application Shell.
// Логинится через PIN (профиль Kimi Test / 1234) на dev-сервере :3011,
// создаёт рабочее пространство при необходимости и снимает экраны
// home / tasks / architect / workbench / settings в трёх разрешениях.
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

const VIEWPORTS = [
  [1920, 1080],
  [1600, 900],
  [1280, 800],
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const page = await ctx.newPage();
page.setDefaultTimeout(15000);

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

// Выбор профиля и ввод PIN
const hasProfile = await page.locator("text=Kimi Test").count();
if (hasProfile) {
  await page.click("text=Kimi Test");
  await page.waitForTimeout(800);
  for (const digit of ["1", "2", "3", "4"]) {
    await page.click(`button:has-text("${digit}")`);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(2000);
} else {
  console.log("NO PROFILE — регистрируем");
  await page.click("text=Создать профиль");
  await page.fill("input >> nth=0", "Kimi Test");
  await page.fill("input >> nth=1", "1234");
  await page.click("button:has-text('Продолжить')");
  await page.waitForTimeout(2000);
}

// Создание первого пространства
if (await page.locator("text=Первое пространство").count()) {
  await page.fill("input >> nth=0", "Основное");
  await page.click("button:has-text('Создать и открыть')");
  await page.waitForTimeout(3000);
}

const url = page.url();
console.log("after login:", url);
await page.screenshot({ path: `${OUT}/boot.png` });

const routes = {
  home: "/",
  tasks: "/tasks",
  architect: "/architect",
  workbench: "/workbench",
  settings: "/settings",
};
// фактические маршруты узнаём из приложения: пробуем, фиксируем статус
for (const [name, route] of Object.entries(routes)) {
  for (const [w, h] of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const dir = `${OUT}/${w}x${h}`;
    fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: `${dir}/${name}.png` });
    console.log(`shot ${name} ${w}x${h} <- ${page.url()}`);
  }
}
await browser.close();
