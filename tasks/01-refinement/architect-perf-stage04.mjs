// Этап 04: замер Architect 100/500/1000 узлов в реальном приложении.
// Адаптация graph-performance-evidence.mjs под стек :14000/:3011.
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
const require = createRequire(resolve("package.json"));
const { chromium } = require("@playwright/test");

const apiUrl = process.env.TASK05_API_URL ?? "http://localhost:14000";
const webUrl = process.env.TASK05_WEB_URL ?? "http://localhost:3011";
const SIZES = [100, 500, 1000];
const evidence = resolve("tasks/05-engineering/evidence");
await mkdir(evidence, { recursive: true });

const health = await fetch(`${apiUrl}/system/health`);
if (!health.ok) throw new Error(`API health failed: ${health.status}`);
const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const registered = await fetch(`${apiUrl}/auth/register`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ name: "Perf Fixture", email: `perf-${stamp}@example.test`, password: "Perf-Strong-42" }),
});
if (registered.status !== 201) throw new Error(`registration failed: ${registered.status}`);
const { accessToken, refreshToken } = await registered.json();
const auth = { authorization: `Bearer ${accessToken}`, "content-type": "application/json" };
const spaces = await fetch(`${apiUrl}/workspaces/me`, { headers: auth });
const [{ id: workspaceId }] = await spaces.json();
const base = `${apiUrl}/workspaces/${workspaceId}/development/architect/diagrams`;

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "ru-RU", timezoneId: "Europe/Moscow" });
const page = await context.newPage();
await page.addInitScript(tokens => {
  localStorage.setItem("orion.auth.accessToken", tokens.accessToken);
  localStorage.setItem("orion.auth.refreshToken", tokens.refreshToken);
  window.__task05LongTasks = [];
  try { new PerformanceObserver(l => window.__task05LongTasks.push(...l.getEntries().map(e => e.duration))).observe({ type: "longtask", buffered: true }); } catch { /* Long task observation is optional. */ }
}, { accessToken, refreshToken });
const errors = [];
page.on("pageerror", e => errors.push(e.message));

