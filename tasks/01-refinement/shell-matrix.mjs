// Этап 03: скриншотная матрица Application Shell.
// Логинится через профиль/PIN из ORION_TEST_PROFILE_NAME и ORION_TEST_PIN
// на dev-сервере :3011,
// создаёт рабочее пространство при необходимости и снимает экраны
// home / tasks / architect / workbench / settings в трёх разрешениях.
import fs from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.SHELL_BASE_URL ?? "http://localhost:3011";
const TEST_PROFILE = process.env.ORION_TEST_PROFILE_NAME;
const TEST_PIN = process.env.ORION_TEST_PIN;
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
const hasProfile = TEST_PROFILE && (await page.getByText(TEST_PROFILE, { exact: true }).count());
if (hasProfile) {
  await page.getByText(TEST_PROFILE, { exact: true }).click();
  await page.waitForTimeout(800);
  for (const digit of (TEST_PIN ?? "").split("")) {
    await page.click(`button:has-text("${digit}")`);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(2000);
} else {
  if (!TEST_PROFILE || !TEST_PIN) {
    throw new Error("Set ORION_TEST_PROFILE_NAME and ORION_TEST_PIN for the isolated test account");
  }
  console.log("NO PROFILE — регистрируем isolated test account");
  await page.click("text=Создать профиль");
  await page.fill("input >> nth=0", TEST_PROFILE);
  await page.fill("input >> nth=1", TEST_PIN);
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
