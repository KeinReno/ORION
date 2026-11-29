// Этап 02: браузерная проверка моста токенов KAIDEN → --orion-color-*.
// Открывает живое приложение, читает computed-стили :root и проверяет,
// что каждая --orion-color-* переменная резолвится и совпадает с --kaiden-*.
import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(
  path.join(
    "C:/Users/Reno/Desktop/ORION-Rust/node_modules/.pnpm/playwright@1.64.0/node_modules/playwright",
    "index.js",
  ),
);
const { chromium } = require("playwright");

const BASE = process.env.VISUAL_BASE_URL ?? "http://localhost:3011";
const PAIRS = [
  ["--orion-color-canvas", "--kaiden-bg-canvas"],
  ["--orion-color-surface", "--kaiden-bg-surface"],
  ["--orion-color-elevated", "--kaiden-bg-elevated"],
  ["--orion-color-hover", "--kaiden-bg-hover"],
  ["--orion-color-text", "--kaiden-text-primary"],
  ["--orion-color-secondary", "--kaiden-text-secondary"],
  ["--orion-color-subtle", "--kaiden-text-subtle"],
  ["--orion-color-border", "--kaiden-border-default"],
  ["--orion-color-border-strong", "--kaiden-border-strong"],
];
const EXPECTED_KAIDEN = {
  "--kaiden-bg-canvas": "10 10 12",
  "--kaiden-bg-surface": "13 13 17",
  "--kaiden-bg-elevated": "20 20 25",
  "--kaiden-text-primary": "244 244 245",
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });

const result = await page.evaluate(({ PAIRS, EXPECTED_KAIDEN }) => {
  const cs = getComputedStyle(document.documentElement);
  const out = { pairs: [], kaiden: [], unresolved: [], buttons: [] };
  for (const [orion, kaiden] of PAIRS) {
    const o = cs.getPropertyValue(orion).trim();
    const k = cs.getPropertyValue(kaiden).trim();
    out.pairs.push({ orion, kaiden, orionValue: o, kaidenValue: k, match: o === k && o !== "" });
    if (o === "") out.unresolved.push(orion);
  }
  for (const [name, expected] of Object.entries(EXPECTED_KAIDEN)) {
    const v = cs.getPropertyValue(name).trim();
    out.kaiden.push({ name, value: v, expected, match: v === expected });
  }
  // Состояния кнопки: обычная + disabled (кнопка «Продолжить» на форме входа)
  const btns = [...document.querySelectorAll("button")].slice(0, 8);
  for (const b of btns) {
    const s = getComputedStyle(b);
    out.buttons.push({
      text: (b.textContent ?? "").trim().slice(0, 40),
      disabled: b.disabled,
      bg: s.backgroundColor,
      color: s.color,
      radius: s.borderRadius,
      transition: s.transitionDuration,
    });
  }
  return out;
}, { PAIRS, EXPECTED_KAIDEN });

console.log(JSON.stringify(result, null, 2));
const failedPairs = result.pairs.filter((p) => !p.match);
const failedKaiden = result.kaiden.filter((k) => !k.match);
console.log(`\nPAIRS: ${result.pairs.length - failedPairs.length}/${result.pairs.length} OK`);
console.log(`KAIDEN DEFAULTS: ${result.kaiden.length - failedKaiden.length}/${result.kaiden.length} OK`);
if (failedPairs.length) console.log("FAILED PAIRS:", JSON.stringify(failedPairs));
if (failedKaiden.length) console.log("FAILED KAIDEN:", JSON.stringify(failedKaiden));
await browser.close();
process.exit(failedPairs.length || failedKaiden.length ? 1 : 0);
