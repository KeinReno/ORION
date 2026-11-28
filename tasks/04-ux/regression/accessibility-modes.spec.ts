import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { apiUrl, register, signIn } from "../../../e2e/support";

test("contrast samples, 2x-scale reflow, forced colors and reduced motion diagnostics", async ({ page, request }, testInfo) => {
  const account = await register(request, "ux-accessibility-modes");
  const headers = { Authorization: `Bearer ${account.accessToken}` };
  await request.patch(`${apiUrl()}/settings/preferences`, {
    headers,
    data: { theme: "kaiden-precision", accent: "blue", backgroundStyle: "grid", surfaceStyle: "glass" }
  });
  await signIn(page, account);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/dashboard?workspaceId=${account.workspaceId}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect.poll(() => page.getByRole("heading", { level: 1 }).textContent()).not.toBe("Загрузка…");

  const axSession = await page.context().newCDPSession(page);
  const axTree = await axSession.send("Accessibility.getFullAXTree") as {
    nodes?: Array<{ role?: { value?: string }; name?: { value?: string }; ignored?: boolean }>;
  };
  const axSummary = (axTree.nodes ?? []).filter(node => !node.ignored).map(node => ({
    role: node.role?.value ?? "",
    name: node.name?.value ?? ""
  })).filter(node => node.role && (node.role === "main" || node.role === "navigation" || node.role === "heading" || node.role === "button"))
    .slice(0, 120);
  await writeFile(join(process.cwd(), "tasks/04-ux/evidence/accessibility-ax-tree-summary.json"), JSON.stringify(axSummary, null, 2), "utf8");

  const contrast = await page.evaluate(() => {
    const rgb = (value: string): [number, number, number] | null => {
      const match = value.match(/rgba?\(([^)]+)\)/i);
      if (!match) return null;
      const channels = match[1]!.split(/[\s,\/]+/).map(part => Number.parseFloat(part)).filter(Number.isFinite);
      return channels.length >= 3 ? [channels[0]!, channels[1]!, channels[2]!] : null;
    };
    const luminance = (color: [number, number, number]) => {
      const linear = color.map(channel => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
    };
    const ratio = (a: [number, number, number], b: [number, number, number]) => {
      const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (values[0]! + 0.05) / (values[1]! + 0.05);
    };
    const samples = Array.from(document.querySelectorAll<HTMLElement>("h1,h2,h3,p,button,a,label,input,textarea,select,[role=tab],[role=menuitem],[role=status],[role=alert],li,span,strong,small"))
      .filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden")
      .map(el => {
        const style = getComputedStyle(el);
        const foreground = rgb(style.color);
        let background: [number, number, number] | null = null;
        let parent: HTMLElement | null = el;
        while (parent && !background) {
          const candidate = getComputedStyle(parent).backgroundColor;
          if (!candidate.includes("transparent") && !candidate.endsWith(", 0)")) background = rgb(candidate);
          parent = parent.parentElement;
        }
        const size = Number.parseFloat(style.fontSize);
        const large = size >= 24 || (size >= 18.67 && Number.parseInt(style.fontWeight, 10) >= 700);
        const value = foreground && background ? ratio(foreground, background) : null;
        return {
          text: (el.innerText || el.getAttribute("aria-label") || el.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 70),
          foreground: style.color,
          background: background ? `rgb(${background.join(", ")})` : "unresolved/transparent",
          fontSizePx: size,
          large,
          ratio: value === null ? null : Math.round(value * 100) / 100,
          threshold: large ? 3 : 4.5
        };
      }).filter(item => item.text || item.ratio !== null);
    return { theme: document.documentElement.getAttribute("data-orion-design"), count: samples.length, samples };
  });
  await writeFile(join(process.cwd(), "tasks/04-ux/evidence/accessibility-contrast-samples.json"), JSON.stringify(contrast, null, 2), "utf8");
  await testInfo.attach("contrast-samples.json", { body: JSON.stringify(contrast, null, 2), contentType: "application/json" });

  // Half-width CSS viewport plus DPR 2 is a repeatable scale/reflow proxy for 200% desktop zoom.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 720, height: 900, deviceScaleFactor: 2, mobile: false });
  const scaled = await page.evaluate(() => ({
    viewport: innerWidth,
    devicePixelRatio,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    overflow: document.documentElement.scrollWidth > innerWidth + 1
  }));
  await writeFile(join(process.cwd(), "tasks/04-ux/evidence/accessibility-scale-720-dpr2.json"), JSON.stringify(scaled, null, 2), "utf8");
  await testInfo.attach("scale-720px.json", { body: JSON.stringify(scaled, null, 2), contentType: "application/json" });
  expect(scaled.overflow).toBe(false);

  await page.emulateMedia({ forcedColors: "active" });
  const forced = await page.evaluate(() => ({
    active: matchMedia("(forced-colors: active)").matches,
    color: getComputedStyle(document.body).color,
    background: getComputedStyle(document.body).backgroundColor,
    forcedColorAdjust: getComputedStyle(document.body).forcedColorAdjust,
    overflow: document.documentElement.scrollWidth > innerWidth + 1
  }));
  await writeFile(join(process.cwd(), "tasks/04-ux/evidence/accessibility-forced-colors.json"), JSON.stringify(forced, null, 2), "utf8");
  await page.screenshot({ path: join(process.cwd(), "tasks/04-ux/evidence/accessibility-forced-colors.png") });
  await testInfo.attach("forced-colors.json", { body: JSON.stringify(forced, null, 2), contentType: "application/json" });
  await testInfo.attach("forced-colors.png", { body: await page.screenshot(), contentType: "image/png" });
  expect(forced.active).toBe(true);
  expect(forced.overflow).toBe(false);

  await page.emulateMedia({ forcedColors: "none", reducedMotion: "reduce" });
  const motion = await page.evaluate(() => ({
    active: matchMedia("(prefers-reduced-motion: reduce)").matches,
    running: document.getAnimations({ subtree: true }).filter(animation => animation.playState === "running").length,
    animationsLongerThan10ms: Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .filter(el => el.getClientRects().length)
      .flatMap(el => [getComputedStyle(el).transitionDuration, getComputedStyle(el).animationDuration])
      .flatMap(value => value.split(","))
      .filter(value => Number.parseFloat(value) > 0.01 && value.trim().endsWith("s")).length,
    transitions: Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .filter(el => el.getClientRects().length)
      .map(el => ({ name: el.tagName.toLowerCase(), duration: getComputedStyle(el).transitionDuration, animation: getComputedStyle(el).animationDuration }))
      .filter(item => item.duration !== "0s" || item.animation !== "0s")
      .slice(0, 40)
  }));
  await writeFile(join(process.cwd(), "tasks/04-ux/evidence/accessibility-reduced-motion.json"), JSON.stringify(motion, null, 2), "utf8");
  await testInfo.attach("reduced-motion.json", { body: JSON.stringify(motion, null, 2), contentType: "application/json" });
  expect(motion.active).toBe(true);
});
