import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
const require = createRequire(resolve("package.json"));
const { chromium } = require("@playwright/test");

const apiUrl = process.env.TASK05_API_URL ?? "http://localhost:4142";
const webUrl = process.env.TASK05_WEB_URL ?? "http://localhost:3142";
const evidence = resolve("tasks/05-engineering/evidence");
await mkdir(evidence, { recursive: true });
const health = await fetch(`${apiUrl}/system/health`);
if (!health.ok) throw new Error(`API health failed: ${health.status}`);
const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const registered = await fetch(`${apiUrl}/auth/register`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ name: "Task 05 graph baseline", email: `task05-graph-${stamp}@example.test`, password: "Task05-Strong-Password-42" })
});
if (registered.status !== 201) throw new Error(`Synthetic registration failed: ${registered.status}`);
const { accessToken, refreshToken } = await registered.json();
const auth = { authorization: `Bearer ${accessToken}`, "content-type": "application/json" };
const spacesResponse = await fetch(`${apiUrl}/workspaces/me`, { headers: auth });
if (!spacesResponse.ok) throw new Error(`Workspace lookup failed: ${spacesResponse.status}`);
const [{ id: workspaceId }] = await spacesResponse.json();
const base = `${apiUrl}/workspaces/${workspaceId}/development/architect/diagrams`;
const created = await fetch(base, { method: "POST", headers: auth, body: JSON.stringify({ name: "Task 05 graph performance 500", description: "Synthetic isolated performance fixture" }) });
if (created.status !== 201) throw new Error(`Diagram creation failed: ${created.status}`);
const { id: diagramId } = await created.json();
const nodes = Array.from({ length: 500 }, (_, index) => ({
  id: `perf-${String(index).padStart(4, "0")}`, kind: "part", title: `Компонент ${index + 1}`, purpose: "Synthetic performance fixture",
  x: (index % 25) * 280, y: Math.floor(index / 25) * 170, parentId: null, binding: null
}));
const edges = Array.from({ length: nodes.length - 1 }, (_, index) => ({
  id: `edge-${String(index).padStart(4, "0")}`, source: nodes[index].id, target: nodes[index + 1].id,
  sourceHandle: null, targetHandle: null, kind: "depends", label: ""
}));
const saved = await fetch(`${base}/${diagramId}`, { method: "PUT", headers: auth, body: JSON.stringify({
  name: "Task 05 graph performance 500", description: "Synthetic isolated performance fixture",
  graph: { nodes, edges, viewport: null }, expectedRevision: 1
}) });
if (!saved.ok) throw new Error(`Graph fixture update failed: ${saved.status} ${await saved.text()}`);

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "ru-RU", timezoneId: "Europe/Moscow" });
  const page = await context.newPage();
  await page.addInitScript(tokens => {
    localStorage.setItem("orion.auth.accessToken", tokens.accessToken);
    localStorage.setItem("orion.auth.refreshToken", tokens.refreshToken);
    window.__task05LongTasks = [];
    try { new PerformanceObserver(list => window.__task05LongTasks.push(...list.getEntries().map(e => e.duration))).observe({ type: "longtask", buffered: true }); } catch { /* Long Tasks API is optional in this browser. */ }
  }, { accessToken, refreshToken });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const readyStart = performance.now();
  await page.goto(`${webUrl}/panel/orion-dev?workspaceId=${workspaceId}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.getByRole("button", { name: "Архитектура", exact: true }).click();
  await page.getByRole("button", { name: "Открыть схему «Task 05 graph performance 500»", exact: true }).click();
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
    await page.waitForFunction(previous => document.querySelector(".react-flow__viewport")?.getAttribute("style") !== previous, before, { timeout: 5000 });
    return performance.now() - start;
  }
  const panMs = [];
  for (let i = 0; i < 5; i++) {
    const canvas = await page.locator(".react-flow__pane").boundingBox();
    if (!canvas) throw new Error("React Flow pane is not rendered");
    const x = canvas.x + canvas.width - 38, y = canvas.y + canvas.height - 38;
    panMs.push(await sampleTransition(async () => {
      await page.mouse.move(x, y); await page.mouse.down();
      await page.mouse.move(x + 14, y + 9, { steps: 2 }); await page.mouse.up();
    }));
  }
  const zoomMs = [];
  const zoomIn = page.locator(".react-flow__controls-zoomin");
  for (let i = 0; i < 5; i++) zoomMs.push(await sampleTransition(() => zoomIn.click()));

  async function onScreenNode() {
    const flowBox = await page.locator(".react-flow").last().boundingBox();
    if (!flowBox) throw new Error("React Flow viewport has no bounding box");
    const candidates = page.locator(".react-flow__node");
    const count = await candidates.count();
    for (let index = 0; index < count; index++) {
      const candidate = candidates.nth(index);
      const box = await candidate.boundingBox();
      if (!box) continue;
      const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
      if (cx >= flowBox.x && cx <= flowBox.x + flowBox.width && cy >= flowBox.y && cy <= flowBox.y + flowBox.height) return candidate;
    }
    throw new Error("No React Flow node is inside the visible canvas bounds");
  }

  const dragMs = [];
  for (let i = 0; i < 5; i++) {
    const node = await onScreenNode();
    const box = await node.boundingBox();
    if (!box) throw new Error("Visible graph node has no bounding box");
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    const nodeId = await node.getAttribute("data-id");
    const start = performance.now();
    await page.mouse.move(x, y); await page.mouse.down();
    await page.mouse.move(x + 80, y + 50, { steps: 5 }); await page.mouse.up();
    await page.waitForFunction(({ id, left, top }) => {
      const element = document.querySelector(`.react-flow__node[data-id="${id}"]`);
      if (!element) return false;
      const rect = element.getBoundingClientRect();
      return Math.abs(rect.left - left) > 0.5 || Math.abs(rect.top - top) > 0.5;
    }, { id: nodeId, left: box.x, top: box.y }, { timeout: 5000 });
    dragMs.push(performance.now() - start);
  }

  const selectNode = await onScreenNode();
  const selectStart = performance.now();
  await selectNode.click();
  await page.getByLabel("Название", { exact: true }).waitFor({ state: "visible" });
  const selectionMs = performance.now() - selectStart;
  const title = page.getByLabel("Название", { exact: true });
  const saveResponse = page.waitForResponse(response => response.url().includes(`/development/architect/diagrams/${diagramId}`) && response.request().method() === "PUT", { timeout: 15000 });
  const updateStart = performance.now();
  await title.fill("Компонент с обновлённым состоянием");
  const nodeStateUiMs = performance.now() - updateStart;
  const updateResponse = await saveResponse;
  const nodeStateSaveMs = performance.now() - updateStart;
  if (!updateResponse.ok()) throw new Error(`Node state save failed: ${updateResponse.status()}`);

  await page.screenshot({ path: resolve(evidence, "architect-graph-500-web-baseline.png"), animations: "disabled" });
  const result = {
    surface: "full ORION web app (Next production build), Architect ArchitectureCanvas / React Flow",
    runtime: { browser: await page.evaluate(() => navigator.userAgent), viewport: "1280x800", headless: true, apiUrl, webUrl },
    fixture: { nodes: nodes.length, edges: edges.length, renderedNodes, renderedEdges, diagramId },
    timingsMs: { graphReady: Number(graphReadyMs.toFixed(2)), pan: panMs.map(v => Number(v.toFixed(2))), zoom: zoomMs.map(v => Number(v.toFixed(2))), drag: dragMs.map(v => Number(v.toFixed(2))), selectionToInspector: Number(selectionMs.toFixed(2)), nodeStateUiCommit: Number(nodeStateUiMs.toFixed(2)), nodeStateServerSave: Number(nodeStateSaveMs.toFixed(2)) },
    longTasksMs: await page.evaluate(() => window.__task05LongTasks),
    pageErrors: errors,
    limitation: "Single browser session; five samples per gesture. This is an actual app browser baseline, not WebView2/Tauri evidence or a statistically stable p95."
  };
  await writeFile(resolve(evidence, "architect-graph-500-web-baseline.json"), JSON.stringify(result, null, 2) + "\n");
  console.log(JSON.stringify(result, null, 2));
  if (errors.length) process.exitCode = 1;
  await context.close();
} finally { await browser.close(); }
