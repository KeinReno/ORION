import { expect, test } from "@playwright/test";
import { apiUrl, register, signIn } from "../../../e2e/support";

async function openDashboard(page: import("@playwright/test").Page, request: import("@playwright/test").APIRequestContext) {
  const account = await register(request, "ux-command-palette");
  await request.patch(`${apiUrl()}/settings/preferences`, {
    headers: { Authorization: `Bearer ${account.accessToken}` },
    data: { theme: "kaiden-precision" }
  });
  await signIn(page, account);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/dashboard?workspaceId=${account.workspaceId}`);
  return page.getByRole("button", { name: "Поиск и команды", exact: true });
}

test("command palette opened by its button restores focus after Escape", async ({ page, request }) => {
  const trigger = await openDashboard(page, request);
  await trigger.click();

  const palette = page.getByRole("dialog", { name: "Поиск и команды", exact: true });
  await expect(palette).toBeVisible();
  await expect(palette.getByRole("textbox", { name: "Поиск команд и записей", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");

  await expect(palette).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("command palette opened by Mod+K restores prior focus and remains dismissible", async ({ page, request }) => {
  const trigger = await openDashboard(page, request);
  await trigger.focus();
  await page.keyboard.press("Control+k");

  const palette = page.getByRole("dialog", { name: "Поиск и команды", exact: true });
  await expect(palette).toBeVisible();
  await expect(palette.getByRole("textbox", { name: "Поиск команд и записей", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");

  await expect(palette).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(trigger).toBeVisible();
});

test("existing command palette search still opens and Escape dismisses the dialog", async ({ page, request }) => {
  const trigger = await openDashboard(page, request);
  await trigger.click();
  const palette = page.getByRole("dialog", { name: "Поиск и команды", exact: true });
  const search = palette.getByRole("textbox", { name: "Поиск команд и записей", exact: true });
  await expect(search).toBeFocused();
  await search.fill("Настройки");
  await expect(palette).toContainText("Настройки");
  await page.keyboard.press("Escape");
  await expect(palette).toHaveCount(0);
});

