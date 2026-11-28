import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
const require = createRequire(resolve("package.json"));
const { chromium } = require("@playwright/test");

const apiUrl = process.env.TASK05_API_URL ?? "http://localhost:4141";
const webUrl = process.env.TASK05_WEB_URL ?? "http://localhost:3011";
const evidence = resolve("tasks/05-engineering/evidence");
const aliases = [
  ["--orion-color-canvas", "--kaiden-bg-canvas"],
  ["--orion-color-surface", "--kaiden-bg-surface"],
  ["--orion-color-elevated", "--kaiden-bg-elevated"],
  ["--orion-color-hover", "--kaiden-bg-hover"],
  ["--orion-color-text", "--kaiden-text-primary"],
  ["--orion-color-secondary", "--kaiden-text-secondary"],
  ["--orion-color-subtle", "--kaiden-text-subtle"],
  ["--orion-color-border", "--kaiden-border-default"],
  ["--orion-color-border-strong", "--kaiden-border-strong"]
];
await mkdir(evidence, { recursive: true });
const health = await fetch(`${apiUrl}/system/health`);
if (!health.ok) throw new Error(`API health failed: ${health.status}`);
const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const registered = await fetch(`${apiUrl}/auth/register`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ name: "Task 05 visual check", email: `task05-visual-${stamp}@example.test`, password: "Task05-Strong-Password-42" })
});
if (registered.status !== 201) throw new Error(`Synthetic registration failed: ${registered.status}`);
const { accessToken, refreshToken } = await registered.json();
const spacesResponse = await fetch(`${apiUrl}/workspaces/me`, { headers: { authorization: `Bearer ${accessToken}` } });
if (!spacesResponse.ok) throw new Error(`Workspace lookup failed: ${spacesResponse.status}`);
const [{ id: workspaceId }] = await spacesResponse.json();

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "ru-RU", timezoneId: "Europe/Moscow" });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.addInitScript(tokens => {
    localStorage.setItem("orion.auth.accessToken", tokens.accessToken);
    localStorage.setItem("orion.auth.refreshToken", tokens.refreshToken);
  }, { accessToken, refreshToken });
  await page.goto(`${webUrl}/panel/orion-dev?workspaceId=${workspaceId}`, { waitUntil: "networkidle", timeout: 120000 });
  await page.getByRole("button", { name: "Архитектура", exact: true }).waitFor({ state: "visible", timeout: 60000 });
  const scope = page.locator("[data-kaiden-theme]").first();
  const theme = await scope.getAttribute("data-kaiden-theme");
  const beforeTokens = await scope.evaluate((el, pairs) => {
    const style = el.style;
    for (const [alias] of pairs) style.removeProperty(alias);
    const css = getComputedStyle(el);
    return Object.fromEntries(pairs.map(([alias]) => [alias, css.getPropertyValue(alias).trim()]));
  }, aliases);
  await page.screenshot({ path: resolve(evidence, "token-scope-before-bridge-1280x800.png"), animations: "disabled" });
  const afterTokens = await scope.evaluate((el, pairs) => {
    for (const [alias, source] of pairs) el.style.setProperty(alias, el.style.getPropertyValue(source));
    const css = getComputedStyle(el);
    return Object.fromEntries(pairs.map(([alias]) => [alias, css.getPropertyValue(alias).trim()]));
  }, aliases);
  await page.screenshot({ path: resolve(evidence, "token-scope-after-bridge-1280x800.png"), animations: "disabled" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${webUrl}/panel/settings?workspaceId=${workspaceId}`, { waitUntil: "networkidle", timeout: 120000 });
  await page.getByRole("button", { name: "Темы", exact: true }).click();
  await page.getByRole("button", { name: "Открыть тему «Arctic» в редакторе", exact: true }).click();
  await page.getByText("Образец", { exact: true }).waitFor({ state: "visible" });
  const previewScope = page.locator('[data-kaiden-theme="arctic"]').last();
  await previewScope.waitFor({ state: "visible" });
  const previewBeforeTokens = await previewScope.evaluate((el, pairs) => {
    for (const [alias] of pairs) el.style.removeProperty(alias);
    const css = getComputedStyle(el);
    return Object.fromEntries(pairs.map(([alias]) => [alias, css.getPropertyValue(alias).trim()]));
  }, aliases);
  await page.screenshot({ path: resolve(evidence, "theme-preview-before-bridge-1280x900.png"), fullPage: true, animations: "disabled" });
  await previewScope.screenshot({ path: resolve(evidence, "theme-sample-before-bridge.png"), animations: "disabled" });
  const previewAfterTokens = await previewScope.evaluate((el, pairs) => {
    for (const [alias, source] of pairs) el.style.setProperty(alias, el.style.getPropertyValue(source));
    const css = getComputedStyle(el);
    return Object.fromEntries(pairs.map(([alias]) => [alias, css.getPropertyValue(alias).trim()]));
  }, aliases);
  await page.screenshot({ path: resolve(evidence, "theme-preview-after-bridge-1280x900.png"), fullPage: true, animations: "disabled" });
  await previewScope.screenshot({ path: resolve(evidence, "theme-sample-after-bridge.png"), animations: "disabled" });
  const rootColors = await scope.evaluate(el => {
    const css = getComputedStyle(el);
    return { surface: css.getPropertyValue("--kaiden-bg-surface").trim(), appSurface: css.getPropertyValue("--orion-color-surface").trim() };
  });
  const result = { route: "/panel/orion-dev", viewport: "1280x800", theme, rootColors, beforeTokens, afterTokens,
    nestedPreview: { route: "/panel/settings", theme: "arctic", viewport: "1280x900", beforeTokens: previewBeforeTokens, afterTokens: previewAfterTokens }, pageErrors };
  await writeFile(resolve(evidence, "token-scope-regression.json"), JSON.stringify(result, null, 2) + "\n");
  console.log(JSON.stringify(result, null, 2));
  if (pageErrors.length) process.exitCode = 1;
  await context.close();
} finally { await browser.close(); }
