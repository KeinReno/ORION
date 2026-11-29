// Instrumented repro for nav-sidebars "Убрать из папки" menu detach.
// Logs every scroll/resize/mousedown/mutation that could close the context menu.
import { chromium, request as newRequest } from "@playwright/test";

const API = `http://localhost:${process.env.E2E_API_PORT ?? 4100}`;
const WEB = `http://localhost:${process.env.E2E_WEB_PORT ?? 3110}`;

const api = await newRequest.newContext();
const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const reg = await api.post(`${API}/auth/register`, {
  data: { name: "E2E repro", email: `e2e-repro-${stamp}@example.test`, password: "e2e-Strong-Password-42" }
});
if (reg.status() !== 201) { console.error("register", reg.status(), await reg.text()); process.exit(1); }
const auth = await reg.json();
const spaces = await api.get(`${API}/workspaces/me`, { headers: { Authorization: `Bearer ${auth.accessToken}` } });
const workspaceId = (await spaces.json())[0].id;
const account = { accessToken: auth.accessToken, refreshToken: auth.refreshToken, workspaceId };

const browser = await chromium.launch();
const ctx = await browser.newContext({ locale: "ru-RU", timezoneId: "Europe/Moscow" });
const page = await ctx.newPage();

await page.addInitScript((tokens) => {
  window.localStorage.setItem("orion.auth.accessToken", tokens.accessToken);
  window.localStorage.setItem("orion.auth.refreshToken", tokens.refreshToken);
}, account);

const t0 = Date.now();
const log = (m) => console.log(`[+${String(Date.now() - t0).padStart(5)}ms] ${m}`);

// Global event spy installed before anything happens.
await page.addInitScript(() => {
  window.__events = [];
  const push = (type, extra) => window.__events.push(`${type} ${extra ?? ""} @${Math.round(performance.now())}`);
  window.__scrollTops = new Map();
  window.addEventListener("scroll", (e) => {
    const el = e.target;
    const key = el === document ? "document" : (el.id || el.className || el.tagName);
    const st = el && el.scrollTop !== undefined ? el.scrollTop : null;
    const prev = window.__scrollTops.get(key);
    window.__scrollTops.set(key, st);
    push("SCROLL", `${key} scrollTop=${st} delta=${prev === undefined ? "first" : st - prev}`);
  }, true);
  window.addEventListener("resize", () => push("RESIZE"), true);
  document.addEventListener("mousedown", (e) => push("MDOWN", `${e.button}@${(e.target.id || e.target.className || e.target.tagName).toString().slice(0, 30)}`), true);
  document.addEventListener("click", (e) => push("CLICK", (e.target.id || e.target.className || e.target.tagName).toString().slice(0, 30)), true);
});

await page.goto(`${WEB}/dashboard?workspaceId=${workspaceId}`);

// Observe menu mount/unmount in the SAME page clock as scroll events.
await page.evaluate(() => {
  const push = (m) => window.__events.push(`${m} @${Math.round(performance.now())}`);
  const mo = new MutationObserver(() => {
    const menu = document.querySelector('[role="menu"]');
    if (menu && !window.__menuWas) { window.__menuWas = true; push("MENU_MOUNTED"); }
    else if (!menu && window.__menuWas) { window.__menuWas = false; push("MENU_UNMOUNTED"); }
  });
  mo.observe(document.body, { childList: true, subtree: true });
});

const create = page.getByRole("button", { name: "Создать второй сайдбар" });
const openSpace = page.getByRole("button", { name: /Открыть$/ });
await create.or(openSpace).waitFor();
if (await openSpace.isVisible().catch(() => false)) await openSpace.click();
await create.waitFor();
log("workbench open");

const primaryNav = page.getByRole("navigation", { name: "Разделы" }).first();
const workFolder = primaryNav.getByRole("button", { name: /^Папка «Работа», разделов: \d+$/ });
await workFolder.waitFor();
await primaryNav.getByRole("button", { name: "Действия с папкой «Работа»", exact: true }).click();
await page.getByRole("menuitem", { name: "Переименовать…" }).click();
await page.getByRole("textbox", { name: "Название папки" }).fill("Мои проекты");
await page.getByRole("button", { name: "Сохранить", exact: true }).click();
const renamedFolder = primaryNav.getByRole("button", { name: /^Папка «Мои проекты», разделов: \d+$/ });
await renamedFolder.waitFor();
await page.evaluate(() => { window.__events.length = 0; });
log("renamed, event buffer cleared");

await primaryNav.getByRole("button", { name: "Заметки", exact: true }).click({ button: "right" });
const item = page.getByRole("menuitem", { name: "Убрать из папки" });
await item.waitFor();
log("menu open, item visible");

// Observe DOM stability of the item for ~600ms without clicking.
for (let i = 0; i < 6; i++) {
  await page.waitForTimeout(100);
  const state = await page.evaluate(() => {
    const items = [...document.querySelectorAll('[role="menuitem"]')].map((el) => el.textContent.trim());
    const connected = document.body.contains(document.querySelector('[role="menuitem"]'));
    return { count: items.length, connected, items };
  });
  log(`poll${i}: connected=${state.connected} items=${JSON.stringify(state.items)}`);
}

// Dump captured events.
const events = await page.evaluate(() => window.__events);
console.log("=== captured events after right-click ===");
for (const e of events) console.log("  " + e);

// Now attempt the actual click and report.
try {
  await item.click({ timeout: 8000 });
  log("CLICK OK");
} catch (e) {
  log("CLICK FAILED: " + e.message.split("\n")[0]);
  const after = await page.evaluate(() => window.__events);
  console.log("=== events after click attempt ===");
  for (const e2 of after) console.log("  " + e2);
  const dom = await page.evaluate(() => {
    const menu = document.querySelector('[role="menu"]');
    return { menuPresent: !!menu, menuHTML: menu ? menu.outerHTML.slice(0, 200) : null, bodyHasMenuItem: document.body.contains(document.querySelector('[role="menuitem"]')) };
  });
  console.log("DOM:", JSON.stringify(dom));
}

await browser.close();
await api.dispose();