const results = [];
for (const size of SIZES) {
  const created = await fetch(base, { method: "POST", headers: auth, body: JSON.stringify({ name: `Perf ${size}`, description: "Этап-04 fixture" }) });
  if (created.status !== 201) throw new Error(`diagram create failed: ${created.status}`);
  const { id: diagramId } = await created.json();
  const nodes = Array.from({ length: size }, (_, i) => ({
    id: `perf-${String(i).padStart(4, "0")}`, kind: "part", title: `Компонент ${i + 1}`, purpose: "perf fixture",
    x: (i % 25) * 280, y: Math.floor(i / 25) * 170, parentId: null, binding: null,
  }));
  const edges = Array.from({ length: size - 1 }, (_, i) => ({
    id: `edge-${String(i).padStart(4, "0")}`, source: nodes[i].id, target: nodes[i + 1].id, sourceHandle: null, targetHandle: null, kind: "depends", label: "",
  }));
  const saved = await fetch(`${base}/${diagramId}`, { method: "PUT", headers: auth, body: JSON.stringify({ name: `Perf ${size}`, description: "Этап-04 fixture", graph: { nodes, edges, viewport: null }, expectedRevision: 1 }) });
  if (!saved.ok) throw new Error(`fixture save failed: ${saved.status}`);

  const readyStart = performance.now();
  await page.goto(`${webUrl}/panel/orion-dev?workspaceId=${workspaceId}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.getByRole("button", { name: "Архитектура", exact: true }).click();
  await page.getByRole("button", { name: `Открыть схему «Perf ${size}»`, exact: true }).click();
  await page.locator(".react-flow__viewport").waitFor({ state: "visible", timeout: 120000 });
  await page.locator(".react-flow__node:visible").first().waitFor({ state: "visible", timeout: 120000 });
  const graphReadyMs = performance.now() - readyStart;
  const renderedNodes = await page.locator(".react-flow__node").count();
  const renderedEdges = await page.locator(".react-flow__edge").count();
  const viewport = page.locator(".react-flow__viewport");

  async function sampleTransition(action) {
    const before = await viewport.getAttribute("style");
    const start = performance.now();
    await action();
    await page.waitForFunction(p => document.querySelector(".react-flow__viewport")?.getAttribute("style") !== p, before, { timeout: 5000 });
    return performance.now() - start;
  }
  const panMs = [];
  for (let i = 0; i < 5; i++) {
    const canvas = await page.locator(".react-flow__pane").boundingBox();
    const x = canvas.x + canvas.width - 38, y = canvas.y + canvas.height - 38;
    panMs.push(await sampleTransition(async () => {
      await page.mouse.move(x, y); await page.mouse.down();
      await page.mouse.move(x + 14, y + 9, { steps: 2 }); await page.mouse.up();
    }));
  }
  const zoomMs = [];
  const zoomIn = page.locator(".react-flow__controls-zoomin");
  for (let i = 0; i < 5; i++) zoomMs.push(await sampleTransition(() => zoomIn.click()));

  async function onScreenNodePoint() {
    return await page.evaluate(() => {
      const pane = document.querySelector(".react-flow__pane");
      if (!pane) return null;
      const pr = pane.getBoundingClientRect();
      for (const n of document.querySelectorAll(".react-flow__node")) {
        const r = n.getBoundingClientRect();
        if (r.width > 0 && r.left < pr.right && r.right > pr.left && r.top < pr.bottom && r.bottom > pr.top) {
          return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: n.getAttribute("data-id"), left: r.left, top: r.top };
        }
      }
      return null;
    });
  }
  async function onScreenNode() {
    for (let attempt = 0; attempt < 10; attempt++) {
      const pt = await onScreenNodePoint();
      if (pt) return pt;
      // fitView через контрол React Flow
      const fit = page.locator(".react-flow__controls-fitview");
      if (await fit.count()) { await fit.first().click(); await page.waitForTimeout(400); continue; }
      await page.waitForTimeout(300);
    }
    throw new Error("no on-screen node");
  }
  const dragMs = [];
  for (let i = 0; i < 5; i++) {
    const target = await onScreenNode();
    const start = performance.now();
    await page.mouse.move(target.x, target.y); await page.mouse.down();
    await page.mouse.move(target.x + 80, target.y + 50, { steps: 5 }); await page.mouse.up();
    try {
      await page.waitForFunction(({ id, left, top }) => {
        const el = document.querySelector(`.react-flow__node[data-id="${id}"]`);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return Math.abs(r.left - left) > 0.5 || Math.abs(r.top - top) > 0.5;
      }, { id: target.id, left: target.left, top: target.top }, { timeout: 4000 });
      dragMs.push(Number((performance.now() - start).toFixed(1)));
    } catch {
      dragMs.push(null); // жест не применился (dev-режим): не блокируем замер
    }
    // вернуть узел обратно не требуется — fixture синтетический
  }
  const sel = await onScreenNode();
  let selectionMs = null;
  try {
    const selectStart = performance.now();
    await page.mouse.click(sel.x, sel.y);
    await page.getByLabel("Название", { exact: true }).waitFor({ state: "visible", timeout: 4000 });
    selectionMs = Number((performance.now() - selectStart).toFixed(1));
  } catch { selectionMs = null; }

  const r = {
    size,
    fixture: { nodes: nodes.length, edges: edges.length, renderedNodes, renderedEdges, diagramId },
    timingsMs: {
      graphReady: Number(graphReadyMs.toFixed(1)),
      pan: panMs.map(v => (v == null ? null : Number(v.toFixed(1)))),
      zoom: zoomMs.map(v => (v == null ? null : Number(v.toFixed(1)))),
      drag: dragMs.map(v => (v == null ? null : Number(v.toFixed(1)))),
      selectionToInspector: selectionMs,
    },
  };
  results.push(r);
  console.log(`size=${size}`, JSON.stringify(r.timingsMs));
  if (size === 1000) await page.screenshot({ path: resolve(evidence, "architect-graph-1000-stage04.png") });
}

const summary = {
  surface: "full ORION app (dev server), Architect canvas",
  runtime: { apiUrl, webUrl, viewport: "1280x800", headless: true, ua: await page.evaluate(() => navigator.userAgent) },
  results,
  longTasksMs: await page.evaluate(() => window.__task05LongTasks),
  pageErrors: errors,
};
await writeFile(resolve(evidence, "architect-graph-stage04-100-500-1000.json"), JSON.stringify(summary, null, 2) + "\n");
console.log("longTasks:", summary.longTasksMs.length, "pageErrors:", errors.length);
if (errors.length) process.exitCode = 1;
await browser.close();
